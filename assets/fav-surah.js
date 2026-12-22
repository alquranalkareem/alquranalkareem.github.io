/* نجمة المفضلة جنب عنوان السورة الكبير في الهيدر (بعد الموجة) */
(function () {
  'use strict';
  if (!/surah-\d+\.html$/.test(location.pathname)) return;
  function go() {
    var n = (location.pathname.match(/surah-(\d+)\.html/) || [])[1];
    if (!n) return;
    /* شيل نجمة الهيدر (اللينك القديم للمفضلة) — النجمة بقت جنب العنوان */
    var hd = document.querySelector('.acts .favic');
    if (hd && hd.parentNode) hd.parentNode.removeChild(hd);
    if (document.getElementById('favSurah')) return;
    var wrap = document.querySelector('.phdr .wrap');
    if (!wrap) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'favSurah';
    b.className = 'favstar herofav';
    b.setAttribute('data-fav-kind', 'surah');
    b.setAttribute('data-fav-id', n);
    b.setAttribute('data-fav-title', 'سورة ' + (document.querySelector('.crumb b') ? document.querySelector('.crumb b').textContent.trim() : n));
    b.setAttribute('data-fav-href', 'surah-' + n + '.html');
    b.setAttribute('aria-label', 'إضافة إلى المفضلة');
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('title', 'إضافة إلى المفضلة');
    b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.8z"/></svg><span class="favlbl vh">أضف للمفضلة</span>';
    /* النجمة جنب اسم السورة جوه شريط العنوان: نقيس آخر حبر في صف العنوان ونحطها بعده */
    var band = document.querySelector('.pdbanner.sbanner') || document.querySelector('.pdbanner');
    if (band) { band.appendChild(b); } else { wrap.appendChild(b); }
    var st = document.createElement('style');
    st.textContent = '.pdbanner.sbanner{position:relative}'
      + '.herofav{position:absolute;left:auto;right:6px;top:48%;transform:translateY(-50%);display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;padding:0;border:1px solid rgba(200,162,74,.85);background:rgba(255,253,248,.94);color:#B08A33;border-radius:50%;cursor:pointer;z-index:3}'
      + '.herofav svg{display:block}'
      + '.herofav.on{background:#C8A24A;border-color:#C8A24A;color:#FFFDF8}'
      + '.herofav.on svg path{fill:currentColor}'
      + '.herofav:focus-visible{outline:2px solid #C8A24A;outline-offset:2px}'
      + '@media(max-width:420px){.herofav{width:24px;height:24px}.herofav svg{width:15px;height:15px}}';
    document.head.appendChild(st);
    var STAR_W = function () { return b.offsetWidth || 26; };
    function inkRight(img) {
      try {
        var iw = img.naturalWidth, ih = img.naturalHeight;
        if (!iw || !ih) return -1;
        var cv = document.createElement('canvas');
        cv.width = iw; cv.height = ih;
        var cx = cv.getContext('2d');
        cx.drawImage(img, 0, 0, iw, ih);
        var y0 = Math.round(ih * 0.26), rows = Math.round(ih * 0.46);
        var d = cx.getImageData(0, y0, iw, rows).data;
        for (var x = iw - 1; x >= 0; x--) {
          var hits = 0;
          for (var y = 0; y < rows; y++) {
            var i = ((y * iw) + x) * 4;
            if (d[i] + d[i + 1] + d[i + 2] < 555) { hits++; if (hits >= 4) break; }
          }
          if (hits >= 4) return x;
        }
      } catch (e) { return -1; }
      return -1;
    }
    function place() {
      var img = band && band.querySelector('img');
      if (!band || !img || !img.naturalWidth) return;
      var bw = band.clientWidth, sw = STAR_W();
      var r = inkRight(img);
      var left = -1;
      if (r > 0) {
        var ratio = bw / img.naturalWidth;
        left = Math.round(r * ratio + 8);
      }
      var maxLeft = bw - sw - 6;
      if (left < 0) left = maxLeft;
      if (left > maxLeft) left = maxLeft;
      if (left < 6) left = 6;
      b.style.left = left + 'px';
      b.style.right = 'auto';
    }
    function ready() {
      var img = band && band.querySelector('img');
      if (!img) return;
      if (img.complete) place(); else img.addEventListener('load', place);
    }
    ready();
    var t = 0;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(place, 120); });
    setTimeout(place, 400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
  window.addEventListener('load', go);
})();
