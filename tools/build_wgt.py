"""Zip /public into Aniultimatium.wgt with config.xml and index.html at the archive root.
--lite: AniultimatiumLite.wgt (AniUltimatium Lite): lite.html becomes index.html, with its own app id and name.
--p2p: Aniultimatium-P2P.wgt (Tizen 5+): the same app plus the torrent engine as a background service (Magnet Player); same app id, so it installs over the normal one."""
import os, sys, zipfile, subprocess
LITE = "--lite" in sys.argv
P2P = "--p2p" in sys.argv and not LITE
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pub, out = os.path.join(root, "public"), os.path.join(root, "AniultimatiumLite.wgt" if LITE else "Aniultimatium-P2P.wgt" if P2P else "Aniultimatium.wgt")
WEB_ONLY = {"robots.txt", "sitemap.xml", "llms.txt", "og.png", "link.html", "about.html", "about-lite.html", "add.html", "adframe.html", "vastrelay.html", "lite.html", "player.html"}      # served by the website only, not needed inside the TV app
WEB_ONLY_DIRS = {"omnirift", "classicube"} | (set() if P2P else {"engine"})                                                                # Gamehub games: served by the website only 
if LITE: subprocess.check_call([sys.executable, os.path.join(root, "tools", "gen_lite.py")])
if P2P: subprocess.check_call(["node", os.path.join(root, "tools", "build_engine.js")])
if os.path.exists(out): os.remove(out)
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for d, dirs, files in os.walk(pub):
        dirs[:] = [x for x in dirs if x not in WEB_ONLY_DIRS]                       # games etc. are loaded from the website, not packed into the TV app
        for f in sorted(files):
            if f in WEB_ONLY or f.startswith('_t.'): continue
            p = os.path.join(d, f)
            rel = os.path.relpath(p, pub)
            if LITE and rel == "index.html":
                z.writestr("index.html", open(os.path.join(pub, "lite.html"), encoding="utf-8").read()); continue
            if LITE and rel == "config.xml":
                c = open(p, encoding="utf-8").read().replace("http://yourdomain/Aniultimatium", "http://yourdomain/AniultimatiumLite").replace('id="oXabc12345.EnglishAnime" package="oXabc12345"', 'id="AnUltLite1.AniUltimatiumLite" package="AnUltLite1"').replace("<name>Aniultimatium</name>", "<name>AniUltimatium Lite</name>")
                assert "AniUltimatium Lite" in c and "AnUltLite1" in c
                z.writestr("config.xml", c); continue
            if P2P and rel == "config.xml":                                          # the engine as a Tizen web service, started by the app only when a magnet plays
                c = open(p, encoding="utf-8").read()
                c = c.replace('required_version="2.3"', 'required_version="5.0"')
                c = c.replace('<feature name="http://tizen.org/feature/screen.size.all"/>', '<feature name="http://tizen.org/feature/screen.size.all"/>\n  <feature name="http://tizen.org/feature/web.service"/>')
                c = c.replace('<tizen:privilege name="http://tizen.org/privilege/internet"/>', '<tizen:privilege name="http://tizen.org/privilege/internet"/>\n  <tizen:privilege name="http://tizen.org/privilege/application.launch"/>')
                c = c.replace('</widget>', '  <tizen:service id="oXabc12345.AniEngine" type="ui" auto-restart="false" on-boot="false">\n    <tizen:content src="engine/ani-engine.cjs"/>\n    <tizen:name>AniUltimatium torrent engine</tizen:name>\n    <tizen:icon src="icon.png"/>\n    <tizen:description>Streams your magnet links to the app on this TV (127.0.0.1 only)</tizen:description>\n    <tizen:category name="http://tizen.org/category/service"/>\n  </tizen:service>\n</widget>')
                assert 'oXabc12345.AniEngine' in c and 'web.service' in c and 'application.launch' in c
                z.writestr("config.xml", c); continue
            z.write(p, rel)
print(out, zipfile.ZipFile(out).namelist())
