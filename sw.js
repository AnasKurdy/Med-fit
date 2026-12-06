/* Med Fit — Service Worker (إشعارات الجوال فقط، بدون تخزين مؤقت للملفات) */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; }
  catch (_) { d = { body: event.data ? event.data.text() : "" }; }
  const opts = {
    body: d.body || "",
    icon: "icon-512.png",
    badge: "apple-touch-icon.png",
    dir: "rtl",
    lang: "ar",
    data: { url: d.url || "./", pid: d.pid || "" },
  };
  if (d.tag) opts.tag = d.tag;   // نفس الإشعار المحدّث يستبدل القديم بدل التكرار
  event.waitUntil(self.registration.showNotification(d.title || "Med Fit", opts));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const raw = (event.notification.data && event.notification.data.url) || "./";
  const u = new URL(raw, self.registration.scope);
  u.searchParams.set("nt", "1");   // يفتح قائمة الإشعارات مباشرة
  event.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of list) {
      if (c.url.startsWith(self.registration.scope)) {
        try { await c.focus(); } catch (_) {}
        c.postMessage({ type: "medfit-open-notifs" });
        return;
      }
    }
    return self.clients.openWindow(u.href);
  })());
});
