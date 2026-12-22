
(function(){
  var Q=window.QDATA||{}, R=Q.r||{}, S=Q.s||[];
  var PH=window.REC_PHOTOS||{}, ORDER=window.REC_ORDER||[];
  var BIO=window.REC_BIO||{};
  var COVER='photos/ms/cov-green-card.png';
  /* القرّاء اللي ليهم صورة بس — اللي ملهوش صورة بتفضل دايرة فاضية بنفس الحلقة الدهبي */
  var PHFALL='assets/rec-ph.png';
  var MUSH_IMG='assets/mushaf-ph.png';
  function phSrc(o){ return PH[o]||MUSH_IMG||COVER; }
  var PER=20, page=1, q='', cur=1, list=[], m=null, rec=null, playing=false, showAllRows=false;
  var au=document.getElementById('au');
  var ICON_STAR='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/></svg>';
  var ICON_HEAD='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2.6" y="13.4" width="4" height="6.4" rx="1.6"/><rect x="17.4" y="13.4" width="4" height="6.4" rx="1.6"/></svg>';
  var ICON_BOOK='<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 6A2.6 2.6 0 0 1 6.8 3.4H19.4v17.2H6.8A2.6 2.6 0 0 1 4.2 18z"/><path d="M4.2 17.6h15.2"/></svg>';
  function ar(n){return String(n).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d]})}
  function pad(n,l){n=String(n);while(n.length<l)n='0'+n;return n}
  function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var reqId=window.__REC_ID||(new URLSearchParams(location.search)).get('id');
  var id=reqId;
  var idMissing=!!reqId&&!R[reqId];
  if(!R[id]) id='123';
  rec=R[id]; m=rec.m[0];
  function decode(c){
    var out=[];
    String(c||'1-114').split(',').forEach(function(p){
      p=p.trim(); var mm=p.split('-');
      if(mm.length===2){ for(var i=+mm[0];i<=+mm[1];i++) out.push(i); }
      else if(p) out.push(+p);
    });
    return out.filter(function(n){return n>=1&&n<=114});
  }
  list=decode(m.c);
  function fileFor(n){ if(m.u&&m.u[n]) return encodeURI(m.u[n]); return m.f ? m.f.replace('{n}',pad(n,3)) : (pad(n,3)+'.mp3'); }
  function url(n){ var f=fileFor(n); return /^https?:/i.test(f)?f:(m.s+f); }
  function sInfo(n){ return S[n-1]||['سورة '+n,'',0]; }
  function mmss(t){ t=Math.floor(t||0); return ar(Math.floor(t/60))+':'+ar(('0'+(t%60)).slice(-2)); }

  document.title=rec.n+' — القرآن الكريم';
  document.getElementById('rName').textContent=rec.n;
  (function(){var n=document.getElementById('rName');n.style.fontSize='';
    var fs=parseFloat(getComputedStyle(n).fontSize),g=0;
    while(n.scrollWidth>n.clientWidth+1&&fs>11&&g++<80){fs-=0.5;n.style.fontSize=fs+'px';}})();
  function paintSub(){document.getElementById('rSub').innerHTML=(m.r?'<span class="bk"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.6 6.2A2.6 2.6 0 0 1 7.2 3.6h11.8v16.8H7.2a2.6 2.6 0 0 1-2.6-2.6z"/><path d="M4.6 17.8h14.4"/><path d="M15 3.6v6.4l-2.1-1.4-2.1 1.4V3.6"/></svg>رواية '+esc(m.rd||m.r)+(m.rt?' · '+esc(m.rt):'')+'</span><i></i>':'')+'<span>'+esc(m.t)+'</span>';}
  paintSub();
  document.getElementById('rBio').innerHTML=(rec.b ? esc(rec.b)+' ' : 'تلاوة المصحف الكريم بصوت '+esc(rec.n)+(m.r?' برواية '+esc(m.rd||m.r)+(m.rt?' '+esc(m.rt):''):'')+' بنمط '+esc(m.t)+'. ')+'متاح على الموقع '+ar(list.length)+' سورة بصيغة <span class="lat">MP3</span> للاستماع والتحميل.';
  /* لو سطر الرواية طويل (زي ورش من طريق الأزرق) بيلفّ سطرين ويدخل على النبذة — نزقّها لتحته */
  (function(){
    var sub=document.getElementById('rSub'), bio=document.getElementById('rBio');
    var blk=bio&&(bio.closest('.rbioblk')||bio.parentElement);
    if(!sub||!blk) return;
    function fixBio(){
      blk.style.top='';
      bio.style.fontSize='';
      var sr=sub.getBoundingClientRect(), br=blk.getBoundingClientRect();
      var over=Math.ceil(sr.bottom+6-br.top);
      if(over>0){ blk.style.top=(parseFloat(getComputedStyle(blk).top)+over)+'px'; }
      /* النبذة لازم تخلص فوق صناديق الأرقام ومتتراكبش معاها */
      var row=document.querySelector('.ovrow');
      if(!row) return;
      var tops=[].slice.call(row.querySelectorAll('.ovs')).filter(function(b){return b.style.display!=='none';})
        .map(function(b){return b.getBoundingClientRect().top;});
      if(!tops.length) return;
      var limit=Math.min.apply(null,tops)-10;
      var fs=parseFloat(getComputedStyle(bio).fontSize), guard=0;
      while(bio.getBoundingClientRect().bottom>limit && fs>10 && guard++<60){
        fs=Math.round((fs-0.4)*10)/10;
        bio.style.fontSize=fs+'px';
      }
    }
    fixBio();
    window.addEventListener('resize',fixBio);
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fixBio);
  })();
  var _bio=BIO[id];
  var _rb=document.getElementById('rBorn');
  if(_rb){ if(_bio&&(_bio.b||_bio.d)){
      var _t=_bio.b?('وُلد سنة '+ar(_bio.b)+(_bio.p?' في '+_bio.p:'')):'';
      if(_bio.d){ _t=(_t?_t+'، ':'')+'وتوفّي سنة '+ar(_bio.d); }
      _rb.textContent=_t+'.'; } else { _rb.textContent=''; _rb.style.display='none'; } }
  (function(){var _im=document.getElementById('rPhoto'),_bx=document.querySelector('.rphoto');
   if(PH[id]){ _im.src=PH[id]; }
   else { _im.src=COVER; if(_bx) _bx.className='rphoto plain'; }})();
  document.getElementById('stN').textContent=ar(list.length);
  (function(){var full=list.length===114;
   var lb=document.getElementById('stNLbl'); if(lb) lb.textContent=full?'سورة كاملة':'سورة متاحة';
   var zt=document.getElementById('rMergeTitle'); if(zt&&!full) zt.textContent='تحميل السور المتاحة — ملف MP3 واحد';
   var zr=document.getElementById('rMerge'); if(zr&&!full) zr.setAttribute('aria-label','تحميل السور المتاحة في ملف MP3 واحد');
   syncMergeVis();
  })();
  /* زر «المصحف كاملًا في ملف MP3 واحد» يظهر فقط عند اكتمال ١١٤ سورة في التلاوة المختارة */
  function syncMergeVis(){
    var mg=document.getElementById('rMerge');
    var full=(list.length===114);
    if(mg) mg.style.display=full?'':'none';
    /* سطر «ملف واحد متصل، بدون فواصل بين السور» يخصّ الملف الواحد الكامل فقط */
    var zi=document.querySelector('.zinfo');
    if(zi) zi.style.display=full?'block':'none';
  }

  /* الأرقام الحقيقية للكارت: مجموع أحجام الملفات ومجموع مدتها (الحجم × ٨ ÷ البِت ريت المقروء من الملف) */
  function fmtTotDur(sec){
    var h=Math.floor(sec/3600), m2=Math.round((sec%3600)/60); if(m2===60){h++;m2=0;}
    return ar(h)+' س '+ar(m2)+' د';
  }
  function fmtTotSize(b){
    if(b>=1073741824) return ar((b/1073741824).toFixed(1)).replace('.','٫')+' ج.ب';
    return ar((b/1048576).toFixed(1)).replace('.','٫')+' م.ب';
  }
  var TOT={size:0,br:0}; var DUR0=null;
  /* صندوق إحصائية قيمته مش معروفة بيتشال خالص — مفيش شرطة على الصفحة */
  function tidyStats(){
    var row=document.querySelector('.ovrow'); if(!row) return;
    var boxes=[].slice.call(row.querySelectorAll('.ovs'));
    boxes.forEach(function(b){
      var v=b.querySelector('b');
      var t=v?(v.textContent||'').trim():'';
      b.style.display=(!t||t==='—')?'none':'';
    });
    var vis=boxes.filter(function(b){return b.style.display!=='none'});
    var small=window.matchMedia&&window.matchMedia('(max-width:900px)').matches;
    var W=14, BAND=42, start=4;
    if(!small&&vis.length){
      var s0=start+(BAND-vis.length*W)/2;
      vis.forEach(function(b,i){ b.style.left=(s0+i*W).toFixed(2)+'%'; });
    }
    var note=document.getElementById('rMergeNote');
    if(note){ var nt=(note.textContent||'').trim(); note.style.display=(!nt||nt==='—')?'none':''; }
    var durEl=document.getElementById('dpDur');
    if(durEl){ var dt=(durEl.textContent||'').trim(); durEl.style.visibility=(!dt||dt==='—')?'hidden':''; }
  }

  function paintTotals(size,dur,br){
    var d=document.getElementById('stDur'), sz=document.getElementById('stSize');
    if(size>0) TOT.size=size;
    if(br>0) TOT.br=br;
    if(dur){ DUR0=dur; d.textContent=fmtTotDur(dur); }
    if(size) sz.textContent=fmtTotSize(size);
    if(typeof paintMergeNote==='function') paintMergeNote();
    if(typeof tidyStats==='function') tidyStats();
  }
  (function computeTotals(){
    var BAKED=(window.REC_DUR||{})[id];
    if(BAKED&&BAKED.d){ paintTotals(BAKED.b,BAKED.d,0); return; }
    var key='recTotals:'+id+':'+list.length+':'+(m.s||'');
    var cache=null; try{ cache=JSON.parse(localStorage.getItem(key)||'null'); }catch(e){}
    if(cache&&cache.size>0&&cache.ts&&(Date.now()-cache.ts)<604800000){ paintTotals(cache.size,null,0); return; }
    fetch(url(list[0]),{headers:{'Range':'bytes=0-32767'}}).then(function(r){ return r.arrayBuffer(); })
      .then(function(buf){ var info=parseMp3(buf); return (info&&info.br)?info.br:128000; })
      .catch(function(){ return 128000; })
      .then(function(br){
        var total=0, i=0, live=0, fails=0;
        function one(){
          if(i>=list.length){ if(live===0) done(br); return; }
          var n=list[i++]; live++;
          fetch(url(n),{method:'HEAD'}).then(function(r){ return +(r.headers.get('content-length')||0); })
            .then(function(sz){ if(sz>0) total+=sz; else fails++; }).catch(function(){ fails++; })
            .then(function(){ live--; one(); });
        }
        for(var k=0;k<6;k++) one();
        function done(br2){
          if(fails===0 && total>0){
            paintTotals(total,null,0);
            try{ localStorage.setItem(key,JSON.stringify({size:total,ts:Date.now()})); }catch(e){}
          }
        }
      });
  })();

  /* متابعة القارئ / تنبيهاته: حالة محفوظة فعلًا وبتتغير على الزرار */
  (function followBtns(){
    function wire(btn,key,onTxt){
      if(!btn) return;
      var on=false; try{ on=localStorage.getItem(key)==='1'; }catch(e){}
      function paint(){
        btn.classList.toggle('on',on);
        btn.setAttribute('aria-pressed',on?'true':'false');
        var t=btn.querySelector('.ptx'); if(t) t.textContent=on?onTxt:'متابعة القارئ';
      }
      paint();
      btn.addEventListener('click',function(){
        on=!on;
        try{ if(on) localStorage.setItem(key,'1'); else localStorage.removeItem(key); }catch(e){}
        paint();
      });
    }
    wire(document.getElementById('btnFollow'),'recFollow:'+id,'متابَع');
  })();
  document.getElementById('tblTitle').textContent='سور بصوت '+rec.n;
  document.getElementById('tblSub').textContent='استمع وحمّل كل السور بصيغة MP3 · '+(m.r?esc(m.r)+' · ':'')+esc(m.t);
  var crumb=document.getElementById('crumbName'); if(crumb) crumb.textContent=rec.n;

  var FULL=window.REC_FULL_MUSHAF||{};
  window.reciterFullMushaf=function(){ return FULL[id]||''; };
  var noteEl=document.getElementById('rNote'), noteT=null;
  function note(t){ noteEl.textContent=t; noteEl.hidden=false; clearTimeout(noteT);
    noteT=setTimeout(function(){ noteEl.hidden=true; },8000); }
  if(idMissing) note('القارئ اللي في اللينك مش موجود، وبنعرض مشاري العفاسي.');
  /* ---------- تحميل المصحف كاملًا: ZIP واحد بكل السور، بيتبني في المتصفح ---------- */
  var ZBUSY=false;
  var CRCT=(function(){var t=new Uint32Array(256),c,nn,k;for(nn=0;nn<256;nn++){c=nn;for(k=0;k<8;k++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);t[nn]=c>>>0;}return t;})();
  function crc32(u,crc){crc=(crc^0xFFFFFFFF)>>>0;for(var i=0;i<u.length;i++)crc=((crc>>>8)^CRCT[(crc^u[i])&0xFF])>>>0;return (crc^0xFFFFFFFF)>>>0;}
  function zipNow(){var d=new Date();return {t:(((d.getHours()<<11)|(d.getMinutes()<<5)|((d.getSeconds()/2)|0)))&0xFFFF,
    d:((((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate()))&0xFFFF};}
  function p16(a,v){a.push(v&255,(v>>8)&255)}
  function p32(a,v){a.push(v&255,(v>>8)&255,(v>>16)&255,(v>>>24)&255)}
  /* تم إلغاء تحميل ZIP — التحميل بقى ملف MP3 واحد مدموج */
  

  /* ---------- الجدول ---------- */
  function norm(t){return String(t||'').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'')
    .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim()}
  function toEn(v){return String(v==null?'':v).replace(/[\u0660-\u0669]/g,function(c){return String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))})}
  var sel={};
  function selCount(){ return Object.keys(sel).filter(function(k){return sel[k]}).length; }
  function paintSel(){
    var n=selCount(), b=document.getElementById('selAll');
    b.disabled = n===0;
    b.className = n? 'pbtn g' : 'pbtn';
    b.textContent = n? ('تحميل السور المختارة ('+ar(n)+')') : 'تحميل السور المختارة';
  }
  function filtered(){
    var t=toEn(q).trim(); if(!t) return list;
    var num=/^\d+$/.test(t)?+t:null, nq=norm(t);
    return list.filter(function(n){ var s=sInfo(n); return n===num || norm(s[0]).indexOf(nq)>=0; });
  }
  function render(){
    var rows=filtered(), per=showAllRows?rows.length:PER;
    var pages=Math.max(1,Math.ceil(rows.length/per));
    if(page>pages) page=pages;
    var slice=rows.slice((page-1)*per,page*per), h='';
    slice.forEach(function(n){
      var s=sInfo(n), on=(n===cur);
      h+='<tr class="'+(on?'on':'')+'" data-n="'+n+'">'
        +'<td><input type="checkbox" class="rcb" data-n="'+n+'" aria-label="تحديد سورة '+esc(s[0])+'"></td>'
        +'<td><span class="rnum'+(on?' on':'')+'">'+ar(n)+'</span></td>'
        +'<td><b>'+esc(s[0])+'</b>'+(on&&playing?'<span class="now">يُسمع الآن</span>':'')+'</td>'
        +'<td class="ktype"><span class="pillx'+(s[1]==='مدنية'?' d':'')+'">'+esc(s[1])+'</span></td>'
        +'<td class="durcol"><span class="dur" dir="ltr" data-dur="'+url(n)+'"></span></td>'
        +'<td><button class="ib playb'+(on&&playing?' stopib':'')+'" data-play="'+n+'" aria-label="'+(on&&playing?'إيقاف':'استماع')+'">'+(on&&playing
            ? '<span class="bars"><i></i><i></i></span>'
            : '<span class="tri"></span>')+'</button></td>'
        +'<td><a class="ib mp3b" href="'+url(n)+'" download="'+pad(n,3)+' - '+esc(s[0])+'.mp3" target="_blank" rel="noopener"'
            +' data-name="'+esc(s[0])+'" data-n="'+n+'"><span class="dlic">\u2913</span><span class="dltx">MP3</span></a></td></tr>';
    });
    document.getElementById('rows').innerHTML=h||'<tr><td colspan="7" style="text-align:center;color:#8A7A55;padding:18px">لا توجد سورة بهذا الاسم أو الرقم</td></tr>';
    [].forEach.call(document.querySelectorAll('.rcb'),function(c){ c.checked=!!sel[c.getAttribute('data-n')]; });
    tidyDurColumn();
    var from=slice.length?((page-1)*per+1):0;
    document.getElementById('tfNote').innerHTML=showAllRows
      ? ('<bdi>'+ar(rows.length)+'</bdi> سورة معروضة')
      : ('<bdi>'+ar(from)+' - '+ar((page-1)*per+slice.length)+'</bdi> من <bdi>'+ar(rows.length)+'</bdi> سورة');
    document.getElementById('showAll').textContent = showAllRows ? 'عرض أقل' : 'عرض جميع السور';
    var pg=document.getElementById('pager'), ph='';
    if(!showAllRows){
      ph+='<button data-pg="'+(page-1)+'"'+(page<=1?' disabled':'')+' aria-label="السابق">‹</button>';
      for(var i=1;i<=pages;i++){ if(pages>7 && i>3 && i<pages-1 && Math.abs(i-page)>1){ if(i===4) ph+='<button disabled>…</button>'; continue; } ph+='<button data-pg="'+i+'"'+(i===page?' class="on"':'')+'>'+ar(i)+'</button>'; }
      ph+='<button data-pg="'+(page+1)+'"'+(page>=pages?' disabled':'')+' aria-label="التالي">›</button>';
    }
    pg.innerHTML=ph;
    paintSel(); fillDurations();
  }
  document.getElementById('cbAll').addEventListener('change',function(e){
    var on=e.target.checked;
    [].forEach.call(document.querySelectorAll('#rows .rcb'),function(c){ c.checked=on; sel[c.getAttribute('data-n')]=on; });
    paintSel();
  });
  document.getElementById('rows').addEventListener('change',function(e){
    var c=e.target.closest('.rcb'); if(!c) return;
    sel[c.getAttribute('data-n')]=c.checked; paintSel();
  });
  document.getElementById('rows').addEventListener('click',function(e){
    var b=e.target.closest('[data-play]'); if(!b) return;
    var n=+b.getAttribute('data-play');
    if(n===cur && playing){ au.pause(); return; }
    play(n,true);
  });

  /* ---------- نافذة التحميل: جودات حقيقية وأحجام مقروءة من الملفات نفسها ---------- */
  var dlm=document.getElementById('dlModal'),
      dlRowsEl=document.getElementById('dlRows'), dlNoteEl=document.getElementById('dlNote'),
      dlNowEl=document.getElementById('dlNow'), dlTitleEl=document.getElementById('dlTitle'),
      dlBadgeEl=document.getElementById('dlBadge'), dlRecEl=document.getElementById('dlRecName'),
      dlSubEl=document.getElementById('dlRecSub');
  var DLTOK=0, dlPick=null, dlRowsMap={}, dlData={};
  var TIERS=[{id:'orig',ext:'.mp3',nm:'جودة عالية',fmt:'MP3'},
             {id:'64',ext:'-64k.mp3',nm:'جودة متوسطة',fmt:'MP3'}];
  function fmtSize(b){
    if(!b) return null;
    if(b>=1048576) return ar((b/1048576).toFixed(1)).replace('.','٫')+'\u00a0م.ب';
    return ar(Math.round(b/1024))+'\u00a0ك.ب';
  }
  function baseOf(n){ return m.s+pad(n,3); }
  function tierUrl(n,t){ return m.f ? url(n) : (baseOf(n)+t.ext); }
  function fmtKbps(size,dur){ if(!size||!dur) return null; return ar(Math.round(size*8/dur/1000))+' \u0643\u064a\u0644\u0648\u0628\u062a/\u062b'; }
  function saveBlob(blob,name){
    var o=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=o; a.download=name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(o); },6000);
  }
  function saveUrl(u,name,onDone,onFail){
    if(!window.fetch||!window.URL||!URL.createObjectURL){ window.open(u,'_blank','noopener'); onDone(); return; }
    fetch(u).then(function(r){
      if(!r.ok) throw 0;
      var cl=+r.headers.get('content-length')||0;
      if(cl>80*1024*1024){ window.open(u,'_blank','noopener'); throw 'big'; }
      return r.blob();
    }).then(function(b){ saveBlob(b,name); onDone(); })
    .catch(function(e){ if(e==='big'){ onDone(); } else { onFail(); } });
  }
  function head(url){
    return fetch(url,{method:'HEAD'}).then(function(r){
      var cl=+(r.headers.get('content-length')||0);
      if(!r.ok||!cl) throw 0;
      return cl;
    });
  }
  function paintPick(){
    for(var k in dlRowsMap){ dlRowsMap[k].classList.toggle('on', k===dlPick); }
    var d=dlData[dlPick];
    if(d){ dlNowEl.disabled=false; dlNowEl.textContent='تحميل الآن — '+fmtSize(d.size); }
  }
  function openDlg(ns){
    var tok=++DLTOK, single=ns.length===1;
    dlRowsEl.innerHTML=''; dlRowsMap={}; dlData={}; dlPick=null;
    dlNoteEl.textContent='جارٍ حساب الأحجام…'; dlNowEl.disabled=true; dlNowEl.textContent='تحميل الآن';
    if(single){
      var n=ns[0], s=sInfo(n);
      dlBadgeEl.textContent=ar(n);
      dlTitleEl.textContent='تحميل سورة '+s[0];
      dlRecEl.textContent=rec.n+' · '+m.t;
      dlSubEl.textContent='تحميل مباشر وسريع لسورة '+s[0]+' بصوت '+rec.n+' بصيغة MP3';
    }else{
      dlBadgeEl.textContent=ar(ns.length);
      dlTitleEl.textContent='تحميل '+ar(ns.length)+' سورة';
      dlRecEl.textContent=rec.n+' · '+m.t;
      dlSubEl.textContent='تحميل مباشر لـ'+ar(ns.length)+' سورة بصوت '+rec.n;
    }
    dlNowEl.setAttribute('data-ns',ns.join(','));
    dlm.classList.add('on');
    var dur=null, durReady=null;
    if(single){
      durReady=new Promise(function(res){
        var t=new Audio(); t.preload='metadata';
        t.addEventListener('loadedmetadata',function(){ res(isFinite(t.duration)&&t.duration>0?t.duration:null); });
        t.addEventListener('error',function(){ res(null); });
        t.src=tierUrl(ns[0],TIERS[0]);
      });
    }else{ durReady=Promise.resolve(null); }
    durReady.then(function(d){
      dur=d;
      return Promise.all(TIERS.map(function(t){
        return Promise.all(ns.map(function(n){
          return head(tierUrl(n,t)).then(function(sz){ return sz; }).catch(function(){ return 0; });
        })).then(function(sizes){
          var got=sizes.filter(function(x){return x>0});
          var total=got.reduce(function(a,b){return a+b},0);
          return {id:t.id,nm:t.nm,fmt:t.fmt,total:total,missing:ns.length-got.length};
        });
      }));
    }).then(function(list){
      if(tok!==DLTOK) return;
      var have=list.filter(function(x){return x.total>0});
      if(!have.length){ dlNoteEl.textContent='تعذر قراءة أحجام الملفات من المصدر — جرّب تاني.'; return; }
      have.forEach(function(t){
        var b=document.createElement('button');
        b.type='button'; b.className='dlopt';
        var meta = single ? (t.fmt+' · '+(fmtKbps(t.total,dur)||'—'))
                          : (t.fmt+' · إجمالي '+ar(ns.length)+' سورة');
        b.innerHTML='<span class="rb"></span><span class="nm"><b>'+t.nm+'</b><span>'+meta+'</span></span>'
                   +'<span class="sz">'+fmtSize(t.total)+'</span>';
        b.addEventListener('click',function(){ dlPick=t.id; paintPick(); });
        dlRowsEl.appendChild(b);
        dlRowsMap[t.id]=b;
        dlData[t.id]={size:t.total,missing:t.missing};
      });
      var miss=have.map(function(x){return x.missing}).sort(function(a,b){return b-a})[0]||0;
      dlNoteEl.textContent = miss ? (ar(miss)+' سورة مش متاحة بالجودة الأقل — الحجم المحسوب للمتاح بس.') : '';
      dlPick=have[0].id; paintPick();
    }).catch(function(){ if(tok===DLTOK) dlNoteEl.textContent='تعذر قراءة أحجام الملفات — جرّب تاني.'; });
  }
  function runDownload(){
    if(!dlPick) return;
    var d=dlData[dlPick]; if(!d) return;
    var tier=TIERS.filter(function(t){return t.id===dlPick})[0];
    if(!tier) return;
    var ns=(dlNowEl.getAttribute('data-ns')||'').split(',').filter(Boolean).map(Number);
    if(ns.length===1){
      var n=ns[0], s=sInfo(n);
      var big=d.size>80*1024*1024;
      dlNoteEl.textContent = big ? ('الملف كبير ('+fmtSize(d.size)+') — هيفتح في تاب جديد عشان ميهنّجش المتصفح.') : 'جارٍ تحميل الملف…';
      saveUrl(tierUrl(n,tier), pad(n,3)+' - '+s[0]+tier.ext,
        function(){ DLTOK++; dlm.classList.remove('on'); },
        function(){ dlNoteEl.textContent='تعذر تحميل الملف — جرّب تاني.'; });
    }else{
      if(!window.JSZip){ dlNoteEl.textContent='مكتبة الضغط مش محمّلة — جرّب تحميل سورة واحدة.'; return; }
      dlNoteEl.textContent='جارٍ تجهيز ZIP لـ'+ar(ns.length)+' سورة…';
      dlNowEl.disabled=true;
      var zip=new JSZip(), ok=0;
      Promise.all(ns.map(function(n){
        return fetch(tierUrl(n,tier)).then(function(r){ if(!r.ok) throw 0; return r.blob(); }).then(function(b){
          zip.file(pad(n,3)+' - '+sInfo(n)[0]+tier.ext, b); ok++;
        }).catch(function(){});
      })).then(function(){ return zip.generateAsync({type:'blob'}); })
      .then(function(blob){
        saveBlob(blob,'quran-'+pad(ns.length,2)+'-surahs-'+tier.id+'.zip');
        dlNowEl.disabled=false;
        DLTOK++; dlm.classList.remove('on');
      }).catch(function(){ dlNoteEl.textContent='تعذر تجهيز ZIP — جرّب تاني.'; dlNowEl.disabled=false; });
    }
  }
  document.getElementById('dlNow').addEventListener('click',runDownload);
  document.getElementById('dlCancel').addEventListener('click',function(){ DLTOK++; dlm.classList.remove('on'); });
  dlm.addEventListener('click',function(e){ if(e.target===dlm){ DLTOK++; dlm.classList.remove('on'); } });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'){ DLTOK++; dlm.classList.remove('on'); } });
  document.getElementById('rows').addEventListener('click',function(e){
    var a=e.target.closest('.mp3b'); if(!a) return;
    e.preventDefault();
    var n=+a.getAttribute('data-n'); if(!n) return;
    dlNowEl.setAttribute('data-ns',String(n));
    openDlg([n]);
  });

  /* ---- المدة من ملف الـMP3 نفسه (Content-Length × 8 ÷ معدل البت) + كاش ---- */
  var DUR={};
  try{ DUR=JSON.parse(localStorage.getItem('recDur2')||'{}')||{}; }catch(e){ DUR={}; }
  /* الخانات الفاضية القديمة (ملفات VBR) تتشال من الكاش عشان تتحسب بالطريقة الجديدة؛ المدد المحسوبة بتفضل زي ما هي */
  Object.keys(DUR).forEach(function(k){ if(!DUR[k]||DUR[k]==='—') delete DUR[k]; });
  var durT=null;
  function saveDur(){ clearTimeout(durT); durT=setTimeout(function(){ try{ localStorage.setItem('recDur2',JSON.stringify(DUR)); }catch(e){} },800); }
  function parseMp3(buf){
    var u8=new Uint8Array(buf), off=0;
    if(u8[0]===0x49&&u8[1]===0x44&&u8[2]===0x33){
      off=10+(((u8[6]&0x7f)<<21)|((u8[7]&0x7f)<<14)|((u8[8]&0x7f)<<7)|(u8[9]&0x7f));
    }
    for(var i=off;i+4<u8.length;i++){
      if(u8[i]!==0xFF||(u8[i+1]&0xE0)!==0xE0) continue;
      var b1=u8[i+1], b2=u8[i+2], b3=u8[i+3];
      var ver=(b1>>3)&3, layer=(b1>>1)&3, bri=(b2>>4)&0xF, sri=(b2>>2)&3;
      if(ver===1||layer===0||bri===0||bri===15||sri===3) continue;
      var BR1=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320];
      var br=BR1[bri]*1000;
      var tag=''; for(var k=0;k<4;k++) tag+=String.fromCharCode(u8[i+36+k]||0);
      var vbr=(tag==='Xing'||tag==='Info');
      return {br:br,vbr:vbr};
    }
    return null;
  }
  function p2(v){ return ('0'+v).slice(-2); }
  function fmtDur(secs){
    var h=Math.floor(secs/3600), m=Math.floor((secs%3600)/60), s2=secs%60;
    return ar(h ? (h+':'+p2(m)+':'+p2(s2)) : (p2(m)+':'+p2(s2)));
  }
  function tidyDurColumn(){
    var cells=[].slice.call(document.querySelectorAll('#rows .dur'));
    if(!cells.length) return;
    var any=cells.some(function(c){return (c.textContent||'').trim()!==''});
    [].forEach.call(document.querySelectorAll('th.durcol'),function(th){ th.style.display=any?'':'none'; });
    cells.forEach(function(c){ var td=c.closest('td'); if(td) td.style.display=any?'':'none'; });
  }
  /* ---- لو الملف VBR (Xing/Info) أو الهيدر مش واضح: نقيس المدة من metadata الملف نفسه، ٤ في المرة ---- */
  var durQ=[], durActive=0, DUR_MAX=4, DUR_TO=15000;
  function mediaDuration(url){
    return new Promise(function(res){
      var a=document.createElement('audio'), done=false, t=null;
      a.preload='metadata'; a.style.display='none';
      function finish(v){
        if(done) return; done=true; clearTimeout(t);
        a.removeAttribute('src');
        try{ a.load(); }catch(e){}
        if(a.parentNode) a.parentNode.removeChild(a);
        res(v);
      }
      t=setTimeout(function(){ finish(0); }, DUR_TO);
      a.addEventListener('loadedmetadata',function(){
        var d=a.duration;
        finish(isFinite(d)&&d>0 ? Math.round(d) : 0);
      });
      a.addEventListener('error',function(){ finish(0); });
      a.src=url;
      document.body.appendChild(a);
    });
  }
  function durNext(){
    while(durActive<DUR_MAX && durQ.length){
      (function(job){
        durActive++;
        mediaDuration(job.u).then(function(secs){
          durActive--;
          /* فحص معقولية: بعض ملفات الـCDN هيدر Xing فيها قديم/غلط (مثال: المنشاوي 001 هيدره بيقول ٢٩:٣٧ والملف الحقيقي ٠:٥٠).
             لو المعدل الطالع من الحجم÷المدة مستحيل، نرجع لتقدير الحجم÷معدل البت */
          if(secs>0 && job.total>0){
            var bps=job.total*8/secs;
            if((bps<16000||bps>512000) && job.br>0){
              var alt=Math.round(job.total*8/job.br);
              if(alt>0) secs=alt;
            }
          }
          DUR[job.u] = secs>0 ? fmtDur(secs) : '';
          if(job.c && job.c.isConnected) job.c.textContent = DUR[job.u] ? ar(DUR[job.u]) : '';
          tidyDurColumn(); saveDur(); durNext();
        });
      })(durQ.shift());
    }
  }
  function queueDur(u,c,total,br){ durQ.push({u:u,c:c,total:total||0,br:br||0}); durNext(); }
  function fillDurations(){
    var cells=[].slice.call(document.querySelectorAll('.dur'));
    cells.forEach(function(c){
      var u=c.getAttribute('data-dur');
      if(DUR[u]!==undefined){ c.textContent=ar(DUR[u]); tidyDurColumn(); return; }
      var pSize=fetch(u,{method:'HEAD'}).then(function(r){ return +(r.headers.get('content-length')||0); }).catch(function(){ return 0; });
      var pHead=fetch(u,{headers:{'Range':'bytes=0-32767'}}).then(function(r){ return r.arrayBuffer(); }).catch(function(){ return null; });
      Promise.all([pSize,pHead]).then(function(res){
        var total=res[0], buf=res[1];
        var info=buf?parseMp3(buf):null;
        if(!info && buf && buf.byteLength){ /* الـID3 ممكن يكون أطول من أول ٣٢ كيلو */ }
        if(!info||info.vbr||!total){ queueDur(u,c,total,info?info.br:0); return; } /* VBR أو هيدر مش واضح: نقيس المدة من الملف نفسه */
        var secs=Math.round(total*8/info.br);
        DUR[u]=fmtDur(secs);
        if(c.isConnected) c.textContent=DUR[u];
        tidyDurColumn(); saveDur();
      }).catch(function(){ DUR[u]=''; if(c.isConnected) c.textContent=''; saveDur(); });
    });
  }
  document.getElementById('selAll').addEventListener('click',function(){
    var ns=Object.keys(sel).filter(function(k){return sel[k]}).map(Number);
    if(!ns.length) return;
    openDlg(ns);
  });
  document.getElementById('showAll').addEventListener('click',function(){ showAllRows=!showAllRows; page=1; render(); });
  document.getElementById('pager').addEventListener('click',function(e){
    var b=e.target.closest('button[data-pg]'); if(!b||b.disabled) return;
    page=+b.getAttribute('data-pg'); render();
  });
  document.getElementById('sqSearch').addEventListener('input',function(){ q=this.value; page=1; render(); });

  /* ---------- المشغّل ---------- */
  var waveEl=document.getElementById('dpWave');
  var bars=[].slice.call(waveEl.children);
  function paintBtn(){
    var b=document.getElementById('dpPlay');
    b.innerHTML=playing
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="5.4" width="3.6" height="13.2" rx="1.2"/><rect x="13.4" y="5.4" width="3.6" height="13.2" rx="1.2"/></svg>'
      : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M8 5.4v13.2L19 12z" fill="currentColor"/></svg>';
    b.setAttribute('aria-label',playing?'إيقاف':'تشغيل');
    /* نفس الحالة على زرار التشغيل الكبير اللي في نص المشغّل */
    var bb=document.getElementById('dpPlayBig');
    if(bb){
      bb.innerHTML=playing
        ? '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="5.4" width="3.6" height="13.2" rx="1.2"/><rect x="13.4" y="5.4" width="3.6" height="13.2" rx="1.2"/></svg>'
        : '<svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M8 5.4v13.2L19 12z" fill="currentColor"/></svg>';
      bb.setAttribute('aria-label',playing?'إيقاف':'تشغيل');
      bb.setAttribute('aria-pressed',playing?'true':'false');
    }
  }
  function paintWave(p){
    var k=Math.round(bars.length*p/100);
    bars.forEach(function(b,i){ b.classList.toggle('on', i<k); });
  }
  function play(n,autoplay){
    cur=n; var s=sInfo(n);
    document.getElementById('dpTitle').textContent='سورة '+s[0];
    document.getElementById('dpSub').textContent='بصوت '+rec.n;
    document.getElementById('dpThumbName').textContent='سورة '+s[0];
    au.src=url(n);
    document.getElementById('dpCur').textContent='';
    var _du=document.getElementById('dpDur'); if(_du) _du.textContent='';
    paintWave(0); render();
    if(autoplay!==false) au.play().catch(function(){});
  }
  au.addEventListener('play',function(){ playing=true; paintBtn(); render(); });
  au.addEventListener('pause',function(){ playing=false; paintBtn(); render(); });
  /* ---------- موجة ميّة حوالين صورة القارئ وقت التشغيل (مرسومة) ---------- */
  (function waveRing(){
    var cv=document.getElementById('wRing'); if(!cv) return;
    if(!PH[id]){ cv.style.display='none'; return; }   /* من غير صورة: الغلاف زي الكارت، من غير حلقة */
    /* الموبايل: الموجة كانت متقفلة تحت ٩٠٠ بكسل — بقت شغالة زي الديسكتوب */
    var g=cv.getContext('2d'); if(!g) return;
    var N=96, DPR=1, vals=[], STOPS=[];
    var PAL={
      rainbow:[[0,'#0f0fe4'],[15,'#1010e6'],[30,'#0907eb'],[45,'#0e5ef3'],[60,'#12cdec'],
               [75,'#20d4a4'],[90,'#10ed3b'],[105,'#5ee329'],[120,'#bddb22'],[135,'#fcaa05'],
               [150,'#ee1f09'],[165,'#ed0d0e'],[180,'#dd1716']],
      gold:[[0,'#FFE49A'],[15,'#F0C25E'],[30,'#DDA83A'],[45,'#C0871F'],[60,'#FBE0A0'],
            [75,'#D69E33'],[90,'#EFC877'],[105,'#A97214'],[120,'#FFEFC0'],[135,'#E2B24C'],
            [150,'#C68C24'],[165,'#F4D68F'],[180,'#D19B2E']],
      green:[[0,'#1F9E76'],[15,'#157A5B'],[30,'#0E6547'],[45,'#0A5438'],[60,'#23A87D'],
             [75,'#126E52'],[90,'#178A66'],[105,'#084730'],[120,'#27B084'],[135,'#10604A'],
             [150,'#0B5039'],[165,'#1C9573'],[180,'#0D5B42']]
    };
    var _wm=(location.search.match(/[?&]wave=([a-z]+)/)||[])[1];
    var ANCH=PAL[_wm]||PAL.rainbow;
    var STREAKS=false; /* الخطوط الرفيعة اتفصلت بطلب المستخدم — الموجة بس */
    function hex2rgb(h){ h=h.slice(1); return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]; }
    function colAt(a){
      a=((a%360)+360)%360; if(a>180) a=360-a;
      var i=0; while(i<ANCH.length-2 && a>ANCH[i+1][0]) i++;
      var A=ANCH[i], B=ANCH[i+1], t=(a-A[0])/((B[0]-A[0])||1);
      if(t<0)t=0; if(t>1)t=1;
      var ca=hex2rgb(A[1]), cb=hex2rgb(B[1]);
      return 'rgb('+Math.round(ca[0]+(cb[0]-ca[0])*t)+','+Math.round(ca[1]+(cb[1]-ca[1])*t)+','+Math.round(ca[2]+(cb[2]-ca[2])*t)+')';
    }
    for(var q=0;q<=360;q+=3) STOPS.push([q/360,colAt(q)]);
    for(var q2=0;q2<N;q2++) vals.push(0);
    var actx=null, an=null, dat=null, raf=0, real=false, lvl=0, ph=0, ct=0, cn=0, rot=0, restMode=false;
    au.crossOrigin='anonymous';
    function place(){
      var cov=document.querySelector('.rcov'), rp=document.querySelector('.rphoto');
      if(!cov) return;
      var r=cov.getBoundingClientRect(); if(!r.width) return;
      /* الكانفس بيغطّي الغلاف + الصورة مع بعض، لأن الموبايل بيطلع الصورة فوق حدود الغلاف
         (margin-top سالب) فكانت الحلقة بتترسم بره حدود الكانفس وماكانتش بتظهر */
      var x0=r.left, y0=r.top, x1=r.right, y1=r.bottom;
      if(rp){
        var pr=rp.getBoundingClientRect();
        if(pr.width&&pr.height){
          x0=Math.min(x0,pr.left); y0=Math.min(y0,pr.top);
          x1=Math.max(x1,pr.right); y1=Math.max(y1,pr.bottom);
        }
      }
      /* الموبايل: الصورة بتبقى فوق الغلاف، فالحلقة والشعاعات محتاجة مساحة زيادة
         فوق الصورة وإلا بتتقص بحرف الكانفس */
      if(window.matchMedia&&window.matchMedia('(max-width:900px)').matches&&rp){
        var pr2=rp.getBoundingClientRect(), pad=Math.round(pr2.width/2)+14;
        x0-=pad; y0-=pad; x1+=pad; y1+=pad;
      }
      var W=Math.max(1,x1-x0), H=Math.max(1,y1-y0);
      DPR=Math.min(2,window.devicePixelRatio||1);
      cv.width=Math.round(W*DPR); cv.height=Math.round(H*DPR);
      cv.style.display='block'; cv.style.position='absolute';
      cv.style.left=(x0-r.left)+'px'; cv.style.top=(y0-r.top)+'px';
      cv.style.width=W+'px'; cv.style.height=H+'px'; cv.style.zIndex='1';
    }
    function bandPath(cx,cy,R,base,amp,rip){
      var pts=[], i, a, r;
      for(i=0;i<N;i++){
        a=-Math.PI/2+i*2*Math.PI/N;
        r=R+base+amp*vals[i]+rip*Math.sin(ph*1.7+i*0.62);
        pts.push([cx+Math.cos(a)*r, cy+Math.sin(a)*r]);
      }
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for(i=1;i<=N;i++){
        var p0=pts[(i-1+N)%N], p1=pts[i%N], p2=pts[(i+1)%N], p3=pts[(i+2)%N];
        g.bezierCurveTo(p1[0]+(p2[0]-p0[0])/6, p1[1]+(p2[1]-p0[1])/6,
                        p2[0]-(p3[0]-p1[0])/6, p2[1]-(p3[1]-p1[1])/6,
                        p2[0], p2[1]);
      }
      var a0=-Math.PI/2;
      g.lineTo(cx+Math.cos(a0)*R, cy+Math.sin(a0)*R);
      g.arc(cx,cy,R,a0,a0+2*Math.PI,false);
      g.closePath();
    }
    function draw(){
      var rp=document.querySelector('.rphoto'); if(!rp) return;
      var pr=rp.getBoundingClientRect(), cr=cv.getBoundingClientRect();
      if(!pr.width||!cr.width) return;
      /* المكوّن الواحد: حرف الهالة = حرف الإطار الذهبي الخارجي، ونفس سماكة المشغّل */
      var cx=(pr.left+pr.width/2-cr.left)*DPR, cy=(pr.top+pr.height/2-cr.top)*DPR;
      var R=(window.QAura?window.QAura.radius(pr.width):(0.59524*pr.width-1.19))*DPR;
      g.clearRect(0,0,cv.width,cv.height);
      if(window.QAura){
        var capCss=null, bd=document.getElementById('rVer');
        if(bd){ var br=bd.getBoundingClientRect(), pr2=rp.getBoundingClientRect();
          var nx=Math.max(br.left,Math.min(pr2.left+pr2.width/2,br.right));
          var ny=Math.max(br.top,Math.min(pr2.top+pr2.height/2,br.bottom));
          capCss=Math.hypot(nx-(pr2.left+pr2.width/2), ny-(pr2.top+pr2.height/2))-2; }
        window.QAura.paint(g,cv,cx,cy,R,vals,N,ph,rot,{stops:window.QAura.STOPS_LIGHT, bandScale:0.62, blurScale:0.8, intensity:true, glint:!restMode, flat:restMode?'#1AA37F':null, flatAlpha:0.9, cap:capCss?capCss*DPR:null});
      }
    }
    /* خطوط رفيعة طالعة من الميّة لفوق — لمعة على الموجة، مش حلقة تانية */
    function streakLines(cx,cy,R,base,amp,rip){
      var L=58, i, t, a, idx, v, seed, len, r0, r1, tilt, bow, x0,y0,x1,y1, mx,my, gr;
      g.save();
      g.lineCap='round';
      for(i=0;i<L;i++){
        seed=Math.sin(i*12.9898+1.7)*43758.5453; seed=seed-Math.floor(seed);
        t=L>1?i/(L-1):0.5;
        a=-Math.PI/2+(t-0.5)*2.92+(seed-0.5)*0.045;   /* فوق أكتر منها على الجناب */
        idx=Math.round(((a+Math.PI/2)/(2*Math.PI))*N); idx=((idx%N)+N)%N;
        v=vals[idx]||0;
        if(v<0.03) continue;                           /* مفيش صوت = مفيش خط */
        len=R*(0.16+0.62*v)*(0.55+0.95*seed);
        len*=0.82+0.18*Math.sin(ph*2.1+i*1.7);
        r0=R+base+amp*v+rip*Math.sin(ph*1.7+idx*0.62)+2*DPR;
        r1=r0+len;
        tilt=a+( -Math.PI/2 - a)*0.26;                 /* ميل ناحية فوق */
        bow=(seed-0.5)*len*0.30;
        x0=cx+Math.cos(tilt)*r0; y0=cy+Math.sin(tilt)*r0;
        x1=cx+Math.cos(tilt)*r1; y1=cy+Math.sin(tilt)*r1;
        mx=(x0+x1)/2+Math.cos(tilt+Math.PI/2)*bow;
        my=(y0+y1)/2+Math.sin(tilt+Math.PI/2)*bow;
        gr=g.createLinearGradient(x0,y0,x1,y1);
        gr.addColorStop(0,'rgba(224,255,244,'+(0.32+0.55*v).toFixed(3)+')');
        gr.addColorStop(0.55,'rgba(190,248,226,'+(0.18+0.40*v).toFixed(3)+')');
        gr.addColorStop(1,'rgba(140,232,200,0)');
        g.strokeStyle=gr;
        g.lineWidth=(0.70+0.40*seed)*DPR;
        g.beginPath();
        g.moveTo(x0,y0);
        g.quadraticCurveTo(mx,my,x1,y1);
        g.stroke();
      }
      g.restore();
    }
    window.addEventListener('resize',function(){ place(); if(!au.paused) draw(); });
    window.addEventListener('load',place);
    place();
    function initAudio(){
      if(actx) return;
      try{
        actx=new (window.AudioContext||window.webkitAudioContext)();
        var src=actx.createMediaElementSource(au);
        an=actx.createAnalyser(); an.fftSize=256; an.smoothingTimeConstant=.78;
        src.connect(an); an.connect(actx.destination);
        dat=new Uint8Array(an.frequencyBinCount);
      }catch(e){ actx=null; an=null; }
    }
    function frame(){
      var t0=performance.now(); raf=0;
      if(au.paused) return;
      var i, k, bin, raw, v, s=0, c=0;
      if(an&&dat){
        an.getByteFrequencyData(dat);
        for(i=0;i<N;i++){
          k=i<=N/2?i:N-i;
          bin=2+Math.round(k*42/(N/2)); if(bin>dat.length-1) bin=dat.length-1;
          raw=dat[bin]/255; if(raw>0) real=true; s+=raw; c++;
          v=Math.min(1,Math.pow(raw,1.15)*1.35);
          vals[i]=v>vals[i]?v:vals[i]*0.88;
        }
        lvl=Math.min(1,Math.pow(c?s/c:0,1.25)*1.45);
      } else {
        for(i=0;i<N;i++){ vals[i]=Math.pow(0.5+0.5*Math.sin(ph+i*0.22),2)*0.5+0.05; }
        lvl=0.4;
      }
      draw();
      restMode=false; ph+=0.045; rot+=0.010;
      if(cn<200000){ ct+=performance.now()-t0; cn++; }
      raf=requestAnimationFrame(frame);
    }
    function start(){
      initAudio();
      place();   /* إعادة قياس الكانفس لحظة التشغيل — لو الصفحة اتحركت بعد التحميل */
      if(actx&&actx.state==='suspended') actx.resume().catch(function(){});
      place();
      cv.classList.add('on');
      if(!raf) raf=requestAnimationFrame(frame);
    }
    function stop(){
      if(raf){ cancelAnimationFrame(raf); raf=0; }
      cv.classList.remove('on');
      setTimeout(function(){ if(g&&au.paused){ g.clearRect(0,0,cv.width,cv.height); } },420);
    }
    au.addEventListener('play',start); au.addEventListener('pause',stop); au.addEventListener('ended',stop);
    window.__wring={real:function(){return real}, playing:function(){return !au.paused}, levels:function(){return vals.slice(0)}, peak:function(){return Math.round(lvl*1000)/1000}, level:function(){return Math.round(lvl*1000)/1000}, cost:function(){return cn?Math.round(ct/cn*100)/100:0}};
  })();
  /* ---------- مكان وحجم السبلتين والحلقة الذهبية: دايماً، بغض النظر عن reduce أو عرض الشاشة ---------- */
  (function placeMarks(){
    function place(){
      var cov=document.querySelector('.rcov'), rp=document.querySelector('.rphoto');
      if(!cov||!rp) return;
      var r=cov.getBoundingClientRect(), p=rp.getBoundingClientRect();
      if(!p.width) return;
      var med=document.getElementById('rMed');
      var gd0=document.getElementById('rGold');
      /* غلاف المصحف (مفيش صورة قارئ): مفيش وسام ولا سنابل خالص — بنخفي الاتنين ونخرج
         قبل أي قياس، عشان أي نداء تاني (load/resize/المواعيد) مايرجّعهمش */
      if(rp.classList.contains('plain')){
        if(med) med.style.display='none';
        if(gd0) gd0.style.display='none';
        return;
      }
      if(!r.width) return;
      /* صف الأزرار (استمع/متابعة) بنفس حدود صف الكروت التلاتة اللي فوقه — بيمشي حتى في حالة غلاف المصحف */
      var pills=document.querySelector('.ovb .opills'), ovs=document.querySelectorAll('.ovrow .ovs');
      if(pills && ovs.length){
        var L=1e9, R=-1e9;
        for(var oi=0; oi<ovs.length; oi++){
          var ob=ovs[oi].getBoundingClientRect();
          if(ob.width && ob.left<L) L=ob.left;
          if(ob.width && ob.right>R) R=ob.right;
        }
        if(R>L){
          var pr0=pills.getBoundingClientRect();
          var span=Math.round(R-L);
          pills.style.setProperty('width',span+'px','important');
          pills.style.setProperty('max-width','none','important');
          if(getComputedStyle(pills).position==='absolute'){
            var host=pills.offsetParent||cov, hr=host.getBoundingClientRect();
            pills.style.setProperty('left',Math.round(L-hr.left)+'px','important');
            pills.style.setProperty('right','auto','important');
            pills.style.setProperty('transform','none','important');
          }else{
            var csP=getComputedStyle(pills);
            var mlNow=parseFloat(csP.marginLeft)||0;
            pills.style.setProperty('margin-left',Math.round(L-(pr0.left-mlNow))+'px','important');
            pills.style.setProperty('margin-right','auto','important');
          }
          pills.style.setProperty('justify-content','space-between','important');
          /* الزرارين بنفس العرض بالظبط: بنقسم الصف عليهم بالتساوي بنفس المسافة بينهم */
          var pkids=[].slice.call(pills.children).filter(function(e){return e.offsetParent!==null;});
          if(pkids.length){
            var cs0=getComputedStyle(pills);
            var gp=parseFloat(cs0.columnGap||cs0.gap||'0')||0;
            var each=Math.floor((span-gp*(pkids.length-1))/pkids.length);
            pkids.forEach(function(e){
              e.style.setProperty('flex','0 0 auto','important');
              e.style.setProperty('width',each+'px','important');
              e.style.setProperty('box-sizing','border-box','important');
            });
          }
        }
      }
      /* الصورة أصغر من الفتحة الداخلية للوسام (الفتحة = 0.628 من عرض الوسام، مقيسة من الملف نفسه)
         فبنسيب الوسام 1.64× عرض الصورة عشان الكريمي والأخضر يبانوا 360° حوالين الصورة */
      var dy=0;
      var ccx=(p.left-r.left)+p.width/2, ccy=(p.top-r.top)+p.height/2+dy;
      if(med){
        /* فتحة الوسام = 0.624 من عرضه، ومركزها عند 0.488 من ارتفاعه (مقيسة من الملف)
           فبنكبّر الوسام 1/0.624 وبنزحزحه 0.012×عرضه لتحت عشان الفتحة تساوي الصورة بالظبط (-2px تداخل) */
        var mw=(p.width-2)/0.624;
        med.style.width=mw.toFixed(1)+'px'; med.style.height=mw.toFixed(1)+'px';
        med.style.left=(ccx-mw/2).toFixed(1)+'px';
        med.style.top=(ccy-mw*0.488).toFixed(1)+'px';
        med.style.display='block';
      }
      var gd=document.getElementById('rGold');
      if(gd){
        var gw=p.width*1.065;
        gd.style.width=gw.toFixed(1)+'px'; gd.style.height=gw.toFixed(1)+'px';
        gd.style.left=(ccx-gw/2).toFixed(1)+'px';
        gd.style.top=(ccy-gw/2).toFixed(1)+'px';
        gd.style.display='block';
      }
      /* ===== أزرار النوع (مرتل/مجود/معلم) في وضع الكمبيوتر =====
         صف مستقل تحت نص التعريف، بحجم مقروء، وبمسافة ١٦px على الأقل فوق الكروت.
         لو المساحة مش كفاية الكارت بيطول (شريط كريمي تحت) والكروت بتنزل معاه — مفيش أي تداخل */
      (function chipsRow(){
        var rs=document.getElementById('rStyles'), bioEl=document.getElementById('rBio');
        var cards=[].slice.call(document.querySelectorAll('.ovrow .ovs'));
        var ovb=document.querySelector('.ovb');
        if(!rs||!bioEl||!cards.length||!ovb) return;
        if(rs.hidden||rs.offsetParent===null||window.innerWidth<901) return;
        var rc=cov.getBoundingClientRect(), br=bioEl.getBoundingClientRect();
        if(!br.height||!br.width||!rc.height) return;
        var btns=[].slice.call(rs.querySelectorAll('button'));
        if(!btns.length) return;

        rs.style.setProperty('position','absolute','important');
        rs.style.setProperty('left','4%','important');
        rs.style.setProperty('right','4%','important');
        rs.style.setProperty('width','auto','important');
        rs.style.setProperty('max-width','none','important');
        rs.style.setProperty('overflow','visible','important');
        rs.style.setProperty('flex-wrap','wrap','important');
        rs.style.setProperty('gap','10px','important');
        rs.style.setProperty('align-items','stretch','important');
        rs.style.setProperty('justify-content','flex-start','important');
        btns.forEach(function(b){
          b.style.setProperty('flex','0 1 auto','important');
          b.style.setProperty('min-width','0','important');
          b.style.setProperty('max-width','none','important');
          b.style.setProperty('height','48px','important');
          b.style.setProperty('min-height','0','important');
          b.style.setProperty('padding','3px 14px','important');
          b.style.setProperty('box-sizing','border-box','important');
          b.style.setProperty('display','flex','important');
          b.style.setProperty('flex-direction','column','important');
          b.style.setProperty('align-items','center','important');
          b.style.setProperty('justify-content','center','important');
          b.style.setProperty('gap','1px','important');
          b.style.setProperty('line-height','1.1','important');
          b.style.setProperty('white-space','nowrap','important');
          b.style.setProperty('border-radius','10px','important');
        });
        [].forEach.call(rs.querySelectorAll('button b'),function(x){ x.style.setProperty('font-size','13px','important'); x.style.setProperty('line-height','1.15','important'); });
        [].forEach.call(rs.querySelectorAll('button span'),function(x){ x.style.setProperty('font-size','10px','important'); x.style.setProperty('line-height','1.15','important'); });

        /* زي التليفون: الشرايط تحت سطر النوع/الرواية، والتعريف بينزل تحتها */
        var subEl=document.getElementById('rSub');
        var bioBlk=document.querySelector('.rbioblk');
        function placeChips(){
          var rc0=cov.getBoundingClientRect();
          var anchor=(subEl&&subEl.offsetParent!==null)?subEl:null;
          var ar=anchor?anchor.getBoundingClientRect():bioEl.getBoundingClientRect();
          /* نفس عمود النص (نفس عرض وموضع التعريف) */
          var bcol=bioBlk?bioBlk.getBoundingClientRect():bioEl.getBoundingClientRect();
          var phEl=document.getElementById('rPhoto');
          var phR=phEl?phEl.getBoundingClientRect():null;
          var colW=Math.round(bcol.width);
          if(phR && phR.width && (phR.left-bcol.left-24)>colW) colW=Math.round(phR.left-bcol.left-24);
          rs.style.setProperty('left',Math.round(bcol.left-rc0.left)+'px','important');
          rs.style.setProperty('width',colW+'px','important');
          rs.style.setProperty('right','auto','important');
          rs.style.setProperty('justify-content','center','important');
          rs.style.setProperty('top',Math.round(ar.bottom-rc0.top+10)+'px','important');
          if(bioBlk){
            var rb1=rs.getBoundingClientRect();
            bioBlk.style.setProperty('top',Math.round(rb1.bottom-rc0.top+14)+'px','important');
          }
        }
        placeChips();

        /* لو التعريف (بآخر سطر الميلاد) نزل على الكروت: نطوّل الكارت بالمسافة الناقصة */
        var cardtop=document.querySelector('.cardtop');
        if(cardtop && cardtop.__pad==null) cardtop.__pad=0;
        /* الكروت والزرار: ارتفاع ثابت عشان مايتضخّموش مع طول الكارت، والزرار ملزوقة تحت */
        cards.forEach(function(c){ c.style.setProperty('height','135px','important'); });
        ovb.style.setProperty('top','auto','important');
        ovb.style.setProperty('bottom','0','important');
        /* صف الأزرار وبار التحميل فوق بعض في عمود، مفيش أي تراكب بينهم */
        ovb.style.setProperty('height','auto','important');
        ovb.style.setProperty('min-height','0','important');
        ovb.style.setProperty('display','flex','important');
        ovb.style.setProperty('flex-direction','column','important');
        ovb.style.setProperty('align-items','center','important');
        ovb.style.setProperty('justify-content','center','important');
        ovb.style.setProperty('gap','10px','important');
        ovb.style.setProperty('padding','10px 0','important');
        var pillsEl=document.querySelector('.ovb .opills'), zipEl=document.querySelector('.ovb .ozip');
        [pillsEl,zipEl].forEach(function(el){
          if(!el) return;
          el.style.setProperty('position','static','important');
          el.style.setProperty('top','auto','important');
          el.style.setProperty('bottom','auto','important');
          el.style.setProperty('left','auto','important');
          el.style.setProperty('right','auto','important');
          el.style.setProperty('transform','none','important');
          el.style.setProperty('width','46%','important');
          el.style.setProperty('max-width','46%','important');
          el.style.setProperty('margin','0','important');
        });

        for(var pass=0; pass<10; pass++){
          var blkR=(bioBlk||bioEl).getBoundingClientRect();
          var cardsTop=Math.min.apply(null, cards.map(function(c){return c.getBoundingClientRect().top;}));
          var cardsBottom=Math.max.apply(null, cards.map(function(c){return c.getBoundingClientRect().bottom;}));
          var ovbTop=ovb.getBoundingClientRect().top;
          var need=0;
          if(cardsTop-blkR.bottom<16) need=Math.max(need, 16-(cardsTop-blkR.bottom));
          if(ovbTop-cardsBottom<12) need=Math.max(need, 12-(ovbTop-cardsBottom));
          if(need<=0) break;
          if(!cardtop) break;
          cardtop.__pad+=Math.ceil(need/0.45)+6;
          cardtop.style.setProperty('padding-bottom',cardtop.__pad+'px','important');
          placeChips();
        }
      })();
      /* شارة «قارئ معتمد» في النص تحت الصورة بالظبط، بين السبلتين */
      var vb=document.getElementById('rVer');
      if(vb && getComputedStyle(vb).position==='absolute'){
        /* inline + important عشان recframe.css فيه top:77.4%!important */
        vb.style.setProperty('left',(p.left-r.left).toFixed(1)+'px','important');
        vb.style.setProperty('width',p.width.toFixed(1)+'px','important');
        vb.style.setProperty('top',(p.bottom-r.top+8).toFixed(1)+'px','important');
      }
    }
    window.addEventListener('load',place);
    window.addEventListener('resize',function(){ place(); });
    document.addEventListener('DOMContentLoaded',place);
    var im=document.querySelector('.rphoto img');
    if(im){ im.addEventListener('load',place); }
    place(); setTimeout(place,200); setTimeout(place,900);
    /* الموبايل: التخطيط بيتحرك بعد تحميل الخطوط/البنر — نعيد الحساب عشان الوش والحلقة والسبلة يفضلوا متطابقين */
    try{
      if(window.ResizeObserver){
        var ro=new ResizeObserver(function(){ place(); });
        var c0=document.querySelector('.rcov'), p0=document.querySelector('.rphoto');
        if(c0) ro.observe(c0);
        if(p0) ro.observe(p0);
      }
    }catch(e){}
    if(document.fonts&&document.fonts.ready){ try{ document.fonts.ready.then(place); }catch(e){} }
    setTimeout(place,1400); setTimeout(place,2200); setTimeout(place,3200);
  })();
  au.addEventListener('ended',function(){
    var i=list.indexOf(cur);
    if(rep===1){ play(cur,true); return; }
    if(rep===2){ play(list[(i+1)%list.length],true); return; }
    if(i+1<list.length) play(list[i+1],true);
    else { playing=false; paintBtn(); render(); }
  });
  /* الوقت عد تنازلي: المتبقي من السورة. قبل ما المدة تتعرّف مفيش رقم */
  au.addEventListener('loadedmetadata',function(){
    var c=document.getElementById('dpCur');
    if(c) c.textContent=isFinite(au.duration)&&au.duration>0?mmss(au.duration):'';
  });
  au.addEventListener('timeupdate',function(){
    var p=au.duration?Math.round(au.currentTime/au.duration*100):0;
    paintWave(p);
    var c=document.getElementById('dpCur');
    if(c) c.textContent=(isFinite(au.duration)&&au.duration>0)?mmss(Math.max(0,au.duration-au.currentTime)):'';
  });
  document.getElementById('dpPlay').addEventListener('click',function(){
    var wasPaused=au.paused;
    if(!au.src) play(list[0],true);
    else if(wasPaused) au.play().catch(function(){});
    else au.pause();
    if(!wasPaused) return;
    /* نفس السبب: play() بيتقطع لو المصدر لسه بيتحمّل — بنعيد المحاولة */
    var tries=0;
    (function retry(){
      if(!au.paused||tries>=5) return;
      var wait=tries===0?180:420; tries++;
      setTimeout(function(){
        if(!au.paused) return;
        try{ var pr=au.play(); if(pr&&pr.catch) pr.catch(function(){ retry(); }); else retry(); }catch(e){ retry(); }
      },wait);
    })();
  });
  /* زرار التشغيل/الإيقاف الكبير في نص المشغّل — تحت اسم السورة وفوق الشريط */
  (function bigPlay(){
    var who=document.querySelector('.dwho');
    if(!who||document.getElementById('dpPlayBig')) return;
    var b=document.createElement('button');
    b.type='button'; b.id='dpPlayBig'; b.className='dpbig'; b.setAttribute('aria-label','تشغيل');
    who.appendChild(b);
    b.addEventListener('click',function(){ var p=document.getElementById('dpPlay'); if(p) p.click(); });
    paintBtn();
  })();
  document.getElementById('rPlay').addEventListener('click',function(){
    play(cur||list[0],true);
    document.querySelector('.dock').scrollIntoView({block:'center',behavior:'smooth'});
  });
  function stopFirst(){ try{ au.pause(); }catch(e){} }
  document.getElementById('dpPrev').addEventListener('click',function(){ stopFirst(); var i=list.indexOf(cur); play(list[(i-1+list.length)%list.length]); });
  document.getElementById('dpNext').addEventListener('click',function(){ stopFirst(); var i=list.indexOf(cur); play(list[(i+1)%list.length]); });
  waveEl.addEventListener('click',function(e){
    if(!au.duration) return;
    var r=this.getBoundingClientRect();
    var x=(e.clientX-r.left)/r.width; if(getComputedStyle(this).direction==='rtl') x=1-x;
    au.currentTime=Math.max(0,Math.min(1,x))*au.duration;
  });
  var REP=['none','one','all'], rep=0;
  try{ var rv=localStorage.getItem('recRepeat'); if(REP.indexOf(rv)>=0) rep=REP.indexOf(rv); }catch(e){}
  function paintRep(){
    var b=document.getElementById('dpRepeat'), badge=document.getElementById('repBadge');
    b.classList.toggle('on', rep>0);
    if(rep===1){ badge.hidden=false; badge.textContent='١'; b.title='تكرار السورة'; }
    else if(rep===2){ badge.hidden=false; badge.textContent='كل'; b.title='تكرار كل السور'; }
    else { badge.hidden=true; b.title='مفيش تكرار'; }
    try{ localStorage.setItem('recRepeat',REP[rep]); }catch(e){}
  }

  (function(){
    var box=document.getElementById('rStyles');
    if(!rec.m||rec.m.length<2){ if(box) box.hidden=true; return; }
    box.hidden=false; box.innerHTML='';
    rec.m.forEach(function(src){
      var b=document.createElement('button');
      b.type='button';
      b.className=(src===m?'on':'');
      var size = src.sz ? fmtSize(src.sz) : '';
      var ty=src.t||'تلاوة';
      var sub=[src.r?esc(src.r):'',size].filter(Boolean).join(' · ');
      b.innerHTML='<b>'+esc(ty)+'</b><span>'+(sub||'&nbsp;')+'</span>';
      b.onclick=function(){
        if(src===m) return;
        m=src; list=decode(m.c);
        [].forEach.call(box.children,function(x){x.classList.remove('on')});
        b.classList.add('on');
        paintSub();
        paintMergeNote();
        syncMergeVis();
        syncStats();
        render();
      };
      box.appendChild(b);
    });
    /* الشرايط بتتوزّع على العرض المتاح: مفيش سكرول ولا قص */
    box.style.justifyContent='';
  })();

  function syncStats(){
    var sz=document.getElementById('stSize');
    if(sz) sz.textContent = m.sz ? fmtTotSize(m.sz) : '';
    var d=document.getElementById('stDur');
    if(d) d.textContent = ((rec.m&&rec.m[0]===m)&&DUR0) ? fmtTotDur(DUR0) : '';
    var n=document.getElementById('stN'); if(n) n.textContent=ar(list.length);
    var t=document.getElementById('rMergeTitle');
    if(t) t.textContent=(list.length===114?'تحميل المصحف كاملًا — ملف MP3 واحد':'تحميل السور المتاحة — ملف MP3 واحد');
    var nl=document.getElementById('stNLbl'); if(nl) nl.textContent=(list.length===114?'سورة كاملة':'سورة متاحة');
    if(typeof tidyStats==='function') tidyStats();
  }
  function stripTags(u8){
    var s=0,e=u8.length;
    if(u8[0]===0x49&&u8[1]===0x44&&u8[2]===0x33){
      var sz=((u8[6]&0x7f)<<21)|((u8[7]&0x7f)<<14)|((u8[8]&0x7f)<<7)|(u8[9]&0x7f);
      s=10+sz+((u8[5]&0x10)?10:0);
    }
    if(u8[e-128]===0x54&&u8[e-127]===0x41&&u8[e-126]===0x47) e-=128;
    if(e>32&&u8[e-32]===0x41&&u8[e-31]===0x50&&u8[e-30]===0x45&&u8[e-29]===0x54&&u8[e-28]===0x41&&u8[e-27]===0x47&&u8[e-26]===0x45&&u8[e-25]===0x58){
      var asz=(u8[e-20]|(u8[e-19]<<8)|(u8[e-18]<<16)|(u8[e-17]<<24))>>>0; e-=asz+32;
    }
    return [s,e];
  }
  var MBUSY=false;
  function paintMergeNote(){
    var n=document.getElementById('rMergeNote');
    if(!n) return;
    n.textContent = m.sz ? (fmtSize(m.sz)+' · '+ar(list.length)+' سورة') : (ar(list.length)+' سورة');
  }
  function mergeMushaf(){
    if(MBUSY) return;
    var btn=document.getElementById('rMerge'), note=document.getElementById('rMergeNote'),
        ttl=document.getElementById('rMergeTitle'), bar=document.getElementById('rMergeBar').firstChild;
    if(!list.length) return;
    MBUSY=true; btn.classList.add('busy'); btn.style.pointerEvents='none';
    var parts=[], done=0, total=list.length;
    function step(){
      if(done>=total){
        var blob=new Blob(parts,{type:'audio/mpeg'});
        var name=rec.n.replace(/\s+/g,'_')+'_المصحف_كامل.mp3';
        saveBlob(blob,name);
        ttl.textContent='تم تجهيز الملف — '+fmtSize(blob.size);
        note.textContent='الحفظ بدأ في جهازك';
        btn.classList.remove('busy'); btn.style.pointerEvents=''; MBUSY=false;
        setTimeout(paintMergeNote,4000);
        return;
      }
      var n=list[done];
      fetch(url(n)).then(function(r){ if(!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(function(buf){
          var u8=new Uint8Array(buf), se=stripTags(u8);
          parts.push(u8.slice(se[0],se[1]));
          done++;
          var pct=Math.round(done/total*100);
          bar.style.width=pct+'%';
          ttl.textContent='جاري الدمج… '+ar(done)+' / '+ar(total);
          note.textContent=pct+'%';
          setTimeout(step,0);
        })
        .catch(function(e){
          ttl.textContent='وقف التحميل'; note.textContent='سورة '+ar(n)+' مش متاحة';
          btn.classList.remove('busy'); btn.style.pointerEvents=''; MBUSY=false;
        });
    }
    bar.style.width='0%'; step();
  }
  document.getElementById('rMerge').addEventListener('click', mergeMushaf);
  paintMergeNote();
  document.getElementById('dpRepeat').addEventListener('click',function(){ rep=(rep+1)%3; paintRep(); });
  paintRep();
  var _volBtn=document.getElementById('dpVol');
  if(_volBtn) _volBtn.addEventListener('click',function(){ au.muted=!au.muted; this.classList.toggle('on',au.muted); });
  document.getElementById('dpList').addEventListener('click',function(){
    document.querySelector('.tbl').scrollIntoView({block:'start',behavior:'smooth'});
    document.getElementById('sqSearch').focus();
  });

  /* ---------- قرّاء آخرون ---------- */
  (function(){
    var box=document.getElementById('others'), h='';
    var i=ORDER.indexOf(id), picks=[];
    for(var k=1;k<=ORDER.length && picks.length<9;k++){ var o=ORDER[(i+k)%ORDER.length]; if(o&&R[o]&&picks.indexOf(o)<0&&o!==id) picks.push(o); }
    picks.forEach(function(o){
      var r2=R[o], mm=r2.m[0];
      h+='<div class="rother">'
        +'<a class="ring'+(PH[o]?'':' mush')+'" href="reciter-'+o+'.html"><div class="ph">'+(PH[o]?'<img src="'+PH[o]+'" alt="" onerror="this.onerror=null;this.src=\''+MUSH_IMG+'\'" loading="lazy" decoding="async">':'<img src="'+MUSH_IMG+'" alt="" loading="lazy" decoding="async">')+'</div></a>'
        +'<div style="min-width:0"><a href="reciter-'+o+'.html" style="text-decoration:none"><b>'+esc(r2.n)+'</b></a>'
        +(mm.t?'<span>'+esc(mm.t)+'</span>':'')+'<span class="sc">'+ar(decode(mm.c).length)+' سورة</span></div>'
        +'<button class="pl" data-other="'+o+'" aria-label="تشغيل"><svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M8 5.4v13.2L19 12z" fill="currentColor"/></svg></button></div>';
    });
    box.innerHTML='<div class="rtrack" id="rtrack">'+h+'</div>';
    var track=document.getElementById('rtrack');
    var setW=0, x=0, paused=false, last=0, SPEED=26; /* px per second */
    function fill(){
      if(!track) return;
      x=0; track.style.transform='translateX(0)';
      var kids=track.children, n=picks.length, gap=12;
      if(!kids.length||!n) return;
      /* طول الدورة = عدد الكروت × (عرض الكرت + المسافة) — لازم يتكرر كفاية يغطي الشاشة + دورة كاملة */
      setW = n*(kids[0].getBoundingClientRect().width + gap);
      var guard=0;
      while(track.scrollWidth < setW + box.clientWidth + 24 && guard<24){
        track.insertAdjacentHTML('beforeend',h); guard++;
      }
      /* بنبدأ مسحوبين دورة لليسار عشان القطار يمشي ناحية اليمين */
      x=-setW; track.style.transform='translateX('+x.toFixed(2)+'px)';
      /* القطار يكمّل من نفس النقطة اللي المستخدم سابها لما يرجع للصفحة */
      try{
        var pr=parseFloat(sessionStorage.getItem('qk.rtrain'));
        if(isFinite(pr)&&pr>0&&pr<1){ x=-setW+pr*setW; track.style.transform='translateX('+x.toFixed(2)+'px)'; }
      }catch(e){}
    }
    function tick(t){
      if(!paused && setW>0){
        if(!last) last=t;
        var dt=Math.min(80,t-last)/1000; last=t;
        x += SPEED*dt;
        if(x >= 0) x -= setW;
        track.style.transform='translateX('+x.toFixed(2)+'px)';
      } else { last=t; }
      requestAnimationFrame(tick);
    }
    if(track){
      fill();
      box.addEventListener('mouseenter',function(){ paused=true; });
      box.addEventListener('mouseleave',function(){ paused=false; last=0; });
      box.addEventListener('focusin',function(){ paused=true; });
      box.addEventListener('focusout',function(){ paused=false; last=0; });
      box.addEventListener('touchstart',function(){ paused=true; },{passive:true});
      box.addEventListener('touchend',function(){ setTimeout(function(){ paused=false; last=0; },2500); },{passive:true});
      requestAnimationFrame(tick);
      setInterval(function(){
        try{ if(setW>0){ sessionStorage.setItem('qk.rtrain', ((((x%setW)+setW)%setW)/setW).toFixed(4)); } }catch(e){}
      },800);
      var rt; window.addEventListener('resize',function(){ clearTimeout(rt); rt=setTimeout(fill,180); });
    }
    box.addEventListener('click',function(e){
      var b=e.target.closest('[data-other]'); if(!b) return;
      var o=b.getAttribute('data-other'), r2=R[o];
      if(!r2) return;
      stopFirst();
      cur=1; m=r2.m[0]; list=decode(m.c);
      document.getElementById('dpTitle').textContent='سورة '+sInfo(1)[0];
      document.getElementById('dpSub').textContent='بصوت '+r2.n;
      document.getElementById('dpThumbName').textContent='سورة '+sInfo(1)[0];
      au.src=m.s+pad(1,3)+'.mp3';
      au.play().catch(function(){});
      note('بنشغّل '+r2.n+' — سورة '+sInfo(1)[0]);
    });
  })();

  render(); play(list[0],false); paintBtn(); tidyStats(); setTimeout(tidyStats,1200);
})();

  /* غلاف المصحف بيتعرض كامل، فبنشيل الوسام الدائري والسنابل من حواليه */
  (function(){var rp=document.getElementById('rPhoto');
    if(rp && /cov-green-card/.test(rp.getAttribute('src')||'')){ var rv=rp.closest('.rcov'); if(rv) rv.classList.add('nomedal'); }})();
