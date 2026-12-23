/* ===== مكوّن الهالة الواحد: نفس الألوان ونفس الأرقام في كل مكان فيه صورة قارئ =====
   حرف الإطار الذهبي الخارجي = (1.19048×عرض الصورة − 2.381)/2 = 0.59524×w − 1.19
   الحلقة: موجة ناعمة حوالين الصورة، وسعتها بتتغذّى من نفس محرّك الأعمدة اللي تحت
   (نفس المحلّل، نفس التطبيع MEAN_T/SPR_T/GAIN/OWN/FLOOR) — فبتتحرك بنفس حساسية الأعمدة. */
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
    return {base:b, wave:b*0.90, minOut:b*1.6, gap:b*0.90, lv:null, lmean:0};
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

  /* ===== الموجة: قمم متساوية العدد، وسعة كل قمة من مستوى الترددات في ناحيتها ===== */
  var LOBES=12;
  function bandPath(g,cx,cy,R,p,rot,cap){
    var M=Math.max(216,LOBES*24), pts=[], i, a, r;
    var lv=p.lv||[], w=p.wave, mo=p.minOut||0;
    var lm=p.lmean||0; if(lm<0) lm=0; if(lm>1) lm=1;
    /* سماكة القاعدة بتتنفس شوية مع الصوت، لكن الأرضية ثابتة: أدنى نقطة = R + minOut دايمًا */
    var grow=1+0.22*lm;
    for(i=0;i<M;i++){
      a=-Math.PI/2+i*2*Math.PI/M;
      var li=Math.floor(((a+Math.PI/2)/(2*Math.PI))*LOBES)%LOBES; if(li<0) li+=LOBES;
      var v=lv[li]; if(!(v>0)) v=0; if(v>1) v=1;
      /* سعة القمة: من ٣٥٪ لـ ١٠٠٪ — والتغيير بيتحرك على (0.5+0.5·sin) فالقاع يفضل فوق الأرضية */
      var amp=w*(0.35+0.65*v)*grow;
      r=R+mo+amp*(0.5+0.5*Math.sin(LOBES*a+(p.ph||0)*0.12));
      if(!isFinite(r)) r=R+mo;
      if(cap&&r>cap) r=cap;
      if(r<R+mo) r=R+mo;
      pts.push([cx+Math.cos(a)*r, cy+Math.sin(a)*r]);
    }
    g.beginPath(); g.moveTo(pts[0][0],pts[0][1]);
    for(i=1;i<=M;i++){
      var p0=pts[(i-1+M)%M], p1=pts[i%M], p2=pts[(i+1)%M], p3=pts[(i+2)%M];
      g.bezierCurveTo(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6,
                      p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6,p2[0],p2[1]);
    }
    /* القفل على دايرة داخلية عند R+gap: الشكل المليان (موجة مية) مع فجوة حقيقية عن الصورة */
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
    /* سعة كل قمة = متوسط قيم الأعمدة في ناحيتها، والمتوسط العام يحدّد السماكة */
    var lv=new Array(LOBES), j, sum=0;
    for(j=0;j<LOBES;j++){
      var s0=Math.floor(j*NB/LOBES), s1=Math.floor((j+1)*NB/LOBES), m=0, c=0;
      for(i=s0;i<s1;i++){ m+=arr[i]; c++; }
      lv[j]=c?m/c:0; sum+=lv[j];
    }
    p.lmean=LOBES?sum/LOBES:0;
    /* كل محيط الدايرة يتفاعل: كل قمة بتتقاس على أقوى قمة (مش على الصفر)،
       فأي ناحية فيها صوت بتبان، والناحية الأهدى بتفضل بتتحرك معاها بنسبة */
    var lmax=0;
    for(j=0;j<LOBES;j++){ if(lv[j]>lmax) lmax=lv[j]; }
    if(lmax>1e-4){ for(j=0;j<LOBES;j++){ var rr=lv[j]/lmax; if(!isFinite(rr)) rr=0.12; if(rr<0.12) rr=0.12; if(rr>1) rr=1; lv[j]=rr; } }
    else { for(j=0;j<LOBES;j++) lv[j]=0.12; }
    for(j=0;j<LOBES;j++){ if(!isFinite(lv[j])||lv[j]<0) lv[j]=0.12; }
    /* تنعيم الحركة (attack/release): الصعود أسرع من النزول، مفيش قفزات بين الفريمات */
    var skey=String(opts.size||1), S=smooth[skey];
    if(!S||!S.init){ S=smooth[skey]={lv:lv.slice(),lmean:p.lmean,init:true}; }
    for(j=0;j<LOBES;j++){
      var kk=(lv[j]>S.lv[j])?0.10:0.05;
      S.lv[j]+=(lv[j]-S.lv[j])*kk;
      if(!isFinite(S.lv[j])) S.lv[j]=lv[j];
    }
    S.lmean+=(p.lmean-S.lmean)*0.06;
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
    var bA=Math.max(1.6,R*0.060)*bs2, bB=Math.max(0.6,R*0.020)*bs2;
    g.save(); g.fillStyle=cg;
    g.translate(cx,cy); if(rot) g.rotate(rot); g.translate(-cx,-cy);
    g.filter='blur('+bA.toFixed(1)+'px)'; g.globalAlpha=0.72;
    bandPath(g,cx,cy,R,p,rot,cap); g.fill();
    g.filter='blur('+bB.toFixed(1)+'px)'; g.globalAlpha=0.98;
    bandPath(g,cx,cy,R,p,rot,cap); g.fill();
    g.restore();
    /* قطع الداخل: الموجة تبدأ من حرف الصورة بالظبط */
    g.save(); g.globalCompositeOperation='destination-out';
    g.beginPath(); g.arc(cx,cy,R,0,2*Math.PI,false); g.fill();
    g.restore();
    window.QAura.dbg={lv:lv.map(function(x){return Math.round(x*100)/100;}),lmean:Math.round(p.lmean*100)/100,thick:Math.round(p.base*(1+0.18*p.lmean)*100)/100,wave:Math.round(p.wave*100)/100};
  }
  window.QAura={STOPS:STOPS,STOPS_LIGHT:STOPS_LIGHT,radius:radius,params:params,paint:paint,
    bars:NB,
    maxOuter:function(R,size){var p=params(R,size);return R+p.base*2.0;}};
})();
