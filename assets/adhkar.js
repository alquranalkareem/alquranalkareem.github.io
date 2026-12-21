/* adhkar page logic — counters, daily summary, week strip, streak, per-dhikr share */
(function () {
  var Q = window.QK;
  var tabs = [].slice.call(document.querySelectorAll('.adtab'));
  var secs = [].slice.call(document.querySelectorAll('.adsec'));
  var cards = [].slice.call(document.querySelectorAll('.adc'));
  var cur = '27';
  var toastEl = null, toastT = null;

  function ar(v) { return String(v).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'adfade'; document.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2400);
  }

  var byDid = {};
  cards.forEach(function (c) {
    var p = c.querySelector('.adplay');
    var m = /(\d+)\.mp3/.exec((p && p.getAttribute('data-audio')) || '');
    if (!m) return;
    c.dataset.did = m[1];
    c.dataset.rep = c.dataset.rep || '1';
    (byDid[m[1]] = byDid[m[1]] || []).push(c);
  });
  var TOTAL = Object.keys(byDid).length;

  function show(t) {
    cur = t;
    tabs.forEach(function (b) { b.classList.toggle('on', b.dataset.t === t); });
    secs.forEach(function (s) { s.classList.toggle('on', s.id === 'sec-' + t); });
  }
  function act() { return document.querySelector('.adsec.on'); }

  function paint(c) {
    var n = +c.dataset.n || 0, rep = +c.dataset.rep || 1;
    var cntEl = c.querySelector('.adcnt');
    if (cntEl) cntEl.textContent = ar(n) + '/' + ar(rep);
    var bar = c.querySelector('.adbar i');
    if (bar) bar.style.width = (rep ? Math.min(100, n * 100 / rep) : 0) + '%';
    var pct = c.querySelector('.adpct');
    /* the percentage pill uses Latin digits: the Arabic zero at 11px renders as a dot */
    if (pct) pct.textContent = ar(Math.round(rep ? n * 100 / rep : 0)) + '%';
    var done = n >= rep;
    c.dataset.done = done ? '1' : '0';
    var ring = c.querySelector('.adring');
    if (ring) {
      ring.classList.toggle('done', done);
      ring.setAttribute('aria-pressed', done ? 'true' : 'false');
    }
  }
  function setN(d, n) {
    (byDid[d] || []).forEach(function (x) { x.dataset.n = n; paint(x); });
  }
  function counts() {
    var done = 0;
    Object.keys(byDid).forEach(function (d) {
      var c = byDid[d][0];
      if ((+c.dataset.n || 0) >= (+c.dataset.rep || 1)) done++;
    });
    return done;
  }
  function sectionCounts() {
    var o = {};
    secs.forEach(function (s) {
      if (s.id === 'sec-all') return;
      var t = s.id.replace('sec-', ''), ids = {}, d = 0;
      [].slice.call(s.querySelectorAll('.adc')).forEach(function (c) {
        ids[c.dataset.did] = 1;
        if ((+c.dataset.n || 0) >= (+c.dataset.rep || 1)) d++;
      });
      o[t] = { done: d, total: Object.keys(ids).length };
    });
    return o;
  }

  var WD = ['أحد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'];
  function paintDays() {
    var box = document.querySelector('.addays');
    if (box) {
      var cells = [].slice.call(box.children);
      for (var i = 0; i < cells.length && i < 7; i++) {
        var d = new Date();
        d.setDate(d.getDate() - (6 - i));
        var k = Q.dkey(d), on = Q.doneCount(k) > 0, c = cells[i];
        c.textContent = WD[d.getDay()];
        c.className = (on ? 'on' : '') + (i === 6 ? ' today' : '');
        c.setAttribute('title', k + (on ? ' — أكملت فيه ' + Q.doneCount(k) + ' ذكر' : ' — لا أذكار'));
      }
    }
    var st = document.querySelector('.adstreak');
    if (st) {
      var s = Q.streak(), b = Q.best();
      st.textContent = s > 0
        ? 'سلسلتك الحالية ' + ar(s) + ' ' + (s === 1 ? 'يوم' : 'أيام') + ' · أفضلك ' + ar(b) + ' ' + (b === 1 ? 'يوم' : 'أيام')
        : 'سلسلتك هتبدأ بأول ذكر تكمله النهاردة · أفضلك ' + ar(b) + ' ' + (b === 1 ? 'يوم' : 'أيام');
    }
  }

  function summary() {
    var done = counts();
    var pct = TOTAL ? Math.round(done * 100 / TOTAL) : 0;
    var r = document.querySelector('.adring2i');
    if (r) r.setAttribute('stroke-dashoffset', 201 - 201 * pct / 100);
    var pb = document.querySelector('.adpctbig');
    if (pb) pb.textContent = ar(pct) + '٪';
    var sm = document.querySelector('.adsum');
    if (sm) sm.textContent = done ? ('أكملت ' + ar(done) + ' من ' + ar(TOTAL) + ' ذكرًا') : 'لم تبدأ بعد';
    var sub = document.querySelector('.adsumsub');
    if (sub) {
      sub.textContent = done
        ? ((done >= TOTAL ? 'أتممت ورد اليوم' : 'متبقي ' + ar(TOTAL - done) + ' ذكرًا') + ' · محفوظ على هذا الجهاز')
        : 'عدّ الأذكار واحدًا واحدًا وسيُحفظ تقدمك على هذا الجهاز';
    }
    var mMain = document.getElementById('adMiniMain');
    var mSub = document.getElementById('adMiniSub');
    var mFill = document.getElementById('adMiniFill');
    if (mMain) mMain.textContent = done ? (done >= TOTAL ? 'أتممت ورد اليوم' : 'أكملت ' + ar(done) + ' من ' + ar(TOTAL) + ' ذكرًا') : 'لم تبدأ بعد';
    if (mSub) mSub.textContent = ar(pct) + '٪ · ' + (done >= TOTAL ? 'تم الورد' : 'متبقي ' + ar(TOTAL - done) + ' ذكرًا');
    if (mFill) mFill.style.width = pct + '%';
    var sc = sectionCounts();
    [].slice.call(document.querySelectorAll('.adrow')).forEach(function (a) {
      var t = a.getAttribute('data-t'), el = a.querySelector('i');
      if (el && sc[t]) el.textContent = ar(sc[t].done) + ' / ' + ar(sc[t].total);
    });
    paintDays();
  }

  /* restore saved counts */
  cards.forEach(function (c) {
    if (!c.dataset.did) return;
    var rep = +c.dataset.rep || 1;
    var n = Math.min(Q.cnt(c.dataset.did), rep);
    c.dataset.n = n;
    paint(c);
  });
  if (!Q.available) toast('المتصفح مانع الحفظ — التقدم مش هيُحفظ بعد الإغلاق');

  /* counters */
  cards.forEach(function (c) {
    var d = c.dataset.did;
    if (!d) return;
    var ring = c.querySelector('.adring');
    if (ring) {
      ring.addEventListener('click', function () {
        var rep = +c.dataset.rep || 1, n = +c.dataset.n || 0;
        var next = n >= rep ? rep : n + 1;   /* stops at the required count */
        setN(d, next);
        if (!Q.set(d, next, rep)) toast('تعذر حفظ التقدم على هذا الجهاز');
        summary();
      });
    }
    var clr = c.querySelector('.adclr');
    if (clr) {
      clr.addEventListener('click', function () {
        setN(d, 0);
        if (!Q.set(d, 0, +c.dataset.rep || 1)) toast('تعذر حفظ التقدم على هذا الجهاز');
        summary();
      });
    }
    var shr = c.querySelector('.adshr');
    if (shr) {
      shr.addEventListener('click', function () {
        var txt = ((c.querySelector('.adtxt') || {}).textContent || '').trim();
        var url = location.href.split('#')[0] + '#d' + d;
        if (navigator.share) {
          navigator.share({ title: 'ذكر من حصن المسلم', text: txt.slice(0, 260), url: url })
            .catch(function () { copyShare(txt, url); });
        } else copyShare(txt, url);
      });
    }
    var fav = c.querySelector('.adfav');
    if (fav) {
      var favOn = Q.isFav('dhikr', d);
      fav.classList.toggle('on', favOn);
      fav.setAttribute('aria-pressed', favOn ? 'true' : 'false');
      fav.addEventListener('click', function () {
        var txt = ((c.querySelector('.adtxt') || {}).textContent || '').trim();
        var added = Q.toggleFav('dhikr', d, txt.slice(0, 45), 'adhkar.html#d' + d);
        (byDid[d] || []).forEach(function (x) {
          var b = x.querySelector('.adfav');
          if (b) { b.classList.toggle('on', added); b.setAttribute('aria-pressed', added ? 'true' : 'false'); }
        });
        toast(added ? 'أُضيف إلى المفضلة' : 'أُزيل من المفضلة');
      });
    }
  });

  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }
  function copyShare(txt, url) {
    var body = txt + '\n' + url;
    var done = function () { toast('تم نسخ الذكر والرابط'); };
    var fail = function () { toast(legacyCopy(body) ? 'تم نسخ الذكر والرابط' : 'تعذرت المشاركة — انسخ الرابط يدويًا'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(body).then(done, fail);
    } else fail();
  }

  /* audio + كاش أوفلاين */
  var AUDIO_CACHE = 'adhkar-audio-v1';
  function cacheOpen() { return (window.caches ? caches.open(AUDIO_CACHE) : Promise.reject(new Error('no-cache'))); }
  function cacheGet(url) {
    return cacheOpen().then(function (c) { return c.match(url); });
  }
  function cachePut(url) {
    return cacheGet(url).then(function (hit) {
      if (hit) return hit;
      return fetch(url, { mode: 'cors', credentials: 'omit' }).then(function (r) {
        if (r && r.ok) return cacheOpen().then(function (c) { return c.put(url, r.clone()); }).then(function () { return r; });
        return r;
      });
    });
  }
  function playSrc(url) {
    return cacheGet(url).then(function (hit) {
      if (hit && hit.ok) return hit.blob().then(function (b) { return URL.createObjectURL(b); });
      return url;
    }).catch(function () { return url; });
  }

  var audio = document.createElement('audio');
  audio.preload = 'none';
  audio.style.display = 'none';
  document.body.appendChild(audio);
  function markCached(c) {
    if (!c) return;
    if (c.querySelector('.adcached')) return;
    var ft = c.querySelector('.adft');
    if (!ft) return;
    var sp = document.createElement('span');
    sp.className = 'adcached';
    sp.textContent = 'متخزن ✓ بدون نت';
    ft.appendChild(sp);
  }
  function markAllCached() {
    if (!window.caches) return;
    cacheOpen().then(function (c) {
      cards.forEach(function (cd) {
        var b = cd.querySelector('.adplay');
        var u = b && b.getAttribute('data-audio');
        if (!u) return;
        c.match(u).then(function (hit) { if (hit) markCached(cd); }).catch(function () { });
      });
    }).catch(function () { });
  }
  function setLbl(b,on){ if(!b) return; var t=null; for(var i=b.childNodes.length-1;i>=0;i--){ if(b.childNodes[i].nodeType===3){ t=b.childNodes[i]; break; } } if(t) t.textContent=on?' إيقاف':' سمّع'; }
  function clearOn() { [].slice.call(document.querySelectorAll('.adplay.on')).forEach(function (x) { x.classList.remove('on'); setLbl(x,false); }); }
  cards.forEach(function (c) {
    var b = c.querySelector('.adplay');
    if (!b) return;
    b.addEventListener('click', function () {
      var d = c.dataset.did;
      if (audio.dataset.did === d) {
        if (audio.paused) { audio.play(); (byDid[d] || []).forEach(function (x) { var e = x.querySelector('.adplay'); if (e) { e.classList.add('on'); setLbl(e,true); } }); }
        else { audio.pause(); clearOn(); }
        return;
      }
      clearOn();
      var srcUrl = b.getAttribute('data-audio');
      audio.dataset.did = d;
      var start = function (src) {
        audio.src = src;
        var pp = audio.play();
        if (pp && pp.then) {
          pp.then(function () {
            if (audio.dataset.did !== d) return;
            (byDid[d] || []).forEach(function (x) { var e = x.querySelector('.adplay'); if (e) { e.classList.add('on'); setLbl(e, true); } });
          }).catch(function (e) {
            if (e && e.name === 'AbortError') return;
            toast('تعذر تشغيل التلاوة — تحقق من الاتصال');
          });
        }
      };
      /* الكاش الأول لو الملف متخزن قبل كده — يشتغل بدون نت */
      playSrc(srcUrl).then(start);
      cachePut(srcUrl).then(function () {
        (byDid[d] || []).forEach(markCached);
      }).catch(function () { });
    });
  });
  markAllCached();
  audio.addEventListener('ended', clearOn);
  audio.addEventListener('error', function () { if (audio.src) toast('تعذر تشغيل التلاوة — تحقق من الاتصال'); });

  /* ٦ كروت لكل قسم + «اقرأ المزيد» (تاب «كل الأذكار» بيعرض الكل) */
  var MORE_LIMIT = 6;
  secs.forEach(function (sec) {
    if (sec.id === 'sec-all') return;
    var box = sec.querySelector('.adcards');
    if (!box) return;
    var list = [].slice.call(box.querySelectorAll('.adc'));
    if (list.length <= MORE_LIMIT) return;
    list.slice(MORE_LIMIT).forEach(function (c) { c.classList.add('hidemore'); });
    var left = list.length - MORE_LIMIT;
    var wrap = document.createElement('div');
    wrap.className = 'admorewrap';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'admore';
    btn.innerHTML = 'اقرأ المزيد <b>' + ar(left) + '</b> ذكرًا';
    btn.addEventListener('click', function () {
      list.slice(MORE_LIMIT).forEach(function (c) { c.classList.remove('hidemore'); });
      wrap.parentNode.removeChild(wrap);
      summary();
    });
    wrap.appendChild(btn);
    box.parentNode.insertBefore(wrap, box.nextSibling);
  });

  /* tabs */
  tabs.forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.t); }); });
  [].slice.call(document.querySelectorAll('.adrow')).forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      show(a.dataset.t);
      window.scrollTo({ top: document.querySelector('.adtabs').offsetTop - 10, behavior: 'smooth' });
    });
  });
  var btnAll = document.querySelector('.adallbtn');
  if (btnAll) btnAll.addEventListener('click', function (e) {
    e.preventDefault();
    show('all');
    window.scrollTo({ top: document.querySelector('.adtabs').offsetTop - 10, behavior: 'smooth' });
  });

  /* deep link to a section tab: #tab=27 — also friendly names, e.g. #tab=sleep */
  var TAB_ALIAS = { 'sabah': '27', 'morning': '27', 'morning-evening': '27',
                    'salah': '25', 'prayer': '25', 'after-prayer': '25',
                    'sleep': '28', 'nawm': '28',
                    'wake': '1', 'waking': '1', 'istiqaz': '1', 'all': 'all' };
  function validTab(t) {
    for (var i = 0; i < tabs.length; i++) if (tabs[i].dataset.t === t) return true;
    return false;
  }
  function gotoTab() {
    var m = /^#tab=([A-Za-z0-9_-]+)$/.exec(location.hash || '');
    if (!m) return false;
    var t = TAB_ALIAS[m[1]] || m[1];
    if (!validTab(t)) { toast('القسم المطلوب غير موجود'); return true; }
    show(t);
    setTimeout(function () {
      var el = document.querySelector('.adtabs');
      if (!el) return;
      try { window.scrollTo({ top: el.offsetTop - 10, behavior: 'smooth' }); }
      catch (e) { window.scrollTo(0, el.offsetTop - 10); }
    }, 60);
    return true;
  }

  /* deep link to a single dhikr: #d75 */
  function gotoHash() {
    if (gotoTab()) return;
    var m = /^#d(\d+)$/.exec(location.hash || '');
    if (!m) return;
    var d = m[1], c = byDid[d] && byDid[d][0];
    if (!c) return;
    var sec = c.parentNode;
    while (sec && !(sec.classList && sec.classList.contains('adsec'))) sec = sec.parentNode;
    if (sec && sec.id !== 'sec-all') show(sec.id.replace('sec-', ''));
    setTimeout(function () {
      try { c.scrollIntoView({ block: 'center' }); } catch (e) {}
      c.classList.add('flash');
      setTimeout(function () { c.classList.remove('flash'); }, 2400);
    }, 100);
  }

  /* refresh the day when the page is left open past midnight */
  var todayKey = Q.dkey();
  setInterval(function () {
    if (Q.dkey() !== todayKey) { todayKey = Q.dkey(); location.reload(); }
  }, 60000);

  show(cur);
  summary();
  gotoHash();
  window.addEventListener('hashchange', gotoHash);

  /* ---------- كارت سلسلة الأيام ---------- */
  var skNum = document.getElementById('adStreakNum');
  var skDays = document.getElementById('adStreakDays');
  var skBest = document.getElementById('adStreakBest');
  function renderStreak() {
    if (!window.QK || !skNum) return;
    var st = 0, best = 0;
    try { st = QK.streak(); best = QK.best(); } catch (e) { }
    skNum.textContent = arNum(st);
    if (skBest) skBest.textContent = 'أفضل سلسلة: ' + arNum(best) + ' يوم';
    if (skDays) {
      var names = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
      var html = '';
      for (var k = 6; k >= 0; k--) {
        var d = new Date(); d.setDate(d.getDate() - k);
        var done = QK.doneCount(QK.dkey(d)) > 0;
        html += '<i class="' + (done ? 'on' : '') + '">' + names[d.getDay()] + '</i>';
      }
      skDays.innerHTML = html;
    }
  }
  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }
  renderStreak();
  setInterval(renderStreak, 4000);
})();
