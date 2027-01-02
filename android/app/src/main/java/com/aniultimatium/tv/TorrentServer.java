package com.aniultimatium.tv;

import android.util.Log;

import org.libtorrent4j.AlertListener;
import org.libtorrent4j.FileStorage;
import org.libtorrent4j.Priority;
import org.libtorrent4j.SessionManager;
import org.libtorrent4j.Sha1Hash;
import org.libtorrent4j.TorrentFlags;
import org.libtorrent4j.TorrentHandle;
import org.libtorrent4j.TorrentInfo;
import org.libtorrent4j.PeerRequest;
import org.libtorrent4j.swig.torrent_flags_t;

import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Built-in BitTorrent streaming (what the Stremio app has inside it): the web page asks http://127.0.0.1:11470/<infoHash>/<fileIndex|auto>
 * and gets the video bytes, with Range support, while libtorrent downloads the needed pieces first. It listens on this device only (127.0.0.1).
 * No torrent is stored for long: only one is kept, and its files are removed when another starts or the app closes.
 */
final class TorrentServer {
    static final int PORT = 11470;
    private static final String TAG = "TorrentServer";
    private static final String[] TRACKERS = {
        "udp://tracker.opentrackr.org:1337/announce", "udp://open.demonii.com:1337/announce", "udp://open.stealth.si:80/announce",
        "udp://tracker.torrent.eu.org:451/announce", "udp://explodie.org:6969/announce", "udp://tracker.openbittorrent.com:6969/announce",
        "udp://exodus.desync.com:6969/announce", "udp://tracker.tiny-vps.com:6969/announce", "udp://p4p.arenabg.com:1337/announce",
        "udp://tracker.moeblog.cn:443/announce", "udp://tracker.ducks.party:1984/announce", "udp://tracker.0x7c0.com:6969/announce"
    };

    private final File dir;
    private final SessionManager sm = new SessionManager();
    private final Map<String, TorrentInfo> infos = new HashMap<>();
    private ServerSocket server;
    private volatile boolean running;
    private String current = "";

    TorrentServer(File cacheDir) { this.dir = new File(cacheDir, "torrents"); }

    synchronized void start() {
        if (running) return;
        running = true;
        deleteAll(dir); dir.mkdirs();
        try {
            sm.start();
            server = new ServerSocket(PORT, 16, InetAddress.getByName("127.0.0.1"));
        } catch (Throwable e) { Log.w(TAG, "start failed: " + e); running = false; return; }
        Thread t = new Thread(new Runnable() { public void run() { acceptLoop(); } }, "torrent-http");
        t.setDaemon(true); t.start();
    }

    synchronized void stop() {
        running = false;
        try { if (server != null) server.close(); } catch (IOException ignored) { }
        try { sm.stop(); } catch (Throwable ignored) { }
        deleteAll(dir);
    }

    private void acceptLoop() {
        while (running) {
            try {
                final Socket s = server.accept();
                Thread t = new Thread(new Runnable() { public void run() { handle(s); } }, "torrent-conn");
                t.setDaemon(true); t.start();
            } catch (IOException e) { if (running) Log.w(TAG, "accept: " + e); }
        }
    }

    // ---- torrent handling ----
    private synchronized TorrentHandle open(String hash) throws Exception {
        if (!hash.equals(current) && current.length() > 0) {            // one torrent at a time: drop the previous one and its files
            TorrentHandle old = sm.find(Sha1Hash.parseHex(current));
            if (old != null) { try { sm.remove(old, org.libtorrent4j.SessionHandle.DELETE_FILES); } catch (Throwable ignored) { } }
            infos.remove(current);
        }
        current = hash;
        TorrentInfo ti = infos.get(hash);
        TorrentHandle h = sm.find(Sha1Hash.parseHex(hash));
        if (ti == null) {
            StringBuilder uri = new StringBuilder("magnet:?xt=urn:btih:").append(hash);
            for (String tr : TRACKERS) uri.append("&tr=").append(java.net.URLEncoder.encode(tr, "UTF-8"));
            byte[] md = sm.fetchMagnet(uri.toString(), 75, dir);
            if (md == null) throw new IOException("no metadata (no peers found for this torrent)");
            ti = TorrentInfo.bdecode(md);
            infos.put(hash, ti);
        }
        if (h == null) {
            sm.download(ti, dir);
            for (int i = 0; i < 50 && h == null; i++) { h = sm.find(ti.infoHash()); if (h == null) Thread.sleep(100); }
            if (h == null) throw new IOException("could not start the torrent");
            for (String tr : TRACKERS) { try { h.addTracker(new org.libtorrent4j.AnnounceEntry(tr)); } catch (Throwable ignored) { } }
        }
        return h;
    }

    private static boolean isVideo(String n) { return n.toLowerCase(Locale.ROOT).matches(".*\\.(mkv|mp4|m4v|webm|avi|mov|ts)$"); }

    private static int pickFile(TorrentInfo ti, String want) {
        FileStorage fs = ti.files();
        int n = fs.numFiles();
        if (!"auto".equals(want)) { try { int i = Integer.parseInt(want); if (i >= 0 && i < n && isVideo(fs.filePath(i))) return i; } catch (NumberFormatException ignored) { } }
        int best = -1; long size = -1;
        for (int i = 0; i < n; i++) if (isVideo(fs.filePath(i)) && fs.fileSize(i) > size) { size = fs.fileSize(i); best = i; }
        return best;
    }

    private static String mime(String name) {
        String n = name.toLowerCase(Locale.ROOT);
        if (n.endsWith(".mp4") || n.endsWith(".m4v")) return "video/mp4";
        if (n.endsWith(".webm")) return "video/webm";
        if (n.endsWith(".mkv")) return "video/x-matroska";
        if (n.endsWith(".mov")) return "video/quicktime";
        return "application/octet-stream";
    }

    // ---- HTTP ----
    private void handle(Socket s) {
        try {
            s.setSoTimeout(30000);
            InputStream in = s.getInputStream();
            OutputStream out = s.getOutputStream();
            StringBuilder sb = new StringBuilder(); int c, prev = 0, cnt = 0;
            while ((c = in.read()) >= 0 && sb.length() < 8192) { sb.append((char) c); if (c == '\n' && prev == '\n') break; if (c == '\n') cnt++; prev = c == '\r' ? prev : c; if (sb.indexOf("\r\n\r\n") >= 0) break; }
            String[] lines = sb.toString().split("\r?\n");
            String[] req = lines[0].split(" ");
            if (req.length < 2) { s.close(); return; }
            boolean head = "HEAD".equals(req[0]);
            long rs = 0, re = -1; boolean ranged = false;
            for (String l : lines) if (l.toLowerCase(Locale.ROOT).startsWith("range:")) {
                String v = l.substring(6).trim().toLowerCase(Locale.ROOT);
                if (v.startsWith("bytes=")) { String[] p = v.substring(6).split("-", 2); try { rs = p[0].length() > 0 ? Long.parseLong(p[0]) : 0; re = p.length > 1 && p[1].length() > 0 ? Long.parseLong(p[1]) : -1; ranged = true; } catch (NumberFormatException ignored) { } }
            }
            if ("OPTIONS".equals(req[0])) { write(out, 204, "No Content", "", new String[]{"Access-Control-Allow-Origin: *", "Access-Control-Allow-Headers: Range"}); s.close(); return; }
            String path = req[1]; int q = path.indexOf('?'); if (q >= 0) path = path.substring(0, q);
            String[] seg = path.replaceFirst("^/+", "").split("/");
            if (seg.length >= 1 && seg[0].equals("status")) { write(out, 200, "OK", "ok", null); s.close(); return; }
            if (seg.length < 2 || !seg[0].matches("(?i)[0-9a-f]{40}")) { write(out, 404, "Not Found", "use /<infoHash>/<fileIndex|auto>", null); s.close(); return; }
            String hash = seg[0].toLowerCase(Locale.ROOT);
            TorrentHandle h;
            try { h = open(hash); } catch (Throwable e) { write(out, 504, "Gateway Timeout", "Torrent: " + e.getMessage(), null); s.close(); return; }
            TorrentInfo ti = h.torrentFile();
            int fi = pickFile(ti, seg[1]);
            if (fi < 0) { write(out, 404, "Not Found", "no video file in this torrent", null); s.close(); return; }
            FileStorage fs = ti.files();
            long total = fs.fileSize(fi);
            if (re < 0 || re >= total) re = total - 1;
            if (rs > re) { write(out, 416, "Range Not Satisfiable", "", new String[]{"Content-Range: bytes */" + total}); s.close(); return; }
            prepare(h, ti, fi, rs);
            String name = fs.filePath(fi);
            StringBuilder hd = new StringBuilder();
            hd.append(ranged ? "HTTP/1.1 206 Partial Content\r\n" : "HTTP/1.1 200 OK\r\n");
            hd.append("Content-Type: ").append(mime(name)).append("\r\nAccept-Ranges: bytes\r\nAccess-Control-Allow-Origin: *\r\nConnection: close\r\n");
            hd.append("Content-Length: ").append(re - rs + 1).append("\r\n");
            if (ranged) hd.append("Content-Range: bytes ").append(rs).append('-').append(re).append('/').append(total).append("\r\n");
            hd.append("\r\n");
            out.write(hd.toString().getBytes("ISO-8859-1")); out.flush();
            if (!head) pump(out, h, ti, fi, new File(dir, name), rs, re);
            s.close();
        } catch (Throwable e) { try { s.close(); } catch (IOException ignored) { } }
    }

    private static void write(OutputStream out, int code, String text, String body, String[] extra) throws IOException {
        StringBuilder h = new StringBuilder("HTTP/1.1 ").append(code).append(' ').append(text).append("\r\nContent-Type: text/plain\r\nConnection: close\r\nContent-Length: ").append(body.getBytes("UTF-8").length).append("\r\n");
        if (extra != null) for (String e : extra) h.append(e).append("\r\n");
        h.append("\r\n").append(body);
        out.write(h.toString().getBytes("UTF-8")); out.flush();
    }

    /** Only the chosen file is downloaded, in order, starting at the requested offset. */
    private void prepare(TorrentHandle h, TorrentInfo ti, int fi, long offset) {
        int n = ti.files().numFiles();
        Priority[] pr = new Priority[n];
        for (int i = 0; i < n; i++) pr[i] = i == fi ? Priority.DEFAULT : Priority.IGNORE;
        h.prioritizeFiles(pr);
        h.setFlags(TorrentFlags.SEQUENTIAL_DOWNLOAD);
        PeerRequest r = ti.mapFile(fi, offset, 1);
        for (int k = 0; k < 8 && r.piece() + k < ti.numPieces(); k++) h.setPieceDeadline(r.piece() + k, 200 + k * 150);
    }

    private void pump(OutputStream out, TorrentHandle h, TorrentInfo ti, int fi, File f, long from, long to) throws Exception {
        long pos = from; byte[] buf = new byte[64 * 1024];
        RandomAccessFile raf = null;
        try {
            while (pos <= to && running) {
                int want = (int) Math.min(buf.length, to - pos + 1);
                PeerRequest r = ti.mapFile(fi, pos, want);                       // clipped to this piece
                int piece = r.piece(), len = Math.min(want, r.length());
                long waited = 0;
                while (!h.havePiece(piece) && running) {
                    for (int k = 0; k < 6 && piece + k < ti.numPieces(); k++) h.setPieceDeadline(piece + k, 150 + k * 150);
                    Thread.sleep(150); waited += 150;
                    if (waited > 120000) throw new IOException("stalled");           // no peers for 2 minutes: close, the player reports it
                }
                if (raf == null) raf = new RandomAccessFile(f, "r");
                raf.seek(pos);
                int got = raf.read(buf, 0, len);
                if (got <= 0) throw new IOException("read");
                out.write(buf, 0, got); pos += got;
            }
            out.flush();
        } finally { if (raf != null) try { raf.close(); } catch (IOException ignored) { } }
    }

    private static void deleteAll(File d) {
        File[] l = d.listFiles(); if (l != null) for (File x : l) { if (x.isDirectory()) deleteAll(x); x.delete(); }
    }
}
