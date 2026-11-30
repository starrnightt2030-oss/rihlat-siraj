// خدمة الويب لنسخة الشاشة الكبيرة (ويندوز): تخلي التطبيق قابل للتثبيت من Edge/Chrome، وتحفظ الصور والملفات عشان يفتح أسرع.
// الصفحة نفسها وملفات النسخة بتيجي من النت الأول (عشان آخر تحديث يوصل)، والصور والخطوط من المحفوظ وبتتجدد في الخلفية.
// الأصوات (طلبات Range) بتعدّي للنت على طول.
const RT = 'siraj-rt-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== RT) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return;
  const fresh = r.mode === 'navigate' || /\.(json|html)$/.test(u.pathname) || u.pathname.endsWith('/');
  if (fresh) {
    e.respondWith(fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(RT).then((ca) => ca.put(r, c)); } return res; }).catch(() => caches.match(r).then((m) => m || caches.match('./'))));
    return;
  }
  if (/\.(mp3|m4a|ogg|wav)$/.test(u.pathname)) return;
  e.respondWith(caches.open(RT).then(async (ca) => {
    const hit = await ca.match(r);
    const net = fetch(r).then((res) => { if (res.ok && res.type === 'basic') ca.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
