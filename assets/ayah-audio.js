/* ===== تشغيل آية-بآية في صفحة السورة =====
   اختيار آية = تظليل + تشغيل ملف الآية نفسها من الصفر، وانتقال تلقائي للآية اللي بعدها
   داخل نفس صفحة المصحف، ووقوف بعد آخر آية ظاهرة على الصفحة.
   المصدر: everyayah.com/data/<folder>/<SSS><AAA>.mp3 — كل قارئ في AYAH_SRC متأكد بثلاث آيات حقيقية.
   القارئ اللي مالوش مجموعة آية-بآية: بيشتغل السورة كاملة، والصفحة بتقولها بصراحة. */
(function () {
  'use strict';
  var m = location.pathname.match(/surah-(\d+)\.html$/);
  if (!m) return;
  var SN = +m[1];
  var MAP = window.AYAH_SRC || {};
  var au = document.getElementById('au') || document.querySelector('audio');
  var qtext = document.getElementById('qtext');
  if (!au || !qtext) return;

  var BASE = 'https://everyayah.com/data/';
  function pad3(n) { n = String(n); while (n.length < 3) n = '0' + n; return n; }
  function urlFor(folder, ayah) { return BASE + folder + '/' + pad3(SN) + pad3(ayah) + '.mp3'; }

  /* القارئ المختار: من #recSel (اسم) ← id من REC_QID */
  function norm(t) {
    return String(t || '')
      .replace(/[\u064B-\u0652\u0670]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/^(الشيخ|شيخ)\s*/, '')
      .replace(/\s+/g, '').trim();
  }
  function curId() {
    var sel = document.getElementById('recSel');
    var qid = window.REC_QID || {};
    if (sel && sel.options && sel.selectedIndex >= 0) {
      var o = sel.options[sel.selectedIndex];
      var t = (o.textContent || '').split('—')[0];
      var id = qid[norm(t)] || (o.value && /^\d+$/.test(o.value) ? o.value : '');
      if (id) return String(id);
    }
    try {
      var saved = localStorage.getItem('qrec') || localStorage.getItem('qk.rec') || '';
      if (saved && /^\d+$/.test(saved)) return saved;
    } catch (e) { }
    return '';
  }
  function folder() { var id = curId(); return (id && MAP[id]) || ''; }

  /* سطر التنبيه للقارئ اللي مالوش آية-بآية */
  function notice(on) {
    var el = document.getElementById('ayAyahNote');
    if (!on) { if (el) el.hidden = true; return; }
    if (!el) {
      el = document.createElement('div');
      el.id = 'ayAyahNote';
      el.setAttribute('role', 'status');
      el.style.cssText = 'margin:10px auto 0;max-width:760px;padding:9px 13px;border-radius:10px;'
        + 'background:#FFF6E3;border:1px solid #E3CB92;color:#6B5320;font-family:inherit;font-size:12.5px;line-height:1.8;text-align:center';
      var host = document.querySelector('.pplayer') || qtext;
      if (host && host.parentNode) host.parentNode.insertBefore(el, host);
    }
    el.hidden = false;
    el.textContent = 'القارئ ده مالوش تشغيل آية-بآية — بيتشغّل السورة كاملة.';
  }

  function visibleAyahs() {
    return [].slice.call(qtext.querySelectorAll('.sqay')).filter(function (a) {
      return a.style.display !== 'none' && a.getClientRects().length;
    });
  }
  function setTitle(ayah) {
    var t = document.getElementById('dpTitle'), s = document.getElementById('dpSub');
    var txt = 'الآية ' + String(ayah).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
    window.__ayTitle = txt;              /* dock.js بيعرضه طالما الملف من everyayah */
    if (t) t.textContent = txt;
    if (s) s.textContent = 'رواية حفص عن عاصم';
  }

  var playing = -1;
  function playAyah(a) {
    if (!a) return;
    var f = folder();
    if (!f) { notice(true); return; }
    notice(false);
    var n = +a.getAttribute('data-a') || 0;
    playing = n;
    var list = visibleAyahs();
    list.forEach(function (x) { x.classList.toggle('sel', x === a); });
    setTitle(n);
    try { au.pause(); } catch (e) { }
    au.setAttribute('src', urlFor(f, n));
    try { au.load(); } catch (e) { }
    var p = au.play();
    if (p && p.catch) p.catch(function () { });
    window.__ayAyah = { ayah: n, folder: f, src: au.getAttribute('src') };
  }

  function next() {
    var list = visibleAyahs();
    var i = -1;
    for (var k = 0; k < list.length; k++) { if (+list[k].getAttribute('data-a') === playing) { i = k; break; } }
    if (i < 0) return;
    if (i + 1 >= list.length) {
      /* آخر آية ظاهرة على الصفحة: وقف هنا. الصفحة نفسها عندها مستمع ended
         بينقل لملف السورة اللي بعدها، فبنرجّع المصدر بعد ما بيشتغل ونوقف الصوت. */
      var stopA = playing, stopF = folder();
      playing = -1;
      window.__ayStopped = stopA;
      setTimeout(function () {
        try { au.pause(); } catch (e) { }
        if (stopF && stopA > 0) {
          au.setAttribute('src', urlFor(stopF, stopA));
          try { au.load(); } catch (e) { }
        }
      }, 0);
      return;
    }
    playAyah(list[i + 1]);
  }

  au.addEventListener('ended', function () { if (playing > 0) next(); });

  /* الضغط بين سطرين جوّه آية طويلة بيقع على الفقرة نفسها مش على الآية،
     فبنحدّد الآية من موضع المؤشر (caret) بدل ما الضغطة تضيع. */
  function ayahFromPoint(x, y) {
    var node = null;
    try {
      if (document.caretPositionFromPoint) { var p = document.caretPositionFromPoint(x, y); if (p) node = p.offsetNode; }
      else if (document.caretRangeFromPoint) { var r = document.caretRangeFromPoint(x, y); if (r) node = r.startContainer; }
    } catch (e) { }
    if (!node) return null;
    var el = node.nodeType === 1 ? node : node.parentElement;
    return el && el.closest ? el.closest('.sqay') : null;
  }

  qtext.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('.sqay') : null;
    if (!a) a = ayahFromPoint(e.clientX, e.clientY);
    if (!a) return;
    setTimeout(function () { playAyah(a); }, 0);
  }, false);

  /* أول تحميل: لو القارئ المحفوظ مالوش آية-بآية، قولها بصراحة */
  function checkSaved() {
    if (!curId()) return;
    if (!folder()) notice(true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', checkSaved);
  else checkSaved();
  window.__ayAyahTest = function (ayah) {
    var list = visibleAyahs();
    var a = list.filter(function (x) { return +x.getAttribute('data-a') === ayah; })[0] || list[0];
    if (a) a.click();
    return a ? +a.getAttribute('data-a') : 0;
  };
})();
