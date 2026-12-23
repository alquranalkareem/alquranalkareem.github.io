/* مشغل واحد لكل الموقع — نسخة مشغل صفحة الشيخ (نفس الماركب والتحكمات) */
(function(){
  if(document.querySelector('.dock')) return;   /* الصفحة فيها المشغل بالفعل */

  var HEIGHTS=[14,24,17,28,13,21,16,25,19,11,22,27,15,24,13,19,30,16,22,11,25,17,17,25,11,22,16,30,19,13,24,15,27,22,11,19,25,16,21,13,28,17,24,14];

  var ICON_PREV='<svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M17 5.4v13.2L8 12z" fill="currentColor"/><rect x="5" y="5" width="2.2" height="14" rx="1" fill="currentColor"/></svg>';
  var ICON_NEXT='<svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M7 5.4v13.2L16 12z" fill="currentColor"/><rect x="16.8" y="5" width="2.2" height="14" rx="1" fill="currentColor"/></svg>';
  var ICON_PLAY='<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M8 5.4v13.2L19 12z" fill="currentColor"/></svg>';
  var ICON_PAUSE='<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="5.4" width="3.6" height="13.2" rx="1.2"/><rect x="13.4" y="5.4" width="3.6" height="13.2" rx="1.2"/></svg>';
  var ICON_REP='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3.4l2.8 2.8L17 9"/><path d="M19.8 6.2H8.4a4.2 4.2 0 0 0-4.2 4.2"/><path d="M7 20.6l-2.8-2.8L7 15"/><path d="M4.2 17.8h11.4a4.2 4.2 0 0 0 4.2-4.2"/></svg>';
  var ICON_VOL='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.4 9.6h3l3.8-3.4v11.6l-3.8-3.4h-3z"/><path d="M15 9.2a3.9 3.9 0 0 1 0 5.6"/></svg>';
  var ICON_LIST='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 6.5h11M4 12h11M4 17.5h7"/><path d="M18.5 15.5l2.5 2-2.5 2z" fill="currentColor" stroke="none"/></svg>';
  var ICON_WAVE='<svg class="dwave-ic" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="9" width="2.4" height="6" rx="1.2"/><rect x="8" y="5" width="2.4" height="14" rx="1.2"/><rect x="13" y="7.5" width="2.4" height="9" rx="1.2"/><rect x="18" y="10" width="2.4" height="4" rx="1.2"/></svg>';

  function bars(){ var h=''; for(var i=0;i<HEIGHTS.length;i++) h+='<i style="height:'+HEIGHTS[i]+'px;animation-delay:'+((i%7)*80)+'ms"></i>'; return h; }
  function ar(s){ return String(s).replace(/[0-9]/g,function(d){ return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function normNm(t){ return String(t||'').replace(/[\u064B-\u0652\u0670]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,'').trim(); }
  function portraitOf(name){ var M=window.REC_QID||{}, P=window.REC_PHOTOS||{}; var id=M[normNm(name)];
    if(!id) return '';
    /* الصورة الحقيقية من نفس الخريطة اللي بتستخدمها صفحات القرّاء، والـ id خطة احتياطية */
    return P[id]||('photos/rec/'+id+'.jpg'); }
  var MSH_THUMB='photos/ms/cov-green-card.png';
  function mmss(s){ s=Math.max(0,Math.floor(s||0)); var m=Math.floor(s/60), x=s%60; return ar(m)+':'+ar(('0'+x).slice(-2)); }
  function ready(fn){ if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',fn); else fn(); }

  function markup(o){
    return '<div class="pat"></div>'
      +'<div class="dwho"><div class="dthumb"><canvas class="daura" aria-hidden="true"></canvas><img src="'+o.thumb+'" alt=""><span id="dpThumbName">'+o.title+'</span></div>'
      +'<div class="dtxt"><b id="dpTitle">'+o.title+'</b><span id="dpSub">'+o.sub+'</span></div></div>'
      +'<div class="dmid"><div class="dctl"><span class="dsp" aria-hidden="true"></span>'
      +'<button class="sbtn" id="dpPrev" aria-label="السابق">'+ICON_PREV+'</button>'
      +'<button class="bigplay" id="dpPlay" aria-label="تشغيل">'+ICON_PLAY+'</button>'
      +'<button class="sbtn" id="dpNext" aria-label="التالي">'+ICON_NEXT+'</button>'
      +'</div><div class="wavewrap"><div class="wave" id="dpWave">'+bars()+'</div>'
      +'<div class="times"><b id="dpCur">٠:٠٠</b><span id="dpDur" hidden>—</span></div></div></div>'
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

    /* ===== هالة ملوّنة حوالين الوسام وقت التشغيل — نفس تقنية صفحة القارئ ===== */
    var AURA=(function(){
      var cv=d.querySelector('.daura'); if(!cv) return null;
      var g=cv.getContext('2d'); if(!g) return null;
      var N=96, DPR=1, vals=[], STOPS=[], raf=0, ph=0, rot=0, actx=null, an=null, dat=null, curW=0;
      var PAL=[[0,'#0f0fe4'],[15,'#1010e6'],[30,'#0907eb'],[45,'#0e5ef3'],[60,'#12cdec'],
               [75,'#20d4a4'],[90,'#10ed3b'],[105,'#5ee329'],[120,'#bddb22'],[135,'#fcaa05'],
               [150,'#ee1f09'],[165,'#ed0d0e'],[180,'#dd1716']];
      function hex2rgb(h){ h=h.slice(1); return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]; }
      function colAt(a){
        a=((a%360)+360)%360; if(a>180) a=360-a;
        var i=0; while(i<PAL.length-2 && a>PAL[i+1][0]) i++;
        var A=PAL[i], B=PAL[i+1], t=(a-A[0])/((B[0]-A[0])||1);
        if(t<0)t=0; if(t>1)t=1;
        var ca=hex2rgb(A[1]), cb=hex2rgb(B[1]);
        return 'rgb('+Math.round(ca[0]+(cb[0]-ca[0])*t)+','+Math.round(ca[1]+(cb[1]-ca[1])*t)+','+Math.round(ca[2]+(cb[2]-ca[2])*t)+')';
      }
      for(var q=0;q<=360;q+=3) STOPS.push([q/360,colAt(q)]);
      for(var i2=0;i2<N;i2++) vals.push(0);
      function band(cx,cy,R,base,amp,rip){
        var pts=[],i,a,r;
        for(i=0;i<N;i++){ a=-Math.PI/2+i*2*Math.PI/N; r=R+base+amp*vals[i]+rip*Math.sin(ph*1.7+i*0.62); pts.push([cx+Math.cos(a)*r, cy+Math.sin(a)*r]); }
        g.beginPath(); g.moveTo(pts[0][0],pts[0][1]);
        for(i=1;i<=N;i++){
          var p0=pts[(i-1+N)%N], p1=pts[i%N], p2=pts[(i+1)%N], p3=pts[(i+2)%N];
          g.bezierCurveTo(p1[0]+(p2[0]-p0[0])/6, p1[1]+(p2[1]-p0[1])/6, p2[0]-(p3[0]-p1[0])/6, p2[1]-(p3[1]-p1[1])/6, p2[0], p2[1]);
        }
        var a0=-Math.PI/2; g.lineTo(cx+Math.cos(a0)*R, cy+Math.sin(a0)*R);
        g.arc(cx,cy,R,a0,a0+2*Math.PI,false); g.closePath();
      }
      function size(){
        /* الهالة بتتحسب من عرض الصورة المستديرة نفسها (٦٢٫٤٪ من صندوق الوسام) مش من الصندوق */
        var th=d.querySelector('.dthumb'); if(!th) return 0;
        var im=th.querySelector('img');
        var w=im?im.getBoundingClientRect().width:0;
        if(!w) w=th.getBoundingClientRect().width*0.624;
        if(!w) return 0;
        var side=Math.round(w*2.6);
        if(side===curW) return w;
        curW=side; DPR=Math.min(2,window.devicePixelRatio||1);
        cv.width=Math.round(side*DPR); cv.height=Math.round(side*DPR);
        cv.style.width=side+'px'; cv.style.height=side+'px';
        return w;
      }
      function draw(w){
        if(!w) return;
        var cx=cv.width/2, cy=cv.height/2;
        g.clearRect(0,0,cv.width,cv.height);
        /* نفس نظام صفحة القارئ: حلقة واحدة ناعمة من QAura بدل قوس قزح */
        if(window.QAura){
          var RQ=window.QAura.radius(w)*DPR;
          window.QAura.paint(g,cv,cx,cy,RQ,vals,N,ph,rot,{glint:true, dat:dat});
          return;
        }
        var R=w*0.47*DPR;
        var base=R*0.045, amp=R*0.055, rip=amp*0.30;
        var cg=g.createConicGradient(-Math.PI/2,cx,cy);
        for(var s2=0;s2<STOPS.length;s2++) cg.addColorStop(STOPS[s2][0],STOPS[s2][1]);
        g.save(); g.fillStyle=cg;
        g.filter='blur('+Math.max(2.5,R*0.110).toFixed(1)+'px)'; g.globalAlpha=0.50;
        band(cx,cy,R,base,amp,rip); g.fill();
        g.filter='blur('+Math.max(1.0,R*0.032).toFixed(1)+'px)'; g.globalAlpha=0.85;
        band(cx,cy,R,base,amp,rip); g.fill();
        g.restore();
        /* الهالة تفضل بره حرف الوسام — مفيش توهّج جوه الدايرة */
        g.save(); g.globalCompositeOperation='destination-out';
        g.beginPath(); g.arc(cx,cy,R*0.985,0,2*Math.PI,false); g.fill();
        g.restore();
      }
      /* مش بنعمل MediaElementSource خالص هنا: توصيله بيحوّل صوت العنصر جوه AudioContext،
         ولو الـcontext مقفول (سياسة التشغيل التلقائي) الصوت بيختفي تمامًا والعنصر بيكمل.
         الهالة هنا بتتحرك بشكل جمالي، والصوت بيفضل مباشر من العنصر — مفيش أي مخاطرة على الصوت. */
      function initAudio(){ return; }
      function frame(){
        raf=0;
        if(!au.paused){ raf=requestAnimationFrame(frame); } else { return; }
        ph+=0.055; rot+=0.010;
        var i,k,v;
        if(an&&dat){
          an.getByteFrequencyData(dat);
          for(i=0;i<N;i++){ k=Math.floor(i/N*dat.length); v=(dat[k]||0)/255; vals[i]=vals[i]*0.72+v*0.28; }
        }else{
          for(i=0;i<N;i++){ vals[i]=0.35+0.30*Math.sin(ph*1.9+i*0.5)+0.15*Math.sin(ph*3.1+i*1.3); if(vals[i]<0)vals[i]=0; }
        }
        draw(size());
      }
      return {
        start:function(){
          if(!d.querySelector('.dthumb.portrait')) return;
          initAudio();
          try{ if(actx&&actx.state==='suspended') actx.resume(); }catch(e){}
          cv.classList.add('on'); size();
          if(!raf) raf=requestAnimationFrame(frame);
        },
        stop:function(){ cv.classList.remove('on'); if(raf){ cancelAnimationFrame(raf); raf=0; }
          /* وقت الوقفة الهالة تختفي بالكامل — مفيش أثر ساكن */
          setTimeout(function(){ if(au.paused){ try{ g.clearRect(0,0,cv.width,cv.height); }catch(e){} } },420);
        }
      };
    })();
    if(AURA){
      au.addEventListener('play',function(){ setTimeout(AURA.start,30); });
      au.addEventListener('pause',function(){ AURA.stop(); });
      window.addEventListener('resize',function(){ if(!au.paused) AURA.start(); });
    }

    /* لو صورة القارئ مش موجودة: المصحف لوحده بنفس شكل صفحة الشيخ (حدّ ذهبي وظل، بدون إطار ولا زوايا) */
    var badThumb=null;
    function ensureGoldEdge(){
      if(document.getElementById('goldEdge')) return;
      var ns='http://www.w3.org/2000/svg';
      var sv=document.createElementNS(ns,'svg');
      sv.setAttribute('width','0'); sv.setAttribute('height','0'); sv.setAttribute('aria-hidden','true'); sv.setAttribute('focusable','false');
      sv.style.cssText='position:absolute;left:-9999px;top:0';
      sv.innerHTML='<defs><filter id="goldEdge" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius="1" result="d"/><feFlood flood-color="#C8A24A" result="g"/><feComposite in="g" in2="d" operator="in" result="edge"/><feMerge><feMergeNode in="edge"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
      document.body.appendChild(sv);
    }
    function thumbState(src){
      var th=d.querySelector('.dthumb'); if(!th) return;
      var msh=(src===MSH_THUMB);
      th.classList.toggle('msh', msh);
      th.classList.toggle('portrait', !msh);
      if(msh) ensureGoldEdge();
    }
    (function(){
      var im=d.querySelector('.dthumb img');
      if(!im) return;
      function fb(){
        var cur=im.getAttribute('src')||'';
        if(cur===MSH_THUMB) return;
        badThumb=cur; im.src=MSH_THUMB; thumbState(MSH_THUMB);
      }
      im.addEventListener('error',fb);
      im.addEventListener('load',function(){ thumbState(im.getAttribute('src')||''); });
      if(im.complete&&im.naturalWidth===0&&im.getAttribute('src')&&im.getAttribute('src')!==MSH_THUMB) fb();
    })();
    function paintBtn(){
      var playing=!au.paused;
      playBtn.innerHTML=playing?ICON_PAUSE:ICON_PLAY;
      playBtn.setAttribute('aria-label',playing?'إيقاف':'تشغيل');
      if(wave) wave.classList.toggle('play', playing);
    }
    function paintWave(p){
      var k=Math.round(wbars.length*p/100);
      for(var i=0;i<wbars.length;i++) wbars[i].classList.toggle('on',i<k);
    }
    function refresh(){
      if(!o.info) return;
      var v=o.info()||{};
      var ayT=(window.__ayTitle&&au&&/everyayah\.com/.test(au.getAttribute('src')||''))?window.__ayTitle:'';
      if(ayT){ d.querySelector('#dpTitle').textContent=ayT; }
      else if(v.title){ d.querySelector('#dpTitle').textContent=v.title; d.querySelector('#dpThumbName').textContent=v.title; }
      if(v.sub!=null) d.querySelector('#dpSub').textContent=v.sub;
      if(v.thumb){ var im=d.querySelector('.dthumb img'); var src=(badThumb&&v.thumb===badThumb)?MSH_THUMB:v.thumb;
        if(im&&im.getAttribute('src')!==src) im.src=src;
        thumbState(src); }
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
    /* صوت واحد بس: لو فيه سلايدر صوت (vol.js) بنخفي زرار الكتم الأعمى ده ونسيب السلايدر،
       ولو مفيش، الزرار بيعكس الحالة الحقيقية (muted أو volume=0) بأيقونة مكتوم واضحة */
    function volOff(){ return !!(au.muted||au.volume===0); }
    function paintVol(){
      if(!volBtn) return;
      var off=volOff();
      volBtn.classList.toggle('on',off);
      volBtn.setAttribute('aria-label',off?'الصوت مكتوم':'الصوت شغّال');
      volBtn.setAttribute('title',off?'الصوت مكتوم':'الصوت شغّال');
      var sv=volBtn.querySelector('svg');
      if(sv && off && !volBtn.__offIcon){
        volBtn.__onIcon=sv.outerHTML;
        sv.outerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.2L12 5.4v13.2L7.2 14.5H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
        volBtn.__offIcon=true;
      }else if(volBtn.__offIcon && !off && volBtn.__onIcon){
        var cur=volBtn.querySelector('svg');
        if(cur) cur.outerHTML=volBtn.__onIcon;
        volBtn.__offIcon=false;
      }
    }
    if(volBtn){
      volBtn.addEventListener('click',function(){
        var slider=document.querySelector('.volwrap .vbtn');
        if(slider && slider!==volBtn){ slider.click(); return; }
        au.muted=!au.muted; paintVol();
      });
      au.addEventListener('volumechange',paintVol);
      paintVol();
      /* فيه سلايدر صوت في نفس الصف؟ نسيبه لوحده ونخفي الزرار المكرر */
      setTimeout(function(){
        var slider=document.querySelector('.volwrap .vbtn');
        if(slider && volBtn.parentNode && volBtn.parentNode!==slider.parentNode){
          volBtn.style.display='none';
          volBtn.setAttribute('aria-hidden','true');
        }
      },300);
    }
    listBtn.addEventListener('click',function(){ if(o.onList) o.onList(); });

    au.addEventListener('play',function(){ paintBtn(); refresh(); });
    au.addEventListener('pause',paintBtn);
    au.addEventListener('ended',function(){ paintWave(0); cur.textContent='٠٠:٠٠'; paintBtn(); });
    au.addEventListener('loadedmetadata',function(){ if(isFinite(au.duration)&&au.duration>0){ dur.textContent=mmss(au.duration); dur.hidden=false; } });
    au.addEventListener('durationchange',function(){ if(isFinite(au.duration)&&au.duration>0){ dur.textContent=mmss(au.duration); dur.hidden=false; } });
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
    if(isFinite(au.duration)&&au.duration>0){ dur.textContent=mmss(au.duration); dur.hidden=false; }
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

    /* صورة القارئ في المشغّل = نفس صورته في صفحته بالظبط (#rPhoto) — مصدر واحد، مفيش خريطة تانية */
    function pagePortrait(){
      var im=document.getElementById('rPhoto');
      var src=im?(im.getAttribute('src')||''):'';
      if(!src) return '';
      if(src.indexOf('cov-green-card')>=0) return '';
      if(src.indexOf('mushaf')>=0) return '';
      return src;
    }
    var _pr0=pagePortrait()||portraitOf(recName());
    var d=build(host,{title:nm(),sub:sb(),thumb:(_pr0||MSH_THUMB)});
    if(_pr0){ var _th0=d.querySelector('.dthumb'); if(_th0) _th0.classList.add('portrait'); }
    /* لو صورة الصفحة بتتبدّل بعد تحميلها (زي صفحات القرّاء)، المشغّل ياخدها هي كمان على طول */
    (function(){
      function syncThumb(){
        var sp=pagePortrait(); if(!sp) return;
        var dth=d.querySelector('.dthumb'), dimg=dth?dth.querySelector('img'):null;
        if(!dimg) return;
        if((dimg.getAttribute('src')||'')!==sp){ dimg.setAttribute('src',sp); }
        dth.classList.add('portrait'); dth.classList.remove('msh');
      }
      var im0=document.getElementById('rPhoto');
      if(im0){ im0.addEventListener('load',syncThumb); }
      setTimeout(syncThumb,250); setTimeout(syncThumb,900); setTimeout(syncThumb,2000);
    })();
    var refs=wire(d,{
      au:au,
      info:function(){ return {title:nm(),sub:sb(),thumb:(pagePortrait()||portraitOf(recName())||MSH_THUMB)}; },
      onPlay:function(){
        /* لو الزرار بيشغّل: بنكلّك زرار الصفحة، وبعدها بنتأكد إن الصوت بدأ فعلاً.
           أول ضغطة بعد ما المصدر يتغيّر بيرفض المتصفح play() (التحميل بيقطع الطلب)
           فبنعيد المحاولة لحد ما يشتغل — من غير ما نعمل pause بالغلط */
        var wasPaused=au.paused;
        if(oldPlay) oldPlay.click();
        else if(wasPaused) au.play().catch(function(){});
        else au.pause();
        if(!wasPaused) return;
        var tries=0;
        (function retry(){
          if(!au.paused) return;
          if(tries>=5) return;
          var wait=tries===0?180:420;
          tries++;
          setTimeout(function(){
            if(!au.paused) return;
            try{
              var pr=au.play();
              if(pr&&pr.catch) pr.catch(function(){ retry(); });
              else retry();
            }catch(e){ retry(); }
          },wait);
        })();
      },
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
        +'#dockPlayer .dthumb.portrait{border:0;border-radius:0;overflow:visible;background:none}'
        +'#dockPlayer .dthumb.portrait img{position:absolute;left:18.8%;top:18.8%;width:62.4%;height:62.4%;border-radius:50%;object-fit:cover;display:block;z-index:1;background:#FFFDF8}'
        +'#dockPlayer .dthumb.portrait::after{content:none!important;display:none!important;background:none!important}'
        +'#dockPlayer .dthumb.portrait img{box-sizing:border-box;border:2px solid #C8A24A}'
        +'#dockPlayer .dsp{flex:0 0 auto;width:32px;height:32px;display:block}'
        +'@media(max-width:900px){#dockPlayer .dthumbcol{width:96px}'
        +'#dockPlayer .dchg{width:100%;max-width:96px;align-self:center;font-size:9px;padding:4px 6px;white-space:nowrap;gap:3px;border-radius:7px;overflow:hidden}'
        +'#dockPlayer .dchg svg{width:10px;height:10px}}'
        +'#dockPlayer .daura{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:0;pointer-events:none;opacity:0;transition:opacity .22s linear}'
        +'#dockPlayer .dthumb.portrait .daura.on{opacity:1}'
        +'#dockPlayer .dthumb.msh{border:0;border-radius:0;background:none;box-shadow:none;overflow:visible}'
        +'#dockPlayer .dthumb.msh img{width:100%;height:100%;object-fit:contain;border-radius:0;background:none;filter:url(#goldEdge) drop-shadow(0 8px 14px rgba(31,60,45,.24)) drop-shadow(0 2px 3px rgba(31,60,45,.18))}'
        +'#dockPlayer .dthumb.msh #dpThumbName{display:none}'
        +'@media(max-width:420px){#dockPlayer .dthumbcol{width:96px}#dockPlayer .dchg{font-size:8.5px;padding:4px 5px}}'
        +'.dchgp{position:fixed;z-index:9000;background:#0B4A34;border:1px solid #C8A24A;border-radius:14px;box-shadow:0 18px 40px rgba(6,36,25,.45);overflow:hidden;display:flex;flex-direction:column;font-family:inherit}'
        +'.dchgp[hidden]{display:none}'
        +'.dchgp-s{padding:8px;border-bottom:1px solid rgba(230,205,146,.22)}'
        +'.dchgp-q{width:100%;box-sizing:border-box;background:rgba(255,253,248,.08);border:1px solid rgba(230,205,146,.3);border-radius:9px;color:#FBF3DF;font-family:inherit;font-size:12.5px;padding:8px 10px;outline:none}'
        +'.dchgp-q::placeholder{color:#9FBDAF}'
        +'.dchgp-q:focus{border-color:#D9B45E}'
        +'.dchgp-l{overflow-y:auto;-webkit-overflow-scrolling:touch}'
        +'.dchgp-row{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid rgba(230,205,146,.1);cursor:pointer;color:#FBF3DF}'
        +'.dchgp-row:last-child{border-bottom:0}'
        +'.dchgp-row:active{background:rgba(230,205,146,.14)}'
        +'.dchgp-row.on{background:rgba(230,205,146,.16)}'
        +'.dchgp-nm{flex:1;font-size:13px;font-weight:700;color:#FBF3DF}'
        +'.dchgp-ty{font-size:11px;color:#9FBDAF}'
        +'.dchgp-ck{color:#D9B45E;opacity:0;flex:0 0 auto}'
        +'.dchgp-row.on .dchgp-ck{opacity:1}'
        +'.dchgp-empty{padding:14px;text-align:center;color:#9FBDAF;font-size:12px}';
      document.head.appendChild(st);
      /* ===== قائمة قراء السورة دي: بتفتح من الزرار نفسه وبتغيّر القارئ في نفس الصفحة ===== */
      var panel=null, qEl=null, listEl=null;
      function esc(t){ return String(t==null?'':t).replace(/[&<>"]/g,function(ch){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]; }); }
      function pickRows(){
        var out=[], s=document.getElementById('recSel');
        if(!s||!s.options) return out;
        for(var i=0;i<s.options.length;i++){
          var o=s.options[i], t=(o.text||'').trim();
          if(!t) continue;
          if(o.hidden||o.getAttribute('data-noayah')==='1') continue;
          var parts=t.split('—');
          var nmv=(parts[0]||'').trim(); if(!nmv) continue;
          out.push({name:nmv, type:(parts[1]||'').trim(), v:o.value});
        }
        return out;
      }
      function render(q){
        var s=document.getElementById('recSel'), cur=s?String(s.value):'';
        var all=pickRows(), nq=normNm(q||''), h='', n=0;
        for(var i=0;i<all.length;i++){
          var r=all[i];
          if(nq && normNm(r.name).indexOf(nq)<0) continue;
          n++;
          var on=String(r.v)===cur;
          h+='<div class="dchgp-row'+(on?' on':'')+'" data-v="'+esc(r.v)+'" role="option" aria-selected="'+(on?'true':'false')+'">'
            +'<span class="dchgp-nm">'+esc(r.name)+'</span>'
            +(r.type?'<span class="dchgp-ty">'+esc(r.type)+'</span>':'')
            +'<svg class="dchgp-ck" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>'
            +'</div>';
        }
        listEl.innerHTML=h||'<div class="dchgp-empty">مفيش قارئ بالاسم ده</div>';
        listEl.scrollTop=0;
        panel.setAttribute('data-count',n);
      }
      function placePanel(){
        var r=c.getBoundingClientRect();
        var w=Math.min(340,window.innerWidth-16);
        panel.style.width=w+'px';
        var left=r.left+r.width-w; if(left<8) left=8;
        if(left+w>window.innerWidth-8) left=window.innerWidth-8-w;
        panel.style.left=left+'px';
        var below=window.innerHeight-r.bottom-12, above=r.top-12;
        if(below<220 && above>below){
          panel.style.top='auto'; panel.style.bottom=(window.innerHeight-r.top+6)+'px';
          panel.style.maxHeight=Math.min(380,above)+'px';
        }else{
          panel.style.bottom='auto'; panel.style.top=(r.bottom+6)+'px';
          panel.style.maxHeight=Math.min(380,Math.max(180,below))+'px';
        }
      }
      function closePanel(){ if(!panel) return; panel.hidden=true; c.setAttribute('aria-expanded','false'); }
      function openPanel(){
        if(!panel){
          panel=document.createElement('div');
          panel.className='dchgp'; panel.hidden=true;
          panel.innerHTML='<div class="dchgp-s"><input type="search" class="dchgp-q" placeholder="ابحث باسم القارئ…" aria-label="بحث في قراء السورة" autocomplete="off"></div><div class="dchgp-l" role="listbox" aria-label="قراء السورة"></div>';
          document.body.appendChild(panel);
          qEl=panel.querySelector('.dchgp-q'); listEl=panel.querySelector('.dchgp-l');
          qEl.addEventListener('input',function(){ render(qEl.value); });
          listEl.addEventListener('click',function(e){
            var row=e.target.closest?e.target.closest('.dchgp-row'):null;
            if(!row) return;
            var v=row.getAttribute('data-v'); if(v==null) return;
            var s=document.getElementById('recSel');
            if(s && String(s.value)!==String(v)){ s.value=v; s.dispatchEvent(new Event('change',{bubbles:true})); }
            closePanel();
            setTimeout(function(){ if(refs&&refs.refresh) refs.refresh(); },80);
          });
          document.addEventListener('click',function(e){
            if(!panel||panel.hidden) return;
            if(panel.contains(e.target)||c.contains(e.target)) return;
            closePanel();
          },true);
          document.addEventListener('keydown',function(e){
            if(!panel||panel.hidden) return;
            if(e.key==='Escape'){ closePanel(); c.focus(); }
          });
          window.addEventListener('scroll',function(){ if(panel&&!panel.hidden) placePanel(); },{passive:true});
        }
        if(!pickRows().length) return;
        render('');
        qEl.value='';
        panel.hidden=false;
        c.setAttribute('aria-expanded','true');
        placePanel();
        setTimeout(function(){ try{ qEl.focus({preventScroll:true}); }catch(e){} },30);
      }
      function openPicker(e){
        e.preventDefault(); e.stopPropagation();
        if(panel && !panel.hidden){ closePanel(); return; }
        openPanel();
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
        /* صورة القارئ من كارت القرّاء نفسه — نفس اللي في الصفحة، ولو مفيش صورة يبقى المصحف */
        var card=c.closest?c.closest('.rcc'):null;
        var ph=card?card.querySelector('img.rph'):null;
        var src=ph?(ph.getAttribute('src')||''):'';
        var thumb=(src&&src.indexOf('cov-green-card')<0)?src:MSH_THUMB;
        return {title:t,sub:nm?('بصوت '+nm):'',thumb:thumb};
      }
    });
  });
})();
