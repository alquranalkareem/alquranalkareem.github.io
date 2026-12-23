/* The one download path for the whole site.
   A cross-origin file link cannot be saved with the plain download attribute (browsers ignore
   it across origins) and fetching it into a Blob keeps the whole file in the page's memory.
   Instead the service worker re-serves the file with Content-Disposition: attachment and the
   request is made from a hidden frame: the browser's download manager owns the transfer, the
   page is never navigated, and a visitor can change page or close it without stopping the file.
   Keep every download decision here; no other script should open a file by navigation. */
(function(){
  var SW='./sw-onefile.js?v=3';
  function enc(x){ return encodeURIComponent(x); }
  function nameOf(a){
    var n=a.getAttribute('download');
    if(n && n!=='' && n!=='true') return n;
    try{
      var base=decodeURIComponent((a.pathname||'').split('/').pop()||'');
      if(base) return base;
    }catch(e){}
    return 'file.mp3';
  }
  function ready(){
    if(!('serviceWorker' in navigator)) return Promise.resolve(false);
    if(navigator.serviceWorker.controller) return Promise.resolve(true);
    return navigator.serviceWorker.register(SW,{scope:'./'})
      .then(function(){ return navigator.serviceWorker.ready; })
      .then(function(){ return true; })
      .catch(function(){ return false; });
  }
  /* same-origin url the worker answers with Content-Disposition; a plain anchor with the
     download attribute saves it without leaving the page and without an async hop, which is
     what mobile browsers need */
  function swUrl(url,name){ return './__onefile?direct='+enc(url)+'&name='+enc(name||'file.mp3'); }
  function pull(url,name){
    var a=document.createElement('a');
    a.href=swUrl(url,name); a.download=name||'file.mp3'; a.rel='noopener';
    document.body.appendChild(a); a.click();
    setTimeout(function(){ if(a.parentNode) a.parentNode.removeChild(a); },10000);
  }
  function go(url,name){
    if(navigator.serviceWorker&&navigator.serviceWorker.controller){ pull(url,name); return; }
    ready().then(function(ok){
      if(ok){ pull(url,name); return; }
      var a=document.createElement('a');
      a.href=url; a.target='_blank'; a.rel='noopener';
      document.body.appendChild(a); a.click();
      setTimeout(function(){ if(a.parentNode) a.parentNode.removeChild(a); },5000);
    });
  }
  window.DL={go:go,pull:pull};
  try{ ready(); }catch(e){}
  document.addEventListener('click',function(e){
    var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;
    if(!a || a.hasAttribute('data-nodl')) return;
    var u;
    try{ u=new URL(a.href,location.href); }catch(err){ return; }
    if(u.origin===location.origin) return;           /* same origin: the browser handles it */
    var isFile=/\.(mp3|m4a|ogg|wav|zip|pdf)(\?|#|$)/i.test(u.pathname||'');
    var wants=a.hasAttribute('download') ||
              /تحميل|تنزيل|download/i.test((a.textContent||'')+' '+(a.getAttribute('aria-label')||'')+' '+(a.getAttribute('title')||''));
    if(!isFile || !wants) return;                    /* listening links stay untouched */
    e.preventDefault();
    go(u.href, nameOf(a));
  },true);
})();
