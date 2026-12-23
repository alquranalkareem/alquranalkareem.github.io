/* مساعد حفظ «المصحف كاملًا في ملف MP3 واحد» على القرص من غير ما الملف يتجمّع في ذاكرة التاب.
   الصفحة بتبعت للـworker ده stream + اسم الملف، والـworker بيردّ على تنزيل
   assets/__merge_dl/<id> بالـstream نفسه، فالمتصفح بيحفظ الملف أول بأول.
   مفيش اعتراض لأي طلب تاني على الموقع: أي URL غير assets/__merge_dl/ بيمرّ عادي. */
var MERGE_PENDING = {};
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('message', function (e) {
  var d = e.data || {};
  if (d.type !== 'merge-stream' || !d.id || !d.stream) return;
  MERGE_PENDING[d.id] = { stream: d.stream, filename: d.filename || 'quran.mp3' };
  if (e.ports && e.ports[0]) e.ports[0].postMessage({ ok: true });
});
self.addEventListener('fetch', function (e) {
  var u;
  try { u = new URL(e.request.url); } catch (err) { return; }
  if (u.origin !== self.location.origin) return;
  if (u.pathname.indexOf('/assets/__merge_dl/') !== 0) return;
  var rest = u.pathname.slice('/assets/__merge_dl/'.length).split('/');
  var id = rest[0], p = MERGE_PENDING[id];
  if (!p) return;
  delete MERGE_PENDING[id];
  var fname = p.filename;
  if (rest[1]) { try { fname = decodeURIComponent(rest[1]) || fname; } catch (err) {} }
  var ascii = fname.replace(/[^A-Za-z0-9._-]/g, '').replace(/^[_.-]+/, '');
  if (!/^[A-Za-z0-9].*\.mp3$/i.test(ascii)) ascii = 'quran_full.mp3';
  var disp = 'attachment; filename="' + ascii + '"; filename*=UTF-8\'\'' + encodeURIComponent(fname);
  e.respondWith(new Response(p.stream, {
    headers: {
      'Content-Type': 'audio/mpeg',
      'Content-Disposition': disp,
      'Cache-Control': 'no-store'
    }
  }));
});
