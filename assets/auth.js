/* طبقة واحدة للحساب: تسجيل / دخول / خروج / نسيت الباسورد + حفظ بيانات المكتبة.
   نفس الواجهة تشتغل على الجهاز (local) أو على فايربيز (firebase) من غير ما الصفحة تتغير.
   بيانات الحساب على فايربيز: users/{uid} = { name, photo, favs, khatma, ... } */
(function () {
  'use strict';
  var CFG = { mode: 'local' };
  var listeners = [], currentUser = null, ready = null;

  function emit() { listeners.forEach(function (f) { try { f(currentUser); } catch (e) { } }); }
  function norm(email) { return String(email || '').trim().toLowerCase(); }
  function badEmail(e) { return !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e); }

  function bytesToHex(buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  async function hash(pass, salt) {
    var enc = new TextEncoder().encode(salt + '|' + pass);
    var buf = await crypto.subtle.digest('SHA-256', enc);
    return bytesToHex(buf);
  }
  function rand() {
    var a = new Uint8Array(16); crypto.getRandomValues(a);
    return bytesToHex(a.buffer);
  }

  /* ---------- الخلفية المحلية (على الجهاز) ---------- */
  var local = {
    usersKey: 'qauth.users', sessionKey: 'qauth.session', dataKey: 'qauth.data', profKey: 'qauth.profiles',
    users: function () { try { return JSON.parse(localStorage.getItem(local.usersKey) || '{}'); } catch (e) { return {}; } },
    save: function (u) { localStorage.setItem(local.usersKey, JSON.stringify(u)); },
    data: function () { try { return JSON.parse(localStorage.getItem(local.dataKey) || '{}'); } catch (e) { return {}; } },
    profiles: function () { try { return JSON.parse(localStorage.getItem(local.profKey) || '{}'); } catch (e) { return {}; } },
    profile: function (email) { return local.profiles()[email] || {}; },
    setProfile: function (email, prof) {
      var all = local.profiles();
      all[email] = Object.assign({}, all[email] || {}, prof || {});
      localStorage.setItem(local.profKey, JSON.stringify(all));
    },
    init: async function () {
      var s = localStorage.getItem(local.sessionKey);
      if (!s) { currentUser = null; return; }
      var p = local.profile(s);
      currentUser = { email: s, name: p.name || '', photo: p.photo || '' };
    },
    signUp: async function (email, pass) {
      var users = local.users();
      if (users[email]) throw new Error('الإيميل ده متسجل قبل كده — جرّب تدخل.');
      var salt = rand();
      users[email] = { salt: salt, hash: await hash(pass, salt), at: Date.now() };
      local.save(users);
      localStorage.setItem(local.sessionKey, email);
      currentUser = { email: email, name: '', photo: '' };
      emit();
      return currentUser;
    },
    signIn: async function (email, pass) {
      var users = local.users(), u = users[email];
      if (!u) throw new Error('مفيش حساب بالإيميل ده.');
      var h = await hash(pass, u.salt);
      if (h !== u.hash) throw new Error('الباسورد غلط.');
      localStorage.setItem(local.sessionKey, email);
      var p = local.profile(email);
      currentUser = { email: email, name: p.name || '', photo: p.photo || '' };
      emit();
      return currentUser;
    },
    signOut: async function () {
      localStorage.removeItem(local.sessionKey);
      currentUser = null; emit();
    },
    resetPassword: async function (email) {
      var users = local.users();
      if (!users[email]) throw new Error('مفيش حساب بالإيميل ده.');
      return { local: true };
    },
    save: async function (key, value) {
      var all = local.data(), who = currentUser ? currentUser.email : '_guest';
      all[who] = all[who] || {};
      all[who][key] = value;
      localStorage.setItem(local.dataKey, JSON.stringify(all));
    },
    load: async function (key) {
      var all = local.data(), who = currentUser ? currentUser.email : '_guest';
      return (all[who] || {})[key];
    },
    saveProfile: async function (prof) {
      if (!currentUser) return;
      local.setProfile(currentUser.email, prof);
      currentUser = Object.assign({}, currentUser, prof);
      emit();
    }
  };

  /* ---------- خلفية فايربيز ---------- */
  var fb = null, fbProfileSet = null;
  async function firebaseBackend() {
    if (fb) return fb;
    var appMod = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
    var authMod = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js');
    var fsMod = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');
    var app = appMod.initializeApp(CFG.firebaseConfig);
    var auth = authMod.getAuth(app);
    var db = fsMod.getFirestore(app);

    authMod.onAuthStateChanged(auth, async function (u) {
      if (!u) { currentUser = null; emit(); return; }
      var next = { email: u.email, uid: u.uid, name: '', photo: '' };
      if (fbProfileSet !== u.uid) {
        try {
          var snap = await fsMod.getDoc(fsMod.doc(db, 'users', u.uid));
          if (snap.exists()) {
            var d = snap.data() || {};
            next.name = d.name || '';
            next.photo = d.photo || '';
          }
        } catch (e) { /* القراءة ممنوعة أو الشبكة وقعت — منكسرش الدخول */ }
      } else {
        next.name = currentUser ? currentUser.name : '';
        next.photo = currentUser ? currentUser.photo : '';
      }
      if (currentUser && currentUser.uid === u.uid && fbProfileSet === u.uid) return;
      currentUser = next;
      emit();
    });

    fb = {
      init: async function () { },
      signUp: async function (e, p) {
        var r = await authMod.createUserWithEmailAndPassword(auth, e, p);
        if (r.user && r.user.displayName) { /* لا شيء */ }
        return { email: r.user.email, uid: r.user.uid };
      },
      signIn: async function (e, p) {
        var r = await authMod.signInWithEmailAndPassword(auth, e, p);
        return { email: r.user.email, uid: r.user.uid };
      },
      signOut: async function () { await authMod.signOut(auth); },
      resetPassword: async function (e) {
        await authMod.sendPasswordResetEmail(auth, e);
        return { local: false };
      },
      save: async function (key, value) {
        if (!auth.currentUser) return local.save(key, value);
        var d = {}; d[key] = value; d.updatedAt = Date.now();
        await fsMod.setDoc(fsMod.doc(db, 'users', auth.currentUser.uid), d, { merge: true });
      },
      load: async function (key) {
        if (!auth.currentUser) return local.load(key);
        var snap = await fsMod.getDoc(fsMod.doc(db, 'users', auth.currentUser.uid));
        return snap.exists() ? (snap.data() || {})[key] : undefined;
      },
      saveProfile: async function (prof) {
        var u = auth.currentUser;
        if (!u) return;
        var d = { name: prof && prof.name ? prof.name : '', photo: prof && prof.photo ? prof.photo : '', updatedAt: Date.now() };
        fbProfileSet = u.uid;
        currentUser = Object.assign({}, currentUser || { email: u.email, uid: u.uid }, d);
        delete currentUser.updatedAt;
        emit();
        await fsMod.setDoc(fsMod.doc(db, 'users', u.uid), d, { merge: true });
      }
    };
    return fb;
  }

  var backend = local;

  window.QAUTH = {
    init: function (config) {
      if (ready) return ready;
      CFG = Object.assign({ mode: 'local' }, config || {});
      ready = (CFG.mode === 'firebase' ? firebaseBackend().then(function (b) { backend = b; return b.init(); }) : local.init())
        .then(function () { emit(); return true; });
      return ready;
    },
    ready: function () { return ready || Promise.resolve(true); },
    mode: function () { return CFG.mode; },
    current: function () { return currentUser; },
    onChange: function (fn) { listeners.push(fn); fn(currentUser); },
    signUp: async function (email, pass, profile) {
      email = norm(email);
      if (badEmail(email)) throw new Error('اكتب إيميل صحيح.');
      if (!pass || pass.length < 6) throw new Error('الباسورد ٦ أحرف على الأقل.');
      var r = await backend.signUp(email, pass);
      if (profile && (profile.name || profile.photo)) await backend.saveProfile(profile);
      return r;
    },
    signIn: function (email, pass) {
      email = norm(email);
      if (badEmail(email)) return Promise.reject(new Error('اكتب إيميل صحيح.'));
      if (!pass) return Promise.reject(new Error('اكتب الباسورد.'));
      return backend.signIn(email, pass);
    },
    signOut: function () { return backend.signOut(); },
    resetPassword: function (email) {
      email = norm(email);
      if (badEmail(email)) return Promise.reject(new Error('اكتب إيميل صحيح عشان نبعت اللينك.'));
      return backend.resetPassword(email);
    },
    saveProfile: function (prof) { return backend.saveProfile(prof); },
    save: function (k, v) { return backend.save(k, v); },
    load: function (k) { return backend.load(k); }
  };
})();
