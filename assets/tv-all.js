/* مكتبة التلاوات — فهرس مضغوط + رسم ٢٤ كارت بالصفحة + بحث مفهرس + ترقيم صفحات */
(function () {
  'use strict';
  var PAGE = 24;
  var grid = document.getElementById('tvAll');
  if (!grid) return;
  var pager = document.getElementById('tvPager');
  var allCnt = document.getElementById('allCnt');
  var allTotal = document.getElementById('allTotal');
  var qTop = document.getElementById('q'), rSel = document.getElementById('r'), sSel = document.getElementById('s');
  var qBox = document.getElementById('tvQ'), qClear = document.getElementById('tvQclear');

  var AR = '٠١٢٣٤٥٦٧٨٩';
  var ALPH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function nmv(v) {
    return String(v == null ? '' : v)
      .replace(/[\u0660-\u0669\u06F0-\u06F9]/g, function (c) {
        var i = AR.indexOf(c); if (i >= 0) return String(i);
        var j = '۰۱۲۳۴۵۶۷۸۹'.indexOf(c); return j >= 0 ? String(j) : c;
      })
      .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ئ/g, 'ي').replace(/ؤ/g, 'و')
      .replace(/ء/g, '').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim().replace(/^سوره\s*/, '');
  }

  var IDS = '', SUR = [], REC = [], SNORM = [], RNORM = [], SID = null, RID = null, ORDER = null, N = 0;
  var hits = [], page = 1, list = null;
  grid.innerHTML = '<div class="tvfail">جاري تحميل قائمة التلاوات…</div>';

  function fail(msg) {
    grid.innerHTML = '<div class="tvfail">' + (msg || 'تعذر تحميل قائمة التلاوات') + '</div>';
    if (pager) pager.innerHTML = '';
    if (allCnt) allCnt.textContent = ar(0);
  }

  function loadData() {
    var KEY = 'tv-index-v2', URL = 'assets/tv-index.json';
    function viaCache() {
      if (!window.caches) return Promise.reject(new Error('no cache'));
      return caches.open(KEY).then(function (c) { return c.match(URL); }).then(function (hit) {
        if (!hit) throw new Error('miss');
        return hit.json();
      });
    }
    function viaLS() {
      try {
        var t = localStorage.getItem('tv-index-v2');
        if (!t) throw new Error('no ls');
        return Promise.resolve(JSON.parse(t));
      } catch (e) { return Promise.reject(e); }
    }
    return fetch(URL, { credentials: 'same-origin' }).then(function (res) {
      if (!res.ok) throw new Error('http ' + res.status);
      return res.json().then(function (data) {
        try {
          if (window.caches) {
            caches.open(KEY).then(function (c) {
              c.put(URL, new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } }));
            }).catch(function () { });
          }
        } catch (e) { }
        try { localStorage.setItem('tv-index-v2', JSON.stringify(data)); } catch (e) { }
        return data;
      });
    }).catch(function () {
      return viaCache().catch(viaLS);
    });
  }

  function build(data) {
    SUR = data.s || []; REC = data.r || [];
    IDS = data.i || '';
    var q = data.q || '', c = data.c || '';
    N = Math.floor(IDS.length / 11);
    SID = new Uint8Array(N); RID = new Uint8Array(N);
    var i, a, b;
    for (i = 0; i < N; i++) {
      a = ALPH.indexOf(q.charAt(i * 2)) * 64 + ALPH.indexOf(q.charAt(i * 2 + 1));
      b = ALPH.indexOf(c.charAt(i * 2)) * 64 + ALPH.indexOf(c.charAt(i * 2 + 1));
      SID[i] = a; RID[i] = b;
    }
    SNORM = SUR.map(nmv); RNORM = REC.map(nmv);

    /* خلط ثابت: كل قارئ بياخد دوره — مفيش كارتين ورا بعض لنفس القارئ */
    var buckets = new Array(REC.length), k, j, out = new Uint32Array(N), ptr = new Uint32Array(REC.length), oi = 0;
    for (i = 0; i < N; i++) { var r = RID[i]; (buckets[r] || (buckets[r] = [])).push(i); }
    var moved = true;
    while (oi < N && moved) {
      moved = false;
      for (k = 0; k < buckets.length; k++) {
        var arr = buckets[k];
        if (arr && ptr[k] < arr.length) { out[oi++] = arr[ptr[k]++]; moved = true; }
      }
    }
    ORDER = out;
    /* التلاوات الكاملة (الطويلة) بتتقدّم أول القائمة الواحدة */
    var K = data.full || 0;
    if (K > 0 && K < N) {
      var front = [], rest = [];
      for (i = 0; i < N; i++) { if (ORDER[i] >= N - K) front.push(ORDER[i]); else rest.push(ORDER[i]); }
      ORDER = front.concat(rest);
    }

    var recs = REC.slice().sort(function (x, y) { return x.localeCompare(y, 'ar'); });
    var suws = SUR.slice().sort(function (x, y) { return x.localeCompare(y, 'ar'); });
    fillSel(rSel, recs, 'كل القرّاء');
    fillSel(sSel, suws, 'كل السور');
    list = null;
    applyFilter(true);
  }

  function fillSel(sel, items, first) {
    if (!sel) return;
    var cur = sel.value, html = '<option value="">' + first + '</option>';
    for (var i = 0; i < items.length; i++) html += '<option value="' + items[i].replace(/"/g, '&quot;') + '">' + items[i] + '</option>';
    sel.innerHTML = html;
    if (cur) { sel.value = cur; if (sel.value !== cur) sel.value = ''; }
  }

  function cardHTML(idx) {
    var id = IDS.substr(idx * 11, 11);
    var s = SUR[SID[idx]] || '', rc = REC[RID[idx]] || '';
    var t = 'سورة ' + s;
    return '<article class="tvc" data-r="' + rc + '" data-s="' + s + '" data-t="' + t + ' ' + rc + '">'
      + '<a class="tvthumb" role="button" tabindex="0" data-yt="' + id + '">'
      + '<img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="سورة ' + s + ' بصوت ' + rc + '" width="480" height="360" loading="lazy" decoding="async"'
      + ' onerror="this.onerror=null;this.src=\'assets/ph-video.svg\';this.classList.add(\'ph\');">'
      + '<span class="tvplay"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5.5l11 6.5-11 6.5z" fill="currentColor" stroke="none"/></svg></span></a>'
      + '<h3>' + t + '</h3>'
      + '<div class="tvmeta"><span class="tvdot"></span> ' + rc + '</div>'
      + '<button class="tva" type="button" data-open="' + id + '"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5.5l11 6.5-11 6.5z" fill="currentColor" stroke="none"/></svg> <span class="lbl">استمع</span></button>'
      + '</article>';
  }

  function pages() { return Math.max(1, Math.ceil(hits.length / PAGE)); }

  function windowPages(cur, total) {
    var out = [], i;
    if (total <= 9) { for (i = 1; i <= total; i++) out.push(i); return out; }
    out.push(1);
    var from = Math.max(2, cur - 2), to = Math.min(total - 1, cur + 2);
    if (from > 2) out.push('...');
    for (i = from; i <= to; i++) out.push(i);
    if (to < total - 1) out.push('...');
    out.push(total);
    return out;
  }

  function paintPager() {
    if (!pager) return;
    var total = pages(), html = '';
    html += '<button type="button" data-p="' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + ' aria-label="السابق">‹ السابق</button>';
    windowPages(page, total).forEach(function (p) {
      if (p === '...') { html += '<span class="dots">…</span>'; return; }
      html += '<button type="button" data-p="' + p + '"' + (p === page ? ' class="on"' : '') + '>' + ar(p) + '</button>';
    });
    html += '<button type="button" data-p="' + (page + 1) + '"' + (page >= total ? ' disabled' : '') + ' aria-label="التالي">التالي ›</button>';
    html += '<span class="pinfo">صفحة ' + ar(page) + ' من ' + ar(total) + '</span>';
    pager.innerHTML = html;
  }

  function render() {
    if (!ORDER) return;
    var start = (page - 1) * PAGE, end = Math.min(hits.length, start + PAGE);
    var frag = document.createDocumentFragment();
    var tmp = document.createElement('div');
    var html = '';
    for (var i = start; i < end; i++) html += cardHTML(hits[i]);
    tmp.innerHTML = html;
    while (tmp.firstChild) frag.appendChild(tmp.firstChild);
    grid.textContent = '';
    grid.appendChild(frag);
    if (allCnt) allCnt.textContent = ar(end - start);
    if (allTotal) allTotal.textContent = ar(hits.length);
    paintPager();
  }

  function goto(p, scroll) {
    if (!ORDER) return;
    var total = pages();
    p = Math.max(1, Math.min(total, p || 1));
    if (p === page && grid.childNodes.length) return;
    page = p;
    render();
    if (scroll) {
      var y = grid.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo(0, y);
    }
  }

  function applyFilter(keep) {
    if (!ORDER) return;
    var t = ((qBox && qBox.value) || (qTop && qTop.value) || '').trim();
    var rr = (rSel && rSel.value) || '', ss = (sSel && sSel.value) || '';
    var qt = nmv(t);
    var rIdx = rr ? REC.indexOf(rr) : -1, sIdx = ss ? SUR.indexOf(ss) : -1;
    hits = [];
    var ord = ORDER;
    for (var k = 0; k < ord.length; k++) {
      var i = ord[k];
      if (rIdx >= 0 && RID[i] !== rIdx) continue;
      if (sIdx >= 0 && SID[i] !== sIdx) continue;
      if (qt) {
        if (SNORM[SID[i]].indexOf(qt) < 0 && RNORM[RID[i]].indexOf(qt) < 0) continue;
      }
      hits.push(i);
    }
    if (!keep) page = 1; else page = 1;
    render();
  }

  /* بحث بـ debounce ٢٠٠ مللي */
  var dT = null;
  function debounced() { clearTimeout(dT); dT = setTimeout(function () { applyFilter(); }, 200); }
  function syncQ(src) {
    var v = (src && src.value) || '';
    if (qTop && qTop !== src) qTop.value = v;
    if (qBox && qBox !== src) qBox.value = v;
    if (qClear) qClear.hidden = !v;
  }

  if (qBox) qBox.addEventListener('input', function () { syncQ(qBox); debounced(); });
  if (qTop) qTop.addEventListener('input', function () { syncQ(qTop); debounced(); });
  if (qClear) qClear.addEventListener('click', function () { if (qBox) qBox.value = ''; syncQ(qBox); applyFilter(); if (qBox) qBox.focus(); });
  if (rSel) rSel.addEventListener('change', function () { applyFilter(); });
  if (sSel) sSel.addEventListener('change', function () { applyFilter(); });
  if (pager) pager.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-p]');
    if (!b || b.disabled) return;
    goto(+b.getAttribute('data-p'), true);
  });
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('[data-open]');
    if (!b) return;
    e.preventDefault();
    var id = b.getAttribute('data-open');
    var thumb = b.parentNode.querySelector('.tvthumb[data-yt="' + id + '"]');
    if (thumb) thumb.click();
  });

  var started = false;
  function start() {
    if (started) return;
    started = true;
    loadData().then(function (data) {
      try {
        if (data && data.i) { build(data); }
        else fail();
      } catch (e) { fail(); }
    }).catch(function () { fail(); });
  }
  /* تحميل الفهرس لما القسم يقرب من الشاشة — مش وقت فتح الصفحة */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) { start(); io.disconnect(); break; }
      }
    }, { rootMargin: '800px 0px' });
    io.observe(grid);
    setTimeout(function () { if (!started) start(); }, 8000);
  } else {
    start();
  }

  window.__tvAll = {
    total: function () { return N; }, page: function () { return page; }, pages: pages,
    filtered: function () { return hits.length; }, goto: goto, filter: applyFilter
  };
})();
