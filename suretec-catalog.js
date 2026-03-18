(function() {
  var SHEET_ID = '1ftDgZ77lADp74K-hMQWNEnXi-1vkNHA9NUoLf-vlOLs';
  var SHEET_NAME = 'Sheet1';
  var body = document.getElementById('cat-body');
  if (!body) return;

  function esc(s) {
    return String(s)
      .replace(/&/g,'&amp;')
      .replace(/</g,'&lt;')
      .replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;');
  }

  function parseCSV(csv) {
    var lines = csv.trim().split('\n');
    return lines.slice(1).map(function(line) {
      var cols = [];
      var cur = '';
      var inQ = false;
      for (var i = 0; i < line.length; i++) {
        var ch = line[i];
        if (ch === '"') { inQ = !inQ; }
        else if (ch === ',' && !inQ) { cols.push(cur.trim()); cur = ''; }
        else { cur += ch; }
      }
      cols.push(cur.trim());
      return {
        name: cols[0] || '',
        desc: cols[3] || '',
        img:  cols[4] || '',
        sds:  cols[5] || ''
      };
    }).filter(function(p) { return p.name; });
  }

  function render(products) {
    body.innerHTML = products.map(function(p) {
      var hasSDS = p.sds && p.sds.indexOf('http') === 0;
      var hasImg = p.img && p.img.indexOf('http') === 0;
      var imgHtml = hasImg
        ? '<img class="cat-img" src="' + esc(p.img) + '" alt="' + esc(p.name) + '">'
        : '<div class="cat-img-placeholder">No image</div>';
      var btn = hasSDS
        ? '<a class="cat-btn" href="' + esc(p.sds) + '" target="_blank">Download SDS</a>'
        : '<span class="cat-btn-disabled">Coming Soon</span>';
      return '<div class="cat-row">'
        + '<div class="col-product">' + imgHtml + '<span class="cat-name">' + esc(p.name) + '</span></div>'
        + '<div class="col-desc">' + esc(p.desc) + '</div>'
        + '<div class="col-sds">' + btn + '<a class="cat-contact" href="/contact-us">Request Info</a></div>'
        + '</div>';
    }).join('');
  }

  var url = 'https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/gviz/tq?tqx=out:csv&sheet=' + encodeURIComponent(SHEET_NAME);
  fetch(url)
    .then(function(r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(function(csv) { render(parseCSV(csv)); })
    .catch(function() {
      body.innerHTML = '<div class="cat-row"><div class="col-desc" style="color:#e74c3c">Could not load catalog. Please refresh.</div></div>';
    });
})();
