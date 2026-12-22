/* أعمدة المستوى — نفس تنفيذ صفحة القارئ بالظبط، ومستخدمة في صفحة المصحف.
   جراف صوت واحد لكل صفحة (window.__qCtx/__qAudioSrc/__qAnalyser)، بيتفتح جوّه أول لمسة،
   وخريطة ترددات لوغاريتمية عشان كل عمود يتحرك. */
(function () {
  'use strict';
  if (window.QBars) return;
  var ctx = null, an = null, dat = null, src = null, el = null, gain = 0, raf = 0;
  var baseH = [];

  (function tallStrip() {
    if (document.getElementById('barTallCSS')) return;
    var st = document.createElement('style'); st.id = 'barTallCSS';
    st.textContent = '#dpWave{height:70px!important;align-items:flex-end!important}';
    document.head.appendChild(st);
  })();

  function lists() {
    var out = [], seen = {};
    [].slice.call(document.querySelectorAll('#dpWave, .wave')).forEach(function (w) {
      var kids = [].slice.call(w.children);
      if (!kids.length || seen[kids[0]]) return;
      seen[kids[0]] = 1; out.push(kids);
    });
    return out;
  }
  function flat() {
    lists().forEach(function (k) { for (var i = 0; i < k.length; i++) { k[i].style.height = (baseH[i] || 10) + 'px'; k[i].style.background = ''; } });
    gGain = 0;
  }
  /* لازم crossOrigin قبل تحميل الصوت، وإلا الجراف بيبقى ملوّث والمحلّل بيرجّع أصفار
     (archive.org بيبعت Access-Control-Allow-Origin: * فالسماح موجود) */
  function corsFix() {
    try {
      if (!el || el.crossOrigin === 'anonymous') return;
      var hadSrc = el.getAttribute('src'), wasPlaying = !el.paused, t0 = el.currentTime || 0;
      el.crossOrigin = 'anonymous';
      if (hadSrc) {
        el.setAttribute('src', hadSrc);
        try { el.load(); } catch (e) {}
        if (wasPlaying) {
          el.addEventListener('loadedmetadata', function once() {
            el.removeEventListener('loadedmetadata', once);
            try { el.currentTime = t0; el.play().catch(function () {}); } catch (e) {}
          });
        }
      }
    } catch (e) {}
  }
  function attach() {
    if (!el) el = document.getElementById('au') || document.querySelector('audio');
    if (!el) return;
    corsFix();
    if (window.__qAnalyser && window.__qCtx && window.__qAudioEl === el && window.__qCtx.state === 'running') {
      ctx = window.__qCtx; an = window.__qAnalyser; dat = new Uint8Array(an.frequencyBinCount); return;
    }
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state !== 'running') { var pr = ctx.resume(); if (pr && pr.then) pr.then(attach, function () {}); return; }
      if (window.__qAudioSrc && window.__qCtx === ctx && window.__qAudioEl === el) src = window.__qAudioSrc;
      else if (!src) { src = ctx.createMediaElementSource(el); window.__qAudioSrc = src; window.__qAudioEl = el; window.__qCtx = ctx; }
      an = ctx.createAnalyser(); an.fftSize = 256; an.smoothingTimeConstant = .78;
      src.connect(an); an.connect(ctx.destination);
      dat = new Uint8Array(an.frequencyBinCount);
      window.__qAnalyser = an; window.__qAudioEl = el; window.__qCtx = ctx;
    } catch (e) { an = null; dat = null; window.__qbErr = (e && e.name) + ': ' + (e && e.message); }
  }
  function prime() {
    if (an) return;
    try { if (window.qPrime) window.qPrime(); } catch (e) {}
    attach();
  }
  ['pointerdown', 'touchstart', 'mousedown', 'keydown'].forEach(function (ev) {
    try { document.addEventListener(ev, prime, { capture: true, passive: true }); } catch (e) { document.addEventListener(ev, prime, true); }
  });

  var gGain = 0, hiS = 32;
  function paint() {
    var ls = lists(); if (!ls.length) return;
    if (!an || !dat) { attach(); if (!an || !dat) { flat(); return; } }
    an.getByteFrequencyData(dat);
    var L = dat.length, i, gmax = 0, hi = 0;
    for (i = L - 1; i >= 0; i--) { if ((dat[i] || 0) > 2) { hi = i; break; } }
    hiS = Math.max(hi, Math.round(hiS * 0.99), 24);
    var n = 0; ls.forEach(function (k) { if (k.length > n) n = k.length; });
    var raw = [];
    for (i = 0; i < n; i++) {
      var t = n > 1 ? i / (n - 1) : 0;
      var hiUse = Math.max(20, Math.round(hiS * 0.9));
      var k2 = Math.round(Math.pow(hiUse + 1, t) - 1);
      if (k2 > L - 1) k2 = L - 1; if (k2 < 0) k2 = 0;
      var a = dat[Math.max(0, k2 - 1)] || 0, b = dat[k2] || 0, c = dat[Math.min(L - 1, k2 + 1)] || 0;
      var v = ((a + b * 2 + c) / 4) / 255;
      raw[i] = v; if (v > gmax) gmax = v;
    }
    if (gmax === 0) { flat(); return; }
    gGain = Math.max(gmax, gGain * 0.985);
    for (i = 0; i < n; i++) {
      var norm = Math.pow(raw[i] / (gGain || 1), 0.5) * (1 + 0.35 * (n > 1 ? i / (n - 1) : 0));
      if (norm > 1) norm = 1;
      if (norm < 0.12) norm = 0.12;
      ls.forEach(function (kids) {
        if (!kids[i]) return;
        kids[i].style.height = Math.round(9 + norm * 57) + 'px';
        kids[i].style.background = '';
      });
    }
  }
  function loop() {
    raf = 0;
    if (!el) el = document.getElementById('au') || document.querySelector('audio');
    if (!el || el.paused) { flat(); return; }
    paint();
    raf = requestAnimationFrame(loop);
  }
  function start() {
    if (!baseH.length) { var l0 = lists()[0]; if (l0) baseH = l0.map(function (b) { return parseInt(b.style.height, 10) || 10; }); }
    prime();
    if (!raf) raf = requestAnimationFrame(loop);
  }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } flat(); }

  window.QBars = { start: start, stop: stop, paint: paint };
  document.addEventListener('play', function (e) { if (e.target && e.target.tagName === 'AUDIO') { el = e.target; start(); } }, true);
  document.addEventListener('pause', function (e) { if (e.target && e.target.tagName === 'AUDIO') stop(); }, true);
  document.addEventListener('ended', function (e) { if (e.target && e.target.tagName === 'AUDIO') stop(); }, true);
})();
