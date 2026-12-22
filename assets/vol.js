/* سلايدر الصوت لكل مشغل في الموقع */
(function(){
  var CSS = [
'.volwrap{position:relative;display:inline-flex;align-items:center;flex:0 0 auto}',
'.volwrap .vbtn{width:30px;height:30px;flex:0 0 auto;display:grid;place-items:center;border:1px solid rgba(230,205,146,.45);background:rgba(255,253,248,.08);color:#EBD9A8;border-radius:50%;cursor:pointer;padding:0}',
'.volwrap .vbtn:hover{border-color:#D9B45E}',
'.volwrap .vbtn.on{background:rgba(230,205,146,.22);border-color:#D9B45E;color:#F0DCA6}',
'.vpop{position:absolute;top:calc(100% + 8px);inset-inline-end:0;z-index:60;display:none;align-items:center;gap:8px;background:#FFFDF8;border:1px solid #E2D6B8;border-radius:999px;padding:5px 12px;box-shadow:0 2px 8px rgba(11,40,28,.18)}',
'.vpop.on{display:flex}',
'.vpop .vrange{-webkit-appearance:none;appearance:none;width:104px;height:4px;border-radius:3px;background:#E4DCC6;outline:none;cursor:pointer;margin:0;direction:ltr}',
'.vpop .vrange::-webkit-slider-thumb{-webkit-appearance:none;width:13px;height:13px;border-radius:50%;background:#C8A24A;border:2px solid #FFFDF8;box-shadow:0 1px 3px rgba(0,0,0,.25);cursor:pointer}',
'.vpop .vrange::-moz-range-thumb{width:13px;height:13px;border:2px solid #FFFDF8;border-radius:50%;background:#C8A24A;cursor:pointer}',
'.vpop .vrange::-moz-range-track{height:4px;border-radius:3px;background:#E4DCC6}',
'.vpop .vrange:focus-visible{outline:2px solid #C8A24A;outline-offset:4px}',
'@media(max-width:600px){.vpop .vrange{width:84px}.vpop{padding:4px 9px}}'
  ].join('\n');

  var ICO_ON='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.2L12 5.4v13.2L7.2 14.5H4z"/><path d="M15.6 9.2a4 4 0 0 1 0 5.6"/><path d="M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/></svg>';
  var ICO_OFF='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.2L12 5.4v13.2L7.2 14.5H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';

  function injectCSS(){
    if(document.getElementById('volCSS')) return;
    var s=document.createElement('style'); s.id='volCSS'; s.textContent=CSS;
    document.head.appendChild(s);
  }

  function build(audio){
    var w=document.createElement('div');
    w.className='volwrap';
    w.innerHTML='<button type="button" class="vbtn" aria-label="مستوى الصوت" aria-expanded="false">'+ICO_ON+'</button>'+
                '<div class="vpop"><input class="vrange" type="range" min="0" max="100" step="1" value="'+Math.round((audio.volume==null?1:audio.volume)*100)+'" aria-label="مستوى الصوت"></div>';
    var btn=w.querySelector('.vbtn'), pop=w.querySelector('.vpop'), rng=w.querySelector('.vrange');
    pop.style.display='none';

    function paint(){
      var v=Math.round(rng.value);
      btn.innerHTML = v>0 ? ICO_ON : ICO_OFF;
      w.classList.toggle('mute', v===0);
      rng.style.background='linear-gradient(to right,#C8A24A 0%,#C8A24A '+v+'%,#E4DCC6 '+v+'%,#E4DCC6 100%)';
      btn.setAttribute('aria-label', v>0 ? 'مستوى الصوت' : 'الصوت مكتوم');
    }
    function close(){ pop.classList.remove('on'); pop.style.display='none'; btn.setAttribute('aria-expanded','false'); syncState(); }
    function open(){ pop.classList.add('on'); pop.style.display='flex'; btn.setAttribute('aria-expanded','true'); syncState(); }
    function syncState(){ var off=(audio.muted||audio.volume===0); btn.classList.toggle('on',off); btn.setAttribute('aria-label',off?'الصوت مكتوم':'مستوى الصوت'); btn.innerHTML=off?ICO_OFF:ICO_ON; }

    var lp=0;
    btn.addEventListener('pointerdown',function(){ lp=setTimeout(function(){ lp=0; if(pop.style.display!=='none') close(); else open(); },550); });
    ['pointerup','pointerleave','pointercancel'].forEach(function(ev){ btn.addEventListener(ev,function(){ if(lp){ clearTimeout(lp); lp=0; } }); });
    btn.addEventListener('click',function(e){
      e.preventDefault(); e.stopPropagation();
      if(pop.style.display!=='none'){ close(); return; }
      try{ audio.muted=!audio.muted; if(!audio.muted&&audio.volume===0) audio.volume=1; }catch(err){}
      syncState();
      var rng2=w.querySelector('.vrange'); if(rng2) rng2.value=Math.round((audio.muted?0:audio.volume)*100);
    });
    document.addEventListener('click',function(e){ if(!w.contains(e.target)&&!pop.contains(e.target)) close(); });

    rng.addEventListener('input', function(){
      var v=Number(rng.value)/100;
      try{ audio.volume=v; }catch(e){}
      if(v>0){ try{ audio.muted=false; }catch(e){} } else { try{ audio.muted=true; }catch(e){} }
      paint();
    });

    audio.addEventListener('volumechange', function(){
      if(document.activeElement===rng) return;
      var v=Math.round((audio.muted?0:audio.volume)*100);
      if(String(v)!==rng.value){ rng.value=v; paint(); }
    });

    paint();
    return w;
  }

  function q(sel){ return document.querySelector(sel); }
  function hostFor(audio){
    var p=(location.pathname.split('/').pop()||'index.html');
    if(/^surah-\d+\.html$/.test(p)) return {el:q('.dock .dctl')||q('.ppctl'),mode:'append'};
    if(p==='kahf.html') return {el:q('.pctrl2'),mode:'append'};
    if(p==='reciter.html') return {el:q('.dctl'),mode:'append'};
    if(p==='tilawat.html') return {el:q('.tvbtns')||q('.tvnow'),mode:'append'};
    if(p==='ruqya.html') return {el:q('.rqfix .rqfin')||q('.rqfix'),mode:'append'};
    if(p==='reciters.html') return {el:q('.rcbar .in'),mode:'append'};
    if(p==='adhkar.html') return {el:q('.adtabs .wrap'),mode:'append'};
    var hosts=document.querySelectorAll('.ppctl, .pctrl2, .dctl');
    if(hosts.length) return {el:hosts[0],mode:'append'};
    var pl=audio.closest('.player, .pplayer');
    if(pl) return {el:pl,mode:'append'};
    return null;
  }

  function attach(audio){
    if(!audio || audio.getAttribute('data-vol')) return;
    audio.setAttribute('data-vol','1');
    var h=hostFor(audio);
    if(!h || !h.el) return;
    if(h.el.querySelector('.volwrap')) return;
    var w=build(audio);
    if(h.mode==='append') h.el.appendChild(w);
    else h.el.parentNode.insertBefore(w, h.el.nextSibling);
  }

  function scan(){
    injectCSS();
    document.querySelectorAll('audio').forEach(attach);
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', scan);
  else scan();
  window.addEventListener('load', scan);

  try{
    new MutationObserver(function(muts){
      for(var i=0;i<muts.length;i++){
        var added=muts[i].addedNodes;
        for(var j=0;j<added.length;j++){
          var n=added[j];
          if(n.nodeType!==1) continue;
          if(n.tagName==='AUDIO') attach(n);
          else if(n.querySelector && n.querySelector('audio')) n.querySelectorAll('audio').forEach(attach);
        }
      }
    }).observe(document.body,{childList:true,subtree:true});
  }catch(e){}
})();
