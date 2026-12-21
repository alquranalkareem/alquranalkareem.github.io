/* روابط القرّاء جوه الكروت: اللينك بيفتح صفحة القارئ، وما بيشغّلش الكارت اللي حواليه */
(function () {
  function linkOf(t) { return (t && t.closest) ? t.closest('a[href^="reciter.html?id="]') : null; }
  document.addEventListener('click', function (e) {
    if (linkOf(e.target)) e.stopPropagation();
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && linkOf(e.target)) e.stopPropagation();
  }, true);
})();
