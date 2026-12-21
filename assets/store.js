/* QK — local store for progress & favorites (no account, on-device only) */
(function () {
  var K = 'qk.v1';
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function dkey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function blank() { return { v: 1, days: {}, fav: [] }; }
  function load() {
    try {
      var o = JSON.parse(localStorage.getItem(K));
      if (!o || typeof o !== 'object' || !o.days || typeof o.days !== 'object') return blank();
      if (!Array.isArray(o.fav)) o.fav = [];
      return o;
    } catch (e) { return blank(); }
  }
  var S = load();
  function save() {
    try { localStorage.setItem(K, JSON.stringify(S)); return true; }
    catch (e) { return false; }
  }
  function day(k) {
    k = k || dkey();
    var d = S.days[k];
    if (!d || typeof d !== 'object') { d = { c: {}, done: {} }; S.days[k] = d; }
    if (!d.c) d.c = {};
    if (!d.done) d.done = {};
    return d;
  }
  function cnt(id) { return day().c[id] || 0; }
  function set(id, n, rep) {
    var d = day();
    n = Math.max(0, Math.floor(n || 0));
    if (!n) { delete d.c[id]; delete d.done[id]; }
    else {
      d.c[id] = n;
      if (rep && n >= rep) d.done[id] = 1; else delete d.done[id];
    }
    return save();
  }
  function doneCount(k) { var d = S.days[k || dkey()]; return d && d.done ? Object.keys(d.done).length : 0; }
  function anyDone(k) { return doneCount(k) > 0; }
  function streak() {
    var n = 0, d = new Date();
    if (!anyDone(dkey(d))) {
      d.setDate(d.getDate() - 1);
      if (!anyDone(dkey(d))) return 0;
    }
    while (anyDone(dkey(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function best() {
    var ks = Object.keys(S.days).filter(function (k) { return doneCount(k) > 0; }).sort();
    var b = 0, run = 0, prev = null;
    ks.forEach(function (k) {
      var t = new Date(k + 'T12:00:00');
      if (prev && Math.round((t - prev) / 86400000) === 1) run++; else run = 1;
      if (run > b) b = run;
      prev = t;
    });
    return b;
  }
  function favs() { return S.fav.slice(); }
  function isFav(k, id) {
    return S.fav.some(function (f) { return f.k === k && String(f.id) === String(id); });
  }
  function toggleFav(k, id, title, href) {
    var i = -1;
    S.fav.forEach(function (f, j) { if (f.k === k && String(f.id) === String(id)) i = j; });
    if (i >= 0) { S.fav.splice(i, 1); save(); return false; }
    S.fav.push({ k: k, id: String(id), t: title || '', h: href || '', ts: Date.now() });
    save();
    return true;
  }
  function clearDay() { delete S.days[dkey()]; return save(); }
  function reset() { S = blank(); return save(); }
  var ok = false;
  try { localStorage.setItem('qk.t', '1'); localStorage.removeItem('qk.t'); ok = true; } catch (e) { ok = false; }
  function dump() { return JSON.parse(JSON.stringify(S)); }
  function hydrate(o) {
    if (!o || typeof o !== 'object' || !o.days || typeof o.days !== 'object') return false;
    if (!Array.isArray(o.fav)) o.fav = [];
    S = o; save(); return true;
  }
  window.QK = {
    cnt: cnt, set: set, day: day, dkey: dkey, doneCount: doneCount, streak: streak, best: best,
    favs: favs, isFav: isFav, toggleFav: toggleFav, clearDay: clearDay, reset: reset,
    save: save, available: ok, dump: dump, hydrate: hydrate
  };
})();
