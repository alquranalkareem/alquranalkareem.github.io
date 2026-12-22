/* ===== مشغّل صفحة القارئ: صورة القارئ + هالة + شريط عريض + وقت حقيقي ===== */
(function(){
  var mId=(location.pathname.match(/reciter-(\d+)\.html/)||[])[1]||'';
  function ready(fn){ if(document.readyState!=='loading') fn(); else document.addEventListener('DOMContentLoaded',fn); }
  ready(function(){
    var dock=document.querySelector('.dock'); if(!dock) return;
    var th=dock.querySelector('.dthumb'), img=th&&th.querySelector('img');

    /* 1) صورة القارئ بدل صورة المصحف */
    if(img&&mId){
      /* نفس صورة القارئ اللي في صفحته بالظبط — مصدر واحد (REC_PHOTOS)، مش خريطة id تانية */
      var heroIm=document.getElementById('rPhoto');
      var heroSrc=heroIm?(heroIm.getAttribute('src')||''):'';
      var PHM=window.REC_PHOTOS||{};
      var pick='';
      if(heroSrc && heroSrc.indexOf('cov-green-card')<0 && heroSrc.indexOf('mushaf')<0) pick=heroSrc;
      if(!pick && PHM[mId]) pick=PHM[mId];
      if(!pick) pick='photos/rec/'+mId+'.jpg';
      img.onerror=function(){ this.onerror=null; this.src='photos/ms/cov-green-card.png'; };
      img.src=pick;
      img.removeAttribute('width'); img.removeAttribute('height');
    }

    /* 2) هالة ملوّنة حوالين الوسام وقت التشغيل */
    var cv=null;
    if(th){
      cv=th.querySelector('.daura');
      if(!cv){ cv=document.createElement('canvas'); cv.className='daura'; th.insertBefore(cv,th.firstChild); }
    }

    /* 3) ٤٤ عمود بعرض الشريط كله */
    var wave=dock.querySelector('#dpWave');
    var H=[10,18,26,34,22,14,30,20,12,28,24,16,32,18,26,12,22,34,16,28,14,24,30,18,10,26,20,32,14,22,28,16,24,12,30,18,26,14,20,32,16,28,22,10];
    if(wave){
      var frag=document.createDocumentFragment();
      for(var i=0;i<44;i++){ var b=document.createElement('i'); b.style.height=H[i%H.length]+'px'; frag.appendChild(b); }
      wave.innerHTML=''; wave.appendChild(frag);
    }

    /* 4) مفيش شرطة بدل الوقت، ومفيش نصوص فاضية */
    /* كل أزرار المشغّل في مجموعة واحدة في نص الشريط: قائمة، تكرار، صوت، السابق، تشغيل، التالي */
    var dctlEl=dock.querySelector('.dctl'), dicEl=dock.querySelector('.dic');
    if(dctlEl&&dicEl){
      var bPrev=document.getElementById('dpPrev'), bPlay=document.getElementById('dpPlay'), bNext=document.getElementById('dpNext');
      var bList=document.getElementById('dpList'), bRep=document.getElementById('dpRepeat');
      var bVol=document.getElementById('dpVol');
      if(!bVol){ bVol=[].filter.call(dctlEl.querySelectorAll('button'),function(b){return b!==bPrev&&b!==bPlay&&b!==bNext;})[0]; }
      /* زرار الصوت بيتنقل مع غلافه .volwrap عشان شكله وسلايدره يفضلوا زي ما هما */
      var bVolItem=bVol;
      if(bVol&&bVol.parentNode&&bVol.parentNode.classList&&bVol.parentNode.classList.contains('volwrap')) bVolItem=bVol.parentNode;
      [bList,bRep,bVolItem,bPrev,bPlay,bNext].forEach(function(b){ if(b) dctlEl.appendChild(b); });
      dicEl.style.display='none';
    }
    /* الوقت تحت اسم السورة اللي تحت الصورة المستديرة — عنصر واحد بس في الصفحة */
    var tmEl=dock.querySelector('.times');
    if(tmEl&&th&&tmEl.parentElement!==th){ th.appendChild(tmEl); tmEl.classList.add('under'); }
    /* رقم واحد بس تحت اسم السورة: العد التنازلي. مفيش مدة كلية جنبه */
    if(tmEl){ var durSpan=tmEl.querySelector('#dpDur'); if(durSpan&&durSpan.parentNode) durSpan.parentNode.removeChild(durSpan); }
    var dur=dock.querySelector('#dpDur'), cur=dock.querySelector('#dpCur');
    if(dur&&(dur.textContent||'').trim()==='—'){ dur.textContent=''; }
    var t=dock.querySelector('#dpTitle'), sub=dock.querySelector('#dpSub'), tn=dock.querySelector('#dpThumbName');
    var nm=((document.getElementById('rName')||{}).textContent||'').trim();
    if(t&&(t.textContent||'').trim()==='—') t.textContent=nm;
    if(sub&&(sub.textContent||'').trim()==='—') sub.textContent='رواية حفص عن عاصم';
    if(tn&&(tn.textContent||'').trim()==='—') tn.textContent='اختر سورة';

    var au=document.getElementById('au');
    if(!au||!cv) return;
    (function tallStrip(){ if(document.getElementById('barTallCSS')) return; var st=document.createElement('style'); st.id='barTallCSS'; st.textContent='#dpWave{height:70px!important;align-items:flex-end!important}'; document.head.appendChild(st); })();
    /* المحلّل لازم crossOrigin قبل تحميل المصدر عشان يقرا الصوت الحقيقي (السيرفرات بتبعت ACAO:*) */
    (function corsFix(){
      try{
        if(au.crossOrigin!=='anonymous'){
          var hadSrc=au.getAttribute('src');
          var wasPlaying=!au.paused, t0=au.currentTime;
          au.crossOrigin='anonymous';
          if(hadSrc){
            au.setAttribute('src',hadSrc);
            try{ au.load(); }catch(e){}
            if(wasPlaying){
              au.addEventListener('loadedmetadata',function once(){
                au.removeEventListener('loadedmetadata',once);
                try{ au.currentTime=t0; au.play().catch(function(){}); }catch(e){}
              });
            }
          }
        }
      }catch(e){}
    })();
    var g=cv.getContext('2d'); if(!g) return;

    /* الهالة: نفس فكرة dock-v5 — حلقة بره حرف الوسام، مفيش توهّج جوّه */
    /* الهالة: أحمر وأصفر وأخضر بس — مفيش أي لون تاني */
    var STOPS=[[0,'#FFFFFF'],[0.33,'#D9D9D9'],[0.66,'#EBD9A8'],[1,'#FFFFFF']];
    var N=96, vals=[], raf=0, ph=0, rot=0, actx=null, an=null, dat=null, curW=0, DPR=1, restMode=false, audioBlocked=false;
    for(var k=0;k<N;k++) vals.push(0);
    function size(){
      var w=th.getBoundingClientRect().width; if(!w) return 0;
      var side=Math.round(w*2.6);
      if(side===curW) return w;
      curW=side; DPR=Math.min(2,window.devicePixelRatio||1);
      cv.width=Math.round(side*DPR); cv.height=Math.round(side*DPR);
      cv.style.width=side+'px'; cv.style.height=side+'px';
      return w;
    }
    function draw(w){
      if(!w) return;
      /* حرف الهالة الداخلي = حرف الإطار الذهبي الخارجي بالظبط (نفس حساب الوسام: (1.19048×w−2.381)/2) */
      /* المكوّن الواحد: نفس أرقام الهالة المستخدمة في صورة الشيخ وفي الكروت */
      var R=(window.QAura?window.QAura.radius(w):(0.59524*w-1.19))*DPR, cx=cv.width/2, cy=cv.height/2;
      g.clearRect(0,0,cv.width,cv.height);
      if(window.QAura) window.QAura.paint(g,cv,cx,cy,R,vals,N,ph,rot,{glint:!restMode, flat:restMode?'#35E0D0':null, flatAlpha:0.88});
    }
    /* المحلّل بيتركّب بس لو الـcontext شغّال فعلاً — لأن MediaElementSource بيحوّل صوت العنصر
       جوه الـcontext، ولو مقفول الصوت بيختفي تمامًا والعنصر بيكمل. لو مقفول: مفيش توصيل والصوت مباشر. */
    /* المحلّل: الـAudioContext بيتعمل ويتستأنف جوّه لمسة المستخدم نفسها، وبعد كده بنركّب
       المحلّل لما يكون شغّال فعلاً. لو مش شغّال بنحاول تاني في اللمسة اللي بعدها —
       مفيش قفل دائم. createMediaElementSource بيتركّب مرة واحدة بس. */
    var srcNode=null;
    function attachAnalyser(){
      if(an||!actx||actx.state!=='running') return;
      /* الجراف واحد للصفحة كلها: لو حد تاني عمل المحلّل أو المصدر، بنستخدمه بدل ما نعمل واحد تاني
         (createMediaElementSource تاني على نفس العنصر بيرمي InvalidStateError) */
      if(window.__qAnalyser && window.__qCtx===actx){
        an=window.__qAnalyser; dat=new Uint8Array(an.frequencyBinCount); return;
      }
      try{
        if(!srcNode){
          if(window.__qAudioSrc && window.__qCtx===actx) srcNode=window.__qAudioSrc;
          else { srcNode=actx.createMediaElementSource(au); window.__qAudioSrc=srcNode; window.__qCtx=actx; }
        }
        an=actx.createAnalyser(); an.fftSize=256; an.smoothingTimeConstant=.78;
        srcNode.connect(an); an.connect(actx.destination);
        dat=new Uint8Array(an.frequencyBinCount);
        window.__qAnalyser=an; window.__qCtx=actx;
      }catch(e){ an=null; dat=null; window.__ae=(e&&e.name)+': '+(e&&e.message); }
    }
    function primeAudio(){
      if(an) return;
      try{
        if(!actx) actx=new (window.AudioContext||window.webkitAudioContext)();
        if(actx.state==='running'){ attachAnalyser(); return; }
        var pr=actx.resume();
        if(pr&&pr.then) pr.then(attachAnalyser,function(){});
        else attachAnalyser();
      }catch(e){ actx=null; an=null; dat=null; window.__ae='prime: '+(e&&e.name)+': '+(e&&e.message); }
    }
    window.qPrime=primeAudio;
    /* أول لمسة في أي حتة في الصفحة بتفتح الـcontext (جوّه اللمسة نفسها) */
    ['pointerdown','touchstart','mousedown','keydown'].forEach(function(ev){
      try{ document.addEventListener(ev,primeAudio,{capture:true,passive:true}); }catch(e){ document.addEventListener(ev,primeAudio,true); }
    });
    /* قراءة تشخيصية: حالة الـcontext والمحلّل وأعلى قيمة ترددات (0 = مفيش قراءة) */
    window.qAudio=function(){
      var m=0;
      if(an&&dat){ try{ an.getByteFrequencyData(dat); for(var i=0;i<dat.length;i++) if(dat[i]>m) m=dat[i]; }catch(e){} }
      return {state:actx?actx.state:null, err:window.__ae||null, analyser:!!an, max:m, muted:au.muted, volume:au.volume, paused:au.paused, t:Math.round(au.currentTime*10)/10};
    };
    /* ===== الشريط: أعمدة مستوى حقيقية من الصوت (مفيش حركة وهمية) ===== */
    var wbars=wave?[].slice.call(wave.children):[];
    var baseH=wbars.map(function(b){ return parseInt(b.style.height,10)||14; });
    var CY=[53,224,208], GD=[235,208,138];
    function mixc(a,b,t){ return 'rgb('+Math.round(a[0]+(b[0]-a[0])*t)+','+Math.round(a[1]+(b[1]-a[1])*t)+','+Math.round(a[2]+(b[2]-a[2])*t)+')'; }
    function barsFlat(){
      for(var i=0;i<wbars.length;i++){ wbars[i].style.height=baseH[i]+'px'; wbars[i].style.background=''; }
      gGain=0;
    }
    /* كل عمود لازم يتحرك: توزيع لوغاريتمي على كل البِنات، ومكسب عام بطيء التلاشي
       مع رفع القوة الكسرية عشان الأعمدة الهادية تبان، وأرضية صغيرة عشان مفيش عمود ميت */
    var gGain=0, hiS=32;
    function barsFromAudio(){
      if(!wbars.length) return;
      if(!an||!dat){ barsFlat(); return; }
      an.getByteFrequencyData(dat);
      var n=wbars.length, L=dat.length, i, gmax=0, hi=0;
      for(i=L-1;i>=0;i--){ if((dat[i]||0)>2){ hi=i; break; } }   /* آخر بِن فيه إشارة */
      hiS=Math.max(hi, Math.round(hiS*0.99), 24);
      var raw=[];
      for(i=0;i<n;i++){
        var t=n>1?i/(n-1):0;
        var hiUse=Math.max(20,Math.round(hiS*0.9));   /* نقف قبل آخر البِنات الفاضية */
        var k=Math.round(Math.pow(hiUse+1,t)-1);
        if(k>L-1) k=L-1; if(k<0) k=0;
        var a=dat[Math.max(0,k-1)]||0, b=dat[k]||0, c=dat[Math.min(L-1,k+1)]||0;
        var v=((a+b*2+c)/4)/255;
        raw[i]=v; if(v>gmax) gmax=v;
      }
      if(gmax===0){ barsFlat(); return; }
      gGain=Math.max(gmax, gGain*0.985);
      for(i=0;i<n;i++){
        var norm=Math.pow(raw[i]/(gGain||1), 0.5)*(1+0.35*(n>1?i/(n-1):0));  /* دعم النص العلوي */
        if(norm>1) norm=1;
        if(norm<0.12) norm=0.12;
        wbars[i].style.height=Math.round(9+norm*57)+'px';
        wbars[i].style.background=mixc(CY,GD,Math.max(0,(norm-0.55)/0.45));
      }
    }
    function frame(){
      raf=0;
      if(au.paused){ barsFlat(); return; }
      restMode=false; ph+=0.055; rot+=0.010;
      if(an&&dat){ an.getByteFrequencyData(dat);
        for(var i=0;i<N;i++){ var kk=Math.floor(i/N*dat.length); vals[i]=vals[i]*0.72+((dat[kk]||0)/255)*0.28; }
      }else{
        for(var j=0;j<N;j++){ vals[j]=Math.max(0,0.35+0.30*Math.sin(ph*1.9+j*0.5)+0.15*Math.sin(ph*3.1+j*1.3)); }
      }
      barsFromAudio();
      draw(size());
      raf=requestAnimationFrame(frame);
    }
    function start(){ primeAudio(); try{ if(actx&&actx.state==='suspended') actx.resume().then(attachAnalyser,function(){}); }catch(e){} cv.classList.add('on'); size(); if(!raf) raf=requestAnimationFrame(frame); }
    /* الهالة ظاهرة دايمًا كحلقة ساكنة، وبتلف وتتنبض بس وقت التشغيل */
    function idle(){ restMode=true; for(var i=0;i<N;i++) vals[i]=0; ph=0; rot=0; draw(size()); }
    /* عند الوقفة: الهالة تختفي بتلاشي ناعم وبعدها الكانفس بيتفضّى — مفيش أثر ولا لون ساكن */
    function stop(){ if(raf){ cancelAnimationFrame(raf); raf=0; } cv.classList.remove('on'); barsFlat();
      setTimeout(function(){ if(au.paused){ var gg=cv.getContext('2d'); if(gg) gg.clearRect(0,0,cv.width,cv.height); } },420); }
    au.addEventListener('play',start);
    au.addEventListener('playing',primeAudio); au.addEventListener('pause',stop); au.addEventListener('ended',stop);
    window.addEventListener('resize',function(){ curW=0; if(!au.paused) draw(size()); });
  });
})();
