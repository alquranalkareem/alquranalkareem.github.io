/* قائمة اختيار القارئ — الاسم والصورة بيفتحوا صفحة القارئ، وأي حتة تانية في الصف بتختار.
   بتشتغل على أي <select id="recSel"> ظاهر في الصفحة، وبتحط مكانه قايمة بشكل الموقع.
   الاختيار لسه شغال زي الأول: بيتغير value على الـselect وبيتبعت change للصفحة. */
(function () {
  var MAP = window.REC_QID || {};
  function norm(t) {
    return String(t || '')
      .replace(/[\u064B-\u0652\u0670]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/\s+/g, '').trim();
  }
  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function idOf(name) { return MAP[norm(name)] || ''; }

  var sel = document.getElementById('recSel');
  if (!sel || sel.getAttribute('data-rsel') === '1') return;
  /* لو الـselect مخفي (زي صفحة السورة بالمعاينة) سيبها لأداتها */
  if (sel.classList.contains('mfhidden') || (sel.closest && sel.closest('.mfhidden'))) return;
  if (!sel.options || sel.options.length < 2) return;
  sel.setAttribute('data-rsel', '1');

  var wrap = document.createElement('div');
  wrap.className = 'rsel';
  sel.parentNode.insertBefore(wrap, sel);
  wrap.appendChild(sel);
  sel.className = (sel.className + ' rsel-native').trim();

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'rsel-btn';
  btn.setAttribute('aria-haspopup', 'listbox');
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<span class="rsel-cur"></span><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 9.5l6 6 6-6"/></svg>';
  wrap.appendChild(btn);
  var curEl = btn.querySelector('.rsel-cur');

  /* لو الصفحة فيها مشغل: القايمة بتفتح من اسم القارئ جوه المشغل، مش من صف تحت */
  var host = document.querySelector('.pplayer .ppsel');
  if (host) {
    wrap.style.display = 'none';
    host.classList.add('rsel-host');
    host.setAttribute('role', 'button');
    host.setAttribute('tabindex', '0');
    host.setAttribute('aria-haspopup', 'listbox');
    host.setAttribute('aria-expanded', 'false');
    host.setAttribute('title', 'تغيير القارئ');
    var subEl = document.getElementById('curSub');
    if (subEl && !subEl.parentNode.querySelector('.rsel-chev')) {
      var ch = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      ch.setAttribute('class', 'rsel-chev');
      ch.setAttribute('width', '11'); ch.setAttribute('height', '11');
      ch.setAttribute('viewBox', '0 0 24 24'); ch.setAttribute('fill', 'none');
      ch.setAttribute('stroke', 'currentColor'); ch.setAttribute('stroke-width', '2.6');
      ch.setAttribute('stroke-linecap', 'round');
      ch.innerHTML = '<path d="M6 9.5l6 6 6-6"/>';
      subEl.parentNode.appendChild(ch);
    }
  }

  var panel = document.createElement('div');
  panel.className = 'rsel-panel';
  panel.hidden = true;
  panel.innerHTML = '<div class="rsel-s"><input type="search" class="rsel-q" placeholder="ابحث باسم القارئ…" aria-label="بحث في القرّاء" autocomplete="off"></div>' +
    '<div class="rsel-list" role="listbox"></div>';
  document.body.appendChild(panel);
  var listEl = panel.querySelector('.rsel-list');
  var qEl = panel.querySelector('.rsel-q');

  function label() {
    var o = sel.options[sel.selectedIndex];
    return o ? String(o.text || '').split(' — ')[0].trim() : '';
  }
  function sync() { curEl.textContent = label(); }

  /* كل القرّاء (٢٤٦) بترتيب صفحة القرّاء؛ اللي مش له تسجيل للسورة دي بيظهر معطّل
     ومكتوب جانبه «مش متاح للسورة» — مفيش حد بيتشال من القايمة. */
  var AVAIL = {};
  (function () {
    for (var i = 0; i < sel.options.length; i++) {
      var _o = sel.options[i];
      if (_o.hidden || _o.getAttribute('data-noayah') === '1') continue;
      var t = _o.text || '';
      AVAIL[norm(t.split(' — ')[0])] = _o.value;
    }
  })();
  var ALL = window.REC_ALL || [];

  function build(q) {
    var h = '', n = 0, nq = norm(q), seen = {};
    function row(nm, rid, v, ty, on) {
      var has = (v !== null && v !== undefined);
      return '<div class="rsel-row' + (has ? (on ? ' on' : '') : ' off') + '"' +
        (has ? ' data-v="' + esc(v) + '"' : ' data-off="1"') +
        ' role="option" aria-selected="' + (on ? 'true' : 'false') + '">' +
        '<span class="rsel-nm">' + (rid ? '<a href="reciter-' + rid + '.html">' + esc(nm) + '</a>' : esc(nm)) + '</span>' +
        '<span class="rsel-ty' + (has ? '' : ' na') + '">' + esc(has ? ty : 'مش متاح للسورة') + '</span>' +
        '<svg class="rsel-ck" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>' +
        '</div>';
    }
    if (ALL.length) {
      for (var a = 0; a < ALL.length; a++) {
        var id = ALL[a][0], nm = ALL[a][1], k = norm(nm);
        if (nq && k.indexOf(nq) < 0) continue;
        seen[k] = 1; n++;
        var v = (k in AVAIL) ? AVAIL[k] : null;
        var on = v !== null && String(sel.value) === String(v);
        var ty = '';
        if (v !== null) {
          var oi = -1;
          for (var z = 0; z < sel.options.length; z++) { if (String(sel.options[z].value) === String(v)) { oi = z; break; } }
          ty = oi >= 0 ? ((sel.options[oi].text || '').split(' — ')[1] || '').trim() : '';
        }
        h += row(nm, id, v, ty, on);
      }
    } else {
      for (var i = 0; i < sel.options.length; i++) {
        var o = sel.options[i], t = o.text || '';
        if (o.hidden || o.getAttribute('data-noayah') === '1') continue;
        var nm2 = t.split(' — ')[0].trim(), ty2 = (t.split(' — ')[1] || '').trim();
        if (nq && norm(nm2).indexOf(nq) < 0) continue;
        n++;
        h += row(nm2, idOf(nm2), o.value, ty2, o.selected);
      }
    }
    listEl.innerHTML = h || '<div class="rsel-empty">مفيش قارئ بالاسم ده</div>';
    listEl.scrollTop = 0;
  }

  var anchor = host || btn;
  function place() {
    var r = anchor.getBoundingClientRect();
    var w = Math.max(280, Math.min(430, window.innerWidth - 16));
    panel.style.width = w + 'px';
    /* في RTL القايمة بتفتح تحت الناحية اليمين بتاعة الزر */
    var left = r.right - w;
    if (left < 8) left = r.left;
    panel.style.left = Math.min(Math.max(8, left), window.innerWidth - w - 8) + 'px';
    var below = window.innerHeight - r.bottom - 16;
    var above = r.top - 16;
    if (below < 200 && above > below) {
      panel.style.top = 'auto';
      panel.style.bottom = (window.innerHeight - r.top + 6) + 'px';
      panel.style.maxHeight = Math.min(360, above) + 'px';
    } else {
      panel.style.bottom = 'auto';
      panel.style.top = (r.bottom + 6) + 'px';
      panel.style.maxHeight = Math.min(360, Math.max(160, below)) + 'px';
    }
  }

  function open() {
    build('');
    qEl.value = '';
    panel.hidden = false;
    anchor.setAttribute('aria-expanded', 'true');
    place();
    setTimeout(function () { qEl.focus(); }, 30);
  }
  function close() {
    panel.hidden = true;
    anchor.setAttribute('aria-expanded', 'false');
  }

  function toggle(e) {
    if (e) e.preventDefault();
    if (panel.hidden) open(); else close();
  }
  btn.addEventListener('click', toggle);
  if (host) {
    host.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) return;
      toggle(e);
    });
    host.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      if (e.key === 'Escape' && !panel.hidden) close();
    });
  }

  /* دوسة على الصف = اختيار. دوسة على الاسم/الصورة = صفحة القارئ */
  listEl.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('a[href^="reciter-"]')) return;
    var row = e.target.closest ? e.target.closest('.rsel-row') : null;
    if (!row || row.getAttribute('data-off')) return;
    var v = row.getAttribute('data-v');
    if (sel.value !== v) {
      sel.value = v;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
    sync();
    close();
  });

  qEl.addEventListener('input', function () { build(qEl.value); });
  qEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      var first = listEl.querySelector('.rsel-row');
      if (first) first.click();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.hidden) close();
  });
  document.addEventListener('click', function (e) {
    if (panel.hidden) return;
    if (wrap.contains(e.target) || panel.contains(e.target)) return;
    if (host && host.contains(e.target)) return;
    close();
  });
  window.addEventListener('resize', function () { if (!panel.hidden) place(); });
  window.addEventListener('scroll', function () { if (!panel.hidden) place(); }, true);
  sel.addEventListener('change', sync);

  sync();
})();
