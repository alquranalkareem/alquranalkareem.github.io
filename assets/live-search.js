/* نتايج البحث بتظهر تحت المستطيل في الصفحة الرئيسية — نفس نتايج صفحة البحث بالحرف
   (بنجيب نفس الصفحة بالاستعلام ونعرض #qres زي ما هو، فمفيش نسخة تانية من منطق البحث) */
(function(){
  'use strict';
  var form=document.querySelector('form.h2search');
  if(!form) return;
  var inp=form.querySelector('input[type="text"],input[type="search"],input:not([type])');
  if(!inp) return;

  var css='.h2live{position:absolute;inset-inline:0;top:calc(100% + 8px);background:#FFFDF8;border:1px solid #E3D3A8;'
    +'border-radius:16px;box-shadow:0 18px 40px rgba(12,48,36,.22);padding:10px 12px 8px;z-index:999;'
    +'max-height:min(62vh,470px);overflow:auto;text-align:right;direction:rtl;box-sizing:border-box}'
    +'.h2live[hidden]{display:none}'
    +'.h2live .hlsum{font-size:12.5px;color:#5A6B62;margin:0 2px 8px;line-height:1.6}'
    +'.h2live .hlsum b{color:#0B4A34}'
    +'.h2live .hlg{margin:0 0 8px}'
    +'.h2live .hlgh{font-size:12px;color:#8A6B22;font-weight:800;margin:0 2px 4px}'
    +'.h2live .hlgh b{color:#0B4A34}'
    +'.h2live .hli{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding:7px 10px;'
    +'border-radius:10px;color:#0B4A34;text-decoration:none;font-size:13.5px;line-height:1.55}'
    +'.h2live .hli:hover,.h2live .hli:focus-visible{background:#F6EEDB;outline:none}'
    +'.h2live .hli .hlm{color:#5A6B62;font-size:11.5px;flex:0 0 auto}'
    +'.h2live .hlall{display:block;margin:6px 2px 2px;padding-top:8px;border-top:1px solid #EFE3C6;'
    +'font-size:12.5px;color:#0B4A34;font-weight:800;text-decoration:none;text-align:center}'
    +'.h2live .hlall:hover{color:#0F5B41}'
    +'.h2live .hlempty{color:#5A6B62;font-size:13px;padding:6px 4px}'
    +'body.lson .hero2{overflow:visible!important;position:relative!important;z-index:40!important}'
    +'body.lson .h2col{position:relative;z-index:50}'
    +'body.lson form.h2search{z-index:60}';
  var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

  /* النتايج بتتحط جوّه الفورم نفسه عشان تنزل تحته بالظبط مش تحت العمود كله */
  if(getComputedStyle(form).position==='static') form.style.position='relative';
  var box=document.createElement('div');
  box.className='h2live'; box.hidden=true; box.setAttribute('role','listbox'); box.setAttribute('aria-label','نتائج البحث');
  form.appendChild(box);

  var cache={}, timer=null, lastQ='';
  /* بنحمّل صفحة البحث نفسها في إطار مخفي عشان سكربتها يشتغل فعلاً ويطلّع نفس النتايج بالحرف */
  var frame=document.createElement('iframe');
  frame.setAttribute('aria-hidden','true'); frame.tabIndex=-1;
  frame.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;border:0';
  document.body.appendChild(frame);
  var waiting=null;
  frame.addEventListener('load',function(){
    if(!waiting) return;
    try{
      var doc=frame.contentDocument;
      var sum=doc.getElementById('qsum'), res=doc.getElementById('qres');
      var groups=[];
      if(res){
        var secs=res.querySelectorAll('.qgrp'), gi=0;
        for(var si=0; si<secs.length && gi<3; si++){
          var sec=secs[si];
          var hh=sec.querySelector('.qgh');
          var lis=sec.querySelectorAll('.qlist li');
          var items=[];
          for(var li=0; li<lis.length && items.length<3; li++){
            var a=lis[li].querySelector('a'); if(!a) continue;
            var m=lis[li].querySelector('.qmeta');
            items.push({t:(a.textContent||'').trim(), u:a.getAttribute('href')||'', m:m?(m.textContent||'').trim():''});
          }
          if(items.length){ groups.push({h:hh?(hh.textContent||'').trim():'', i:items}); gi++; }
        }
      }
      var payload={s:sum?(sum.textContent||'').trim():'', g:groups};
      cache[waiting]=payload; if((inp.value||'').trim()===waiting) show(payload);
    }catch(e){}
    waiting=null;
  });
  function esc(t){ return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function show(p){
    if(!p || !p.g || !p.g.length){ close(); return; }
    var h='';
    if(p.s) h+='<div class="hlsum">'+esc(p.s)+'</div>';
    for(var i=0;i<p.g.length;i++){
      h+='<div class="hlg"><div class="hlgh">'+esc(p.g[i].h)+'</div>';
      for(var j=0;j<p.g[i].i.length;j++){
        var it=p.g[i].i[j];
        h+='<a class="hli" href="'+esc(it.u)+'"><span>'+esc(it.t)+'</span>'+(it.m?'<span class="hlm">'+esc(it.m)+'</span>':'')+'</a>';
      }
      h+='</div>';
    }
    h+='<a class="hlall" href="search.html?q='+encodeURIComponent((inp.value||'').trim())+'">كل النتايج في صفحة البحث</a>';
    box.innerHTML=h; box.hidden=false; document.body.classList.add('lson');
  }
  function close(){ box.hidden=true; box.innerHTML=''; document.body.classList.remove('lson'); }
  function ask(v){
    if(cache[v]){ show(cache[v]); return; }
    waiting=v; frame.src='search.html?q='+encodeURIComponent(v);
  }

  inp.addEventListener('input',function(){
    var v=(inp.value||'').trim();
    clearTimeout(timer);
    if(!v){ close(); return; }
    timer=setTimeout(function(){ if(v!==lastQ){ lastQ=v; ask(v); } }, 220);
  });
  inp.addEventListener('keydown',function(e){ if(e.key==='Escape'){ close(); } });
  document.addEventListener('click',function(e){ if(!box.contains(e.target)&&!form.contains(e.target)) close(); });
  inp.addEventListener('focus',function(){ var v=(inp.value||'').trim(); if(v && cache[v]) show(cache[v]); });
})();
