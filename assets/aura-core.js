/* ===== مكوّن الهالة الواحد: نفس الألوان ونفس الأرقام في كل مكان فيه صورة قارئ =====
   حرف الإطار الذهبي الخارجي = (1.19048×عرض الصورة − 2.381)/2 = 0.59524×w − 1.19
   الحلقة: base 0.012R + amp 0.062R + rip 0.22×amp → أقصى بروز 0.0876R، والتمويه 1.5px عند R=33.33 */
(function(){
  var STOPS=[[0,'#17C97C'],[0.14,'#0B7A5C'],[0.28,'#35E0D0'],[0.42,'#BFF7F2'],[0.56,'#0B7A5C'],[0.70,'#35E0D0'],[0.84,'#7FF3E6'],[1,'#17C97C']];
  /* مقيس من بكسلات medallion3.png نفسها: حرف الدهبي الظاهر = 0.44 × عرض صندوق الوسام
     (صندوق الـCSS = 1.19048w − 2.381، وفيه 3.33px حشو شفاف، فالصندوق أكبر من المعدن الظاهر) */
  var GOLD_RATIO=0.44;
  function radius(w){ return GOLD_RATIO*(1.19048*w-2.381); }
  /* حجم الحلقة ×3 (طلب صاحب الموقع، ٢٣ ديسمبر ٢٠٢٦): نفس نسب الحلقة القديمة مضروبة في ٣.
     base 0.135R = أرضية الحلقة، amp بيتحرك مع الصوت، wave = تموّج حواف الموج. */
  var LOBES=9;
  /* size = مضاعف الحجم الأصلي (base الأصلي = 0.045R). الكارت ٤× والمشغّل ٢×. */
  function params(R,size){
    var b=R*0.045*(size||1);
    return {base:b, amp:0, rip:0, wave:b*0.74};
  }
  /* النبض: مستوى الصوت بيرفع سماكة الحلقة (نبضة واضحة، مش رجفة 1px)
     k من 1 لـ 1.9 → أقصى بروز 0.0876R×1.9 = 0.166R */
  var PULSE=0.10, KMAX=1+PULSE;   /* تنفّس خفيف مع الصوت: +١٠٪ بالكتير */
  function band(g,cx,cy,R,p,vals,N,ph,k){
    /* حرف منتظم: موجة ساين واحدة بسعة ثابتة وقمم متساوية، بتلف ببطء.
       مفيش رشّة ولا توافقيات ولا أي عشوائية — ومفيش تضخّم مع الصوت. */
    var M=Math.max(N,216), pts=[], i, a, r;
    var wv=(p.wave||0)*(0.45+0.55*Math.min(1,Math.max(0,p.lvl||0)));
    for(i=0;i<M;i++){
      a=-Math.PI/2+i*2*Math.PI/M;
      /* نبضة واضحة في سعة الموج مع مستوى الصوت (٤٥٪ → ١٠٠٪ من السعة) */
      r=R+p.base*k+wv*Math.sin(LOBES*a+ph*0.12);
      if(r<R+0.5) r=R+0.5;
      pts.push([cx+Math.cos(a)*r, cy+Math.sin(a)*r]);
    }
    g.beginPath(); g.moveTo(pts[0][0],pts[0][1]);
    for(i=1;i<=M;i++){
      var p0=pts[(i-1+M)%M], p1=pts[i%M], p2=pts[(i+1)%M], p3=pts[(i+2)%M];
      g.bezierCurveTo(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6,
                      p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6,p2[0],p2[1]);
    }
    var a0=-Math.PI/2;
    g.lineTo(cx+Math.cos(a0)*R,cy+Math.sin(a0)*R);
    g.arc(cx,cy,R,a0,a0+2*Math.PI,false);
    g.closePath();
  }
  /* يرسم الهالة على كانفس موجود: cx,cy,R بالبكسل الحقيقي للكانفس */
  /* نسخة الخلفية الفاتحة: الدهبي هو الأساس مع لمسة فضي وأبيض — نفس العيلة، مفيش لون جديد */
  var STOPS_LIGHT=[[0,'#0B7A5C'],[0.14,'#35E0D0'],[0.28,'#17C97C'],[0.42,'#BFF7F2'],[0.56,'#0B7A5C'],[0.70,'#35E0D0'],[0.84,'#7FF3E6'],[1,'#0B7A5C']];
  function paint(g,cv,cx,cy,R,vals,N,ph,rot,opts){
    opts=opts||{};
    var p=params(R, opts.size||1);
    var L=0,i; for(i=0;i<N;i++) L+=(vals[i]||0); L=L/N; if(L<0) L=0; if(L>1) L=1;
    var k=1+PULSE*L; p.lvl=L;
    var bs=opts.bandScale||1;
    if(bs!==1) p={base:p.base*bs, amp:p.amp*bs, rip:p.rip*bs, wave:p.wave*bs};
    var bs2=opts.blurScale||1;
    var bA=Math.max(1.2,R*0.045)*bs2, bB=Math.max(0.6,R*0.018)*bs2;
    if(opts.cap){
      var unit=p.base+p.amp+p.rip+p.wave, lim=opts.cap-bA;
      if(R+unit*k>lim) k=Math.max(1,(lim-R)/unit);
    }
    /* نبضة الشدّة: لما المساحة ضيقة (صورة الشيخ) النبضة تبان في قوة الضوء مش في العرض */
    var aA=0.78, aB=1;
    if(opts.intensity){ aA=0.62+0.38*L; aB=0.80+0.20*L; }
    /* حالة السكون: حلقة مسطّحة بلون واحد بالظبط — مفيش تدرّج ولا وميض ولا أي منطقة أفتح */
    if(opts.flat){
      /* حالة السكون: نفس حرف الموج (مش دايرة ناعمة) بلون واحد مسطّح */
      g.save(); g.fillStyle=opts.flat; g.globalAlpha=(opts.flatAlpha||0.9);
      band(g,cx,cy,R,p,vals,N,ph,1); g.fill();
      g.restore();
      g.save(); g.globalCompositeOperation='destination-out';
      g.beginPath(); g.arc(cx,cy,R,0,2*Math.PI,false); g.fill();
      g.restore();
      return;
    }
    var S=opts.stops||STOPS;
    var cg=g.createConicGradient(-Math.PI/2,cx,cy);
    for(var s=0;s<S.length;s++) cg.addColorStop(S[s][0],S[s][1]);
    g.save(); g.fillStyle=cg;
    g.translate(cx,cy); if(rot) g.rotate(rot); g.translate(-cx,-cy);
    g.filter='blur('+bA.toFixed(1)+'px)'; g.globalAlpha=aA;
    band(g,cx,cy,R,p,vals,N,ph,k); g.fill();
    g.filter='blur('+bB.toFixed(1)+'px)'; g.globalAlpha=aB;
    band(g,cx,cy,R,p,vals,N,ph,k); g.fill();
    g.restore();
    /* مفيش طبقة وميض منفصلة: كانت بتعمل خط أبيض حادّ بيبان كأن الهالة مقطوعة.
       اللمعة الفاتحة بقت جوّه التدرّج نفسه (لون #BFF7F2 في _loop) فالحلقة شريحة واحدة متصلة */
    g.save(); g.globalCompositeOperation='destination-out';
    g.beginPath(); g.arc(cx,cy,R,0,2*Math.PI,false); g.fill();
    g.restore();
  }
  window.QAura={STOPS:STOPS,STOPS_LIGHT:STOPS_LIGHT,radius:radius,params:params,paint:paint,
    maxOuter:function(R,size){var p=params(R,size);return R+(p.base+p.amp+p.rip+p.wave)*KMAX;}};
})();
