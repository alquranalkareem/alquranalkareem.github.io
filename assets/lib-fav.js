/* قسم المفضلة في صفحة «مكتبتي وختمتي» — بيقرا fav من نفس مخزن qk.v1 */
(function () {
  'use strict';
  function readFavs() {
    try {
      var o = JSON.parse(localStorage.getItem('qk.v1') || '{}');
      return Array.isArray(o.fav) ? o.fav : [];
    } catch (e) { return []; }
  }
  var KIND = { surah: 'سورة', reciter: 'قارئ', adhkar: 'ذكر', juz: 'جزء', tila: 'تلاوة', page: 'صفحة' };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function render() {
    var host = document.getElementById('qkFavSec');
    if (!host) return;
    var favs = readFavs();
    var body = host.querySelector('.qkfavlist');
    if (!body) return;
    if (!favs.length) {
      body.innerHTML = '<div class="qkfavempty">مفيش حاجة في المفضلة لسه. دوس على النجمة في أي سورة أو قارئ وهتلاقيها هنا.</div>';
      var c0 = host.querySelector('.qkfavcnt');
      if (c0) c0.textContent = '٠';
      return;
    }
    var html = favs.slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); }).map(function (f) {
      var href = f.h || '#';
      var kind = KIND[f.k] || 'عنصر';
      var title = f.t || (kind + ' ' + f.id);
      if (title.indexOf(kind + ' ') === 0) title = title.slice(kind.length + 1);
      return '<a class="qkfavitem" href="' + esc(href) + '">'
        + '<span class="qkfavkind">' + esc(kind) + '</span>'
        + '<b>' + esc(title) + '</b>'
        + '<span class="qkfavdel" role="button" tabindex="0" data-k="' + esc(f.k) + '" data-id="' + esc(f.id) + '" aria-label="إزالة من المفضلة">×</span>'
        + '</a>';
    }).join('');
    body.innerHTML = html;
    var c = host.querySelector('.qkfavcnt');
    if (c) c.textContent = String(favs.length).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
    body.querySelectorAll('.qkfavdel').forEach(function (x) {
      x.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var k = x.getAttribute('data-k'), id = x.getAttribute('data-id');
        if (window.QK && QK.toggleFav) QK.toggleFav(k, id, '', '');
        else {
          try {
            var o = JSON.parse(localStorage.getItem('qk.v1') || '{}');
            o.fav = (o.fav || []).filter(function (f) { return !(f.k === k && String(f.id) === String(id)); });
            localStorage.setItem('qk.v1', JSON.stringify(o));
          } catch (err) { }
        }
        render();
      });
    });
  }
  function mount() {
    if (document.getElementById('qkFavSec')) { render(); return; }
    var anchor = document.querySelector('.wrap') || document.body;
    var sec = document.createElement('section');
    sec.id = 'qkFavSec';
    sec.className = 'qkfavsec';
    sec.innerHTML = '<div class="wrap"><h2 class="qkfavh">المفضلة <span class="qkfavcnt">٠</span></h2><div class="qkfavlist"></div></div>';
    anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
  window.addEventListener('load', render);
  window.addEventListener('storage', function (e) { if (e.key === 'qk.v1') render(); });
})();
