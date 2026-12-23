/* Quality panel for reciter pages — data-driven, reusable.
   Usage: <div id="qpSlot"></div> plus
   <script>window.QP={reciter:"عبد الباسط عبد الصمد", qualities:[{key:"high",label:"أعلى جودة",br:"192",total:"2.68",unit:"ج.ب",parts:[{n:1,of:23,from:1,to:1,size:"1.0 م.ب",url:"..."}]}]}</script>
   before <script src="assets/quality-panel.js"></script> */
(function () {
  var slot = document.getElementById('qpSlot');
  if (!slot || !window.QP) return;
  var QP = window.QP;
  var css = ''
    + '#qpSlot{margin:14px 0 4px}'
    + '.qpwrap{border:1px solid #e6dcc3;background:linear-gradient(180deg,#fffdf6,#fbf7ec);border-radius:16px;padding:12px 14px}'
    + '.qphead{display:flex;align-items:center;gap:8px;margin-bottom:10px;color:#1d4d3b;font-weight:700;font-size:15px}'
    + '.qphead svg{width:16px;height:16px}'
    + '.qpq{display:flex;flex-wrap:wrap;gap:10px}'
    + '.qpc{flex:1 1 190px;min-width:170px;border:1px solid #e6dcc3;background:#fff;border-radius:14px;padding:10px 12px;cursor:pointer;text-align:right;font:inherit;color:#173a2d;transition:border-color .15s,box-shadow .15s}'
    + '.qpc:hover{border-color:#c9a94f;box-shadow:0 2px 10px rgba(180,150,60,.12)}'
    + '.qpc[aria-expanded="true"]{border-color:#c9a94f;background:#fffdf3}'
    + '.qpl{display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:700;font-size:14px}'
    + '.qps{font-size:12.5px;color:#6b7a6f;margin-top:3px}'
    + '.qpp{margin-top:10px;border-top:1px dashed #e6dcc3;padding-top:8px;display:none}'
    + '.qpp.on{display:block}'
    + '.qpplist{max-height:230px;overflow:auto;padding-left:2px}'
    + '.qpr{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 2px;border-bottom:1px solid #f3eeda;font-size:13px}'
    + '.qpr:last-child{border-bottom:0}'
    + '.qpr a{color:#1d6b4f;text-decoration:none}'
    + '.qpr a:hover{text-decoration:underline}'
    + '.qpr .sz{color:#7a8579;font-size:12px;white-space:nowrap}'
    + '@media(max-width:520px){.qpc{flex:1 1 100%}.qpl{font-size:13.5px}}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var html = '<div class="qpwrap"><div class="qphead">'
    + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.4v10.4"/><path d="M8 10.2l4 4 4-4"/><path d="M4.4 18.6h15.2"/></svg>'
    + 'تحميل المصحف كاملًا — اختر الجودة</div><div class="qpq">';
  QP.qualities.forEach(function (q, qi) {
    html += '<button type="button" class="qpc" data-q="' + qi + '" aria-expanded="false">'
      + '<span class="qpl"><span>' + esc(q.label) + ' — ' + esc(q.br) + ' كيلوبت</span><span>' + esc(q.total) + ' ' + esc(q.unit || 'ج.ب') + '</span></span>'
      + '<span class="qps">' + q.parts.length + ' جزءًا — اضغط لعرض الأجزاء</span>'
      + '</button>';
  });
  html += '</div>';
  QP.qualities.forEach(function (q, qi) {
    html += '<div class="qpp" id="qpp' + qi + '"><div class="qpplist">';
    q.parts.forEach(function (p) {
      var range = p.from === p.to ? ('سورة ' + p.from) : ('سور ' + p.from + '–' + p.to);
      html += '<div class="qpr"><a href="' + esc(p.url) + '" download>' + esc(q.label) + ' — الجزء ' + p.n + ' من ' + p.of + ' — ' + esc(range) + '</a><span class="sz">' + esc(p.size) + '</span></div>';
    });
    html += '</div></div>';
  });
  html += '</div>';
  slot.innerHTML = html;

  slot.querySelectorAll('.qpc').forEach(function (b) {
    b.addEventListener('click', function () {
      var i = b.getAttribute('data-q');
      var open = b.getAttribute('aria-expanded') === 'true';
      slot.querySelectorAll('.qpc').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); });
      slot.querySelectorAll('.qpp').forEach(function (x) { x.classList.remove('on'); });
      if (!open) {
        b.setAttribute('aria-expanded', 'true');
        var p = document.getElementById('qpp' + i);
        if (p) p.classList.add('on');
      }
    });
  });
})();
