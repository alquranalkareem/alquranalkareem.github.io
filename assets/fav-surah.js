/* نجمه المفضلة جنب اسم السورة في صفحة السورة */
(function () {
  'use strict';
  if (!/surah-\d+\.html$/.test(location.pathname)) return;
  function go() {
    if (document.getElementById('favSurah')) return;
    var n = (location.pathname.match(/surah-(\d+)\.html/) || [])[1];
    if (!n) return;
    var nm = document.getElementById('curSurah');
    if (!nm || !nm.parentNode) return;
    var title = nm.textContent.trim() || ('سورة ' + n);
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'favSurah';
    b.className = 'favstar';
    b.setAttribute('data-fav-kind', 'surah');
    b.setAttribute('data-fav-id', n);
    b.setAttribute('data-fav-title', title);
    b.setAttribute('data-fav-href', 'surah-' + n + '.html');
    b.setAttribute('aria-label', 'إضافة إلى المفضلة');
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('title', 'إضافة إلى المفضلة');
    b.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.8z"/></svg><span class="favlbl vh">أضف للمفضلة</span>';
    var row = document.createElement('span');
    row.className = 'sqnamerow';
    nm.parentNode.insertBefore(row, nm);
    row.appendChild(b);
    row.appendChild(nm);
    var st = document.createElement('style');
    st.textContent = '.sqnamerow{display:flex;align-items:center;gap:12px;max-width:100%;min-width:0}'+'body.rc1 .sqnamerow b{display:inline-block;margin:0}'
      + '.favstar{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;margin:2px 0 0;padding:0;border:1px solid rgba(200,162,74,.75);background:rgba(255,255,255,.06);color:#E7CE8E;border-radius:50%;cursor:pointer;flex:0 0 auto;transition:background .15s,color .15s}'
      + '.favstar svg{display:block}'
      + '.favstar.on{background:#C8A24A;border-color:#C8A24A;color:#0B4A34}'
      + '.favstar.on svg path{fill:currentColor}'
      + '.favstar:focus-visible{outline:2px solid #E7CE8E;outline-offset:2px}';
    document.head.appendChild(st);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
  window.addEventListener('load', go);
})();
