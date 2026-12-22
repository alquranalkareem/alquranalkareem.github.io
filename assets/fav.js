/* favorites buttons: any element with data-fav-kind / data-fav-id / data-fav-title */
(function () {
  var Q = window.QK;
  if (!Q) return;
  var toastEl = null, toastT = null;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'favtoast'; document.body.appendChild(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2200);
  }
  function paint(btn, on) {
    btn.classList.toggle('on', !!on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    var lbl = btn.querySelector('.favlbl');
    if (lbl) lbl.textContent = on ? 'في المفضلة' : 'أضف للمفضلة';
    btn.setAttribute('title', on ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة');
  }
  function bindAll(){
  var btns = [].slice.call(document.querySelectorAll('[data-fav-kind]'));
  btns.forEach(function (b) {
    if(b.dataset.favBound==='1') return;
    b.dataset.favBound='1';
    var k = b.getAttribute('data-fav-kind'), id = b.getAttribute('data-fav-id');
    var t = b.getAttribute('data-fav-title') || '';
    var h = b.getAttribute('data-fav-href') || location.pathname.split('/').pop();
    paint(b, Q.isFav(k, id));
    b.addEventListener('click', function (e) {
      e.preventDefault();
      /* re-read: some pages fill these in after load (e.g. reciter.html?id=N) */
      k = b.getAttribute('data-fav-kind');
      id = b.getAttribute('data-fav-id');
      t = b.getAttribute('data-fav-title') || '';
      h = b.getAttribute('data-fav-href') || location.pathname.split('/').pop();
      var on = Q.toggleFav(k, id, t, h);
      btns.forEach(function (x) {
        if (x.getAttribute('data-fav-kind') === k && String(x.getAttribute('data-fav-id')) === String(id)) paint(x, on);
      });
      toast(on ? 'أُضيف إلى المفضلة' : 'أُزيل من المفضلة');
    });
  });
  }
  bindAll();
  if(window.MutationObserver){ var t=null; new MutationObserver(function(){ if(t) return; t=setTimeout(function(){ t=null; bindAll(); },200); }).observe(document.documentElement,{childList:true,subtree:true}); }
  window.addEventListener('load',bindAll);
})();
