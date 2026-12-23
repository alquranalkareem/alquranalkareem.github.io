self.addEventListener('install',function(e){self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',function(e){
  var u=new URL(e.request.url);
  if(u.pathname.indexOf('__onefile')<0) return;
  var urls=[];
  try{ urls=JSON.parse(decodeURIComponent(u.searchParams.get('parts')||'[]')); }catch(err){}
  var name=u.searchParams.get('name')||'mushaf.mp3';
  var stream=new ReadableStream({
    async start(c){
      for(var i=0;i<urls.length;i++){
        try{
          var r=await fetch(urls[i]);
          if(!r.ok||!r.body) continue;
          var rd=r.body.getReader();
          while(true){ var s=await rd.read(); if(s.done) break; c.enqueue(s.value); }
        }catch(err){}
      }
      c.close();
    }
  });
  e.respondWith(new Response(stream,{headers:{'Content-Type':'audio/mpeg','Content-Disposition':'attachment; filename="'+name+'"'}}));
});
