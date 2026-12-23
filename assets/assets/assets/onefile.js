/* One-file mushaf download for a reciter page that already renders the quality panel (qp-v3.js). */
(function () {
  function ar(x){return String(x).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d];});}
  function mb(b){return ar((b/1048576).toFixed(0))+' م.ب';}
  function totalBytes(q){
    var t=parseFloat(String(q.total).replace(/[^\d.]/g,''))||0;
    return (q.unit&&q.unit.indexOf('م.ب')>=0)? t*1048576 : t*1e9;
  }
  function styles(){
    var css='.ofrow{display:flex;flex-direction:column;gap:6px;margin:0 0 10px}'
      +'.ofbtn{width:100%;border:1px solid #1d6b4f;background:#1d6b4f;color:#fff;border-radius:12px;padding:11px 12px;font:inherit;font-weight:700;font-size:14px;cursor:pointer;line-height:1.6}'
      +'.ofbtn:hover{background:#175843}.ofbtn[disabled]{opacity:.6;cursor:default}'
      +'.ofst{font-size:12.5px;color:#4d5f54;line-height:1.7}'
      +'.ofst .bar{height:6px;background:#eee6d0;border-radius:99px;overflow:hidden;margin-top:4px}'
      +'.ofst .bar i{display:block;height:100%;background:#c9a94f;width:0;transition:width .2s}'
      +'@media(max-width:520px){.ofbtn{font-size:13px;padding:10px}}';
    var s=document.createElement('style'); s.textContent=css; document.head.appendChild(s);
  }
  function nameFor(q){
    var r=(window.QP&&window.QP.reciter)?window.QP.reciter:'quran';
    return 'mushaf-'+r.replace(/\s+/g,'-')+'-'+q.br+'kbps.mp3';
  }
  function say(el,html){ el.innerHTML=html; }

  async function pickerSave(q,btn,st){
    var handle;
    try{
      handle=await window.showSaveFilePicker({suggestedName:nameFor(q),types:[{description:'MP3',accept:{'audio/mpeg':['.mp3']}}]});
    }catch(e){
      if(e&&e.name==='AbortError'){ say(st,'اتلغى الحفظ.'); return; }
      if(navigator.serviceWorker&&window.ReadableStream){ swSave(q,btn,st); return; }
      say(st,'مقدرتش أفتح نافذة الحفظ في المتصفح ده. استخدم قائمة الأجزاء تحت.'); return;
    }
    var w=await handle.createWritable();
    await streamParts(q,btn,st,async function(chunk){ await w.write(chunk); });
    await w.close();
  }

  async function streamParts(q,btn,st,write){
    var total=totalBytes(q), written=0, doneParts=0, failed=[];
    btn.disabled=true;
    var t0=Date.now();
    for(var i=0;i<q.parts.length;i++){
      var p=q.parts[i];
      try{
        var r=await fetch(p.url,{mode:'cors'});
        if(!r.ok||!r.body) throw new Error('HTTP '+r.status);
        var reader=r.body.getReader();
        while(true){
          var c=await reader.read();
          if(c.done) break;
          await write(c.value);
          written+=c.value.length;
          var pct=total?Math.min(100,Math.round(written/total*100)):0;
          say(st,'بيتحفظ: '+ar(doneParts)+' من '+ar(q.parts.length)+' جزء — '+mb(written)+' من '+mb(total)
            +'<div class="bar"><i style="width:'+pct+'%"></i></div>');
        }
        doneParts++;
      }catch(e){ failed.push(p.n); }
    }
    btn.disabled=false;
    var secs=Math.round((Date.now()-t0)/1000);
    var tail=failed.length? ('<br>أجزاء مانزلتش: '+failed.map(ar).join('، ')+' — تقدر تنزلها من القائمة تحت.'):'<br>الملف اتحفظ كامل.';
    say(st,'خلص: '+ar(doneParts)+' من '+ar(q.parts.length)+' جزء — '+mb(written)+' في '+ar(secs)+' ثانية.'+tail);
  }

  function swSave(q,btn,st){
    var urls=q.parts.map(function(p){return p.url;});
    var u='./__onefile?name='+encodeURIComponent(nameFor(q))+'&parts='+encodeURIComponent(JSON.stringify(urls));
    say(st,'بيتحفظ عن طريق المتصفح… لو مابدأش التحميل، استخدم قائمة الأجزاء تحت.');
    btn.disabled=true;
    window.location.href=u;
    setTimeout(function(){btn.disabled=false;},4000);
  }

  function start(q,btn,st){
    if(window.showSaveFilePicker){ pickerSave(q,btn,st); return; }
    if(navigator.serviceWorker&&window.ReadableStream){
      navigator.serviceWorker.register('./sw-onefile.js',{scope:'./'}).then(function(){
        return navigator.serviceWorker.ready;
      }).then(function(){ swSave(q,btn,st); }).catch(function(){ swSave(q,btn,st); });
      return;
    }
    say(st,'المتصفح ده مش بيدعم حفظ ملف واحد مباشرة. استخدم قائمة الأجزاء تحت — كل جزء ملف MP3 كامل لسور متتالية.');
  }

  function boot(){
    var slot=document.getElementById('qpSlot');
    if(!slot||!window.QP||!window.QP.qualities) return;
    styles();
    var cards=slot.querySelectorAll('.qpc');
    window.QP.qualities.forEach(function(q,i){
      var card=cards[i]; if(!card) return;
      var row=document.createElement('div'); row.className='ofrow';
      var btn=document.createElement('button'); btn.type='button'; btn.className='ofbtn';
      btn.textContent='تحميل المصحف كاملًا — ملف واحد ('+ar(q.br)+' كيلوبت)';
      var st=document.createElement('div'); st.className='ofst';
      row.appendChild(btn); row.appendChild(st);
      card.parentNode.insertBefore(row,card.nextSibling);
      btn.addEventListener('click',function(){ start(q,btn,st); });
    });
  }
  if(document.readyState!=='loading') boot(); else document.addEventListener('DOMContentLoaded',boot);
})();
