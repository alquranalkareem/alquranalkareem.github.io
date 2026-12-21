/* اختيار قارئ الآية — القايمة بتتقرأ من بيانات الموقع نفسها:
   window.REC_ORDER (ترتيب صفحة القرّاء) + window.QDATA (الأسماء والروايات)
   + window.AYAH_REC (فولدرات تسجيل الآية على everyayah) + window.REC_PHOTOS (صور الموقع).
   مفيش أي قايمة قرّاء مكتوبة هنا. */
(function () {
  var KEY = 'qrec';
  var D = (window.QDATA && window.QDATA.r) || null;
  var ORDER = window.REC_ORDER || [];
  var AY = window.AYAH_REC || {};
  var PH = window.REC_PHOTOS || {};
  var COVER = window.REC_COVER || 'photos/ms/cov-green-card.png';
  if (!D || !ORDER.length) return;

  var ALL = [], BY = {};
  for (var i = 0; i < ORDER.length; i++) {
    var id = ORDER[i], r = D[id];
    if (!r) continue;
    var m = (r.m && r.m[0]) || {};
    var o = { id: id, name: r.n || '', rw: m.r || '', ty: m.t || '',
              f: AY[id] || '', img: PH[id] || 'assets/rec-ph.png', ayah: !!AY[id] };
    ALL.push(o); BY[id] = o;
  }
  window.RECITERS = ALL;

  function pad(n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; }
  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); });
  }
  function current() {
    var id = null;
    try { id = window.localStorage.getItem(KEY); } catch (e) {}
    if (BY[id] && BY[id].ayah) return BY[id];
    return BY['123'] || ALL[0];
  }
  window.reciterCurrent = current;
  window.reciterName = function () { return current().name; };
  window.reciterUrl = function (s, a) {
    var c = current();
    if (!c.f) return '';
    return 'https://everyayah.com/data/' + c.f + '/' + pad(s, 3) + pad(a, 3) + '.mp3';
  };
  window.reciterSet = function (id) {
    var r = BY[id];
    if (!r || !r.ayah) return;
    try { window.localStorage.setItem(KEY, id); } catch (e) {}
    paint(r);
    document.dispatchEvent(new CustomEvent('reciterchange', { detail: r }));
  };

  /* ---------- بحث عربي: يتجاهل التشكيل والهمزات والمسافات الزيادة ---------- */
  function norm(t) {
    return String(t || '')
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/\s+/g, ' ').trim();
  }
  function squash(t) { return norm(t).replace(/\s+/g, ''); }
  function hit(name, q) {
    if (!q) return true;
    var n1 = norm(name), q1 = norm(q);
    if (n1.indexOf(q1) >= 0) return true;
    return squash(n1).indexOf(squash(q1)) >= 0;
  }

  /* ---------- الشكل جنب زر الاستماع ---------- */
  var host = document.getElementById('actListen');
  if (!host) return;

  var box = document.createElement('div');
  box.className = 'recpick';
  box.innerHTML =
    '<span class="rec-av"><img alt="" src="" width="40" height="40"></span>' +
    '<span class="rec-nm"></span>' +
    '<button type="button" class="rec-chg">تغيير</button>';
  host.parentNode.insertBefore(box, host.nextSibling);

  var sheet = document.createElement('div');
  sheet.className = 'recsheet';
  sheet.hidden = true;
  sheet.innerHTML =
    '<div class="recsheet-bg"></div>' +
    '<div class="recsheet-in" role="dialog" aria-modal="true" aria-label="اختيار القارئ">' +
      '<div class="recsheet-h"><b>اختر القارئ</b>' +
        '<button type="button" class="recsheet-x" aria-label="إغلاق">&times;</button></div>' +
      '<div class="recsheet-s"><input type="search" class="recsearch" placeholder="ابحث باسم القارئ…" aria-label="بحث في القرّاء" autocomplete="off"></div>' +
      '<div class="recsheet-list" role="radiogroup"></div>' +
      '<div class="recsheet-f"></div>' +
    '</div>';
  document.body.appendChild(sheet);

  var avImg = box.querySelector('.rec-av img');
  var nm = box.querySelector('.rec-nm');
  var listEl = sheet.querySelector('.recsheet-list');
  var searchEl = sheet.querySelector('.recsearch');
  var footEl = sheet.querySelector('.recsheet-f');
  var sheetIn = sheet.querySelector('.recsheet-in');

  function face(r, cls) {
    return '<span class="' + cls + '"><img src="' + r.img + '" alt="" loading="lazy" width="40" height="40"></span>';
  }

  function paint(r) {
    avImg.src = r.img;
    nm.textContent = r.name;
    var rows = listEl.children;
    for (var i = 0; i < rows.length; i++) {
      var on = rows[i].getAttribute('data-id') === r.id;
      rows[i].classList.toggle('on', on);
      if (rows[i].getAttribute('role') === 'radio') rows[i].setAttribute('aria-checked', on ? 'true' : 'false');
    }
  }

  var playable = 0;
  for (var j = 0; j < ALL.length; j++) if (ALL[j].ayah) playable++;

  function rowHtml(r) {
    var sub = [r.ty, r.rw].filter(Boolean).join(' · ');
    var body = face(r, 'recrow-av') +
      '<span class="recrow-tx"><span class="recrow-nm">' + r.name + '</span>' +
      (sub ? '<span class="recrow-sb">' + sub + '</span>' : '') + '</span>';
    if (!r.ayah) {
      return '<div class="recrow off" data-id="' + r.id + '" aria-disabled="true">' + body +
        '<span class="recrow-tag">سورة كاملة</span></div>';
    }
    return '<button type="button" class="recrow" data-id="' + r.id + '" role="radio" aria-checked="false">' + body +
      '<svg class="recrow-ck" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>' +
      '</button>';
  }

  function build(q) {
    var h = '', n = 0;
    for (var i = 0; i < ALL.length; i++) {
      if (!hit(ALL[i].name, q)) continue;
      h += rowHtml(ALL[i]); n++;
    }
    listEl.innerHTML = h || '<div class="recnote">مفيش قارئ بالاسم ده</div>';
    listEl.scrollTop = 0;
    footEl.textContent = q
      ? ar(n) + ' نتيجة'
      : ar(playable) + ' قارئ عندهم تسجيل آية-آية · الباقي عندهم تسجيل السورة كاملة بس';
    paint(current());
  }

  listEl.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.recrow') : null;
    if (!b || b.classList.contains('off')) return;
    window.reciterSet(b.getAttribute('data-id'));
    close();
  });

  searchEl.addEventListener('input', function () { build(searchEl.value); });
  searchEl.addEventListener('search', function () { build(searchEl.value); });

  function open() {
    sheet.hidden = false;
    document.documentElement.classList.add('rec-open');
    searchEl.value = '';
    build('');
    sheetIn.classList.remove('scrolled');
    setTimeout(function () { searchEl.focus(); }, 60);
  }
  function close() { sheet.hidden = true; document.documentElement.classList.remove('rec-open'); }

  box.querySelector('.rec-chg').addEventListener('click', function (e) { e.stopPropagation(); open(); });
  sheet.querySelector('.recsheet-x').addEventListener('click', close);
  sheet.querySelector('.recsheet-bg').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) close(); });

  /* لو صورة فشلت، ارجع لكوفر الموقع بدل صورة مكسورة */
  document.addEventListener('error', function (e) {
    var img = e.target;
    if (img && img.tagName === 'IMG' && img.closest && img.closest('.rec-av') && img.src.indexOf(COVER) < 0) {
      img.src = COVER;
    }
  }, true);

  paint(current());
})();
