/* ===== مشغّل صفحة القارئ: صورة القارئ + هالة + شريط عريض + وقت حقيقي ===== */
(function(){
  var mId=(location.pathname.match(/reciter-(\d+)\.html/)||[])[1]||'';
  function ready(fn){ if(document.readyState!=='loading') fn(); else document.addEventListener('DOMContentLoaded',fn); }
  ready(function(){
    var dock=document.querySelector('.dock'); if(!dock) return;
    var th=dock.querySelector('.dthumb'), img=th&&th.querySelector('img');

    /* 1) صورة القارئ بدل صورة المصحف */
    if(img&&mId){
      img.onerror=function(){ this.onerror=null; this.src='photos/mushaf.jpg'; };
      img.src='photos/rec/'+mId+'.jpg';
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
    var g=cv.getContext('2d'); if(!g) return;

    /* الهالة: نفس فكرة dock-v5 — حلقة بره حرف الوسام، مفيش توهّج جوّه */
    /* الهالة: أحمر وأصفر وأخضر بس — مفيش أي لون تاني */
    var STOPS=[[0,'#FFFFFF'],[0.33,'#D9D9D9'],[0.66,'#EBD9A8'],[1,'#FFFFFF']];
    var N=96, vals=[], raf=0, ph=0, rot=0, actx=null, an=null, dat=null, curW=0, DPR=1;
    for(var k=0;k<N;k++) vals.push(0);
    function band(cx,cy,R,base,amp,rip){
      var pts=[],i,a,r;
      for(i=0;i<N;i++){ a=-Math.PI/2+i*2*Math.PI/N; r=R+base+amp*vals[i]+rip*Math.sin(ph*1.7+i*0.62); pts.push([cx+Math.cos(a)*r, cy+Math.sin(a)*r]); }
      g.beginPath(); g.moveTo(pts[0][0],pts[0][1]);
      for(i=1;i<=N;i++){
        var p0=pts[(i-1+N)%N],p1=pts[i%N],p2=pts[(i+1)%N],p3=pts[(i+2)%N];
        g.bezierCurveTo(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6,p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6,p2[0],p2[1]);
      }
      var a0=-Math.PI/2; g.lineTo(cx+Math.cos(a0)*R,cy+Math.sin(a0)*R);
      g.arc(cx,cy,R,a0,a0+2*Math.PI,false); g.closePath();
    }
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
      var R=(0.59524*w-1.19)*DPR, cx=cv.width/2, cy=cv.height/2;
      g.clearRect(0,0,cv.width,cv.height);
      /* الحلقة رفيعة وملزوقة في الدهبي — كل حاجة محسوبة من نصف قطر الإطار الذهبي المقيس:
         R = (1.19048×w − 2.381)/2 = حرف الدهبي الخارجي.
         السماكة: base 0.012R + amp 0.062R + rip 0.22×amp → أقصى بروز 0.0876R = 2.92px عند R=33.33 */
      var base=R*0.012, amp=R*0.062, rip=amp*0.22;
      var cg=g.createConicGradient(-Math.PI/2,cx,cy);
      for(var s=0;s<STOPS.length;s++) cg.addColorStop(STOPS[s][0],STOPS[s][1]);
      g.save(); g.fillStyle=cg;
      /* الهالة بتلف حوالين الصورة وهي شغالة */
      g.translate(cx,cy); g.rotate(rot); g.translate(-cx,-cy);
      g.filter='blur('+Math.max(1.2,R*0.045).toFixed(1)+'px)'; g.globalAlpha=0.55; band(cx,cy,R,base,amp,rip); g.fill();
      g.filter='blur('+Math.max(0.6,R*0.018).toFixed(1)+'px)'; g.globalAlpha=0.92; band(cx,cy,R,base,amp,rip); g.fill();
      g.restore();
      g.save(); g.globalCompositeOperation='destination-out';
      g.beginPath(); g.arc(cx,cy,R,0,2*Math.PI,false); g.fill();
      g.restore();
    }
    function initAudio(){
      if(actx) return;
      try{
        actx=new (window.AudioContext||window.webkitAudioContext)();
        var src=actx.createMediaElementSource(au);
        an=actx.createAnalyser(); an.fftSize=256; an.smoothingTimeConstant=.78;
        src.connect(an); an.connect(actx.destination); dat=new Uint8Array(an.frequencyBinCount);
      }catch(e){ actx=null; an=null; dat=null; }
    }
    function frame(){
      raf=0;
      if(au.paused) return;
      ph+=0.055; rot+=0.010;
      if(an&&dat){ an.getByteFrequencyData(dat);
        for(var i=0;i<N;i++){ var kk=Math.floor(i/N*dat.length); vals[i]=vals[i]*0.72+((dat[kk]||0)/255)*0.28; }
      }else{
        for(var j=0;j<N;j++){ vals[j]=Math.max(0,0.35+0.30*Math.sin(ph*1.9+j*0.5)+0.15*Math.sin(ph*3.1+j*1.3)); }
      }
      draw(size());
      raf=requestAnimationFrame(frame);
    }
    function start(){ initAudio(); try{ if(actx&&actx.state==='suspended') actx.resume(); }catch(e){} cv.classList.add('on'); size(); if(!raf) raf=requestAnimationFrame(frame); }
    function stop(){ cv.classList.remove('on'); if(raf){ cancelAnimationFrame(raf); raf=0; } }
    au.addEventListener('play',start); au.addEventListener('pause',stop); au.addEventListener('ended',stop);
    window.addEventListener('resize',function(){ curW=0; if(!au.paused) draw(size()); });
  });
})();
