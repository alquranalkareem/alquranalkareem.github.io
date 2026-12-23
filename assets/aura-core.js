/* ===== مكوّن الهالة الواحد: نفس الألوان ونفس الأرقام في كل مكان فيه صورة قارئ =====
   حرف الإطار الذهبي الخارجي = (1.19048×عرض الصورة − 2.381)/2 = 0.59524×w − 1.19
   الحلقة: أعمدة مرتبة حوالين الصورة، طول كل عمود من تحليل الترددات نفسه اللي بيحرّك
   الأعمدة اللي تحت في المشغّل — نفس المعادلة ونفس الأرقام (MEAN_T/SPR_T/GAIN/OWN/FLOOR). */
(function(){
  var STOPS=[[0,'#17C97C'],[0.14,'#0B7A5C'],[0.28,'#35E0D0'],[0.42,'#BFF7F2'],[0.56,'#0B7A5C'],[0.70,'#35E0D0'],[0.84,'#7FF3E6'],[1,'#17C97C']];
  var STOPS_LIGHT=[[0,'#0B7A5C'],[0.14,'#35E0D0'],[0.28,'#17C97C'],[0.42,'#BFF7F2'],[0.56,'#0B7A5C'],[0.70,'#35E0D0'],[0.84,'#7FF3E6'],[1,'#0B7A5C']];
  var GOLD_RATIO=0.44;
  function radius(w){ return GOLD_RATIO*(1.19048*w-2.381); }

  /* عدد الأعمدة حوالين الدايرة */
  var NB=72;
  /* size = مضاعف الحجم (base الأصلي = 0.045R). الكارت ٢٫٥× والمشغّل ٢×. */
  function params(R,size){
    var b=R*0.045*(size||1);
    return {base:b, len:b};
  }

  /* ===== نفس محرّك الأعمدة (bars-core) لكن بنسخة داخلية بمقاس NB =====
     كل عمود بيتقاس على تغيّره هو حوالين متوسطه، وفي بوّابة على الصوت العام. */
  var MEAN_T=0.34, SPR_T=1.60, MINBAND=0.024, OWN=0.86, GAIN=1.40, FLOOR=0.03;
  var bhi=32, bmean=[], bspr=[], blastT=0, bgGain=0, bgSlow=0, bdat=null;
  function smv(k){ return ((bdat[k-1]||0)+(bdat[k]||0)*2+(bdat[k+1]||0))/4; }
  function breset(){ bhi=32; bmean=[]; bspr=[]; blastT=0; bgGain=0; bgSlow=0; }
  function compute(dat,n){
    if(!dat||!n) return null;
    bdat=dat;
    var L=dat.length,i,gmax=0;
    for(i=0;i<L;i++){ if((dat[i]||0)>gmax) gmax=dat[i]; }
    if(gmax<2){ breset(); return null; }
    var top=8;
    for(i=L-2;i>=0;i--){ if(smv(i)>gmax*0.05){ top=i; break; } }
    bhi=Math.max(top,bhi*0.98,10); if(bhi>L-2) bhi=L-2;
    var now=(window.performance&&performance.now)?performance.now():Date.now();
    var dt=blastT?(now-blastT)/1000:0.016; blastT=now;
    if(dt>0.15) dt=0.15; if(dt<0.004) dt=0.004;
    var aMean=1-Math.exp(-dt/MEAN_T), aSpr=Math.exp(-dt/SPR_T);
    var raw=new Array(n), mx=0;
    for(i=0;i<n;i++){
      var t=n>1?i/(n-1):0;
      var kf=Math.pow(t,0.8)*bhi;
      var k0=Math.floor(kf), fr=kf-k0;
      if(k0>L-2) k0=L-2; if(k0<0) k0=0;
      var s0=smv(k0), s1=smv(k0+1);
      var v=(s0+(s1-s0)*fr)/255;
      raw[i]=v; if(v>mx) mx=v;
    }
    if(mx<=0){ breset(); return null; }
    bgGain=Math.max(mx,bgGain*Math.exp(-dt/0.9));
    bgSlow=Math.max(mx,bgSlow*Math.exp(-dt/1.8));
    if(bgGain<1e-4) bgGain=1e-4;
    var gate=bgSlow>1e-4?mx/bgSlow:0; if(gate>1) gate=1;
    var out=new Array(n);
    for(i=0;i<n;i++){
      var v0=raw[i];
      var m=bmean[i]; if(m===undefined) m=v0;
      m+=(v0-m)*aMean; bmean[i]=m;
      var d=v0-m; if(d<0) d=-d;
      var sp=bspr[i]; if(sp===undefined) sp=d;
      sp=Math.max(d,sp*aSpr); if(sp<MINBAND) sp=MINBAND;
      bspr[i]=sp;
      var dev=((v0-m)/sp)*GAIN; if(dev>1) dev=1; if(dev<-1) dev=-1;
      var centered=0.5+0.5*dev;
      var shared=v0/bgGain;
      var mix=centered*OWN+shared*(1-OWN);
      var norm=mix*gate;
      if(norm<FLOOR) norm=FLOOR;
      if(norm>1) norm=1;
      out[i]=norm;
    }
    return out;
  }

  /* ===== الأعمدة الدائرية: كل عمود خط من الحرف لبرّه، طوله من قيمته ===== */
  function barsPath(g,cx,cy,R,p,arr,rot,cap){
    var n=arr.length, step=2*Math.PI/n, i;
    var mid=R+p.base*1.0;
    var wdt=Math.max(1.4,(2*Math.PI*mid/n)*0.52);
    g.lineWidth=wdt; g.lineCap='round'; g.lineJoin='round';
    g.beginPath();
    for(i=0;i<n;i++){
      var v=arr[i]; if(!(v>0)) v=0; if(v>1) v=1;
      var len=p.base*(0.45+1.55*v);
      if(cap&&R+len>cap) len=Math.max(p.base*0.45,cap-R);
      var a=-Math.PI/2+i*step+(rot||0);
      var ca=Math.cos(a), sa=Math.sin(a);
      g.moveTo(cx+ca*R,cy+sa*R);
      g.lineTo(cx+ca*(R+len),cy+sa*(R+len));
    }
  }

  /* يرسم الهالة على كانفس موجود: cx,cy,R بالبكسل الحقيقي للكانفس */
  function paint(g,cv,cx,cy,R,vals,N,ph,rot,opts){
    opts=opts||{};
    var p=params(R,opts.size||1);
    /* القيم: من طيف المحلّل لو موجود (نفس مصدر الأعمدة تحت)، وإلا من المصفوفة الجاهزة */
    var arr=null;
    if(opts.dat&&opts.dat.length) arr=compute(opts.dat,NB);
    if(!arr){
      var mx=0,i0; for(i0=0;i0<N;i0++){ if((vals[i0]||0)>mx) mx=vals[i0]||0; }
      arr=new Array(NB);
      for(i0=0;i0<NB;i0++){
        var vv=(vals[Math.floor(i0/NB*N)]||0)/(mx>1e-4?mx:1);
        arr[i0]=Math.max(FLOOR,Math.min(1,vv));
      }
    }
    var bs2=opts.blurScale||1;
    var S=opts.stops||STOPS;
    var cg=g.createConicGradient(-Math.PI/2,cx,cy);
    for(var s=0;s<S.length;s++) cg.addColorStop(S[s][0],S[s][1]);
    /* حالة السكون: حلقة مسطّحة بلون واحد بالظبط */
    if(opts.flat){
      g.save(); g.fillStyle=opts.flat; g.globalAlpha=(opts.flatAlpha||0.9);
      g.beginPath(); g.arc(cx,cy,R,0,2*Math.PI,false); g.lineWidth=Math.max(1.5,p.base*0.9);
      g.stroke(); g.restore();
      return;
    }
    var cap=opts.cap||null;
    var bA=Math.max(1.2,R*0.03)*bs2;
    g.save();
    g.strokeStyle=cg;
    /* طبقة توهّج خفيفة تحت، وطبقة حادّة فوق — نفس فكرة الأعمدة تحت */
    g.filter='blur('+bA.toFixed(1)+'px)'; g.globalAlpha=0.55;
    barsPath(g,cx,cy,R,p,arr,rot,cap); g.stroke();
    g.filter='none'; g.globalAlpha=0.98;
    barsPath(g,cx,cy,R,p,arr,rot,cap); g.stroke();
    g.restore();
    /* قطع الداخل: الأعمدة تبدأ من حرف الصورة بالظبط */
    g.save(); g.globalCompositeOperation='destination-out';
    g.beginPath(); g.arc(cx,cy,R,0,2*Math.PI,false); g.fill();
    g.restore();
  }
  window.QAura={STOPS:STOPS,STOPS_LIGHT:STOPS_LIGHT,radius:radius,params:params,paint:paint,
    bars:NB,
    maxOuter:function(R,size){var p=params(R,size);return R+p.base*2.0;}};
})();
