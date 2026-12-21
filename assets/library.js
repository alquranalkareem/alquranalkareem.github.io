/* QKL — local library: last listen, downloads, khatma plan. On-device only, same as QK. */
(function () {
  var K = 'qk.lib.v1';
  function blank() { return { v: 1, listen: null, dl: [], plan: null }; }
  function load() {
    try {
      var o = JSON.parse(localStorage.getItem(K));
      if (!o || typeof o !== 'object') return blank();
      if (!Array.isArray(o.dl)) o.dl = [];
      return o;
    } catch (e) { return blank(); }
  }
  var S = load();
  function save() { try { localStorage.setItem(K, JSON.stringify(S)); return true; } catch (e) { return false; } }

  function pageCtx() {
    /* what the current page is about, read from the favourite button the page already carries */
    var b = document.querySelector('.favbtn[data-fav-kind], [data-fav-kind]');
    if (!b) return null;
    return {
      k: b.getAttribute('data-fav-kind'),
      id: b.getAttribute('data-fav-id'),
      t: b.getAttribute('data-fav-title') || '',
      h: b.getAttribute('data-fav-href') || (location.pathname.split('/').pop() + location.search)
    };
  }

  function listen(o) {
    if (!o || !o.id) return false;
    var prev = (S.listen && S.listen.k === o.k && String(S.listen.id) === String(o.id)) ? S.listen : null;
    S.listen = { k: o.k, id: String(o.id), t: o.t || '', h: o.h || '', ts: Date.now(),
                 pos: prev ? (prev.pos || 0) : 0, dur: prev ? (prev.dur || 0) : 0 };
    return save();
  }
  function progress(pos, dur) {
    if (!S.listen) return false;
    S.listen.pos = Math.max(0, Math.round(pos || 0));
    S.listen.dur = Math.max(0, Math.round(dur || 0));
    return save();
  }
  function download(o) {
    if (!o || !o.id) return false;
    S.dl = S.dl.filter(function (x) { return !(x.k === o.k && String(x.id) === String(o.id)); });
    S.dl.unshift({ k: o.k, id: String(o.id), t: o.t || '', h: o.h || '', u: o.u || '', ts: Date.now() });
    S.dl = S.dl.slice(0, 50);
    return save();
  }
  function plan() { return S.plan; }
  function setPlan(days) {
    days = Math.max(1, Math.min(365, Math.floor(days || 0)));
    var d = new Date(), pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    var start = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    S.plan = { start: start, days: days, done: {} };
    return save();
  }
  function clearPlan() { S.plan = null; return save(); }
  function checkDay(key) {
    if (!S.plan) return false;
    if (S.plan.done[key]) delete S.plan.done[key]; else S.plan.done[key] = 1;
    return save();
  }
  function get() { return S; }

  /* record a listen from any audio/video that starts on the page (media events don't bubble -> capture) */
  document.addEventListener('play', function (e) {
    var t = e.target;
    if (!t || (t.tagName !== 'AUDIO' && t.tagName !== 'VIDEO')) return;
    var c = pageCtx();
    if (c && c.id) listen(c);
  }, true);
  /* record a download click on any link that points at an audio/pdf file */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (!/\.(mp3|m4a|pdf)(\?|$)/i.test(h)) return;
    var c = pageCtx();
    if (c && c.id) download({ k: c.k, id: c.id, t: c.t, h: c.h, u: a.href });
  }, true);

  /* keep the playback position of the current listen */
  var tick = 0;
  function savePos(e) {
    var t = e.target;
    if (!t || t.tagName !== 'AUDIO' && t.tagName !== 'VIDEO') return;
    if (!isFinite(t.duration) || !t.duration) return;
    progress(t.currentTime, t.duration);
  }
  document.addEventListener('timeupdate', function (e) {
    if (++tick % 8) return;   /* ~ every 8 events, not every frame */
    savePos(e);
  }, true);
  document.addEventListener('pause', savePos, true);
  document.addEventListener('ended', savePos, true);

  window.QKL = { listen: listen, download: download, progress: progress, plan: plan, setPlan: setPlan,
                 clearPlan: clearPlan, checkDay: checkDay, get: get, available: true };
})();
