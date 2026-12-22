/* تقسيم صفحة السورة على صفحات المصحف (٦٠٤) — كل صفحة زي المطبوع، مع السابق/التالي وحفظ المكان */
(function () {
  'use strict';
  var m = location.pathname.match(/surah-(\d+)\.html$/);
  if (!m) return;
  var SN = +m[1];
  var KEY = 'qk.pg.' + SN;
  var qtext = document.getElementById('qtext');
  if (!qtext) return;

  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }

  function build(pages) {
    var ayahs = [].slice.call(qtext.querySelectorAll('.sqay'));
    if (!ayahs.length || !pages || pages.length !== ayahs.length) return;
    // تجميع الآيات حسب رقم الصفحة
    var order = [], byPage = {};
    ayahs.forEach(function (el, i) {
      var p = pages[i];
      if (!byPage[p]) { byPage[p] = []; order.push(p); }
      byPage[p].push(el);
    });
    order.sort(function (a, b) { return a - b; });

    // واجهة التنقل
    var nav = document.createElement('div');
    nav.className = 'sqpgnav';
    nav.innerHTML = '<button type="button" class="sqpgbtn prev" aria-label="الصفحة السابقة">‹ السابقة</button>'
      + '<span class="sqpgind"></span>'
      + '<button type="button" class="sqpgbtn next" aria-label="الصفحة التالية">التالية ›</button>';
    var style = document.createElement('style');
    style.textContent = '.sqpgnav{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:14px 0 4px;font-family:inherit}'
      + '.sqpgbtn{flex:0 0 auto;background:#14563D;color:#FBF3DF;border:0;border-radius:22px;padding:9px 16px;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer}'
      + '.sqpgbtn[disabled]{opacity:.38;cursor:default}'
      + '.sqpgind{flex:1;text-align:center;font-size:12.5px;color:#6B7A6E;font-weight:600}'
      + '.sqbasm.pghide{display:none}';
    document.head.appendChild(style);
    qtext.parentNode.insertBefore(nav, qtext);
    var nav2 = nav.cloneNode(true);
    qtext.parentNode.insertBefore(nav2, qtext.nextSibling);
    var inds = [nav.querySelector('.sqpgind'), nav2.querySelector('.sqpgind')];
    var basm = document.querySelector('.sqbasm');

    var cur = 0;
    var fromUrl = (location.search.match(/[?&]page=(\d+)/) || [])[1];
    if (fromUrl) {
      var idx = order.indexOf(+fromUrl);
      if (idx >= 0) cur = idx;
    } else {
      var saved = 0;
      try { saved = +(localStorage.getItem(KEY) || 0); } catch (e) { saved = 0; }
      var i2 = order.indexOf(saved);
      if (i2 >= 0) cur = i2;
    }

    function paint() {
      var p = order[cur];
      ayahs.forEach(function (el) { el.style.display = 'none'; });
      byPage[p].forEach(function (el) { el.style.display = ''; });
      var txt = 'صفحة ' + ar(cur + 1) + ' من ' + ar(order.length) + ' · مصحف ص ' + ar(p);
      inds.forEach(function (x) { if (x) x.textContent = txt; });
      [nav, nav2].forEach(function (n) {
        var pv = n.querySelector('.prev'), nx = n.querySelector('.next');
        pv.disabled = cur === 0;
        nx.disabled = cur === order.length - 1;
      });
      if (basm) basm.classList.toggle('pghide', cur !== 0);
      try { localStorage.setItem(KEY, String(p)); } catch (e) { }
    }
    function go(d) {
      var n = cur + d;
      if (n < 0 || n >= order.length) return;
      cur = n;
      paint();
      var top = nav.getBoundingClientRect().top + window.pageYOffset - 12;
      window.scrollTo({ top: top, behavior: 'auto' });
    }
    [nav, nav2].forEach(function (n) {
      n.querySelector('.prev').addEventListener('click', function () { go(-1); });
      n.querySelector('.next').addEventListener('click', function () { go(1); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key === 'ArrowLeft') go(1);
      if (e.key === 'ArrowRight') go(-1);
    });
    paint();
    window.__sqPage = { go: go, cur: function () { return order[cur]; }, total: order.length };
  }

  var cached = null;
  try { cached = JSON.parse(sessionStorage.getItem('qk.pages.map') || 'null'); } catch (e) { cached = null; }
  function ready(map) {
    if (!map || !map[String(SN)]) return;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { build(map[String(SN)]); });
    else build(map[String(SN)]);
  }
  if (cached) { ready(cached); return; }
  fetch('assets/qpages.json', { credentials: 'same-origin' })
    .then(function (r) { return r.json(); })
    .then(function (map) {
      try { sessionStorage.setItem('qk.pages.map', JSON.stringify(map)); } catch (e) { }
      ready(map);
    })
    .catch(function () { });
})();
