/* 柴寶島背景程式（Service Worker）：讓展示時網路卡住也能照常跑
 *
 * 1. 開站時（電腦版）把 precache.json 列的素材全部存到這台電腦，只抓內容變過的檔案。
 * 2. 每次讀檔都先向伺服器拿最新版；網路 3 秒沒回應或斷線，才改用電腦上存好的那份。
 *    所以網路正常時永遠是最新版，不會卡在舊版。
 */
const CACHE = 'shibao-assets';
const MAP_KEY = '/__precache-map';
const WAIT_MS = 3000;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

/* 存檔用的鑰匙：去掉 ?v=… 版本參數；/app 這種乾淨網址對應 app.html */
function keyOf(url) {
  const u = new URL(url);
  let p = u.pathname;
  if (p === '/') p = '/app.html';
  else if (!/\.[a-z0-9]+$/i.test(p)) p += '.html';
  return u.origin + p;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (/\/(sw\.js|precache\.json)$/.test(url.pathname) || url.pathname.startsWith('/_vercel')) return;
  if (req.headers.has('range')) return;
  e.respondWith(networkFirst(req, keyOf(req.url)));
});

/* Vercel 會把 app.html 轉址成 /app；轉址過的回應不能拿來開頁面，存之前複製成一般回應 */
function plain(r) {
  return r.redirected ? new Response(r.body, { status: r.status, statusText: r.statusText, headers: r.headers }) : r;
}

async function networkFirst(req, key) {
  const cache = await caches.open(CACHE);
  const net = fetch(req).then((r) => {
    if (r.ok && r.status === 200) cache.put(key, plain(r.clone())).catch(() => {});
    return r;
  });
  const first = await Promise.race([
    net.catch(() => 'fail'),
    new Promise((res) => setTimeout(res, WAIT_MS, 'slow')),
  ]);
  if (first instanceof Response) return first;
  const hit = await cache.match(key);
  return hit ? plain(hit) : net; // 電腦上沒有這份，只好繼續等網路
}

/* ================= 開站預存 ================= */
let running = null;
self.addEventListener('message', (e) => {
  if (e.data === 'precache') e.waitUntil(running || (running = precache().finally(() => { running = null; })));
});

async function tell(msg) {
  const list = await self.clients.matchAll({ includeUncontrolled: true });
  list.forEach((c) => c.postMessage(msg));
}

async function precache() {
  let want;
  try {
    want = await (await fetch('precache.json', { cache: 'no-store' })).json();
  } catch (_) { return; } // 抓不到清單（離線）就用現有的
  const cache = await caches.open(CACHE);
  const oldRes = await cache.match(MAP_KEY);
  const have = oldRes ? await oldRes.json() : {};
  const base = self.registration.scope;
  const all = Object.entries(want.files);
  const todo = [];
  for (const [path, hash] of all) {
    if (have[path] === hash && (await cache.match(base + path))) continue;
    todo.push([path, hash]);
  }
  let done = all.length - todo.length;
  await tell({ type: 'precache', done, total: all.length });
  const worker = async () => {
    for (let item; (item = todo.shift()); ) {
      const [path, hash] = item;
      try {
        const r = await fetch(base + path, { cache: 'no-store' });
        if (r.ok) { await cache.put(base + path, plain(r)); have[path] = hash; }
      } catch (_) { /* 這個沒抓到，下次開站再補 */ }
      done++;
      if (done % 5 === 0 || !todo.length) await tell({ type: 'precache', done, total: all.length });
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  for (const p of Object.keys(have)) if (!(p in want.files)) { delete have[p]; await cache.delete(base + p); }
  await cache.put(MAP_KEY, new Response(JSON.stringify(have), { headers: { 'Content-Type': 'application/json' } }));
  const ok = Object.keys(want.files).every((p) => have[p] === want.files[p]);
  await tell({ type: 'precache', done: all.length, total: all.length, ok });
}
