// Document upload for the client forms (agenti richiesta.html and microcredito).
// Phone photos are several MB each: on mobile data they could hang the form forever.
// So: photos are shrunk in the browser (max 1800 px, JPEG), files go one at a time with a progress label,
// each upload has a time limit and one retry, and a file that still fails is reported instead of blocking the request.
(function () {
  var MAXPX = 1800, QUALITY = 0.8, TIMEOUT = 90000;

  function withTimeout(p, ms) {
    return new Promise(function (ok, ko) {
      var t = setTimeout(function () { ko(new Error('timeout')); }, ms);
      p.then(function (v) { clearTimeout(t); ok(v); }, function (e) { clearTimeout(t); ko(e); });
    });
  }

  // returns a smaller JPEG for photos; PDFs and anything that cannot be decoded are sent as they are
  function shrink(file) {
    if (!/^image\/(jpeg|png)$/i.test(file.type) && !/\.(jpe?g|png)$/i.test(file.name)) return Promise.resolve(file);
    return withTimeout(new Promise(function (ok, ko) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, MAXPX / Math.max(w, h));
        if (k === 1 && file.size < 1024 * 1024) { URL.revokeObjectURL(url); return ok(file); }
        var c = document.createElement('canvas');
        c.width = Math.round(w * k); c.height = Math.round(h * k);
        var g = c.getContext('2d');
        g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); // transparent PNG → white background
        g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) {
          if (!b || b.size >= file.size) return ok(file);
          ok(new File([b], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }));
        }, 'image/jpeg', QUALITY);
      };
      img.onerror = function () { URL.revokeObjectURL(url); ko(new Error('decode')); };
      img.src = url;
    }), 20000).catch(function () { return file; });
  }

  function putOnce(db, path, file) {
    return withTimeout(db.storage.from('documenti-clienti').upload(path, file, { contentType: file.type || undefined, upsert: false }), TIMEOUT)
      .then(function (r) {
        // a retry after a slow first attempt that did arrive: the file is there, so it counts as done
        if (r.error && !/duplicate|already exists/i.test(r.error.message || '')) throw r.error;
        return path;
      });
  }

  // items: [{ doc, file }]; onStep(i, n) updates the button label.
  // Resolves to { paths: [...uploaded], failed: [file names] }; never rejects.
  window.uploadDocs = function (db, folder, items, onStep) {
    var paths = [], failed = [], i = 0;
    function next() {
      if (i >= items.length) return Promise.resolve({ paths: paths, failed: failed });
      var x = items[i], n = i + 1;
      if (onStep) onStep(n, items.length);
      return shrink(x.file).then(function (file) {
        var path = folder + '/' + (x.name || (x.doc + '-' + n)) + '.' + file.name.split('.').pop().toLowerCase(); // x.name: <codice>-<persona>-<ora>-<pagina>
        return putOnce(db, path, file).catch(function () { return putOnce(db, path, file); });
      }).then(function (p) { paths.push(p); }, function () { failed.push(x.file.name); })
        .then(function () { i++; return next(); });
    }
    return next();
  };
})();
