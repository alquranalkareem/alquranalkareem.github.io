/* مزامنة المفضلة وتقدّم الختمة مع الحساب (Firestore users/{uid}.qk).
   الزائر بيفضل على التخزين المحلي، وكل حساب ليه نسخته المستقلة. */
(function () {
  'use strict';
  if (!window.QAUTH) return;
  var OWNER = 'qk.owner', GUEST = 'qk.guest', ACCT = 'qk.acct.', KEY = 'qk.v1';
  var swapping = false, timer = null;

  function reloadOnce() {
    var now = Date.now(), last = +(sessionStorage.getItem('qk.reloadAt') || 0);
    if (now - last < 6000) return false;
    sessionStorage.setItem('qk.reloadAt', String(now));
    location.reload();
    return true;
  }

  function push() {
    if (!window.QK || !QK.dump) return;
    var u = window.QAUTH.current();
    if (!u) return;
    var uid = u.uid || u.email;
    if (localStorage.getItem(OWNER) !== uid) return;
    var state = QK.dump();
    try { localStorage.setItem(ACCT + uid, JSON.stringify(state)); } catch (e) { }
    clearTimeout(timer);
    timer = setTimeout(function () {
      try { QAUTH.save('qk', state).catch(function () { }); } catch (e) { }
    }, 700);
  }

  function wrapStore() {
    if (!window.QK) return;
    ['set', 'toggleFav', 'reset', 'clearDay'].forEach(function (name) {
      var orig = QK[name];
      if (typeof orig !== 'function' || orig.__synced) return;
      var fn = function () { var r = orig.apply(null, arguments); push(); return r; };
      fn.__synced = true;
      QK[name] = fn;
    });
  }

  QAUTH.onChange(async function (u) {
    wrapStore();
    if (swapping) return;
    var owner = localStorage.getItem(OWNER) || '';
    var who = u ? (u.uid || u.email) : '';
    if (owner === who) return;
    if (!window.QK) { // صفحة مفيهاش تخزين محلي — بس نحدّث العلامة
      if (who) localStorage.setItem(OWNER, who); else localStorage.removeItem(OWNER);
      return;
    }
    swapping = true;
    var cur = localStorage.getItem(KEY);
    if (owner) { try { localStorage.setItem(ACCT + owner, cur || ''); } catch (e) { } }
    else if (cur) { try { localStorage.setItem(GUEST, cur); } catch (e) { } }

    var target = null;
    if (u) {
      try { target = await QAUTH.load('qk'); } catch (e) { }
      if (!target) {
        var cached = localStorage.getItem(ACCT + who);
        if (cached) { try { target = JSON.parse(cached); } catch (e) { } }
      }
    } else {
      var g = localStorage.getItem(GUEST);
      if (g) { try { target = JSON.parse(g); } catch (e) { } }
    }
    var changed = false;
    try {
      if (target) {
        var next = JSON.stringify(target);
        changed = next !== (cur || '');
        if (changed) localStorage.setItem(KEY, next);
      } else if (!u && cur) {
        // رجوع لزائر: نشيل بيانات الحساب من الواجهة
        localStorage.removeItem(KEY);
        changed = true;
      }
      // حساب جديد لسه مفيش عليه بيانات: بنسيب اللي على الجهاز زي ما هو (مش بنمسح حاجة المستخدم)
    } catch (e) { }
    if (who) localStorage.setItem(OWNER, who); else localStorage.removeItem(OWNER);
    swapping = false;
    if (changed) reloadOnce();
  });
})();
