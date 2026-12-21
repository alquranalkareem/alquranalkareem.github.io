/* حجم خط التفسير — سلايدر ١٦..٣٢px مع حفظ في المتصفح.
   يشتغل في صفحة التفسير (شريط الكبسولات) وفي صفحات السور (كارت تفسير الآية). */
(function () {
  var KEY = 'tafsirFs', DEF = 20, MIN = 16, MAX = 32;
  var root = document.documentElement;

  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }
  function read() {
    var v = parseInt(window.localStorage.getItem(KEY), 10);
    if (isNaN(v) || v < MIN || v > MAX) v = DEF;
    return v;
  }
  function save(v) {
    try { window.localStorage.setItem(KEY, String(v)); } catch (e) {}
  }
  function lineHeight(fs) {
    // كل ما الخط كبر، نسبة ارتفاع السطر تنزل شوية عشان يفضل مقروء
    var r = 2.02 - (fs - MIN) * 0.0165;
    return Math.max(1.72, Math.min(2.02, r)).toFixed(2);
  }
  function paint(fs) {
    root.style.setProperty('--taf-fs', fs + 'px');
    root.style.setProperty('--taf-lh', lineHeight(fs));
  }

  var html =
    '<button type="button" class="tffs-btn" aria-expanded="false" aria-controls="tffsPop">' +
      '<span class="tffs-ico">أ+</span><span class="tffs-txt">حجم الخط</span>' +
    '</button>' +
    '<div class="tffs-pop" id="tffsPop" hidden>' +
      '<div class="tffs-head"><span>حجم خط التفسير</span><b class="tffs-val">٢٠px</b></div>' +
      '<input class="tffs-range" type="range" min="' + MIN + '" max="' + MAX + '" step="1" value="' + DEF + '" aria-label="حجم خط التفسير">' +
      '<div class="tffs-scale"><span>' + ar(MIN) + '</span><span>' + ar(MAX) + '</span></div>' +
      '<button type="button" class="tffs-reset">الحجم الأصلي</button>' +
    '</div>';

  var wrap = document.createElement('div');
  wrap.className = 'tffs';
  wrap.innerHTML = html;

  var acts = document.querySelector('.tfacts');
  var tfBody = document.getElementById('tfBody');
  if (acts && acts.parentNode) {
    /* صفحة التفسير: تحت نص التفسير، في سطر صغير لوحده على الشمال فوق الأزرار */
    acts.parentNode.insertBefore(wrap, acts);
    wrap.classList.add('in-under');
  } else if (tfBody) {
    var sel = tfBody.querySelector('.tfsel');
    if (sel && sel.parentNode) sel.parentNode.insertBefore(wrap, sel.nextSibling);
    else tfBody.insertBefore(wrap, tfBody.firstChild);
    wrap.classList.add('in-card');
  } else {
    return;
  }

  var btn = wrap.querySelector('.tffs-btn');
  var pop = wrap.querySelector('.tffs-pop');
  var range = wrap.querySelector('.tffs-range');
  var val = wrap.querySelector('.tffs-val');
  var reset = wrap.querySelector('.tffs-reset');

  function setValue(v, persist) {
    v = Math.max(MIN, Math.min(MAX, v | 0));
    range.value = v;
    val.textContent = ar(v) + 'px';
    paint(v);
    if (persist) save(v);
  }

  function open(state) {
    pop.hidden = !state;
    btn.setAttribute('aria-expanded', state ? 'true' : 'false');
    wrap.classList.toggle('open', state);
  }

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    open(pop.hidden);
  });
  range.addEventListener('input', function () { setValue(+range.value, true); });
  range.addEventListener('change', function () { setValue(+range.value, true); });
  reset.addEventListener('click', function () { setValue(DEF, true); });
  pop.addEventListener('click', function (e) { e.stopPropagation(); });
  document.addEventListener('click', function () { if (!pop.hidden) open(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) open(false); });

  setValue(read(), false);

  /* في صفحات السور: النص الافتراضي «لم تُختر آية» يفضل صغير، الحجم يطبّق على التفسير الحقيقي بس */
  var tfText = document.getElementById('tfText');
  if (tfText) {
    var mark = function () {
      var t = (tfText.textContent || '').trim();
      tfText.classList.toggle('taf-ph',
        t === '' || t.indexOf('اختر آية من النص') === 0 || t.indexOf('جارٍ تحميل') === 0);
    };
    try { new MutationObserver(mark).observe(tfText, { childList: true, characterData: true, subtree: true }); } catch (e) {}
    mark();
  }
})();
