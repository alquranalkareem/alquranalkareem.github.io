/* أيقونة البحث في الشريط العلوي: تفتح صفحة البحث في كل الصفحات */
(function () {
  'use strict';
  function isSearchIcon(el) {
    var svg = el.querySelector('svg');
    if (!svg) return false;
    return !!svg.querySelector('circle[cx="11"][cy="11"][r="7"]');
  }
  function wire() {
    var list = document.querySelectorAll('.topbar .ico, .iconbtn, .hdr .ico, .hdrico');
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (el.dataset.hdrSearch === '1') continue;
      if (el.tagName === 'A') continue;
      if (!isSearchIcon(el)) continue;
      el.dataset.hdrSearch = '1';
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', 'البحث في الموقع');
      el.style.cursor = 'pointer';
      el.addEventListener('click', function (e) {
        e.preventDefault();
        if (/search\.html/.test(location.pathname)) {
          var inp = document.getElementById('sq');
          if (inp) { inp.focus(); inp.scrollIntoView({ block: 'center' }); return; }
        }
        location.href = 'search.html';
      });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); }
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();
})();
