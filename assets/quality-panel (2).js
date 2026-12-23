/* Quality panel for reciter pages — data-driven, reusable.
   Page needs: <div id="qpSlot"></div>, then
   <script>window.QP={qualities:[{label,br,total,unit,parts:[{n,of,from,to,size,url}]}]}</script>
   before <script src="assets/quality-panel.js"></script> */
(function () {
  var slot = document.getElementById('qpSlot');
  if (!slot || !window.QP) return;
  var QP = window.QP;

  var css = ''
    + '#rMerge{display:none!important}'
    + '#qpSlot{margin:14px 0 6px;direction:rtl}'
    + '.qpwrap{border:1px solid #e6dcc3;background:linear-gradient(180deg,#fffdf6,#fbf7ec);border-radius:16px;padding:12px 14px;font-family:inherit}'
    + '.qphead{display:flex;align-items:center;gap:8px;margin:0 0 10px;color:#1d4d3b;font-weight:700;font-size:15px;line-height:1.6}'
    + '.qphead svg{width:16px;height:16px;flex:0 0 auto}'
    + '.qpq{display:grid;grid-template-columns:1fr;gap:8px}'
    + '.qpc{display:block;width:100%;border:1px solid #e6dcc3;background:#fff;border-radius:14px;padding:10px 12px;cursor:pointer;text-align:right;font:inherit;color:#173a2d;line-height:1.7;transition:border-color .15s,box-shadow .15s}'
    + '.qpc:hover{border-color:#c9a94f;box-shadow:0 2px 10px rgba(180,150,60,.12)}'
    + '.qpc[aria-expanded="true"]{border-color:#c9a94f;background:#fffdf3}'
    + '.qpt{display:block;font-weight:700;font-size:14.5px}'
    + '.qps{display:block;font-size:12.5px;color:#6b7a6f;margin-top:2px}'
    + '.qpp{margin-top:8px;border-top:1px dashed #e6dcc3;padding-top:6px;display:none}'
    + '.qpp.on{display:block}'
    + '.qpplist{max-height:240px;overflow:auto}'
    + '.qpr{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:7px 2px;border-bottom:1px solid #f3eeda;font-size:13px;line-height:1.7}'
    + '.qpr:last-child{border-bottom:0}'
    + '.qpr a{color:#1d6b4f;text-decoration:none;flex:1 1 auto;min-width:0}'
    + '.qpr a:hover{text-decoration:underline}'
    + '.qpr .sz{color:#7a8579;font-size:12px;white-space:nowrap;flex:0 0 auto}'
    + '@media(max-width:520px){.qpwrap{padding:10px 11px}.qpt{font-size:13.5px}.qpr{font-size:12.5px;gap:8px}}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);


  function ar(x) {
    return String(x).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  var html = '<div class="qpwrap"><div class="qphead">'
    + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.4v10.4"/><path d="M8 10.2l4 4 4-4"/><path d="M4.4 18.6h15.2"/></svg>'
    + '<span>تحميل المصحف كاملًا — اختر الجودة</span></div><div class="qpq">';
  QP.qualities.forEach(function (q, qi) {
    html += '<button type="button" class="qpc" data-q="' + qi + '" aria-expanded="false">'
      + '<span class="qpt">' + esc(q.label) + ' — ' + ar(q.br) + ' كيلوبت</span>'
      + '<span class="qps">' + ar(q.total) + ' ' + esc(q.unit || 'ج.ب') + ' — ' + ar(q.parts.length) + ' جزءًا — اضغط لعرض الأجزاء</span>'
      + '</button>';
  });
  html += '</div>';
  QP.qualities.forEach(function (q, qi) {
    html += '<div class="qpp" id="qpp' + qi + '"><div class="qpplist">';
    q.parts.forEach(function (p) {
      var range = (p.from === p.to) ? ('سورة ' + ar(p.from)) : ('سور ' + ar(p.from) + '–' + ar(p.to));
      html += '<div class="qpr"><a href="' + esc(p.url) + '" download>الجزء ' + ar(p.n) + ' من ' + ar(p.of) + ' — ' + esc(range) + '</a>'
        + '<span class="sz">' + ar(p.size) + '</span></div>';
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
