// Keeps the register readable where there is no signal, which is most of the
// places worth fishing. Words come from the copy the page keeps for itself;
// this holds the page, the fish and the photographs already looked at.
const V = "shell-65f15e44c0", PLATES = "plates-v1", FISH = "fish-v1", SHELL = ["./","./assets/eb-garamond-latin-wght-italic-AvGrCMCN.woff2","./assets/eb-garamond-latin-wght-italic-CUMOvXwq.js","./assets/eb-garamond-latin-wght-normal-CRpggXlh.woff2","./assets/house-DoLdLLqX.js","./assets/im-fell-double-pica-latin-400-italic-BKncWcH6.woff2","./assets/im-fell-double-pica-latin-400-normal-D-pPgt1Q.woff2","./assets/importer-DLum4soV.js","./assets/index-C2wDE92n.css","./assets/index-gZ_vTxI7.js","./assets/rolldown-runtime-DLP-1RW4.js","./assets/waters-Dx0E2zR6.js","./assets/write-Z6p8VOh9.js","./paper.webp","./icon.svg"], MOST = 600;
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("shell-") && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
const trim = async (c) => { const k = await c.keys(); if (k.length > MOST) await Promise.all(k.slice(0, k.length - MOST).map(x => c.delete(x))); };
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url); if (r.method !== "GET" || r.headers.has("range")) return;
  // Private photographs: the signature changes weekly, the picture never does.
  if (u.pathname.includes("/storage/v1/object/sign/media/")) {
    if (r.destination === "video") return;
    const key = u.origin + u.pathname;
    e.respondWith(caches.open(PLATES).then(async c => { const hit = await c.match(key); if (hit) return hit; const f = await fetch(r.url, { mode: "cors", credentials: "omit" }).catch(() => fetch(r)); if (f.ok && f.type !== "opaque") { e.waitUntil(c.put(key, f.clone()).then(() => trim(c)).catch(() => {})); } return f; }));
    return;
  }
  if (u.origin !== location.origin) return;
  if (r.mode === "navigate") { e.respondWith(fetch(r).catch(() => caches.match("./", { cacheName: V }))); return; }
  if (u.pathname.includes("/plates/")) { e.respondWith(caches.open(FISH).then(async c => { const hit = await c.match(r); const net = fetch(r).then(f => { if (f.ok) c.put(r, f.clone()); return f; }); if (hit) { net.catch(() => {}); return hit; } return net; })); return; }
  e.respondWith(caches.match(r).then(h => h || fetch(r).then(f => { if (f.ok && u.pathname.includes("/assets/")) { const k = f.clone(); caches.open(V).then(c => c.put(r, k)); } return f; })));
});
