/* زرار المفضلة في صفحة السورة */
(function () {
  'use strict';
  if (!/surah-\d+\.html$/.test(location.pathname)) return;
  function go() {
    if (document.getElementById('favSurah')) return;
    var n = (location.pathname.match(/surah-(\d+)\.html/) || [])[1];
    if (!n) return;
    var nm = document.getElementById('curSurah');
    var title = nm && nm.textContent.trim() ? nm.textContent.trim() : ('سورة ' + n);
    var host = document.querySelector('.pplayer') || document.querySelector('.sqhead') || document.body;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'favSurah';
    b.className = 'favbtn favsurah';
    b.setAttribute('data-fav-kind', 'surah');
    b.setAttribute('data-fav-id', n);
    b.setAttribute('data-fav-title', title);
    b.setAttribute('data-fav-href', 'surah-' + n + '.html');
    b.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.8z"/></svg><span class="favlbl">أضف للمفضلة</span>';
    var st = document.createElement('style');
    st.textContent = '.favsurah{display:inline-flex;align-items:center;gap:6px;margin:10px 0 0;background:#FFFDF8;border:1px solid #E8D9B4;color:#14563D;border-radius:20px;padding:7px 13px;font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer}.favsurah.on{background:#14563D;color:#FBF3DF;border-color:#14563D}';
    document.head.appendChild(st);
    host.parentNode.insertBefore(b, host.nextSibling);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
  window.addEventListener('load', go);
})();
