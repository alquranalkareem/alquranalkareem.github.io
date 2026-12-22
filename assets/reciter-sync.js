/* يزامن القارئ المختار بين صفحة القرّاء وصفحة التفسير.
   الاختيار محفوظ في localStorage['qrec'] بنفس اللي بيقراه مشغّل الآية في التفسير. */
(function () {
  var KEY = 'qrec';
  var AY = window.AYAH_REC || {};
  function idOfCard(c) {
    var a = c.querySelector('a[href*="reciter-"]');
    if (!a) return null;
    var m = (a.getAttribute('href').match(/reciter-(\d+)\.html/)||a.getAttribute('href').match(/id=(\d+)/));
    return m ? m[1] : null;
  }
  function mark() {
    var id = null;
    try { id = window.localStorage.getItem(KEY); } catch (e) {}
    var cards = document.querySelectorAll('article.rcc');
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i], on = !!(id && idOfCard(c) === id);
      c.classList.toggle('rcc-on', on);
      var chip = c.querySelector('.rcc-chip');
      if (on && !chip) {
        chip = document.createElement('span');
        chip.className = 'rcc-chip';
        chip.textContent = 'مختار';
        c.appendChild(chip);
      } else if (!on && chip) {
        chip.parentNode.removeChild(chip);
      }
    }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.rcplay') : null;
    if (!b) return;
    var c = b.closest('article.rcc');
    if (!c) return;
    var id = idOfCard(c);
    if (!id || !AY[id]) return; /* مفيش تسجيل آية-آية لهذا القارئ */
    try { window.localStorage.setItem(KEY, id); } catch (err) {}
    mark();
  });
  window.addEventListener('storage', function (e) { if (e.key === KEY) mark(); });
  /* صفحة القرّاء بتعرض ١٢ كارت الأول و«عرض المزيد» بتزوّد — نفتح لحد ما الكارت المختار يبان */
  function reveal() {
    var more = document.getElementById('more'), i = 0;
    while (i < 40) {
      var c = document.querySelector('article.rcc.rcc-on');
      if (!c || c.offsetParent !== null) return;
      if (!more || more.offsetParent === null) return;
      more.click(); mark(); i++;
    }
  }
  mark();
  reveal();
})();
