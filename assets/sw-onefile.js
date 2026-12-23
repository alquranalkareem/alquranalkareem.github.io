/* Streams a merged mushaf to the browser download manager.
   - HEADs every part first so the response carries a real Content-Length:
     download managers (IDM etc.) then know the expected size and a truncated
     file is detectable instead of looking complete.
   - Accept-Ranges: none, so a manager that asks for a byte range is told the
     resource is not range-served and takes the whole file in one go.
   - Clear filename + Content-Disposition so the saved file is recognisable. */
self.addEventListener('install',function(e){self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',function(e){
  var u=new URL(e.request.url);
  if(u.pathname.indexOf('__onefile')<0) return;
  var urls=[];
  try{ urls=JSON.parse(decodeURIComponent(u.searchParams.get('parts')||'[]')); }catch(err){}
  var name=u.searchParams.get('name')||'mushaf.mp3';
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
        for(var i=0;i<urls.length;i++){
          try{
            var r=await fetch(urls[i]);
            if(!r.ok||!r.body) continue;
            var rd=r.body.getReader();
            while(true){ var s=await rd.read(); if(s.done) break; c.enqueue(s.value); }
          }catch(err){}
          try{ (await self.clients.matchAll({includeUncontrolled:true})).forEach(function(cl){ cl.postMessage({onefile:'progress',i:i+1,n:urls.length}); }); }catch(err){}
        }
        c.close();
      }
    });
    return new Response(stream,{headers:hdrs});
  })());
});
