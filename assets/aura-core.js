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
  var SIZE=3;
  function params(R){
    return {
      base:R*0.045*SIZE,   /* سماكة الحلقة: ٣ أضعاف القديمة */
      amp:R*0.062*0.85,    /* حركة الصوت جوه السماكة (بتتوسط على ٧ بِنات عشان تبقى ناعمة) */
      rip:0,               /* الرجفة الرفيعة اتشالت — كانت بتعمل حواف مسنّنة */
      wave:R*0.13          /* ارتفاع موجة البحر على الحرف */
    };
  }
  /* النبض: مستوى الصوت بيرفع سماكة الحلقة (نبضة واضحة، مش رجفة 1px)
     k من 1 لـ 1.9 → أقصى بروز 0.0876R×1.9 = 0.166R */
  var PULSE=0.55, KMAX=1+PULSE;
  function band(g,cx,cy,R,p,vals,N,ph,k){
    /* الحرف بيتحسب على ٢١٦ نقطة (أكتر من ٩٦ قيمة صوت) عشان الموج يطلع ناعم */
    var M=Math.max(N,216), pts=[], i, a, r, vi, wv=p.wave||0;
    /* تموّج الصوت بيتوسط على ٧ قيم متجاورة: الحلقة تتنفّس مع الصوت، ما تبقاش مسنّنة */
    function sv(idx){
      var s=0, h=3;
      for(var j=-h;j<=h;j++) s+=(vals[((idx+j)%N+N)%N]||0);
      return s/(2*h+1);
    }
    for(i=0;i<M;i++){
      a=-Math.PI/2+i*2*Math.PI/M;
      vi=sv(Math.round(i*N/M)%N);
      /* موج البحر: موجتين متداخلتين (٧ و١١ قمة) + رشّة صغيرة، والاتنين بيدوروا ببطء،
         وسعة الموج بتختلف حوالين الدايرة عشان القمم تبقى بأحجام مختلفة زي الميّة */
      var edge=wv*(0.62*Math.sin(7*a+ph*0.70)
                  +0.40*Math.sin(11*a-ph*0.45)
                  +0.16*Math.sin(23*a+ph*0.90))*(0.86+0.14*Math.sin(3*a+ph*0.30));
      r=R+(p.base+p.amp*vi)*k+edge;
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
    var p=params(R);
    var L=0,i; for(i=0;i<N;i++) L+=(vals[i]||0); L=L/N; if(L<0) L=0; if(L>1) L=1;
    var k=1+PULSE*L;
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
    maxOuter:function(R){var p=params(R);return R+(p.base+p.amp+p.rip+p.wave)*KMAX;}};
})();
