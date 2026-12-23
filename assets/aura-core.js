/* ===== مكوّن الهالة الواحد: نفس الألوان ونفس الأرقام في كل مكان فيه صورة قارئ =====
   حرف الإطار الذهبي الخارجي = (1.19048×عرض الصورة − 2.381)/2 = 0.59524×w − 1.19
   الحلقة: موج بحر حوالين الصورة — خمس موجات متحركة بترددات وسرعات مختلفة بتتراكم،
   فالقمم غير متساوية وبتلف حوالين الدايرة زي موج البحر، والحواف باهتة مش مقطوعة.
   سعتها بتتغذّى من نفس محرّك الأعمدة اللي تحت (نفس المحلّل ونفس التطبيع). */
(function(){
  var STOPS=[[0,'#17C97C'],[0.14,'#0B7A5C'],[0.28,'#35E0D0'],[0.42,'#BFF7F2'],[0.56,'#0B7A5C'],[0.70,'#35E0D0'],[0.84,'#7FF3E6'],[1,'#17C97C']];
  var STOPS_LIGHT=[[0,'#0B7A5C'],[0.14,'#35E0D0'],[0.28,'#17C97C'],[0.42,'#BFF7F2'],[0.56,'#0B7A5C'],[0.70,'#35E0D0'],[0.84,'#7FF3E6'],[1,'#0B7A5C']];
  var GOLD_RATIO=0.44;
  function radius(w){ return GOLD_RATIO*(1.19048*w-2.381); }

  /* عدد الأعمدة حوالين الدايرة */
  var NB=96;
  /* size = مضاعف الحجم (base الأصلي = 0.045R). الكارت ٢٫٥× والمشغّل ٢×. */
  function params(R,size){
    var b=R*0.045*(size||1);
    /* minOut = أرضية ثابتة بره الصورة: الموجة ما بتنزلش تحتها أبدًا مهما كان الصوت واطي */
    return {base:b, wave:b*1.70, minOut:b*1.45, gap:b*0.90, lv:null, lmean:0};
  }

  /* ===== نفس محرّك الأعمدة (bars-core) لكن بنسخة داخلية بمقاس NB =====
     كل عمود بيتقاس على تغيّره هو حوالين متوسطه، وفي بوّابة على الصوت العام. */
  var MEAN_T=0.34, SPR_T=1.60, MINBAND=0.024, OWN=0.86, GAIN=1.40, FLOOR=0.03;
  var bhi=32, bmean=[], bspr=[], blastT=0, bgGain=0, bgSlow=0, bdat=null;
  var smooth={};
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

  /* ===== الموجة: موج بحر حقيقي =====
     خمس موجات بترددات غير متناسبة (٢، ٣، ٥، ٨، ١٣ قمة حوالين الدايرة) بتتراكم مع بعض،
     كل واحدة بسرعة دوران مختلفة — فالنتيجة قمم غير متساوية وحركة بتلف زي موج البحر،
     مش قمم هندسية ثابتة. سعة الموجة في كل اتجاه بتتغذّى من الترددات اللي في نفس الاتجاه. */
  var HARM=[[2,1.00],[3,0.75],[5,0.50],[8,0.18],[13,0.08]];
  var HSUM=0; for(var hi=0;hi<HARM.length;hi++) HSUM+=HARM[hi][1];
  function waveAt(a,t){
    var s=0;
    for(var k=0;k<HARM.length;k++){
      var f=HARM[k][0];
      s+=HARM[k][1]*Math.sin(f*a+t*(0.30+0.10*f)+k*1.73);
    }
    return s/HSUM;
  }
  function lvAt(a,S){
    var t=((a+Math.PI/2)/(2*Math.PI))*NB;
    t=((t%NB)+NB)%NB;
    var i0=Math.floor(t), fr=t-i0;
    var v0=S[i0%NB], v1=S[(i0+1)%NB];
    if(!isFinite(v0)) v0=0.12; if(!isFinite(v1)) v1=0.12;
    return v0*(1-fr)+v1*fr;
  }
  function outerPts(cx,cy,R,p,rot,cap,tsec){
    var M=300, pts=[], i, a, r;
    var S=p.lv||[], w=p.wave, mo=p.minOut||0;
    var lm=p.lmean||0; if(lm<0) lm=0; if(lm>1) lm=1;
    /* السماكة بتتنفس شوية مع الصوت، لكن الأرضية ثابتة: أدنى نقطة = R + minOut دايمًا */
    var grow=1+0.16*lm;
    for(i=0;i<M;i++){
      a=-Math.PI/2+i*2*Math.PI/M;
      var v=lvAt(a,S); if(!(v>0)) v=0; if(v>1) v=1;
      var amp=w*(0.28+0.72*v)*grow;
      var wv=waveAt(a,tsec); if(!isFinite(wv)) wv=0;
      var shape=0.5+0.5*wv;
      shape=Math.pow(shape,1.45);          /* القمم أحدّ شوية من القيعان = إحساس المية */
      r=R+mo+amp*shape;
      if(!isFinite(r)) r=R+mo;
      if(cap&&r>cap) r=cap;
      if(r<R+mo) r=R+mo;
      pts.push([cx+Math.cos(a)*r, cy+Math.sin(a)*r]);
    }
    return pts;
  }
  function traceOuter(g,pts){
    var i,M=pts.length;
    g.beginPath(); g.moveTo(pts[0][0],pts[0][1]);
    for(i=1;i<=M;i++){
      var p0=pts[(i-1+M)%M], p1=pts[i%M], p2=pts[(i+1)%M], p3=pts[(i+2)%M];
      g.bezierCurveTo(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6,
                      p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6,p2[0],p2[1]);
    }
  }
  function crestPath(g,cx,cy,R,p,rot,cap,tsec){
    traceOuter(g,outerPts(cx,cy,R,p,rot,cap,tsec));
  }
  /* خط موجة جوّه المية: دايرة متموّجة عند نسبة من سماكة المية */
  function ripplePath(g,cx,cy,R,p,frac,tsec,phOff){
    var M=200, S=p.lv||[], w=p.wave||0, mo=p.minOut||0;
    var r0=R+mo*0.55+(mo+w*0.85)*frac;
    for(var i=0;i<M;i++){
      var a=-Math.PI/2+i*2*Math.PI/M;
      var v=lvAt(a,S); if(!(v>0)) v=0;
      var wv=waveAt(a+phOff,tsec); if(!isFinite(wv)) wv=0;
      var r=r0+w*0.34*(0.35+0.65*v)*wv;
      if(!isFinite(r)) r=r0;
      var x=cx+Math.cos(a)*r, y=cy+Math.sin(a)*r;
      if(i===0) g.moveTo(x,y); else g.lineTo(x,y);
    }
    g.closePath();
  }
  function bandPath(g,cx,cy,R,p,rot,cap,tsec){
    var pts=outerPts(cx,cy,R,p,rot,cap,tsec);
    traceOuter(g,pts);
    /* القفل على دايرة داخلية عند R+gap: تعبئة مية حقيقية مع فجوة عن الصورة */
    var gap=(p.gap||0);
    var a0=-Math.PI/2;
    g.lineTo(cx+Math.cos(a0)*(R+gap),cy+Math.sin(a0)*(R+gap));
    g.arc(cx,cy,R+gap,a0,a0+2*Math.PI,false);
    g.closePath();
  }

  /* يرسم الهالة على كانفس موجود: cx,cy,R بالبكسل الحقيقي للكانفس */
  function paint(g,cv,cx,cy,R,vals,N,ph,rot,opts){
    opts=opts||{};
    var p=params(R,opts.size||1);
    p.ph=ph||0;
    /* القيم من نفس محرّك الأعمدة اللي تحت (نفس المحلّل ونفس التطبيع) */
    var arr=null, i;
    if(opts.dat&&opts.dat.length) arr=compute(opts.dat,NB);
    if(!arr){
      var mx=0;
      for(i=0;i<N;i++){ if((vals[i]||0)>mx) mx=vals[i]||0; }
      arr=new Array(NB);
      for(i=0;i<NB;i++){
        var vv=(vals[Math.floor(i/NB*N)]||0)/(mx>1e-4?mx:1);
        arr[i]=Math.max(FLOOR,Math.min(1,vv));
      }
    }
    /* كل نقطة على المحيط بتاخد سعتها من الترددات اللي في اتجاهها (٩٦ نقطة متصلة) */
    var j, sum=0;
    for(j=0;j<NB;j++){ var q=arr[j]; if(!isFinite(q)) q=FLOOR; sum+=q; }
    var meanAll=sum/NB;
    var skey=String(opts.size||1), S=smooth[skey];
    if(!S||!S.init||!S.lv||S.lv.length!==NB){
      S=smooth[skey]={lv:arr.slice(),lmean:meanAll,init:true};
    }
    /* تنعيم الحركة: صعود ٠٫١٠ ونزول ٠٫٠٥ لكل فريم — مفيش قفزات ولا تقطيع */
    for(j=0;j<NB;j++){
      var tgt=arr[j]; if(!isFinite(tgt)) tgt=FLOOR;
      var kk=(tgt>S.lv[j])?0.10:0.05;
      S.lv[j]+=(tgt-S.lv[j])*kk;
      if(!isFinite(S.lv[j])) S.lv[j]=tgt;
      if(S.lv[j]<0) S.lv[j]=0; if(S.lv[j]>1) S.lv[j]=1;
    }
    S.lmean+=(meanAll-S.lmean)*0.06;
    if(!isFinite(S.lmean)) S.lmean=meanAll;
    p.lv=S.lv; p.lmean=S.lmean;
    var bs2=opts.blurScale||1;
    var S=opts.stops||STOPS;
    /* حالة السكون: حلقة مسطّحة بلون واحد بالظبط */
    if(opts.flat){
      g.save(); g.fillStyle=opts.flat; g.globalAlpha=(opts.flatAlpha||0.9);
      g.beginPath(); g.arc(cx,cy,R,0,2*Math.PI,false);
      g.lineWidth=Math.max(1.5,p.base*0.9); g.stroke(); g.restore();
      return;
    }
    var cg=g.createConicGradient(-Math.PI/2,cx,cy);
    for(var s=0;s<S.length;s++) cg.addColorStop(S[s][0],S[s][1]);
    var cap=opts.cap||null;
    var tsec=((window.performance&&performance.now)?performance.now():Date.now())/1000;
    var bA=Math.max(2.2,R*0.090)*bs2, bB=Math.max(0.9,R*0.030)*bs2, bC=Math.max(0.3,R*0.005)*bs2;
    g.save(); g.fillStyle=cg;
    g.translate(cx,cy); if(rot) g.rotate(rot); g.translate(-cx,-cy);
    /* تلات طبقات: هالة خارجية باهتة (الحواف تختفي بالتدريج) + جسم الموجة + قلب ناعم */
    g.filter='blur('+bA.toFixed(1)+'px)'; g.globalAlpha=0.34;
    bandPath(g,cx,cy,R,p,rot,cap,tsec); g.fill();
    g.filter='blur('+bB.toFixed(1)+'px)'; g.globalAlpha=0.62;
    bandPath(g,cx,cy,R,p,rot,cap,tsec); g.fill();
    g.filter='blur('+bC.toFixed(1)+'px)'; g.globalAlpha=0.92;
    bandPath(g,cx,cy,R,p,rot,cap,tsec); g.fill();
    /* عمق المية: تدرّج شعاعي فاتح عند الصورة وغامق بره */
    var rOut=R+p.minOut+p.wave*0.9;
    var rg=g.createRadialGradient(cx,cy,R*0.98,cx,cy,rOut);
    rg.addColorStop(0,'rgba(214,255,250,0.50)');
    rg.addColorStop(0.45,'rgba(53,224,208,0.34)');
    rg.addColorStop(1,'rgba(11,122,92,0.02)');
    g.filter='blur('+Math.max(0.6,R*0.014).toFixed(1)+'px)';
    g.fillStyle=rg; bandPath(g,cx,cy,R,p,rot,cap,tsec); g.fill();
    /* موج جوّه المية: ٣ خطوط متموّجة بترحّلات مختلفة = سطح مية متحرك */
    g.lineJoin='round'; g.lineCap='round';
    g.filter='blur('+Math.max(0.5,R*0.010).toFixed(1)+'px)';
    g.strokeStyle='rgba(236,255,252,0.42)'; g.lineWidth=Math.max(1.2,R*0.030)*bs2;
    g.beginPath(); ripplePath(g,cx,cy,R,p,0.72,tsec,0.0); g.stroke();
    g.strokeStyle='rgba(236,255,252,0.26)'; g.lineWidth=Math.max(0.9,R*0.020)*bs2;
    g.beginPath(); ripplePath(g,cx,cy,R,p,0.40,tsec,1.1); g.stroke();
    g.strokeStyle='rgba(236,255,252,0.16)'; g.lineWidth=Math.max(0.7,R*0.014)*bs2;
    g.beginPath(); ripplePath(g,cx,cy,R,p,0.14,tsec,2.2); g.stroke();
    /* حد المية الخارجي: خط ناعم باهت */
    g.filter='blur('+Math.max(0.5,R*0.012).toFixed(1)+'px)';
    g.strokeStyle='rgba(224,255,250,0.34)'; g.lineWidth=Math.max(1,R*0.018)*bs2;
    crestPath(g,cx,cy,R,p,rot,cap,tsec); g.stroke();
    g.restore();
    /* قطع الداخل: الموجة تبدأ من حرف الصورة بالظبط */
    g.save(); g.globalCompositeOperation='destination-out';
    g.beginPath(); g.arc(cx,cy,R,0,2*Math.PI,false); g.fill();
    g.restore();
    window.QAura.dbg={lmean:Math.round(p.lmean*100)/100,lvAvg:Math.round((function(){var t=0;for(var k=0;k<NB;k++)t+=p.lv[k];return t/NB;})()*100)/100,thick:Math.round(p.base*(1+0.16*p.lmean)*100)/100,wave:Math.round(p.wave*100)/100};
  }
  window.QAura={STOPS:STOPS,STOPS_LIGHT:STOPS_LIGHT,radius:radius,params:params,paint:paint,
    bars:NB,
    maxOuter:function(R,size){var p=params(R,size);return R+p.base*2.8;}};
})();
