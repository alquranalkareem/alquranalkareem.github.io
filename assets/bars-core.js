/* ===== محرّك أعمدة المستوى — نسخة واحدة لكل الموقع =====
   كل مكان فيه أعمدة (مشغّل صفحة القارئ، مشغّل صفحة السورة، مشغّل المصحف)
   بياخد نفس الأرقام من هنا، فمفيش نسختين تتفرّقوا مع الوقت.

   الفكرة: كل عمود بيتقاس على *تغيّره هو* حوالين متوسطه، مش على مستواه.
   يعني العمود بيتمرجح حوالين نص طوله بمقدار اللي بيحصل جوّه بِنّه، فأي عمود
   بياخد مداه الكامل مهما كان ميل الطيف في الملف (باص مشبع أو طرف ضعيف)،
   ومفيش عمود يفضل واقف على قمة أو على أرضية. وبيتخلط بنسبة صغيرة مع المستوى
   العام عشان الصف يفضل مقروء كموجة واحدة. وفي بوّابة على الصوت العام:
   وقت السكون كل الأعمدة بتنزل تحت.

   compute(dat, n) → مصفوفة n قيمة من ٠ لـ١ (نسبة ارتفاع كل عمود). */
(function () {
  'use strict';
  if (window.QBarsCore) return;

  var MEAN_T = 0.34;    /* ثانية: متوسط العمود بيتحرّك أسرع شوية، فالنبضة تبان أسرع */
  var SPR_T = 1.60;     /* ثانية: مدى تغيّر العمود بيفضل محفوظ شوية */
  var MINBAND = 0.024;  /* أقل مدى تغيّر يُحسب، عشان الضوضاء ما تتضخّمش */
  var OWN = 0.86;       /* وزن تغيّر العمود نفسه مقابل المستوى العام — أعلى = نبضة أوضح */
  var GAIN = 1.40;      /* حساسية: تكبير انحراف العمود عن متوسطه قبل القص */
  var FLOOR = 0.03;     /* أقل نسبة ارتفاع — أقل = فرق أوضح بين السكون والصوت */

  var hiS = 32, mean = [], spr = [], lastT = 0, gGain = 0, gSlow = 0, dat2 = null;

  function smv(k) {
    return ((dat2[k - 1] || 0) + (dat2[k] || 0) * 2 + (dat2[k + 1] || 0)) / 4;
  }

  function compute(dat, n) {
    if (!dat || !n) return null;
    dat2 = dat;
    var L = dat.length, i, gmax = 0;
    for (i = 0; i < L; i++) { if ((dat[i] || 0) > gmax) gmax = dat[i]; }
    if (gmax < 2) { reset(); return null; }

    /* آخر بِن فيه إشارة معتبرة (٥٪ من أعلى بِن): الأعمدة بتتوزّع على المدى اللي
       فيه صوت فعلاً، مش على بِنات فاضية */
    var top = 8;
    for (i = L - 2; i >= 0; i--) { if (smv(i) > gmax * 0.05) { top = i; break; } }
    hiS = Math.max(top, hiS * 0.98, 10);
    if (hiS > L - 2) hiS = L - 2;

    var now = (window.performance && performance.now) ? performance.now() : Date.now();
    var dt = lastT ? (now - lastT) / 1000 : 0.016;
    if (dt > 0.15) dt = 0.15;
    if (dt < 0.004) dt = 0.004;
    lastT = now;
    var aMean = 1 - Math.exp(-dt / MEAN_T);
    var aSpr = Math.exp(-dt / SPR_T);

    var raw = new Array(n), mx = 0;
    for (i = 0; i < n; i++) {
      var t = n > 1 ? i / (n - 1) : 0;
      var kf = Math.pow(t, 0.8) * hiS;     /* توزيع شبه خطي على البِنات المسموعة */
      var k0 = Math.floor(kf), fr = kf - k0;
      if (k0 > L - 2) k0 = L - 2;
      if (k0 < 0) k0 = 0;
      var s0 = smv(k0), s1 = smv(k0 + 1);
      var v = (s0 + (s1 - s0) * fr) / 255;
      raw[i] = v;
      if (v > mx) mx = v;
    }
    if (mx <= 0) { reset(); return null; }

    gGain = Math.max(mx, gGain * Math.exp(-dt / 0.9));   /* مستوى عام بطيء */
    gSlow = Math.max(mx, gSlow * Math.exp(-dt / 1.8));   /* بوّابة الصوت العام */
    if (gGain < 1e-4) gGain = 1e-4;
    var gate = gSlow > 1e-4 ? mx / gSlow : 0;
    if (gate > 1) gate = 1;

    var out = new Array(n);
    for (i = 0; i < n; i++) {
      var v0 = raw[i];
      var m = mean[i]; if (m === undefined) m = v0;
      m += (v0 - m) * aMean;
      mean[i] = m;
      var d = v0 - m; if (d < 0) d = -d;
      var sp = spr[i]; if (sp === undefined) sp = d;
      sp = Math.max(d, sp * aSpr);
      if (sp < MINBAND) sp = MINBAND;
      spr[i] = sp;
      var dev = ((v0 - m) / sp) * GAIN;
      if (dev > 1) dev = 1; if (dev < -1) dev = -1;   /* القص هنا مقصود: العمود ما يعديش طوله */
      var centered = 0.5 + 0.5 * dev;      /* كل عمود بيتمرجح حوالين نص طوله */
      var shared = v0 / gGain;             /* المستوى العام */
      var mix = centered * OWN + shared * (1 - OWN);
      var norm = mix * gate;
      if (norm < FLOOR) norm = FLOOR;
      if (norm > 1) norm = 1;
      out[i] = norm;
    }
    return out;
  }

  function reset() { hiS = 32; mean = []; spr = []; lastT = 0; gGain = 0; gSlow = 0; }

  window.QBarsCore = { compute: compute, reset: reset };
})();
