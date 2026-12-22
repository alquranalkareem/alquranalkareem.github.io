/* فحص إطار الكارت: عرض .cardtop = عرض الكارت، نسبة الصورة المرسومة = نسبتها الأصلية،
   وارتفاع الكارت = عرض الكارت ÷ نسبة الصورة. بيشتغل على أي عدد من المقاسات والقارئين.
   الاستخدام: node tools/card-frame-check.mjs <port> <baseUrl> <reciters csv> <widths csv> */
const [port, base, reciters, widths] = process.argv.slice(2);
const WIDTHS = widths.split(',').map(Number), RECS = reciters.split(',');
(async () => {
  const list = await (await fetch('http://127.0.0.1:' + port + '/json')).json();
  const page = list.find(t => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let id = 0; const pending = {};
  const send = (m, p = {}) => new Promise(r => { const i = ++id; pending[i] = r; ws.send(JSON.stringify({ id: i, method: m, params: p })); });
  ws.onmessage = e => { const d = JSON.parse(e.data); if (d.id && pending[d.id]) { pending[d.id](d.result); delete pending[d.id]; } };
  await new Promise(r => ws.onopen = r);
  await send('Page.enable'); await send('Runtime.enable');
  const ev = async x => { const r = await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); return r && r.result ? r.result.value : null; };
  let fail = 0;
  for (const W of WIDTHS) {
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: 1100, deviceScaleFactor: 1, mobile: false });
    for (const R of RECS) {
      await send('Page.navigate', { url: base + '/reciter-' + R + '.html?cb=' + Date.now() });
      await new Promise(r => setTimeout(r, 3200));
      const d = await ev(`(function(){
        function rect(e){var b=e.getBoundingClientRect();return {w:Math.round(b.width),h:Math.round(b.height)};}
        var card=document.querySelector('.bigcard'), ct=document.querySelector('.cardtop'), art=document.querySelector('img.cardimg'), rs=document.getElementById('rStyles');
        var a=rect(art), c=rect(card), t=rect(ct);
        return {cardW:c.w, cardH:c.h, topW:t.w, topH:t.h, artW:a.w, artH:a.h, natW:art.naturalWidth, natH:art.naturalHeight, chips:rs?rs.children.length:0};})()`);
      const natRatio = d.natW / d.natH, drawnRatio = d.artW / d.artH, expectH = Math.round(d.cardW / natRatio);
      const okTop = Math.abs(d.topW - d.cardW) <= 1;
      const okRatio = Math.abs(drawnRatio - natRatio) < 0.01;
      const okH = Math.abs(d.cardH - expectH) <= 2;
      const ok = okTop && okRatio && okH;
      if (!ok) fail++;
      console.log((ok ? 'PASS' : 'FAIL') + ' w=' + W + ' reciter=' + R + ' chips=' + d.chips +
        ' cardtop=' + d.topW + 'x' + d.topH + ' card=' + d.cardW + 'x' + d.cardH +
        ' art=' + d.artW + 'x' + d.artH + ' natural=' + d.natW + 'x' + d.natH +
        ' ratio=' + drawnRatio.toFixed(3) + '(nat ' + natRatio.toFixed(3) + ') expectH=' + expectH +
        (okTop ? '' : ' [cardtop!=card]') + (okRatio ? '' : ' [ratio]') + (okH ? '' : ' [height]'));
    }
  }
  console.log(fail ? 'RESULT FAIL ' + fail : 'RESULT PASS');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('ERR', e.message); process.exit(1); });
