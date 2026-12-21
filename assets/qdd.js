/* قائمة منسدلة مخصصة لاختيار التفسير — تفتح لتحت دايمًا، بالكيبورد واللمس */
(function(){
  var CSS = [
'.qdd-wrap{position:relative}',
'.qdd-btn:focus{outline:none}',
'.qdd-btn:focus-visible{outline:2px solid #C8A24A;outline-offset:3px;border-radius:8px}',
'.qdd-box>.qdd-btn:focus-visible{outline-offset:2px;border-radius:12px}',
'.qdd-btn{display:flex;align-items:center;gap:8px;width:100%;font-family:inherit;font-size:13.5px;font-weight:700;color:#17382C;background:transparent;border:0;padding:0;cursor:pointer;text-align:start;line-height:1.6;min-height:22px;touch-action:manipulation;-webkit-tap-highlight-color:transparent}',
'.qdd-btn .qdd-t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
'.qdd-btn .qdd-c{flex:0 0 auto;color:#B8892F;transition:transform .18s}',
'.qdd-open>.qdd-btn .qdd-c{transform:rotate(180deg)}',
'.qdd-box>.qdd-btn{border:1px solid #D9BE7C;background:#FFFCF2;border-radius:10px;padding:10px 12px;font-size:13px;color:#14563D}',
'.qdd-box.qdd-open>.qdd-btn{border-color:#C8A24A;box-shadow:0 6px 18px rgba(200,162,74,.18)}',
'.qdd-panel{position:absolute;top:calc(100% + 10px);right:0;left:auto;min-width:100%;width:max-content;max-width:min(340px,86vw);max-height:min(320px,58vh);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;background:#FFFDF8;border:1px solid #D9BE7C;border-radius:14px;box-shadow:0 18px 40px rgba(24,56,44,.18);padding:6px;z-index:9999;display:none}',
'.qdd-open>.qdd-panel{display:block}',
'.qdd-opt{display:flex;align-items:center;gap:9px;padding:9px 11px;border-radius:9px;font-family:inherit;font-size:13.5px;font-weight:600;color:#17382C;cursor:pointer;white-space:nowrap;line-height:1.7}',
'.qdd-opt .qdd-ck{flex:0 0 auto;width:15px;height:15px;color:#B8892F;opacity:0}',
'.qdd-opt.on .qdd-ck{opacity:1}',
'.qdd-opt.act,.qdd-opt:hover{background:#F7EED6}',
'.qdd-opt.on{background:#FBF3DC;font-weight:800}',
'.qdd-opt.on.act{background:#F3E6C2}',
'body.night .qdd-btn{color:#EFE8D4}',
'body.night .qdd-box>.qdd-btn{background:#123A2D;border-color:#1B4B3B;color:#EFE8D4}',
'body.night .qdd-box.qdd-open>.qdd-btn{border-color:#C9A24B}',
'body.night .qdd-panel{background:#123A2D;border-color:#1B4B3B;box-shadow:0 18px 40px rgba(0,0,0,.45)}',
'body.night .qdd-opt{color:#EFE8D4}',
'body.night .qdd-opt.act,body.night .qdd-opt:hover{background:#1B4B3B}',
'body.night .qdd-opt.on{background:#1B4B3B;color:#F3E6BE}'
  ].join('\n');

  function injectCSS(){
    if(document.getElementById('qddCSS')) return;
    var s=document.createElement('style'); s.id='qddCSS'; s.textContent=CSS;
    document.head.appendChild(s);
  }

  var CK='<svg class="qdd-ck" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5l5 5 10-11"/></svg>';

  function build(sel){
    if(!sel || sel.getAttribute('data-qdd')) return null;
    sel.setAttribute('data-qdd','1');

    var host = sel.parentElement;
    if(!host) return null;
    var inPill = host.classList.contains('val');
    host.classList.add('qdd-wrap');
    if(!inPill) host.classList.add('qdd-box');

    var oldChev = host.querySelector('.chev');
    if(oldChev) oldChev.style.display='none';

    var btn=document.createElement('button');
    btn.type='button';
    btn.className='qdd-btn';
    btn.setAttribute('aria-haspopup','listbox');
    btn.setAttribute('aria-expanded','false');
    if(sel.getAttribute('aria-label')) btn.setAttribute('aria-label', sel.getAttribute('aria-label'));
    btn.innerHTML='<span class="qdd-t"></span><svg class="qdd-c" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5l6 6 6-6"/></svg>';

    var panel=document.createElement('div');
    panel.className='qdd-panel';
    panel.setAttribute('role','listbox');
    panel.id = (sel.id||'qdd')+'-list';

    host.appendChild(btn);
    host.appendChild(panel);

    sel.style.display='none';
    sel.tabIndex=-1;
    sel.setAttribute('aria-hidden','true');

    var lbl = btn.querySelector('.qdd-t');
    var act = -1;

    function syncLabel(){
      var o = sel.options[sel.selectedIndex];
      var t = o ? o.textContent.trim() : '';
      if(lbl.textContent !== t) lbl.textContent = t;
    }

    function buildItems(){
      panel.innerHTML='';
      for(var i=0;i<sel.options.length;i++){
        var o=sel.options[i];
        var d=document.createElement('div');
        d.className='qdd-opt'+(o.selected?' on':'');
        d.setAttribute('role','option');
        d.setAttribute('aria-selected', o.selected?'true':'false');
        d.setAttribute('data-i', i);
        d.innerHTML=CK+'<span>'+o.textContent.trim()+'</span>';
        panel.appendChild(d);
      }
    }

    function setAct(i){
      var items=panel.children;
      if(!items.length) return;
      if(i<0) i=0; if(i>items.length-1) i=items.length-1;
      for(var k=0;k<items.length;k++) items[k].classList.remove('act');
      act=i;
      items[i].classList.add('act');
      var it=items[i];
      var top=it.offsetTop, bot=top+it.offsetHeight;
      if(top < panel.scrollTop) panel.scrollTop = top-4;
      else if(bot > panel.scrollTop + panel.clientHeight) panel.scrollTop = bot - panel.clientHeight + 4;
    }

    function open(){
      syncLabel();
      buildItems();
      host.classList.add('qdd-open');
      btn.setAttribute('aria-expanded','true');
      var s=sel.selectedIndex; setAct(s<0?0:s);
      if(act>=0){ var it=panel.children[act]; if(it){ var top=it.offsetTop, bot=top+it.offsetHeight;
        if(bot > panel.clientHeight) panel.scrollTop = top - panel.clientHeight/2 + it.offsetHeight/2; } }
    }
    function close(){
      host.classList.remove('qdd-open');
      btn.setAttribute('aria-expanded','false');
      act=-1;
    }
    function isOpen(){ return host.classList.contains('qdd-open'); }

    function choose(i){
      var o=sel.options[i]; if(!o) return;
      sel.selectedIndex=i;
      syncLabel();
      close();
      sel.dispatchEvent(new Event('change',{bubbles:true}));
      btn.focus();
    }

    btn.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); if(isOpen()) close(); else open(); });
    btn.addEventListener('keydown', function(e){
      var k=e.key;
      if(k==='ArrowDown'||k==='Down'){ e.preventDefault(); if(!isOpen()) open(); else setAct(act+1); return; }
      if(k==='ArrowUp'||k==='Up'){ e.preventDefault(); if(!isOpen()) open(); else setAct(act-1); return; }
      if(k==='Home'){ if(isOpen()){ e.preventDefault(); setAct(0); } return; }
      if(k==='End'){ if(isOpen()){ e.preventDefault(); setAct(panel.children.length-1); } return; }
      if(k==='Enter'||k===' '||k==='Spacebar'){ e.preventDefault(); if(!isOpen()){ open(); } else if(act>=0){ choose(act); } return; }
      if(k==='Escape'||k==='Esc'){ if(isOpen()){ e.preventDefault(); close(); } return; }
      if(k==='Tab'){ close(); return; }
      if(k.length===1 && k!==' '){
        var ch=k.toLowerCase(), items=panel.children;
        if(!isOpen()) open();
        for(var n=0;n<items.length;n++){
          var txt=items[n].textContent.trim().toLowerCase();
          if(txt.charAt(0)===ch){ setAct(n); break; }
        }
      }
    });

    panel.addEventListener('click', function(e){
      var t=e.target.closest? e.target.closest('.qdd-opt') : null;
      if(!t) return;
      choose(parseInt(t.getAttribute('data-i'),10));
    });
    panel.addEventListener('mousemove', function(e){
      var t=e.target.closest? e.target.closest('.qdd-opt') : null;
      if(!t) return;
      var i=parseInt(t.getAttribute('data-i'),10);
      if(i!==act) setAct(i);
    });

    document.addEventListener('click', function(e){ if(isOpen() && !host.contains(e.target)) close(); });
    document.addEventListener('touchstart', function(e){ if(isOpen() && !host.contains(e.target)) close(); }, {passive:true});

    sel.addEventListener('change', syncLabel);

    syncLabel();
    setTimeout(syncLabel, 300);
    setTimeout(syncLabel, 1200);
    setInterval(syncLabel, 1000);
    window.addEventListener('load', syncLabel);
    return {sync: syncLabel, close: close};
  }

  function initAll(){
    injectCSS();
    ['edSel','tfSel'].forEach(function(id){ build(document.getElementById(id)); });
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', initAll);
  else initAll();
})();
