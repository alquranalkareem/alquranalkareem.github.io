/* تحكم كامل في مشغل السورة: موجة متحركة + السابق/التالي + تكرار + قائمة السور */
(function(){
  var ICON_PREV='<svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M17 5.4v13.2L8 12z" fill="currentColor"/><rect x="5" y="5" width="2.2" height="14" rx="1" fill="currentColor"/></svg>';
  var ICON_NEXT='<svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M7 5.4v13.2L16 12z" fill="currentColor"/><rect x="16.8" y="5" width="2.2" height="14" rx="1" fill="currentColor"/></svg>';
  var ICON_REP='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3.4l2.8 2.8L17 9"/><path d="M19.8 6.2H8.4a4.2 4.2 0 0 0-4.2 4.2"/><path d="M7 20.6l-2.8-2.8L7 15"/><path d="M4.2 17.8h11.4a4.2 4.2 0 0 0 4.2-4.2"/></svg>';
  var ICON_LIST='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 6.5h16M4 12h16M4 17.5h10"/></svg>';

  function ready(fn){ if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',fn); else fn(); }

  ready(function(){
    var ctl=document.querySelector('.ppctl');
    var play=document.querySelector('.pplay');
    if(!ctl||!play||ctl.querySelector('.ppxrow')) return;

    var m=location.pathname.match(/surah-(\d+)\.html/);
    var n=m?parseInt(m[1],10):0;

    /* الموجة */
    var wv=document.createElement('div');
    wv.className='wv';
    var pat=[16,30,20,38,14,26,18,34,22,12,28,36,17,30,14,24,40,18,28,12,34,20,26,16,36,24,14,30,18,28,38,16,26,20,34,14,24,30,18,36,14,26,40,20];
    for(var i=0;i<pat.length;i++){
      var b=document.createElement('i');
      b.style.height=pat[i]+'px';
      b.style.animationDelay=(-((i%11)*0.11)).toFixed(2)+'s';
      wv.appendChild(b);
    }
    ctl.insertBefore(wv, ctl.firstChild);

    /* صف الأزرار */
    var row=document.createElement('div');
    row.className='ppxrow';

    var prev=document.createElement('button');
    prev.type='button'; prev.className='sbtn'; prev.setAttribute('aria-label','السورة السابقة');
    prev.innerHTML=ICON_PREV;
    if(n>1){ prev.addEventListener('click',function(){ location.href='surah-'+(n-1)+'.html'; }); }
    else { prev.disabled=true; prev.style.opacity='.4'; prev.style.cursor='default'; }

    var next=document.createElement('button');
    next.type='button'; next.className='sbtn'; next.setAttribute('aria-label','السورة التالية');
    next.innerHTML=ICON_NEXT;
    if(n>0&&n<114){ next.addEventListener('click',function(){ location.href='surah-'+(n+1)+'.html'; }); }
    else { next.disabled=true; next.style.opacity='.4'; next.style.cursor='default'; }

    var rep=document.createElement('button');
    rep.type='button'; rep.className='sbtn'; rep.setAttribute('aria-label','تكرار'); rep.title='تكرار';
    rep.innerHTML=ICON_REP+'<i class="rbadge" hidden>١</i>';

    var list=document.createElement('a');
    list.className='sbtn'; list.href='surahs.html'; list.setAttribute('aria-label','قائمة السور'); list.title='قائمة السور';
    list.innerHTML=ICON_LIST;

    play.parentNode.insertBefore(row, play);
    row.appendChild(rep);
    row.appendChild(prev);
    row.appendChild(play);
    row.appendChild(next);
    row.appendChild(list);

    var au=document.getElementById('au')||document.querySelector('audio');

    /* التكرار */
    rep.addEventListener('click',function(e){
      e.preventDefault();
      if(!au) return;
      au.loop=!au.loop;
      var badge=rep.querySelector('.rbadge');
      badge.hidden=!au.loop;
      rep.classList.toggle('on',au.loop);
    });

    /* الموجة تتحرك مع التشغيل */
    if(au){
      var sync=function(){ wv.classList.toggle('on', !au.paused && !au.ended); };
      ['play','pause','ended','loadeddata'].forEach(function(ev){ au.addEventListener(ev,sync); });
      sync();
    }
  });
})();
