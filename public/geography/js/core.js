// Global registry — every data file calls GEO.add({...})
window.GEO = {
  pages: [], byId: {},
  add: function (p) {
    if (!p || !p.id || this.byId[p.id]) return;
    p.pts = p.pts || []; p.lines = p.lines || [];
    this.pages.push(p); this.byId[p.id] = p;
  },
  // The build writes the map shapes as short text: each line is a run of steps of 1/scale degree, five bits to a letter.
  unpack: function (D) {
    var AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', N = {}, i;
    for (i = 0; i < 64; i++) N[AB.charCodeAt(i)] = i;
    var ring = function (s) {
      var out = [], at = [0, 0], k = 0, v = 0, sh = 0;
      for (var i = 0; i < s.length; i++) {
        var b = N[s.charCodeAt(i)]; v += (b & 31) * Math.pow(2, sh); sh += 5;
        if (b < 32) { at[k] += v % 2 ? -(v + 1) / 2 : v / 2; if (k) out.push([at[0] / D.scale, at[1] / D.scale]); k ^= 1; v = sh = 0; }
      }
      return out;
    }, open = function (c) { return typeof c === 'string' ? ring(c) : c.map(open); };
    return { type: 'FeatureCollection', features: D.list.map(function (f) { return { type: 'Feature', properties: f[0], geometry: f[1] ? { type: f[1], coordinates: open(f[2]) } : null }; }) };
  },
  // The build moves the long texts into a file of their own, which a chapter asks for when it opens. This puts them back.
  addNotes: function (N) {
    Object.keys(N.pages).forEach(function (id) {
      var p = GEO.byId[id], n = N.pages[id];
      if (n.intro) p.intro = n.intro;
      (n.pts || []).forEach(function (v, i) { if (!v) return; if (v[0]) p.pts[i][4] = v[0]; if (v[1]) p.pts[i][6] = v[1]; });
      (n.lines || []).forEach(function (v, i) { if (v) p.lines[i][3] = v; });
      (n.list || []).forEach(function (v, i) { if (v) p.remote.list[i][3] = v; });
    });
    Object.assign(GEO.EN, N.en); Object.assign(GEO, N.geo); Object.assign(window, N.win);
  }
};
