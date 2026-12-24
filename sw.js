// Keeps the register readable where there is no signal, which is most of the
// places worth fishing. Words come from the copy the page keeps for itself;
// this holds the page, the fish and the photographs already looked at.
const V = "shell-566ef3f963", PLATES = "plates-v1", FISH = "fish-v1", SHELL = ["./","./assets/fins-lwP05ZoJ.js","./assets/house-Cg0Fj_S2.js","./assets/im-fell-double-pica-latin-400-italic-BKncWcH6.woff2","./assets/im-fell-double-pica-sc-latin-400-normal-CB1Gt_Ft.woff2","./assets/importer-Bo6OwI4H.js","./assets/index-B1UokjUh.js","./assets/index-ChX_iM8q.css","./assets/libre-franklin-latin-wght-normal-CLTz0ja0.woff2","./assets/range-Bjs_QpaC.js","./assets/source-serif-4-latin-wght-italic-B-rCj6ir.woff2","./assets/source-serif-4-latin-wght-italic-DfKiKtYl.js","./assets/source-serif-4-latin-wght-normal-DMe4EKeb.woff2","./assets/targets-BN8M-c78.js","./assets/waters-DJ4cy388.js","./assets/write-BaGVEDsS.js","./paper.avif","./icon.svg"], MOST = 600;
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
