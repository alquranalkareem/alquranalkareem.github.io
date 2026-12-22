/* كروت الأجزاء والسور والقرّاء: الضغط على أي مكان في الكارت يفتح نفس اللينك */
(function () {
  'use strict';
  var SEL = '.jcard, .scard2, .scard, .rcard, .rcbook-card';
  function wire() {
    var cards = document.querySelectorAll(SEL);
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (c.dataset.tileLink === '1') continue;
      if (c.tagName === 'A') continue;
      var a = c.querySelector('a[href]');
      if (!a) continue;
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#') continue;
      c.dataset.tileLink = '1';
      c.dataset.tileHref = href;
      c.style.cursor = 'pointer';
      if (!c.hasAttribute('role')) c.setAttribute('role', 'link');
      if (!c.hasAttribute('tabindex')) c.setAttribute('tabindex', '0');
      c.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('a, button, input, select')) return;
        location.href = this.dataset.tileHref;
      });
      c.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        location.href = this.dataset.tileHref;
      });
    }
  }
  function wireAll() { wire(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireAll);
  else wireAll();
  window.addEventListener('load', wireAll);
  /* الكروت بتترسم بالجافاسكربت في بعض الصفحات */
  [200, 600, 1200, 2500, 4000].forEach(function (t) { setTimeout(wireAll, t); });
  if (window.MutationObserver) {
    var pending = null;
    new MutationObserver(function () {
      if (pending) return;
      pending = setTimeout(function () { pending = null; wireAll(); }, 250);
    }).observe(document.documentElement, { childList: true, subtree: true });
  }
})();
