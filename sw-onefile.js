/* Streams a merged mushaf to the browser download manager.
   Two modes:
   - ?direct=<archive url>&name=<file>  : re-serve one archive.org file with
     Content-Disposition: attachment so the browser downloads it instead of
     playing it (archive.org sends audio/mpeg with no disposition).
   - ?parts=[urls]&name=<file>          : concatenate parts into one file.
   Both set Content-Length (HEAD first) so download managers know the expected
   size and a truncated file is detectable.
   Posts {onefile:'bytes',got,total} every ~16 MB and {onefile:'done'} at the end
   so the page can show real progress and offer a fallback if nothing moves. */
self.addEventListener('install',function(e){self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
function tell(msg){
  try{ self.clients.matchAll({includeUncontrolled:true,type:'window'}).then(function(cs){
    cs.forEach(function(cl){ try{ cl.postMessage(msg); }catch(e){} });
  }); }catch(e){}
}
self.addEventListener('fetch',function(e){
  var u=new URL(e.request.url);
  if(u.pathname.indexOf('__onefile')<0) return;
  var name=u.searchParams.get('name')||'mushaf.mp3';
  var direct=u.searchParams.get('direct');
  var urls=[];
  if(direct){ urls=[direct]; }
  else{ try{ urls=JSON.parse(decodeURIComponent(u.searchParams.get('parts')||'[]')); }catch(err){} }
  e.respondWith((async function(){
    var total=0, have=false;
    for(var i=0;i<urls.length;i++){
      try{
        var h=await fetch(urls[i],{method:'HEAD'});
        if(h.ok){ total+=parseInt(h.headers.get('Content-Length')||'0',10)||0; have=true; }
      }catch(err){}
    }
    var hdrs={'Content-Type':'audio/mpeg',
              'Content-Disposition':'attachment; filename="'+name+'"; filename*=UTF-8\'\''+encodeURIComponent(name),
              'Accept-Ranges':'none',
              'Cache-Control':'no-store'};
    if(have&&total>0) hdrs['Content-Length']=String(total);
    var stream=new ReadableStream({
      async start(c){
        var sent=0, last=0, aborted=false;
        tell({onefile:'start',n:urls.length,total:total});
        for(var i=0;i<urls.length;i++){
          if(aborted) break;
          try{
            var r=await fetch(urls[i]);
            if(!r.ok||!r.body){ tell({onefile:'err',i:i+1,status:r.status,ok:r.ok,body:!!r.body,type:r.type}); continue; }
            var rd=r.body.getReader();
            while(true){
              var s=await rd.read();
              if(s.done) break;
              try{ c.enqueue(s.value); }catch(err){ aborted=true; tell({onefile:'err',msg:'enqueue:'+String(err&&err.name)}); break; }
              sent+=s.value.length;
              if(sent-last>=16*1024*1024){ last=sent; tell({onefile:'bytes',got:sent,total:total,i:i+1,n:urls.length}); }
            }
          }catch(err){ tell({onefile:'err',i:i+1,msg:String(err&&err.name)+':'+String(err&&err.message)}); }
          tell({onefile:'progress',i:i+1,n:urls.length});
        }
        try{ c.close(); }catch(err){}
        tell({onefile:'bytes',got:sent,total:total});
        tell({onefile:'done',got:sent,total:total,aborted:aborted});
      }
    });
    return new Response(stream,{headers:hdrs});
  })());
});
