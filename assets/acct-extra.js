/* أدوات الحساب المشتركة: صورة الحساب (تصغير ١٢٨×١٢٨ JPEG) + الحرف الأول. */
(function () {
  'use strict';

  function letter(name, email) {
    var t = String(name || '').trim() || String(email || '').trim();
    if (!t) return '؟';
    var ch = t.charAt(0);
    return ch.toUpperCase();
  }

  function avatar(node, name, email, photo) {
    if (!node) return;
    if (photo) {
      node.innerHTML = '<img src="' + photo + '" alt="">';
    } else {
      node.innerHTML = '<b>' + letter(name, email) + '</b>';
    }
  }

  function loadImage(src) {
    return new Promise(function (res, rej) {
      var img = new Image();
      img.onload = function () { res(img); };
      img.onerror = function () { rej(new Error('مش قادر أقرأ الصورة دي.')); };
      img.src = src;
    });
  }

  function readFile(file) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () { res(fr.result); };
      fr.onerror = function () { rej(new Error('مش قادر أقرأ الملف.')); };
      fr.readAsDataURL(file);
    });
  }

  /* ترجع data URL لصورة ١٢٨×١٢٨ JPEG تحت ٤٠ كيلو */
  async function pick(file) {
    if (!file) throw new Error('اختار صورة الأول.');
    if (!/^image\//.test(file.type)) throw new Error('الملف ده مش صورة.');
    var src = await readFile(file);
    var img = await loadImage(src);
    var s = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
    var canvas = document.createElement('canvas');
    canvas.width = 128; canvas.height = 128;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 128, 128);
    ctx.drawImage(img, ((img.naturalWidth || img.width) - s) / 2, ((img.naturalHeight || img.height) - s) / 2, s, s, 0, 0, 128, 128);
    var q = 0.85, data = canvas.toDataURL('image/jpeg', q);
    while (data.length > 53000 && q > 0.35) {
      q -= 0.07;
      data = canvas.toDataURL('image/jpeg', q);
    }
    if (data.length > 53000) throw new Error('الصورة كبيرة — جرّب صورة تانية.');
    return data;
  }

  window.QACCT = { letter: letter, avatar: avatar, pick: pick };
})();
