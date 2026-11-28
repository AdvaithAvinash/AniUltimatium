// Built-in browser check ("Cloudflare-style" challenge page with AniUltimatium's own look). Runs inside the Worker, no server needed, works on workers.dev.
// Active only when the Worker has a secret named CHALLENGE_SECRET (npx wrangler secret put CHALLENGE_SECRET); otherwise nothing changes.
// A browser gets a branded page that solves a small SHA-256 puzzle in plain ES5 JavaScript (so old TV browsers work), is given a signed cookie for 12 hours, and is sent on to the page.
// Gated: the website's pages only (same list as guard.mjs). Open on purpose: /api, /player, games, pairing pages, scripts, styles, images (TV apps call these directly).
import { needsAnubis } from './guard.mjs';

const COOKIE = 'au_pass', LIFE = 12 * 3600, TOKEN_LIFE = 300, VERIFY = '/__aniu/verify';
const enc = new TextEncoder();
const hex = b => Array.from(new Uint8Array(b)).map(x => (x < 16 ? '0' : '') + x.toString(16)).join('');
async function hmac(secret, text) {
  const k = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(text)));
}
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const now = () => Math.floor(Date.now() / 1000);
export const difficulty = env => { const d = parseInt(env && env.CHALLENGE_DIFFICULTY, 10); return d >= 2 && d <= 6 ? d : 4; };
const uaOf = r => (r.headers.get('user-agent') || '').slice(0, 200);
const cookieOf = (r, name) => { const m = ('; ' + (r.headers.get('cookie') || '')).split('; ' + name + '='); return m.length > 1 ? m[1].split(';')[0] : ''; };

export async function makeToken(secret) { const ts = now(), salt = hex(crypto.getRandomValues(new Uint8Array(8))); return ts + '.' + salt + '.' + (await hmac(secret, 'c|' + ts + '|' + salt)).slice(0, 32); }
export async function tokenOk(secret, token) {
  const p = String(token || '').split('.'); if (p.length !== 3 || !/^\d+$/.test(p[0]) || !/^[0-9a-f]{16}$/.test(p[1])) return false;
  if (now() - +p[0] > TOKEN_LIFE || now() < +p[0] - 5) return false;
  return same((await hmac(secret, 'c|' + p[0] + '|' + p[1])).slice(0, 32), p[2]);
}
export async function solved(token, n, d) {
  if (!/^\d{1,10}$/.test(String(n))) return false;
  const h = hex(await crypto.subtle.digest('SHA-256', enc.encode(token + ':' + n)));
  return h.slice(0, d) === '0'.repeat(d);
}
export async function passCookie(secret, request) { const exp = now() + LIFE; return exp + '.' + (await hmac(secret, 'p|' + exp + '|' + uaOf(request))).slice(0, 32); }
export async function hasPass(secret, request) {
  const c = cookieOf(request, COOKIE), p = c.split('.'); if (p.length !== 2 || !/^\d+$/.test(p[0]) || +p[0] < now()) return false;
  return same((await hmac(secret, 'p|' + p[0] + '|' + uaOf(request))).slice(0, 32), p[1]);
}
const NS = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };

export function page(token, d, next) {
  const safe = String(next).replace(/[^A-Za-z0-9_\-.~\/?=&#%:+,;@!*]/g, '');
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Checking your browser · AniUltimatium</title><style>'
    + 'html,body{margin:0;height:100%;background:#070709;color:#eee;font-family:Inter,system-ui,Arial,sans-serif}body{display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 40%,#2a0f24 0,#070709 62%)}'
    + '.c{text-align:center;max-width:30rem;padding:1.5rem}.ring{position:relative;width:128px;height:128px;margin:0 auto 1.2rem}.ring svg{position:absolute;left:0;top:0}.ring img{position:absolute;left:24px;top:24px;width:80px;height:80px;border-radius:18px}'
    + '.spin{animation:sp 2.4s linear infinite;transform-origin:64px 64px}@keyframes sp{to{transform:rotate(360deg)}}h1{font-size:1.5rem;margin:.2rem 0}p{color:#9a9aa8;margin:.4rem 0;line-height:1.45}'
    + '.bar{height:8px;background:#1a1a22;border-radius:6px;overflow:hidden;margin:1.2rem auto .5rem;width:16rem}.bar i{display:block;height:100%;width:3%;background:linear-gradient(90deg,#ff3d81,#8a3ffc);transition:width .2s}'
    + '.s{font-size:.8rem;color:#6a6a78}.err{color:#ff7a9a;display:none}.ok .spin{animation:none}.fine{margin-top:1.5rem;font-size:.72rem;color:#555566}</style></head><body><div class="c" id="c">'
    + '<div class="ring"><svg width="128" height="128" viewBox="0 0 128 128"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff3d81"/><stop offset="1" stop-color="#8a3ffc"/></linearGradient></defs><circle cx="64" cy="64" r="58" fill="none" stroke="#1d1d26" stroke-width="4"/><g class="spin"><path d="M64 6a58 58 0 0 1 56 44" fill="none" stroke="url(#g)" stroke-width="5" stroke-linecap="round"/></g></svg><img src="/icon.png" alt=""></div>'
    + '<h1>Checking your browser</h1><p>AniUltimatium is making sure you are a person and not a bot. This takes a few seconds and happens once.</p><div class="bar"><i id="b"></i></div><div class="s" id="s">Starting…</div><p class="err" id="e">The check could not finish. Turn on JavaScript, then reload the page.</p>'
    + '<noscript><p style="color:#ff7a9a">JavaScript is needed for this check.</p></noscript><div class="fine">Protected by the AniUltimatium shield</div></div>'
    + '<script>' + CLIENT + '</script><script>AUCHECK(' + JSON.stringify(token) + ',' + d + ',' + JSON.stringify(safe) + ');</script></body></html>';
}

// plain ES5 (Chromium 47+): SHA-256 in JS, the puzzle loop in slices so the page stays responsive, then POST the answer
const CLIENT = "function AUSHA(s){var K=[1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298],H=[1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225],b=[],i,j,w=new Array(64);for(i=0;i<s.length;i++)b.push(s.charCodeAt(i)&255);var l=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);b.push(0,0,0,0,(l>>>24)&255,(l>>>16)&255,(l>>>8)&255,l&255);for(var o=0;o<b.length;o+=64){for(i=0;i<16;i++)w[i]=(b[o+4*i]<<24)|(b[o+4*i+1]<<16)|(b[o+4*i+2]<<8)|b[o+4*i+3];for(i=16;i<64;i++){var x=w[i-15],y=w[i-2],s0=((x>>>7)|(x<<25))^((x>>>18)|(x<<14))^(x>>>3),s1=((y>>>17)|(y<<15))^((y>>>19)|(y<<13))^(y>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)|0}var a=H[0],B=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];for(i=0;i<64;i++){var S1=((e>>>6)|(e<<26))^((e>>>11)|(e<<21))^((e>>>25)|(e<<7)),ch=(e&f)^(~e&g),t1=(h+S1+ch+K[i]+w[i])|0,S0=((a>>>2)|(a<<30))^((a>>>13)|(a<<19))^((a>>>22)|(a<<10)),mj=(a&B)^(a&c)^(B&c),t2=(S0+mj)|0;h=g;g=f;f=e;e=(d+t1)|0;d=c;c=B;B=a;a=(t1+t2)|0}H[0]=(H[0]+a)|0;H[1]=(H[1]+B)|0;H[2]=(H[2]+c)|0;H[3]=(H[3]+d)|0;H[4]=(H[4]+e)|0;H[5]=(H[5]+f)|0;H[6]=(H[6]+g)|0;H[7]=(H[7]+h)|0}var r='';for(j=0;j<8;j++)r+=('00000000'+(H[j]>>>0).toString(16)).slice(-8);return r}"
  + "function AUCHECK(tok,d,next){var z=new Array(d+1).join('0'),n=0,t0=+new Date(),bar=document.getElementById('b'),st=document.getElementById('s'),exp=Math.pow(16,d);function fail(){document.getElementById('e').style.display='block';st.textContent='Failed'}"
  + "function step(){var end=+new Date()+40;while(+new Date()<end){if(AUSHA(tok+':'+n).slice(0,d)===z){return done(n)}n++}var p=Math.min(95,Math.round(n/exp*100));bar.style.width=Math.max(3,p)+'%';st.textContent='Working… '+n+' tries';setTimeout(step,0)}"
  + "function done(ans){bar.style.width='100%';st.textContent='Verifying…';var x=new XMLHttpRequest();x.open('POST','/__aniu/verify',true);x.setRequestHeader('Content-Type','application/json');x.onreadystatechange=function(){if(x.readyState!==4)return;if(x.status===200){st.textContent='Done in '+Math.round((+new Date()-t0)/100)/10+' s';location.replace(next||'/')}else if(x.status===410){location.reload()}else fail()};x.send(JSON.stringify({t:tok,n:ans}))}"
  + "try{step()}catch(e){fail()}}";

// -> null (let the request through) or a Response (the check page, or the answer to the verify POST)
export async function challenge(request, env) {
  const secret = env && typeof env.CHALLENGE_SECRET === 'string' ? env.CHALLENGE_SECRET : ''; if (!secret) return null;
  const url = new URL(request.url);
  if (url.pathname === VERIFY && request.method === 'POST') {
    let b = {}; try { b = await request.json(); } catch (e) { /* bad body */ }
    if (!(await tokenOk(secret, b.t))) return new Response('expired', { status: 410, headers: NS });
    if (!(await solved(String(b.t), b.n, difficulty(env)))) return new Response('wrong', { status: 400, headers: NS });
    return new Response('ok', { status: 200, headers: Object.assign({ 'Set-Cookie': COOKIE + '=' + (await passCookie(secret, request)) + '; Path=/; Max-Age=' + LIFE + '; Secure; HttpOnly; SameSite=Lax' }, NS) });
  }
  if ((request.method !== 'GET' && request.method !== 'HEAD') || !needsAnubis(url.pathname)) return null;
  if (await hasPass(secret, request)) return null;
  return new Response(page(await makeToken(secret), difficulty(env), url.pathname + url.search), { status: 200, headers: Object.assign({ 'Content-Type': 'text/html; charset=utf-8' }, NS) });
}
