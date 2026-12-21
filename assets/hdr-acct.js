/* زر الحساب في الهيدر + لوحة الدخول/التسجيل.
   كل الشغل على QAUTH — نفس الطبقة اللي في صفحة مكتبتي. */
(function () {
  'use strict';
  var cfg = window.QACCOUNT_CONFIG || { mode: 'local' };
  if (!window.QAUTH) return;
  QAUTH.init(cfg);

  var btn = document.getElementById('hdrAcct');
  if (!btn) return;
  var tx = btn.querySelector('.acctbtn-tx');
  var ic = btn.querySelector('.acctbtn-ic');
  var ICON_HTML = ic ? ic.outerHTML : '';
  var av = document.createElement('span');
  av.className = 'acctbtn-av';
  if (ic) { btn.insertBefore(av, ic); av.appendChild(ic); } else { btn.insertBefore(av, tx); }

  var ICON_CHECK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.6 12.4l4.4 4.4 10-10.6"/></svg>';

  var modal = null, out = null, inn = null, msg = null, go = null, mail = null, mailSub = null, ava = null;
  var tab = 'in', photoData = '';

  function say(t, bad) {
    if (!msg) return;
    msg.hidden = !t;
    msg.textContent = t || '';
    msg.className = 'acct-msg' + (bad ? ' bad' : '');
  }

  function build() {
    if (modal) return;
    var d = document.createElement('div');
    d.className = 'acctmodal';
    d.id = 'acctModal';
    d.hidden = true;
    d.innerHTML =
      '<div class="am-bd" data-am-close></div>' +
      '<div class="am-card" role="dialog" aria-modal="true" aria-labelledby="amTitle">' +
        '<button type="button" class="am-x" data-am-close aria-label="إغلاق">✕</button>' +
        '<div class="acct-head">' +
          '<span class="acct-ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.4" r="3.9"/><path d="M4.8 20.2c0-3.9 3.2-6.4 7.2-6.4s7.2 2.5 7.2 6.4"/></svg></span>' +
          '<div class="acct-tt"><b id="amTitle">حسابي</b><span id="amSub">سجّل دخولك عشان المفضلة وتقدّم الختمة يتحفظوا معاك على أي جهاز.</span></div>' +
        '</div>' +
        '<div id="amOut">' +
          '<div class="acct-tabs" role="tablist">' +
            '<button type="button" class="acct-tab on" data-tab="in" role="tab" aria-selected="true">دخول</button>' +
            '<button type="button" class="acct-tab" data-tab="up" role="tab" aria-selected="false">حساب جديد</button>' +
          '</div>' +
          '<form class="acct-form" id="amForm" novalidate>' +
            '<label class="acct-f acct-up"><span>الاسم</span>' +
              '<input type="text" id="amName" autocomplete="name" placeholder="اسمك">' +
            '</label>' +
            '<label class="acct-f"><span>الإيميل</span>' +
              '<input type="email" id="amEmail" inputmode="email" autocomplete="email" placeholder="name@example.com" dir="ltr">' +
            '</label>' +
            '<label class="acct-f"><span>الباسورد</span>' +
              '<input type="password" id="amPass" autocomplete="current-password" placeholder="٦ أحرف على الأقل" dir="ltr">' +
            '</label>' +
            '<label class="acct-f acct-up"><span>تأكيد الباسورد</span>' +
              '<input type="password" id="amPass2" autocomplete="new-password" placeholder="اكتب الباسورد تاني" dir="ltr">' +
            '</label>' +
            '<div class="acct-f acct-up"><span>صورة الحساب (اختياري)</span>' +
              '<div class="acct-photo">' +
                '<span class="acct-prev" id="amPrev">؟</span>' +
                '<label class="acct-file"><input type="file" id="amPhoto" accept="image/*"><span>اختر صورة</span></label>' +
                '<button type="button" class="acct-link" id="amPhotoClear">مسح</button>' +
              '</div>' +
            '</div>' +
            '<div class="acct-acts">' +
              '<button type="submit" class="am-go" id="amGo">دخول</button>' +
              '<button type="button" class="acct-link" id="amForgot">نسيت الباسورد؟</button>' +
            '</div>' +
          '</form>' +
          '<p class="acct-msg" id="amMsg" hidden></p>' +
        '</div>' +
        '<div id="amIn" hidden>' +
          '<div class="acct-user"><span class="acct-ava" id="amAva">' + ICON_CHECK + '</span>' +
            '<div><b id="amMail"></b><span id="amMailSub">المفضلة والختمة محفوظين على حسابك.</span></div>' +
          '</div>' +
          '<div class="acct-acts">' +
            '<button type="button" class="am-go" id="amOutBtn">خروج</button>' +
            '<a class="acct-link" href="library.html#acctCard">افتح مكتبتي</a>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(d);
    modal = d;
    out = d.querySelector('#amOut');
    inn = d.querySelector('#amIn');
    msg = d.querySelector('#amMsg');
    go = d.querySelector('#amGo');
    mail = d.querySelector('#amMail');
    mailSub = d.querySelector('#amMailSub');
    ava = d.querySelector('#amAva');
    var form = d.querySelector('#amForm');
    var prev = d.querySelector('#amPrev');

    function setTab(t) {
      tab = t;
      Array.prototype.forEach.call(d.querySelectorAll('.acct-tab'), function (b) {
        var on = b.getAttribute('data-tab') === t;
        b.classList.toggle('on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      form.classList.toggle('up', t === 'up');
      go.textContent = t === 'in' ? 'دخول' : 'إنشاء حساب';
      d.querySelector('#amPass').setAttribute('autocomplete', t === 'in' ? 'current-password' : 'new-password');
      say('');
    }
    setTab('in');

    Array.prototype.forEach.call(d.querySelectorAll('.acct-tab'), function (b) {
      b.addEventListener('click', function () { setTab(b.getAttribute('data-tab')); });
    });

    d.querySelector('#amPhoto').addEventListener('change', async function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      try {
        photoData = await QACCT.pick(f);
        QACCT.avatar(prev, '', '', photoData);
      } catch (err) {
        photoData = '';
        say(err && err.message ? err.message : 'مش قادر أجهز الصورة.', true);
      }
    });
    d.querySelector('#amPhotoClear').addEventListener('click', function () {
      photoData = '';
      d.querySelector('#amPhoto').value = '';
      prev.innerHTML = '؟';
    });

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var em = d.querySelector('#amEmail').value, pw = d.querySelector('#amPass').value;
      var nm = (d.querySelector('#amName').value || '').trim();
      if (tab === 'up') {
        if (!nm) { say('اكتب اسمك الأول.', true); return; }
        if (d.querySelector('#amPass2').value !== pw) { say('الباسورد مش مطابق — اكتبه تاني زي الأول.', true); return; }
      }
      go.disabled = true; say('جارٍ…');
      try {
        if (tab === 'in') {
          await QAUTH.signIn(em, pw);
        } else {
          await QAUTH.signUp(em, pw, { name: nm, photo: photoData });
        }
        d.querySelector('#amPass').value = '';
        d.querySelector('#amPass2').value = '';
        say('');
      } catch (err) {
        say(err && err.message ? err.message : 'حصل خطأ، جرّب تاني.', true);
      }
      go.disabled = false;
    });

    d.querySelector('#amForgot').addEventListener('click', async function () {
      var em = d.querySelector('#amEmail').value;
      try {
        var r = await QAUTH.resetPassword(em);
        say(r && r.local
          ? 'الحساب على الجهاز ده: الباسورد محفوظ هنا ومش بيتبعت بالإيميل. تقدر تعمل حساب جديد بنفس الإيميل بعد الخروج.'
          : 'بعتنالك لينك تغيير الباسورد على إيميلك.');
      } catch (err) {
        say(err && err.message ? err.message : 'مش قادر أبعت اللينك دلوقتي.', true);
      }
    });

    d.querySelector('#amOutBtn').addEventListener('click', function () { QAUTH.signOut(); say(''); });

    Array.prototype.forEach.call(d.querySelectorAll('[data-am-close]'), function (el) {
      el.addEventListener('click', close);
    });
  }

  function render(u) {
    if (u) {
      btn.classList.add('is-in');
      var label = u.name || u.email;
      tx.textContent = label;
      btn.title = u.email;
      btn.setAttribute('aria-label', 'حسابي — ' + (u.name || u.email));
      if (window.QACCT) QACCT.avatar(av, u.name, u.email, u.photo);
    } else {
      btn.classList.remove('is-in');
      tx.textContent = 'دخول';
      btn.title = 'تسجيل الدخول';
      btn.setAttribute('aria-label', 'تسجيل الدخول');
      av.innerHTML = ICON_HTML;
    }
    if (!modal) return;
    if (u) {
      out.hidden = true; inn.hidden = false;
      mail.textContent = u.name || u.email;
      mailSub.textContent = u.name ? u.email : 'المفضلة والختمة محفوظين على حسابك.';
      if (window.QACCT) QACCT.avatar(ava, u.name, u.email, u.photo);
    } else {
      out.hidden = false; inn.hidden = true;
    }
  }

  function open() {
    build();
    render(QAUTH.current());
    modal.hidden = false;
    document.documentElement.classList.add('am-open');
    document.body.classList.add('am-open');
    if (!out.hidden) {
      var f = modal.querySelector('#amEmail');
      if (f) setTimeout(function () { f.focus(); }, 30);
    }
  }

  function close() {
    if (!modal) return;
    modal.hidden = true;
    document.documentElement.classList.remove('am-open');
    document.body.classList.remove('am-open');
    say('');
  }

  btn.addEventListener('click', function (e) {
    e.preventDefault();
    if (modal && !modal.hidden) { close(); return; }
    open();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal && !modal.hidden) close();
  });

  QAUTH.onChange(render);
})();
