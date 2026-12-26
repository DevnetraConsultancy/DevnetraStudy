/* The home map: every place in the atlas is one dot. A dot lights up once its place has been learned. */
(function () {
  var cv, cx, tip, W = 0, H = 0, dpr = 1, on = false, H0 = null, dots = [], byPage = {}, isLit = null, view = 'india', shown = 'india', cam = null, from = null, to = null, t0 = 0, hot = null, hotT = 0, raf = 0, born = 0, pick = null;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var px = function (lng) { return lng / 360; }, py = function (lat) { return -Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) / (2 * Math.PI); };
  var BOX = { india: [67.2, 6.4, 98, 37.2], world: [-172, -56, 180, 76] }, land = { india: [], world: [] };

  function add(pid, n, lat, lng) {
    if (typeof lat !== 'number' || typeof lng !== 'number') return;
    var d = { pid: pid, n: n, x: px(lng), y: py(Math.max(-80, Math.min(82, lat))), r: Math.random(), lit: false };
    dots.push(d); (byPage[pid] = byPage[pid] || []).push(d);
  }
  function collect() {
    GEO.pages.forEach(function (p) {
      if (p.group === 'mix' || p._sec) return;
      var R = p.remote || {}, net = (GEO.RIVER_NET || {})[p.id] || {};
      p.pts.forEach(function (a) { add(p.id, a[0], a[1], a[2]); });
      p.lines.forEach(function (a) { var m = net[a[0]], c = a[1], q = m && m.anchor || c && c[c.length >> 1]; if (q) add(p.id, a[0], q[0], q[1]); });
      (R.list || []).forEach(function (r) { var m = net[r[1]], q = m && (m.anchor || m.src); if (q) add(p.id, r[1], q[0], q[1]); });
      if (R.src === 'states' && R.info) Object.keys(R.info).forEach(function (k) { var n = R.info[k][0], q = H0.statePos[H0.short[n] || n]; if (q) add(p.id, n, q[0], q[1]); });
    });
  }
  function addCountries() {   // country chapters have shapes instead of pins; their label points come from a small extra file
    H0.load('clabels').then(function (list) {
      var at = {}; list.forEach(function (c) { at[c[0]] = c; });
      GEO.pages.forEach(function (p) {
        var R = p.remote || {}; if (p.group === 'mix') return;
        if (R.src === 'countries') list.forEach(function (c) { if (c[1] > 0.5) add(p.id, c[0], c[2], c[3]); });
        if (R.src === 'grouping') { var G = (GEO.GROUPINGS || {})[R.g] || {}; ['members', 'observers', 'partners', 'applicants'].forEach(function (k) { (G[k] || []).forEach(function (n) { if (at[n]) add(p.id, n, at[n][2], at[n][3]); }); }); }
      });
      light(); draw();
    }).catch(function () {});
  }
  function camFor(v) {
    var b = BOX[v], x0 = px(b[0]), x1 = px(b[2]), y0 = py(b[3]), y1 = py(b[1]), phone = W < 720 && H < 460;
    var pad = phone ? [64, 16, 20, W * 0.32] : [84, 36, 150, 36], s = Math.min((W - pad[1] - pad[3]) / (x1 - x0), (H - pad[0] - pad[2]) / (y1 - y0));
    return { s: s, x: (x0 + x1) / 2 - (pad[3] - pad[1]) / 2 / s, y: (y0 + y1) / 2 - (pad[0] - pad[2]) / 2 / s };
  }
  function size() {
    if (!on) return; var r = cv.parentNode.getBoundingClientRect(); if (!r.width) return;
    W = r.width; H = r.height; dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; to = null; cam = camFor(shown); draw();
  }
  function fly(v) {
    if (v === shown || !cam) return; shown = v; from = cam; to = camFor(v); t0 = performance.now(); if (calm) { cam = to; to = null; }
    document.querySelectorAll('[data-dv]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.dv === v); });
    loop();
  }
  function light() { dots.forEach(function (d) { d.lit = isLit ? isLit(d) : false; }); }
  function loop() { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
  function frame(now) {
    var busy = false;
    if (to) {
      var k = Math.min(1, (now - t0) / 700), e = 1 - Math.pow(1 - k, 3);
      var s = from.s * Math.pow(to.s / from.s, e), f = Math.abs(to.s - from.s) < 1 ? e : (1 / from.s - 1 / s) / (1 / from.s - 1 / to.s);
      cam = { s: s, x: from.x + (to.x - from.x) * f, y: from.y + (to.y - from.y) * f };
      if (k >= 1) { cam = to; to = null; } else busy = true;
    }
    if (now - born < 1100 || (hot && now - hotT < 260)) busy = true;
    draw(now); if (busy && on) loop();
  }
  function shape(rings, fill) {
    cx.beginPath();
    rings.forEach(function (r) { for (var i = 0; i < r.length; i += 2) { var x = (r[i] - cam.x) * cam.s + W / 2, y = (r[i + 1] - cam.y) * cam.s + H / 2; if (i) cx.lineTo(x, y); else cx.moveTo(x, y); } cx.closePath(); });
    cx.fillStyle = fill; cx.fill();
  }
  function draw(now) {
    if (!on || !cam) return; now = now || performance.now();
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    shape(land.world, '#0e5a54'); shape(land.india, '#136a62');
    var zoom = Math.sqrt(cam.s / 5000), r = Math.max(0.8, Math.min(1.7, zoom * 1.15)), age = calm ? 9 : (now - born) / 700, hk = hot ? Math.min(1, calm ? 1 : (now - hotT) / 240) : 0;
    var P = function (d, rad) { var x = (d.x - cam.x) * cam.s + W / 2, y = (d.y - cam.y) * cam.s + H / 2; if (x < -4 || y < -4 || x > W + 4 || y > H + 4) return; cx.moveTo(x + rad, y); cx.arc(x, y, rad, 0, 6.2832); };
    // unlearned places, drawn in a few batches so the opening reveal costs nothing
    for (var b = 0; b < 8; b++) {
      var a = Math.max(0, Math.min(1, (age - b / 8 * 0.8) * 3)); if (!a) continue;
      cx.beginPath(); for (var i = b; i < dots.length; i += 8) if (!dots[i].lit) P(dots[i], r);
      cx.fillStyle = 'rgba(168,222,207,' + (0.5 * a * (1 - hk * 0.62)).toFixed(3) + ')'; cx.fill();
    }
    cx.beginPath(); dots.forEach(function (d) { if (d.lit) P(d, r * 3.2); }); cx.fillStyle = 'rgba(255,205,110,.16)'; cx.fill();
    cx.beginPath(); dots.forEach(function (d) { if (d.lit) P(d, r * 1.5); }); cx.fillStyle = 'rgba(255,218,140,' + (1 - hk * 0.4) + ')'; cx.fill();
    if (hot) { cx.beginPath(); (byPage[hot] || []).forEach(function (d) { P(d, 1.4 + hk * 1.9); }); cx.fillStyle = '#fff'; cx.fill(); }
    if (pick) { var x = (pick.x - cam.x) * cam.s + W / 2, y = (pick.y - cam.y) * cam.s + H / 2; cx.beginPath(); cx.arc(x, y, 7, 0, 6.2832); cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.stroke(); }
  }
  function nearest(e, rad) {
    var r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, best = null, bd = rad * rad;
    dots.forEach(function (d) { var dx = (d.x - cam.x) * cam.s + W / 2 - mx, dy = (d.y - cam.y) * cam.s + H / 2 - my, q = dx * dx + dy * dy; if (q < bd) { bd = q; best = d; } });
    return best;
  }
  function point(d) {
    pick = d; if (!d) { tip.hidden = true; draw(); return; }
    var x = (d.x - cam.x) * cam.s + W / 2, y = (d.y - cam.y) * cam.s + H / 2, p = GEO.byId[d.pid];
    tip.innerHTML = ''; var b = document.createElement('b'), s = document.createElement('small'); b.textContent = H0.name(d.n); s.textContent = H0.title(p); tip.append(b, s);
    tip.href = '#/' + d.pid + '/at/' + encodeURIComponent(d.n); tip.hidden = false; tip.tabIndex = -1;
    var w = tip.offsetWidth; tip.style.left = Math.max(8, Math.min(W - w - 8, x - w / 2)) + 'px'; tip.style.top = (y > 90 ? y - tip.offsetHeight - 14 : y + 16) + 'px';
    draw();
  }
  window.GEO_DOTS = {
    init: function (h) {
      H0 = h; cv = document.getElementById('dots'); cx = cv.getContext('2d'); tip = document.getElementById('dottip');
      var L = GEO.LAND || { india: [], world: [] };
      ['india', 'world'].forEach(function (k) { land[k] = L[k].map(function (r) { var o = new Float32Array(r.length); for (var i = 0; i < r.length; i += 2) { o[i] = px(r[i]); o[i + 1] = py(Math.max(-80, Math.min(83, r[i + 1]))); } return o; }); });
      collect();
      if (window.ResizeObserver) new ResizeObserver(size).observe(cv.parentNode);
      document.querySelectorAll('[data-dv]').forEach(function (b) { b.onclick = function () { view = b.dataset.dv; point(null); fly(view); }; });
      cv.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch' && !to) { var d = nearest(e, 12); if (d !== pick) point(d); cv.style.cursor = d ? 'pointer' : ''; } });
      cv.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch' && e.relatedTarget !== tip) point(null); });
      cv.addEventListener('click', function (e) { var d = nearest(e, e.pointerType === 'touch' ? 24 : 12); if (d && e.pointerType !== 'touch') location.hash = '#/' + d.pid + '/at/' + encodeURIComponent(d.n); else point(d); });
    },
    show: function (lit) {
      isLit = lit; var first = !on; on = true; light();
      if (first) { born = performance.now(); hot = null; pick = null; tip.hidden = true; size(); if (!this._c) { this._c = 1; addCountries(); } loop(); } else draw();
    },
    hide: function () { on = false; cancelAnimationFrame(raf); },
    focus: function (pid, world) { if (!on || W < 720 && H < 460) return; if (pid === hot) return; hot = pid; hotT = performance.now(); if (pick) point(null); fly(pid ? (world ? 'world' : 'india') : view); loop(); },
    lang: function () { if (tip) tip.hidden = true; pick = null; }
  };
})();
