// Loaded after every data file: pins on one page that sit within ~300 m of each other
// (several bodies in one building or campus) are fanned out in a small ring around their
// shared spot so none hides another. Radius 100 m + 30 m per extra pin (max 300 m) — still the same campus.
(function () {
  function km(a, b) {
    var R = 6371, t = Math.PI / 180, dl = (b[1] - a[1]) * t, dg = (b[2] - a[2]) * t;
    var h = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a[1] * t) * Math.cos(b[1] * t) * Math.sin(dg / 2) * Math.sin(dg / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  GEO.pages.forEach(function (p) {
    var pts = p.pts, used = [];
    for (var i = 0; i < pts.length; i++) {
      if (used[i]) continue;
      var grp = [i];
      for (var j = i + 1; j < pts.length; j++) if (!used[j] && km(pts[i], pts[j]) < 0.3) grp.push(j);
      if (grp.length < 2) continue;
      var lat = 0, lng = 0;
      grp.forEach(function (k) { used[k] = 1; lat += pts[k][1]; lng += pts[k][2]; });
      lat /= grp.length; lng /= grp.length;
      var rKm = Math.min(0.1 + 0.03 * (grp.length - 2), 0.3), cos = Math.cos(lat * Math.PI / 180);
      grp.forEach(function (k, n) {
        var a = 2 * Math.PI * n / grp.length;
        pts[k][1] = +(lat + (rKm / 111) * Math.sin(a)).toFixed(5);
        pts[k][2] = +(lng + (rKm / (111 * cos)) * Math.cos(a)).toFixed(5);
      });
    }
  });
})();
