/* قراءة تفسير الآية بصوت عربي — موديل يعمل داخل المتصفح (Piper ar_JO-kareem عبر nutuq)،
   مع الرجوع لصوت الجهاز لو التحميل فشل. */
(function () {
  'use strict';
  var btn = document.getElementById('tfSpeak');
  if (!btn) return;
  var lbl = btn.querySelector('span');
  var note = document.getElementById('tfTtsNote');
  var tfText = document.getElementById('tfText');
  if (!lbl || !tfText) return;

  var script = document.currentScript;
  var base = script && script.src ? script.src.replace(/tts\.js(\?.*)?$/, '') : 'assets/';
  var ar = function (n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); };

  var BAD = ['لم تُختر', 'اختر آية', 'جارٍ تحميل', 'تعذر تحميل', 'لا يوجد تفسير'];
  function realText() {
    var t = (tfText.textContent || '').replace(/\s+/g, ' ').trim();
    if (!t) return '';
    for (var i = 0; i < BAD.length; i++) if (t.indexOf(BAD[i]) === 0) return '';
    return t;
  }

  /* ---------- صوت الجهاز (خطة بديلة) ---------- */
  var devVoice = null, devResolved = false;
  function pickDeviceVoice() {
    var vs = [], i;
    try { vs = window.speechSynthesis.getVoices() || []; } catch (e) { vs = []; }
    devVoice = null;
    for (i = 0; i < vs.length; i++) if (/^ar[-_]sa/i.test(vs[i].lang)) { devVoice = vs[i]; break; }
    if (!devVoice) for (i = 0; i < vs.length; i++) if (/^ar([-_]|$)/i.test(vs[i].lang)) { devVoice = vs[i]; break; }
    devResolved = true;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.addEventListener('voiceschanged', pickDeviceVoice);
    pickDeviceVoice(); setTimeout(pickDeviceVoice, 1200);
  } else { devResolved = true; }

  var devQueue = [], devIdx = 0;
  function devChunks(t) {
    var out = [], buf = '', i, ch, k;
    for (i = 0; i < t.length; i++) {
      ch = t[i]; buf += ch;
      if ('.!؟،؛:\n'.indexOf(ch) >= 0 && buf.replace(/\s+/g, ' ').length >= 40) { out.push(buf.replace(/\s+/g, ' ').trim()); buf = ''; }
      else if (buf.length > 220) { k = buf.lastIndexOf(' '); if (k > 80) { out.push(buf.slice(0, k).replace(/\s+/g, ' ').trim()); buf = buf.slice(k + 1); } }
    }
    if (buf.replace(/\s+/g, ' ').trim()) out.push(buf.replace(/\s+/g, ' ').trim());
    return out;
  }
  function devNext() {
    if (state !== 'speaking') return;
    if (devIdx >= devQueue.length) { finish(); return; }
    var u = new SpeechSynthesisUtterance(devQueue[devIdx++]);
    u.lang = 'ar-SA'; if (devVoice) u.voice = devVoice; u.rate = 0.95; u.pitch = 1;
    u.onend = devNext; u.onerror = finish;
    try { window.speechSynthesis.speak(u); } catch (e) { finish(); }
  }

  /* ---------- موديل الصوت داخل المتصفح ---------- */
  var voicePromise = null, modelReady = false, device = 'wasm';
  async function pickDevice() {
    if (!navigator.gpu) return 'wasm';
    try {
      var a = await navigator.gpu.requestAdapter();
      if (!a) return 'wasm';
      var d = await a.requestDevice();
      return d ? 'webgpu' : 'wasm';
    } catch (e) { return 'wasm'; }
  }
  function loadVoice() {
    if (!voicePromise) {
      voicePromise = (async function () {
        var m = await import(base + 'tts/nutuq/src/index.js');
        device = await pickDevice();
        var opts = {
          device: device,
          ortUrl: base + 'tts/ort/ort.webgpu.min.mjs',
          onProgress: function (p) {
            if (state !== 'loading') return;
            var total = p.totalBytes || 0, loaded = p.loaded || 0;
            if (p.stage === 'session') { lbl.textContent = 'تجهيز…'; return; }
            if (p.stage === 'ready') { lbl.textContent = 'تجهيز…'; return; }
            if (total > 0) lbl.textContent = 'تحميل ' + ar(Math.min(99, Math.round(loaded / total * 100))) + '٪';
            else if (loaded > 0) lbl.textContent = 'تحميل ' + ar(Math.round(loaded / 1048576)) + ' م.ب';
          }
        };
        var v;
        try {
          v = await m.createVoice('kareem', opts);
        } catch (e) {
          if (window.console) console.warn('tts: ' + device + ' failed', e && e.message);
          if (device === 'webgpu') { device = 'wasm'; opts.device = 'wasm'; v = await m.createVoice('kareem', opts); }
          else throw e;
        }
        modelReady = true;
        return v;
      })().catch(function (e) { voicePromise = null; throw e; });
    }
    return voicePromise;
  }

  var audio = null, sources = [], stopAt = 0;
  /* فتح الصوت لازم يحصل جوه ضغطة الزرار نفسها (قبل أي await)،
     وإلا المتصفح بيمنع التشغيل ويفضل الصوت مكتوم على الموبايل. */
  function unlockAudio() {
    try {
      var ac = ctx();
      if (ac.state === 'suspended') { try { ac.resume(); } catch (e) { } }
      var b = ac.createBuffer(1, 1, ac.sampleRate || 22050);
      var s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination);
      try { s.start(0); } catch (e) { }
    } catch (e) { }
  }
  function ctx() {
    if (!audio) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) throw new Error('no audio context');
      audio = new AC();
    }
    return audio;
  }
  function stopSources() {
    for (var i = 0; i < sources.length; i++) { try { sources[i].stop(); } catch (e) { } }
    sources = []; stopAt = 0;
  }

  /* ---------- الحالة والزرار ---------- */
  var state = 'idle'; // idle | loading | speaking
  function paint() {
    if (state === 'speaking') { btn.classList.add('on'); lbl.textContent = 'إيقاف'; }
    else if (state === 'loading') { btn.classList.remove('on'); }
    else { btn.classList.remove('on'); lbl.textContent = 'استمع'; }
    var t = realText();
    btn.disabled = (state === 'idle') && !t;
    btn.title = t ? 'اسمع تفسير الآية' : 'اختر آية الأول';
  }
  function say(msg) { if (note) { note.hidden = !msg; note.textContent = msg || ''; } }

  function finish() {
    state = 'idle'; stopSources();
    if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) { } }
    paint();
  }
  function stop() { if (state !== 'idle') finish(); }

  async function speakModel(text) {
    var voice = await loadVoice();
    if (state !== 'loading' && state !== 'speaking') return;
    if (state === 'loading') { state = 'speaking'; paint(); }
    say('');
    var ac = ctx();
    if (ac.state === 'suspended') { try { await ac.resume(); } catch (e) { } }
    sources = []; stopAt = 0;
    for await (var part of voice.stream(text)) {
      if (state !== 'speaking') return;
      var buf = ac.createBuffer(1, part.audio.length, part.sampleRate);
      buf.copyToChannel(part.audio, 0);
      var src = ac.createBufferSource(); src.buffer = buf; src.connect(ac.destination);
      var t0 = Math.max(ac.currentTime + 0.03, stopAt);
      src.start(t0); stopAt = t0 + buf.duration; sources.push(src);
    }
    var ms = Math.max(0, (stopAt - ac.currentTime) * 1000) + 150;
    await new Promise(function (res) { setTimeout(res, ms); });
  }

  async function start() {
    var text = realText();
    if (!text) { paint(); return; }
    stopSources();
    state = modelReady ? 'speaking' : 'loading';
    if (!modelReady) { say('أول مرة: بيتم تحميل الصوت مرة واحدة وبعدها يشتغل من غير نت.'); lbl.textContent = 'تحميل ٠٪'; }
    paint();
    if (state === 'loading') lbl.textContent = 'تحميل ٠٪';
    try {
      await speakModel(text);
      if (state === 'speaking') finish();
    } catch (e) {
      if (!devResolved) pickDeviceVoice();
      if (devVoice && 'speechSynthesis' in window) {
        say('الصوت الجديد مش متاح دلوقتي — بيقرأ بصوت الجهاز.');
        state = 'speaking'; paint();
        devQueue = devChunks(text); devIdx = 0;
        devNext();
      } else {
        say('تعذر تحميل الصوت، والجهاز مفيهوش صوت عربي.');
        state = 'idle'; paint();
      }
    }
  }

  btn.addEventListener('click', function () {
    if (state === 'speaking' || state === 'loading') { finish(); return; }
    unlockAudio();          /* لازم جوه الضغطة وقبل أي await */
    if ('speechSynthesis' in window) { try { window.speechSynthesis.resume(); } catch (e) { } }
    start();
  });

  // أي تنقل لآية أو تغيير للمفسّر يوقف القراءة الأول
  var qtext = document.getElementById('qtext');
  if (qtext) qtext.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('.sqay')) stop();
  }, true);
  var tfSel = document.getElementById('tfSel');
  if (tfSel) tfSel.addEventListener('change', function () { stop(); }, true);

  if (window.MutationObserver) new MutationObserver(function () { if (state === 'idle') paint(); }).observe(tfText, { childList: true, characterData: true, subtree: true });

  paint();
  window.QTTS = { stop: stop, speak: function () { if (state === 'idle') start(); } };
})();
