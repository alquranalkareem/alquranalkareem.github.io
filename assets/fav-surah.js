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
    /* النجمة جوه شريط عنوان السورة في البانر، على أقصى الشمال بمحاذاة سطر العنوان */
    var band = document.querySelector('.pdbanner.sbanner') || document.querySelector('.pdbanner');
    if (band) { band.appendChild(b); } else { wrap.appendChild(b); }
    var st = document.createElement('style');
    st.textContent = '.phdr .wrap{position:relative}'
      + '.herofav{position:absolute;left:7px;top:45%;transform:translateY(-50%);display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;padding:0;border:1px solid rgba(200,162,74,.85);background:rgba(255,253,248,.94);color:#B08A33;border-radius:50%;cursor:pointer;z-index:3}'
      + '.herofav svg{display:block}'
      + '.herofav.on{background:#C8A24A;border-color:#C8A24A;color:#FFFDF8}'
      + '.herofav.on svg path{fill:currentColor}'
      + '.herofav:focus-visible{outline:2px solid #C8A24A;outline-offset:2px}'
      + '@media(max-width:420px){.herofav{width:26px;height:26px;left:6px}}'
      + '.pdbanner.sbanner{position:relative}';
    document.head.appendChild(st);
    function place() {
      if (band) return; /* الموضع في البانر بنسبة مئوية، مفيش حسابات */
      var orn = wrap.querySelector('.orn');
      if (!orn) return;
      var top = orn.offsetTop + (orn.offsetHeight - b.offsetHeight) / 2;
      b.style.top = Math.max(0, Math.round(top)) + 'px';
    }
    place();
    window.addEventListener('resize', place);
    setTimeout(place, 300);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
  window.addEventListener('load', go);
})();
