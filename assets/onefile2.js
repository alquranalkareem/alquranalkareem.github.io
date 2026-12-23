/* Single download button + two-choice menu that streams the whole mushaf into one file. */
(function(){
  function ar(x){return String(x).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d];});}
  function fmtSize(b){
    if(b>=1e9){ var g=(b/1e9).toFixed(2).replace('.','\u066b'); return ar(g)+' جيجا'; }
    return ar(Math.round(b/1e6))+' م.ب';
  }
  function totalBytes(q){
    var t=parseFloat(String(q.total).replace(/[^\d.]/g,''))||0;
    return (q.unit&&q.unit.indexOf('م.ب')>=0)? t*1048576 : t*1e9;
  }
  function sizeLabel(q){
    var u=(q.unit||'').indexOf('م.ب')>=0?'ميجا':'جيجا';
    return ar(q.total)+' '+u;
  }
  function headSize(u,ms){
    return new Promise(function(res){
      var done=false, ac=(typeof AbortController!=='undefined')?new AbortController():null;
      var to=setTimeout(function(){ if(done) return; done=true; try{ if(ac) ac.abort(); }catch(e){} res(0); },ms||9000);
      var opt={method:'HEAD',mode:'cors'}; if(ac) opt.signal=ac.signal;
      fetch(u,opt).then(function(r){
        if(done) return; done=true; clearTimeout(to);
        var n=r.ok?(parseInt(r.headers.get('Content-Length')||'0',10)||0):0;
        res(n>0?n:0);
      }).catch(function(){ if(done) return; done=true; clearTimeout(to); res(0); });
    });
  }
  function sumParts(urls){
    var t=0, got=0, i=0, CONC=6;
    function one(u,tries){
      return fetch(u,{method:'HEAD',mode:'cors'}).then(function(r){
        var n=r.ok?(parseInt(r.headers.get('Content-Length')||'0',10)||0):0;
        if(n>0){ t+=n; got++; return; }
        if(tries>1) return one(u,tries-1);
      }).catch(function(){ if(tries>1) return one(u,tries-1); });
    }
    function worker(){ if(i>=urls.length) return Promise.resolve(); var u=urls[i++]; return one(u,3).then(worker); }
    var ws=[]; for(var k=0;k<CONC;k++) ws.push(worker());
    /* only a COMPLETE total is trustworthy: a partial sum is a wrong size */
    return Promise.all(ws).then(function(){ return got===urls.length ? t : 0; });
  }
  async function measure(q){
    var t=await sumParts(q.parts.map(function(p){return p.url;}));
    if(t>0) return t;
    var m=mergedUrl(q);
    if(m) return await headSize(m,9000);
    return 0;
  }
  /* show the parts total at once (it equals the merged size for our byte-joined files),
     then replace it with the exact archive file size when the HEAD lands */
  /* real merged size of each reciter's top quality, measured from the verified files */
  var KNOWN={'عبد الباسط عبد الصمد':2678869882,'محمد صديق المنشاوي':1655911362,'محمود خليل الحصري':2446637764,'عبدالرحمن السديس':1806129927,'ماهر المعيقلي':1207547983,'سعد الغامدي':2851784960};
  function linkText(q,sz){
    var top=((window.QP&&window.QP.qualities&&window.QP.qualities[0])||{}).br;
    return 'رابط مباشر — '+(q.br===top?'جودة عالية':'جودة أقل')+(sz?' '+fmtSize(sz):'');
  }
  function label(btn,lbl,q){
    var exact=false;
    var lnk=document.querySelector('.ofl[data-q="'+(btn.getAttribute('data-q'))+'"]');
    var top=((window.QP&&window.QP.qualities&&window.QP.qualities[0])||{}).br;
    if(q.br!==top){
      var rs=relSize();
      if(rs>0){ setLink(rs); btn.textContent=lbl+' \u2014 '+fmtSize(rs); return; }
    }
    function setLink(sz){
      if(sz>0){ window.__sz=window.__sz||{}; window.__sz[q.br]=sz; }
      if(lnk) lnk.textContent=linkText(q,sz||0);
    }
    setLink(q.br===top?(KNOWN[(window.QP||{}).reciter]||0):0);
    var m=mergedUrl(q);
    if(m){
      headSize(m,12000).then(function(n){
        if(n>0){ exact=true; btn.textContent=lbl+' \u2014 '+fmtSize(n); setLink(n); }
        else headSize(m,12000).then(function(n2){ if(n2>0){ exact=true; btn.textContent=lbl+' \u2014 '+fmtSize(n2); setLink(n2); } });
      });
    }
    sumParts(q.parts.map(function(p){return p.url;})).then(function(t){
      if(t>0 && !exact){ btn.textContent=lbl+' \u2014 '+fmtSize(t); setLink(t); }
    });
  }
  function mergedUrl(q){
    try{
      var u=q.parts[0].url;
      var base=u.substring(0,u.lastIndexOf('/')+1);
      return base+'full-'+q.br+'.mp3';
    }catch(e){ return null; }
  }
  /* low quality lives on GitHub Releases: one click, the browser's own download manager */
  var REL={
    'عبد الباسط عبد الصمد':'https://github.com/alquranalkareem/alquranalkareem.github.io/releases/download/mushaf-abdulbasit-low/abdulbasit-mp3-893mb.mp3',
    'محمد صديق المنشاوي':'https://github.com/alquranalkareem/alquranalkareem.github.io/releases/download/mushaf-minshawi-32/minshawi-mp3-414mb.mp3',
    'محمود خليل الحصري':'https://github.com/alquranalkareem/alquranalkareem.github.io/releases/download/mushaf-husary-low/husary-mp3-612mb.mp3',
    'عبدالرحمن السديس':'https://github.com/alquranalkareem/alquranalkareem.github.io/releases/download/mushaf-sudais-low/sudais-mp3-606mb.mp3',
    'ماهر المعيقلي':'https://github.com/alquranalkareem/alquranalkareem.github.io/releases/download/mushaf-muaiqly-low/muaiqly-mp3-604mb.mp3',
    'سعد الغامدي':'https://github.com/alquranalkareem/alquranalkareem.github.io/releases/download/mushaf-ghamidi-low/ghamidi-mp3-698mb.mp3'
  };
  /* high quality under 2 GB also lives on Releases: same one-click download as the low */
  var RELHI={
    'محمد صديق المنشاوي':'https://github.com/alquranalkareem/alquranalkareem.github.io/releases/download/mushaf-minshawi-high/minshawi-mp3-1656mb.mp3',
    'عبدالرحمن السديس':'https://github.com/alquranalkareem/alquranalkareem.github.io/releases/download/mushaf-sudais-high/sudais-mp3-1806mb.mp3',
    'ماهر المعيقلي':'https://github.com/alquranalkareem/alquranalkareem.github.io/releases/download/mushaf-muaiqly-high/muaiqly-mp3-1208mb.mp3'
  };
  /* file names are ascii: <sheikh>-mp3-<size>mb.mp3 */
  var SLUG={
    'عبد الباسط عبد الصمد':'abdulbasit',
    'محمد صديق المنشاوي':'minshawi',
    'محمود خليل الحصري':'husary',
    'عبدالرحمن السديس':'sudais',
    'ماهر المعيقلي':'muaiqly',
    'سعد الغامدي':'ghamidi'
  };
  function relFor(){ return REL[(window.QP||{}).reciter]||null; }
  function relHiFor(q){
    var top=((window.QP&&window.QP.qualities&&window.QP.qualities[0])||{}).br;
    if(q.br!==top) return null;
    return RELHI[(window.QP||{}).reciter]||null;
  }
  /* the release file name carries its size: <sheikh>-mp3-<size>mb.mp3 */
  function relSize(){
    var r=relFor(); if(!r) return 0;
    var m=/-(\d+)mb\.mp3$/i.exec(r);
    return m?parseInt(m[1],10)*1e6:0;
  }
  function sizeFor(q){ return (window.__sz||{})[q.br]||0; }
  function titleFor(q,sz){
    var r=(window.QP&&window.QP.reciter)?window.QP.reciter:'';
    return 'القرآن الكريم كاملًا — '+r+' — MP3'+(sz?' — '+fmtSize(sz):'');
  }
  function nameFor(q){
    var r=(window.QP&&window.QP.reciter)||'';
    var slug=SLUG[r]||'mushaf';
    var sz=sizeFor(q);
    return slug+'-mp3-'+(sz?Math.round(sz/1e6):'')+'mb.mp3';
  }
  function css(){
    var s=document.createElement('style');
    s.textContent='.ofmenu{position:fixed;inset:0;background:rgba(12,26,20,.45);display:flex;align-items:center;justify-content:center;z-index:9999}'
      +'.ofbox{background:#fffdf6;border:1px solid #e6dcc3;border-radius:18px;padding:16px;width:min(340px,88vw);direction:rtl;font-family:inherit;box-shadow:0 12px 40px rgba(0,0,0,.25)}'
      +'.ofbox h4{margin:0 0 10px;font-size:15px;color:#1d4d3b}'
      +'.ofopt{display:block;width:100%;margin:8px 0;padding:12px;border-radius:14px;border:1px solid #e6dcc3;background:#fff;font:inherit;font-weight:700;color:#173a2d;cursor:pointer;text-align:center}'
      +'.ofopt:hover{border-color:#c9a94f;background:#fffdf3}'
      +'.ofl{display:block;width:100%;margin:8px 0;padding:12px;border-radius:14px;border:1px solid #e6dcc3;background:#fff;font:inherit;font-weight:700;color:#173a2d;cursor:pointer;text-align:center}'
      +'.ofl:hover{border-color:#c9a94f;background:#fffdf3}'
      +'.ofx{display:block;width:100%;margin-top:4px;padding:8px;border:0;background:transparent;color:#6b7a6f;font:inherit;cursor:pointer}'
      +'.ofst{font-size:12.5px;color:#4d5f54;margin-top:6px;line-height:1.7;text-align:center}'
      +'.ofbar{height:6px;background:#eee6d0;border-radius:99px;overflow:hidden;margin-top:6px}.ofbar i{display:block;height:100%;background:#c9a94f;width:0}';
    document.head.appendChild(s);
  }
  async function writeAll(q,write,st){
    var total=totalBytes(q),written=0,done=0,failed=[];
    for(var i=0;i<q.parts.length;i++){
      var p=q.parts[i];
      try{
        var r=await fetch(p.url,{mode:'cors'});
        if(!r.ok||!r.body) throw new Error('HTTP '+r.status);
        var rd=r.body.getReader();
        while(true){var c=await rd.read();if(c.done)break;await write(c.value);written+=c.value.length;
          var pct=total?Math.min(100,Math.round(written/total*100)):0;
          if(st) st.innerHTML='بيتحفظ… '+fmtSize(written)+'<div class="ofbar"><i style="width:'+pct+'%"></i></div>';}
        done++;
      }catch(e){failed.push(i+1);}
    }
    return {done:done,written:written,failed:failed};
  }
  var __onefileMsg=false, __progress=false;
  function watchProgress(st){
    if(__onefileMsg) return;
    __onefileMsg=true;
    if(navigator.serviceWorker){
      navigator.serviceWorker.addEventListener('message',function(e){
        var d=e.data||{};
        if(d.onefile==='progress'){ __progress=true; st.textContent='بيتحمّل في المتصفح… ('+ar(d.i)+' من '+ar(d.n)+')'; }
        if(d.onefile==='bytes'){ __progress=true;
          if(d.got>0){ st.textContent='بيتحمّل… '+(d.total?fmtSize(d.got)+' من '+fmtSize(d.total):fmtSize(d.got)); }
        }
        if(d.onefile==='err'){ window.__swErr=JSON.stringify(d); }
        if(d.onefile==='start'){ __progress=true; window.__swStart=JSON.stringify(d); }
        if(d.onefile==='done'){
          st.textContent = d.aborted ? 'اتقطع التحميل قبل الآخر — جرّب تاني.' : 'خلص التحميل ✓ '+(d.total?fmtSize(d.total):'');
        }
      });
    }
  }
  function fallbackUI(q,st){
    st.innerHTML='<div style="margin:6px 0 8px;font-size:13px;color:#8a3b2e">التحميل ما بدأش. يتيمه برنامج تحميل خطف الطلب.</div>'
      +'<button class="ofopt" data-act="retry" style="margin:4px 0">جرّب تاني</button>'
      +'<button class="ofopt" data-act="fsa" style="margin:4px 0">حفظ مباشر (نافذة حفظ)</button>'
      +'<button class="ofopt" data-act="direct" style="margin:4px 0">فتح الرابط المباشر</button>';
    st.querySelector('[data-act="retry"]').addEventListener('click',function(){
      st.textContent=''; swStart(q,st);
    });
    st.querySelector('[data-act="fsa"]').addEventListener('click',function(){
      st.textContent=''; saveFSA(q,st);
    });
    st.querySelector('[data-act="direct"]').addEventListener('click',function(){
      var m=mergedUrl(q)||q.parts[0].url;
      var a=document.createElement('a');
      a.href=m; a.target='_blank'; a.rel='noopener';
      document.body.appendChild(a); a.click();
      setTimeout(function(){ if(a.parentNode) a.parentNode.removeChild(a); },5000);
      st.textContent='اتفتح الرابط المباشر في تاب جديد.';
    });
  }
  /* the synthetic download only goes through the service worker when THIS page is
     controlled by it; on a first visit the worker is not in control yet, so wait for it */
  function ensureSW(){
    if(!('serviceWorker' in navigator)) return Promise.resolve(false);
    if(navigator.serviceWorker.controller) return Promise.resolve(true);
    return navigator.serviceWorker.register('./sw-onefile.js?v=3',{scope:'./'})
      .then(function(){ return navigator.serviceWorker.ready; })
      .then(function(){
        if(navigator.serviceWorker.controller) return true;
        return new Promise(function(res){
          var t0=Date.now();
          var iv=setInterval(function(){
            if(navigator.serviceWorker.controller){ clearInterval(iv); res(true); }
            else if(Date.now()-t0>3500){ clearInterval(iv); res(false); }
          },150);
        });
      })
      .catch(function(){ return false; });
  }
  function swStart(q,st){
    var urls=q.parts.map(function(p){return p.url;});
    st.textContent='بيبدأ التحميل…';
    watchProgress(st);
    return navigator.serviceWorker.register('./sw-onefile.js?v=3',{scope:'./'})
      .then(function(){return navigator.serviceWorker.ready;})
      .then(function(){
        var u='./__onefile?name='+encodeURIComponent(nameFor(q))+'&parts='+encodeURIComponent(JSON.stringify(urls));
        var a=document.createElement('a');
        a.href=u; a.download=nameFor(q); a.rel='noopener';
        document.body.appendChild(a); a.click();
        setTimeout(function(){ if(a.parentNode) a.parentNode.removeChild(a); },5000);
        st.textContent='التحميل بدأ في المتصفح…';
        setTimeout(function(){
          var t=(st.textContent||'');
          if(t.indexOf('بيتحمّل في المتصفح')<0 && t.indexOf('تم')<0) fallbackUI(q,st);
        },15000);
        return true;
      })
      .catch(function(){ return false; });
  }
  /* write one archive.org file straight to disk, resuming with Range after any
     drop, so a long download never ends up short */
  async function streamToFile(url,write,st,total){
    var got=0,tries=0,last=0;
    while(tries<60){
      try{
        var hdr={}; if(got>0) hdr['Range']='bytes='+got+'-';
        var r=await fetch(url,{headers:hdr,mode:'cors'});
        if(r.status===416) break;
        if(!r.ok||!r.body) throw new Error('HTTP '+r.status);
        var rd=r.body.getReader();
        while(true){
          var c=await rd.read();
          if(c.done) break;
          await write(c.value);
          got+=c.value.length;
          if(got-last>4*1024*1024){
            last=got;
            st.innerHTML='بيتحفظ… '+fmtSize(got)+(total?' من '+fmtSize(total):'')
              +'<div class="ofbar"><i style="width:'+(total?Math.min(100,Math.round(got/total*100)):0)+'%"></i></div>';
          }
        }
        break;
      }catch(e){
        tries++;
        st.textContent='انقطع الاتصال، بنكمل من '+fmtSize(got)+'… ('+ar(tries)+')';
        await new Promise(function(r){setTimeout(r,1500*Math.min(tries,8));});
      }
    }
    return got;
  }
  async function saveBlob(q,url,st,qlabel){
    var total=0;
    try{ total=await headSize(url,9000); }catch(e){}
    var chunks=[],got=0,tries=0,last=0;
    st.textContent=(qlabel?qlabel+' — ':'')+'بيتحمّل في المتصفح…';
    while(tries<60){
      try{
        var hdr={}; if(got>0) hdr['Range']='bytes='+got+'-';
        var r=await fetch(url,{headers:hdr,mode:'cors'});
        if(r.status===416) break;
        if(!r.ok||!r.body) throw new Error('HTTP '+r.status);
        var rd=r.body.getReader();
        while(true){
          var c=await rd.read();
          if(c.done) break;
          chunks.push(c.value); got+=c.value.length;
          if(got-last>8*1024*1024){ last=got;
            st.textContent=(qlabel?qlabel+' — ':'')+fmtSize(got)+(total?' من '+fmtSize(total):'');
          }
        }
        break;
      }catch(e){ tries++; await new Promise(function(r){setTimeout(r,1500*Math.min(tries,8));}); }
    }
    if(total&&got!==total){ st.textContent='الملف ناقص: '+fmtSize(got)+' من '+fmtSize(total)+'. جرّب تاني.'; return got; }
    var blob;
    try{ blob=new Blob(chunks,{type:'audio/mpeg'}); }
    catch(err){
      chunks=null;
      st.textContent='الملف كبير على الذاكرة، بنحوّلك للحفظ المباشر…';
      if(window.showSaveFilePicker) return await saveMerged(q,url,st);
      st.textContent='الملف كبير على المتصفح ده. استعمل «فتح الرابط المباشر».';
      return 0;
    }
    var a=document.createElement('a');
    a.href=URL.createObjectURL(blob); a.download=nameFor(q); a.rel='noopener';
    document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); if(a.parentNode) a.parentNode.removeChild(a); },60000);
    st.textContent=(qlabel?qlabel+' — ':'')+'تم، الملف نزل في التنزيلات ('+fmtSize(blob.size)+').';
    return blob.size;
  }
  async function saveMerged(q,url,st){
    var total=0;
    try{ total=await headSize(url,9000); }catch(e){}
    if(!window.showSaveFilePicker){
      st.innerHTML='المتصفح ده مش بيدعم الحفظ المباشر. استعمل «فتح الرابط المباشر» تحت.';
      return;
    }
    var h;
    try{ h=await window.showSaveFilePicker({suggestedName:nameFor(q),types:[{description:'MP3',accept:{'audio/mpeg':['.mp3']}}]}); }
    catch(e){ st.textContent='اتلغى الحفظ.'; return; }
    var w=await h.createWritable();
    try{
      var got=await streamToFile(url,async function(c){await w.write(c);},st,total);
      await w.close();
      if(total&&got<total){ st.textContent='الملف ناقص: '+fmtSize(got)+' من '+fmtSize(total)+'. جرّب تاني.'; return; }
      st.innerHTML='تم حفظ الملف ('+fmtSize(got)+').';
    }catch(e){ try{ await w.abort(); }catch(x){} st.textContent='فشل الحفظ: '+(e&&e.name||''); }
  }
  async function saveFSA(q,st){
    if(!window.showSaveFilePicker){
      st.textContent='المتصفح ده مش بيدعم حفظ ملف واحد. تقدر تنزّل السور سورة سورة من صفحة العنصر على archive.org.';
      return;
    }
    var h;
    try{ h=await window.showSaveFilePicker({suggestedName:nameFor(q),types:[{description:'MP3',accept:{'audio/mpeg':['.mp3']}}]}); }
    catch(e){ if(e&&e.name==='AbortError'){ st.textContent='اتلغى الحفظ.'; return; }
      st.textContent='المتصفح ده مش بيدعم حفظ ملف واحد. تقدر تنزّل السور سورة سورة من صفحة العنصر على archive.org.'; return; }
    var w=await h.createWritable();
    var r=await writeAll(q,async function(c){await w.write(c);},st);
    await w.close();
    st.innerHTML='تم حفظ الملف'+(r.failed.length?('<br>ملفات مانزلتش: '+r.failed.map(ar).join('، ')):'')+'.';
  }
  async function save(q,st){
    /* default: hand the stream to the browser download manager (no save dialog) */
    var ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
    if(!ios && navigator.serviceWorker && window.ReadableStream){
      var started=await swStart(q,st);
      if(started) return;
    }
    await saveFSA(q,st);
  }
  function open(){
    if(!window.QP||!window.QP.qualities||!window.QP.qualities.length) return;
    var hi=window.QP.qualities[0], lo=window.QP.qualities[1]||window.QP.qualities[0];
    var m=document.createElement('div'); m.className='ofmenu';
    m.innerHTML='<div class="ofbox"><h4>تحميل المصحف كاملًا في ملف MP3 واحد</h4>'
      +'<button class="ofopt" data-q="0" title="'+ar(hi.br)+' كيلوبت">جودة عالية</button>'
      +'<button class="ofl" data-q="0" type="button">رابط مباشر — جودة عالية</button>'
      +'<button class="ofopt" data-q="1" title="'+ar(lo.br)+' كيلوبت">جودة أقل</button>'
      +'<button class="ofl" data-q="1" type="button">رابط مباشر — جودة أقل</button>'
      +'<div class="ofst"></div>'
      +'<button class="ofx">إلغاء</button></div>';
    document.body.appendChild(m);
    var st=m.querySelector('.ofst');
    var hiBtn=m.querySelector('.ofopt[data-q="0"]'), loBtn=m.querySelector('.ofopt[data-q="1"]');
    var hiLbl=hiBtn.textContent, loLbl=loBtn.textContent;
    label(hiBtn,hiLbl,hi); label(loBtn,loLbl,lo);
    m.querySelectorAll('.ofopt').forEach(function(b){
      b.addEventListener('click',function(){
        m.querySelectorAll('.ofopt').forEach(function(x){x.disabled=true;});
        var q=b.getAttribute('data-q')==='1'?lo:hi;
        var mu=mergedUrl(q);
        var rel=(q===lo)?relFor():relHiFor(q);
        if(rel){
          var ra=document.createElement('a');
          ra.href=rel; ra.rel='noopener';
          document.body.appendChild(ra); ra.click();
          setTimeout(function(){ if(ra.parentNode) ra.parentNode.removeChild(ra); },5000);
          st.textContent='التحميل بدأ في المتصفح…';
          return;
        }
        if(mu){
          st.textContent='بيبدأ التحميل…';
          watchProgress(st);
          __progress=false;
          /* hand the stream to the browser's download manager at once: a plain navigation to the
             worker URL becomes a download, so it keeps going after the page changes or closes */
          function go(){
            st.textContent='التحميل بدأ في التنزيلات.';
            location.href='./__onefile?direct='+encodeURIComponent(mu)+'&name='+encodeURIComponent(nameFor(q));
          }
          if(navigator.serviceWorker&&navigator.serviceWorker.controller){ go(); return; }
          ensureSW().then(function(ok){
            if(ok){ go(); return; }
            throw new Error('sw-not-controlling');
          }).catch(function(){
            if(window.showSaveFilePicker){ saveMerged(q,mu,st); return; }
            var a=document.createElement('a');
            a.href=mu; a.target='_blank'; a.rel='noopener';
            document.body.appendChild(a); a.click();
            setTimeout(function(){ if(a.parentNode) a.parentNode.removeChild(a); },5000);
            st.textContent='فتحنا الرابط المباشر في تاب جديد.';
          });
          return;
        }
        save(q, st);
      });
    });
    m.querySelectorAll('.ofl').forEach(function(b){
      b.addEventListener('click',function(){
        var q=b.getAttribute('data-q')==='1'?lo:hi;
        var u=(q===lo)?(relFor()||mergedUrl(lo)):(relHiFor(q)||mergedUrl(hi));
        if(!u){ st.textContent='الرابط المباشر لسه مش جاهز.'; return; }
        var a=document.createElement('a'); a.href=u; a.target='_blank'; a.rel='noopener';
        document.body.appendChild(a); a.click();
        setTimeout(function(){ if(a.parentNode) a.parentNode.removeChild(a); },5000);
        st.textContent='فتحنا الرابط المباشر في تاب جديد.';
      });
    });
    m.querySelector('.ofx').addEventListener('click',function(){m.remove();});
  }
  /* the stats card is filled from a bitrate estimate, not from the real file:
     replace it with the measured merged-file size of the top quality */
  function fixStatSize(){
    var el=document.getElementById('stSize');
    if(!el||!window.QP||!window.QP.qualities||!window.QP.qualities[0]) return;
    var q=window.QP.qualities[0];
    if(!mergedUrl(q)) return;
    measure(q).then(function(n){
      if(!(n>0)) return;
      /* the page paints its own estimate asynchronously; write ours again after it */
      el.textContent=fmtSize(n);
      setTimeout(function(){ if(el) el.textContent=fmtSize(n); },4000);
      setTimeout(function(){ if(el) el.textContent=fmtSize(n); },12000);
    });
  }
  window.__saveBlob=saveBlob; window.__saveMerged=saveMerged;
  function boot(){
    css();
    fixStatSize();
    if('serviceWorker' in navigator){ try{ navigator.serviceWorker.register('./sw-onefile.js?v=3',{scope:'./'}).catch(function(){}); }catch(e){} }
    /* the legacy note under the button shows a stale stored size - hide it */
    var note=document.getElementById('rMergeNote');
    if(note){ note.textContent=''; note.style.display='none'; }
    var btn=document.getElementById('rMerge');
    if(btn){
      btn.style.display='';
      ['click','pointerdown','mousedown'].forEach(function(t){
        document.addEventListener(t,function(e){
          var el=e.target&&e.target.closest?e.target.closest('#rMerge'):null;
          if(!el) return;
          e.preventDefault(); e.stopPropagation();
          if(t==='click') open();
        },true);
      });
    }
  }
  if(document.readyState!=='loading') boot(); else document.addEventListener('DOMContentLoaded',boot);
})();
