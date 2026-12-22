/* مشغل واحد لكل الموقع — نسخة مشغل صفحة الشيخ (نفس الماركب والتحكمات) */
(function(){
  if(document.querySelector('.dock')) return;   /* الصفحة فيها المشغل بالفعل */

  var HEIGHTS=[14,26,18,32,12,22,16,28,20,10,24,30,15,26,12,20,34,16,24,10,28,18,22,14,30,20,12,26,16,24,32,14,22,18,28,12,20,26,16,30,12,22,34,18];

  var ICON_PREV='<svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M17 5.4v13.2L8 12z" fill="currentColor"/><rect x="5" y="5" width="2.2" height="14" rx="1" fill="currentColor"/></svg>';
  var ICON_NEXT='<svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M7 5.4v13.2L16 12z" fill="currentColor"/><rect x="16.8" y="5" width="2.2" height="14" rx="1" fill="currentColor"/></svg>';
  var ICON_PLAY='<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M8 5.4v13.2L19 12z" fill="currentColor"/></svg>';
  var ICON_PAUSE='<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="5.4" width="3.6" height="13.2" rx="1.2"/><rect x="13.4" y="5.4" width="3.6" height="13.2" rx="1.2"/></svg>';
  var ICON_REP='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3.4l2.8 2.8L17 9"/><path d="M19.8 6.2H8.4a4.2 4.2 0 0 0-4.2 4.2"/><path d="M7 20.6l-2.8-2.8L7 15"/><path d="M4.2 17.8h11.4a4.2 4.2 0 0 0 4.2-4.2"/></svg>';
  var ICON_VOL='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.4 9.6h3l3.8-3.4v11.6l-3.8-3.4h-3z"/><path d="M15 9.2a3.9 3.9 0 0 1 0 5.6"/></svg>';
  var ICON_LIST='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 6.5h11M4 12h11M4 17.5h7"/><path d="M18.5 15.5l2.5 2-2.5 2z" fill="currentColor" stroke="none"/></svg>';
  var ICON_WAVE='<svg class="dwave-ic" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="9" width="2.4" height="6" rx="1.2"/><rect x="8" y="5" width="2.4" height="14" rx="1.2"/><rect x="13" y="7.5" width="2.4" height="9" rx="1.2"/><rect x="18" y="10" width="2.4" height="4" rx="1.2"/></svg>';

  function bars(){ var h=''; for(var i=0;i<HEIGHTS.length;i++) h+='<i style="height:'+HEIGHTS[i]+'px"></i>'; return h; }
  function ar(s){ return String(s).replace(/[0-9]/g,function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function normNm(t){ return String(t||'').replace(/[\u064B-\u0652\u0670]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,'').trim(); }
  function portraitOf(name){ var M=window.REC_QID||{}; var id=M[normNm(name)]; return id?('photos/rec/'+id+'.jpg'):''; }
  var MSH_THUMB='photos/ms/cov-green-card.png';
  function mmss(s){ s=Math.max(0,Math.floor(s||0)); var m=Math.floor(s/60), x=s%60; return ar(m)+':'+ar(('0'+x).slice(-2)); }
  function ready(fn){ if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',fn); else fn(); }

  function markup(o){
    return '<div class="pat"></div>'
      +'<div class="dwho"><div class="dthumb"><img src="'+o.thumb+'" alt=""><span id="dpThumbName">'+o.title+'</span></div>'
      +'<div class="dtxt"><b id="dpTitle">'+o.title+'</b><span id="dpSub">'+o.sub+'</span>'+ICON_WAVE+'</div></div>'
      +'<div class="dmid"><div class="dctl">'
      +'<button class="sbtn" id="dpPrev" aria-label="السابق">'+ICON_PREV+'</button>'
      +'<button class="bigplay" id="dpPlay" aria-label="تشغيل">'+ICON_PLAY+'</button>'
      +'<button class="sbtn" id="dpNext" aria-label="التالي">'+ICON_NEXT+'</button>'
      +'</div><div class="wavewrap"><div class="wave" id="dpWave">'+bars()+'</div>'
      +'<div class="times"><b id="dpCur">٠٠:٠٠</b><span id="dpDur">—</span></div></div></div>'
      +'<div class="dic">'
      +'<button class="sbtn" id="dpRepeat" aria-label="تكرار" title="تكرار">'+ICON_REP+'<i class="rbadge" id="repBadge" hidden>١</i></button>'
      +'<button class="sbtn" id="dpList" aria-label="قائمة التشغيل">'+ICON_LIST+'</button>'
      +'</div>';
  }

  /* يبني المشغل مكان عنصر قديم ويوصّله بالصوت */
  function build(host,o){
    var d=document.createElement('div');
    d.className='dock'; d.id='dockPlayer';
    d.innerHTML=markup({title:o.title||'',sub:o.sub||'',thumb:o.thumb||'photos/ms/cov-green-card.png'});
    if(host){ host.parentNode.insertBefore(d,host); host.style.display='none'; }
    return d;
  }

  function wire(d,o){
    var au=o.au;
    var wave=d.querySelector('#dpWave'), wbars=[].slice.call(wave.children);
    var playBtn=d.querySelector('#dpPlay'), cur=d.querySelector('#dpCur'), dur=d.querySelector('#dpDur');
    var rep=d.querySelector('#dpRepeat'), badge=d.querySelector('#repBadge');
    var volBtn=d.querySelector('#dpVol'), listBtn=d.querySelector('#dpList');
    var prev=d.querySelector('#dpPrev'), next=d.querySelector('#dpNext');

    function paintBtn(){
      var playing=!au.paused;
      playBtn.innerHTML=playing?ICON_PAUSE:ICON_PLAY;
      playBtn.setAttribute('aria-label',playing?'إيقاف':'تشغيل');
    }
    function paintWave(p){
      var k=Math.round(wbars.length*p/100);
      for(var i=0;i<wbars.length;i++) wbars[i].classList.toggle('on',i<k);
    }
    function refresh(){
      if(!o.info) return;
      var v=o.info()||{};
      if(v.title){ d.querySelector('#dpTitle').textContent=v.title; d.querySelector('#dpThumbName').textContent=v.title; }
      if(v.sub!=null) d.querySelector('#dpSub').textContent=v.sub;
      if(v.thumb){ var im=d.querySelector('.dthumb img'); if(im&&im.getAttribute('src')!==v.thumb) im.src=v.thumb;
        var th=d.querySelector('.dthumb'); if(th) th.classList.toggle('portrait', v.thumb!==MSH_THUMB); }
    }
    function paintRep(){
      var on=!!au.loop;
      rep.classList.toggle('on',on); badge.hidden=!on;
      rep.title=on?'تكرار':'مفيش تكرار';
    }

    playBtn.addEventListener('click',function(){ if(o.onPlay) o.onPlay(); else if(au.paused) au.play().catch(function(){}); else au.pause(); });
    prev.addEventListener('click',function(){ if(o.onPrev) o.onPrev(); });
    next.addEventListener('click',function(){ if(o.onNext) o.onNext(); });
    rep.addEventListener('click',function(){ au.loop=!au.loop; paintRep(); if(o.onRepeat) o.onRepeat(au.loop); });
    if(volBtn) volBtn.addEventListener('click',function(){ au.muted=!au.muted; volBtn.classList.toggle('on',au.muted); });
    listBtn.addEventListener('click',function(){ if(o.onList) o.onList(); });

    au.addEventListener('play',function(){ paintBtn(); refresh(); });
    au.addEventListener('pause',paintBtn);
    au.addEventListener('ended',function(){ paintWave(0); cur.textContent='٠٠:٠٠'; paintBtn(); });
    au.addEventListener('loadedmetadata',function(){ if(isFinite(au.duration)&&au.duration>0) dur.textContent=mmss(au.duration); });
    au.addEventListener('durationchange',function(){ if(isFinite(au.duration)&&au.duration>0) dur.textContent=mmss(au.duration); });
    au.addEventListener('timeupdate',function(){
      cur.textContent=mmss(au.currentTime);
      paintWave(au.duration?Math.min(100,au.currentTime/au.duration*100):0);
    });
    wave.addEventListener('click',function(e){
      if(!au.duration) return;
      var r=wave.getBoundingClientRect();
      var x=(e.clientX-r.left)/r.width;
      if(getComputedStyle(wave).direction==='rtl') x=1-x;
      au.currentTime=Math.max(0,Math.min(1,x))*au.duration;
    });

    paintRep(); paintBtn(); refresh();
    if(isFinite(au.duration)&&au.duration>0) dur.textContent=mmss(au.duration);
    return {refresh:refresh,paintRep:paintRep};
  }

  /* سلايدر الصوت اللي اتحقن قبل المشغل ينتقل جوه صف التحكم */
  function hoistVol(d,host){
    function go(){
      var vw=(host&&host.querySelector('.volwrap'))||document.querySelector('.volwrap');
      var tgt=d.querySelector('.dctl');
      if(vw&&tgt&&!tgt.querySelector('.volwrap')) tgt.appendChild(vw);
    }
    go(); setTimeout(go,80); setTimeout(go,400);
    window.addEventListener('load',go);
  }

  /* ================= السور ================= */
  function surahPage(){
    var au=document.querySelector('audio');
    var host=document.querySelector('.pplayer');
    if(!host||!au) return;
    /* جاي من زر «سمع/تحميل»؟ سيب المشغل المدمج ظاهر وروح عليه على طول */
    if(/[?&]play=1/.test(location.search)){
      host.style.display='block';
      var rp=document.getElementById('recSel');
      function go(){ var y=host.getBoundingClientRect().top+window.pageYOffset-12; window.scrollTo({top:y,behavior:'auto'}); }
      if(document.readyState==='complete') go(); else window.addEventListener('load',function(){ setTimeout(go,60); });
      setTimeout(go,400);
      if(rp){ try{ rp.focus({preventScroll:true}); }catch(e){} }
      return;
    }
    var n=(location.pathname.match(/surah-(\d+)\.html/)||[])[1];
    n=n?parseInt(n,10):0;
    var oldPlay=document.getElementById('playBtn');
    var nameEl=document.querySelector('.ppsel b')||document.getElementById('curSurah');
    var sel=document.getElementById('recSel');
    function recName(){
      if(sel&&sel.options&&sel.selectedIndex>=0){
        var t=sel.options[sel.selectedIndex].textContent||'';
        return t.split('—')[0].replace(/\s+$/,'');
      }
      return '';
    }
    function nm(){ var t=nameEl?nameEl.textContent.trim():''; return t||('سورة '+(n?ar(n):'')); }
    function sb(){ var r=recName(); return r?('بصوت '+r):''; }

    var _pr0=portraitOf(recName());
    var d=build(host,{title:nm(),sub:sb(),thumb:(_pr0||MSH_THUMB)});
    if(_pr0){ var _th0=d.querySelector('.dthumb'); if(_th0) _th0.classList.add('portrait'); }
    var refs=wire(d,{
      au:au,
      info:function(){ return {title:nm(),sub:sb(),thumb:(portraitOf(recName())||MSH_THUMB)}; },
      onPlay:function(){ if(oldPlay) oldPlay.click(); else if(au.paused) au.play().catch(function(){}); else au.pause(); },
      onPrev:function(){ if(n>1) location.href='surah-'+(n-1)+'.html'; },
      onNext:function(){ if(n&&n<114) location.href='surah-'+(n+1)+'.html'; },
      onList:function(){ location.href='surahs.html'; }
    });
    /* زرار تغيير القارئ تحت صورة المصحف */
    (function(){
      var th=d.querySelector('.dthumb'); if(!th||th.querySelector('.dchg')) return;
      var c=document.createElement('button');
      c.type='button'; c.className='dchg';
      c.setAttribute('aria-haspopup','listbox');
      c.innerHTML='<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4.5l3 3-3 3"/><path d="M19 7.5H8.5A3.5 3.5 0 0 0 5 11"/><path d="M8 19.5l-3-3 3-3"/><path d="M5 16.5h10.5A3.5 3.5 0 0 0 19 13"/></svg><span>تغيير القارئ</span>';
      var col=document.createElement('div'); col.className='dthumbcol';
      th.parentNode.insertBefore(col,th); col.appendChild(th); col.appendChild(c);
      var st=document.createElement('style');
      st.textContent='#dockPlayer .dthumbcol{display:flex;flex-direction:column;align-items:stretch;gap:3px;flex:0 0 auto;width:52px}'
        +'#dockPlayer .dchg{display:flex;align-items:center;justify-content:center;gap:2px;width:100%;margin:0;padding:3px 1px;border:0;border-radius:6px;background:#0F5B41;color:#F3E7C8;font-family:inherit;font-size:8px;font-weight:700;line-height:1.15;cursor:pointer;white-space:normal;text-align:center}'
        +'#dockPlayer .dchg svg{flex:0 0 auto;margin-inline-end:2px}'
        +'#dockPlayer .dthumb.portrait #dpThumbName{display:none}'
        +'@media(max-width:420px){#dockPlayer .dthumbcol{width:44px}#dockPlayer .dchg{font-size:7.5px}}';
      document.head.appendChild(st);
      function openPicker(e){
        e.preventDefault(); e.stopPropagation();
        var h=document.querySelector('.pplayer .ppsel');
        if(h){ h.click(); return; }
        var r=document.querySelector('.rsel-btn'); if(r){ r.click(); return; }
        var s=document.getElementById('recSel'); if(s){ try{ if(s.showPicker) s.showPicker(); else s.focus(); }catch(err){ s.focus(); } }
      }
      c.addEventListener('click',openPicker);
      c.addEventListener('touchstart',function(){}, {passive:true});
    })();
    if(n<=1){ var p=d.querySelector('#dpPrev'); p.disabled=true; p.style.opacity='.4'; p.style.cursor='default'; }
    if(n>=114||!n){ var q=d.querySelector('#dpNext'); q.disabled=true; q.style.opacity='.4'; q.style.cursor='default'; }
    if(sel) sel.addEventListener('change',function(){ setTimeout(refs.refresh,60); });
    hoistVol(d,host);
  }

  /* ================= الكهف ================= */
  function kahfPage(){
    var au=document.getElementById('kfaudio');
    var host=document.querySelector('.player');
    if(!au||!host) return;
    var cards=[].slice.call(document.querySelectorAll('.kcard'));
    function active(){ return document.querySelector('.kcard.playing')||cards[0]; }
    function nm(){ var c=active(); return 'سورة الكهف'; }
    function sb(){ var c=active(); return 'بصوت '+((c&&c.getAttribute('data-name'))||''); }
    function th(){ var c=active(); return (c&&c.getAttribute('data-photo'))||'photos/ms/cov-green-card.png'; }

    var d=build(host,{title:nm(),sub:sb(),thumb:th()});
    var refs=wire(d,{
      au:au,
      info:function(){ return {title:nm(),sub:sb(),thumb:th()}; },
      onPlay:function(){
        var c=document.querySelector('.kcard.playing');
        if(!c){ cards[0]&&cards[0].click(); return; }
        if(au.paused) au.play().catch(function(){}); else au.pause();
      },
      onPrev:function(){ step(-1); },
      onNext:function(){ step(1); },
      onList:function(){ var g=document.querySelector('.kgrid'); if(g) g.scrollIntoView({block:'start',behavior:'smooth'}); }
    });
    function step(k){
      var c=active(), i=cards.indexOf(c);
      if(i<0) i=0;
      var j=(i+k+cards.length)%cards.length;
      cards[j].click();
      setTimeout(refs.refresh,150);
    }
    document.querySelectorAll('.kcard').forEach(function(c){ c.addEventListener('click',function(){ setTimeout(refs.refresh,150); }); });
    hoistVol(d,host);
  }


  /* ================= صفحات الكروت: مشغل ثابت تحت ================= */
  function bottomDock(o){
    var au=document.querySelector('audio');
    if(!au) return;
    var items=[].slice.call(document.querySelectorAll(o.items));
    if(!items.length) return;

    var host=o.host?document.querySelector(o.host):null;
    var inCard=o.inCard?document.querySelector(o.inCard):null;
    var d=document.createElement('div');
    d.className='dock '+(inCard?'indock':'dockbar');
    d.id='dockPlayer';
    d.innerHTML=markup({title:o.title||'',sub:'',thumb:o.thumb||'photos/ms/cov-green-card.png'});
    if(inCard){ inCard.appendChild(d); d.addEventListener('click',function(e){ e.stopPropagation(); }); }
    else if(host){ host.parentNode.insertBefore(d,host); host.style.display='none'; }
    else document.body.appendChild(d);

    function curEl(){
      var c=document.querySelector(o.cur);
      if(c) return c;
      var src=au.currentSrc||au.src||'';
      for(var i=0;i<items.length;i++){
        var s=items[i].getAttribute('data-src')||items[i].getAttribute('data-audio')||'';
        if(s&&src&&s.split(',')[0]===src) return items[i];
      }
      return null;
    }
    var refs=wire(d,{
      au:au,
      info:function(){ return o.info?o.info(curEl()):{}; },
      onPlay:function(){
        var c=curEl();
        if(!c){ items[0].click(); return; }
        if(au.paused) au.play().catch(function(){}); else au.pause();
      },
      onPrev:function(){ step(-1); },
      onNext:function(){ step(1); },
      onList:function(){
        var t=o.list?document.querySelector(o.list):null;
        if(t) t.scrollIntoView({block:'start',behavior:'smooth'});
        else if(o.listHref) location.href=o.listHref;
      }
    });
    function step(k){
      var c=curEl(), i=c?items.indexOf(c):-1;
      if(i<0) i=0;
      var j=(i+k+items.length)%items.length;
      items[j].click();
      setTimeout(refs.refresh,200);
    }
    function pad(){ if(inCard) return; document.body.style.paddingBottom=(d.offsetHeight+26)+'px'; }
    au.addEventListener('play',function(){ if(!inCard) d.classList.add('on'); pad(); setTimeout(refs.refresh,120); });
    window.addEventListener('resize',function(){ if(d.classList.contains('on')) pad(); });
    items.forEach(function(b){ b.addEventListener('click',function(){ if(!inCard) d.classList.add('on'); setTimeout(refs.refresh,200); }); });
    if(o.watchSel){ document.querySelectorAll(o.watchSel).forEach(function(b){ b.addEventListener('click',function(){ setTimeout(refs.refresh,200); }); }); }
    hoistVol(d,null);
    refs.refresh();
  }

  function surahNameFromSrc(el){
    var s=(el&&(el.getAttribute('data-src')||el.getAttribute('data-audio')))||'';
    var m=s.match(/(\d{3})\.mp3/);
    if(!m) return '';
    var n=parseInt(m[1],10);
    var Q=window.QDATA&&window.QDATA.s;
    if(Q&&Q[n-1]) return 'سورة '+Q[n-1][0];
    return '';
  }

  ready(function(){
    var p=(location.pathname.split('/').pop()||'index.html');
    if(/^surah-\d+\.html$/.test(p)) surahPage();
    else if(p==='kahf.html') kahfPage();
    else if(p==='ruqya.html') bottomDock({
      items:'[data-play]', cur:'.on[data-play]', host:'.rqfix', list:'.rqcards',
      title:'الرقية الشرعية',
      info:function(c){
        var t=(document.getElementById('rqftitle')||{}).textContent||'الرقية الشرعية';
        var s=(document.getElementById('rqfsub')||{}).textContent||'';
        return {title:t.trim(),sub:s.trim()};
      }
    });
    else if(p==='tilawat.html') bottomDock({
      items:'.tvb1,.tva,.tvplayer', cur:'.tva.on', list:'.tvgrid', inCard:'.tvplayer',
      title:'تلاوات مختارة',
      info:function(c){
        if(!c) return {};
        var s=c.getAttribute('data-s');
        var t=s?('سورة '+s):surahNameFromSrc(c);
        var art=c.closest('.tvc');
        var nm=art?(art.getAttribute('data-r')||''):'';
        if(!nm){ var mt=document.querySelector('.tvnow'); nm=mt?(mt.textContent.split('·')[1]||'').trim():''; }
        return {title:t||'تلاوة',sub:nm?('بصوت '+nm):''};
      }
    });
    else if(p==='adhkar.html') bottomDock({
      items:'.adplay', cur:'.adplay.on', list:'.adtabs',
      title:'الأذكار والأدعية',
      info:function(c){
        if(!c) return {};
        var card=c.closest('.adc');
        var h=card?(card.querySelector('h3,b')||{}).textContent:'';
        return {title:(h||'ذكر').trim(),sub:''};
      }
    });
    else if(p==='reciters.html') bottomDock({
      items:'.rcplay', cur:'.rcplay.on', list:'.rcgrid',
      title:'القرّاء',
      info:function(c){
        if(!c) return {};
        var nm=c.getAttribute('data-nm')||'';
        var t=surahNameFromSrc(c)||'تلاوة';
        return {title:t,sub:nm?('بصوت '+nm):''};
      }
    });
  });
})();
