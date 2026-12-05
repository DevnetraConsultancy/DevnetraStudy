(function () {
'use strict';
var $ = function (s, r) { return (r || document).querySelector(s); };
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
var store = {
  get: function (k, d) { try { var v = localStorage.getItem('geo.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem('geo.' + k, JSON.stringify(v)); } catch (e) {} }
};
var shuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

// Subjects → groups (sidebar headings). Each group: [key, Bengali title, English subtitle, subject]
var SUBJECTS = [
  ['geo', 'ভূগোল', 'Geography'],
  ['ir', 'বিশ্ব অ্যাটলাস ও আন্তর্জাতিক সম্পর্ক', 'World Atlas & International Relations'],
  ['his', 'ইতিহাস', 'History'],
  ['cul', 'শিল্প ও সংস্কৃতি', 'Art & Culture'],
  ['bk', 'বই, লেখক ও দর্শন', 'Books, Authors & Philosophy'],
  ['mix', 'মেগা চ্যালেঞ্জ', 'Mixed Challenge']
];
var GROUPS = [
  ['in-phy', 'ভারত · প্রাকৃতিক ভূগোল', 'India — Physical', 'geo'],
  ['in-env', 'ভারত · পরিবেশ ও জীববৈচিত্র্য', 'India — Environment & Ecology', 'geo'],
  ['in-eco', 'ভারত · অর্থনৈতিক ভূগোল', 'India — Economic Geography', 'geo'],
  ['in-trans', 'ভারত · পরিবহন, পরিকাঠামো ও প্রতিষ্ঠান', 'India — Transport & Institutions', 'geo'],
  ['in-census', 'ভারত · জনগণনা মানচিত্র (Census 2011)', 'India — Census Maps', 'geo'],
  ['in-hum', 'ভারত · রাজ্য, শহর, সীমান্ত ও মানুষ', 'India — States, Cities, Borders & People', 'geo'],
  ['w-phy', 'বিশ্ব · প্রাকৃতিক ভূগোল', 'World — Physical', 'geo'],
  ['w-oce', 'বিশ্ব · মহাসাগর, প্রণালী ও উপসাগর', 'World — Oceans, Straits & Gulfs', 'geo'],
  ['w-econ', 'বিশ্ব · অর্থনৈতিক ও মানব ভূগোল', 'World — Economic & Human Geography', 'geo'],
  ['w-pol', 'দেশ, রাজধানী ও শহর', 'Countries, Capitals & Cities', 'ir'],
  ['ir-india', 'ভারতের কূটনৈতিক মানচিত্র', 'India\'s Diplomatic Map', 'ir'],
  ['ir-groups', 'আন্তর্জাতিক গোষ্ঠী ও জোট', 'Groupings & Alliances', 'ir'],
  ['ir-world', 'সংস্থা, কৌশলগত অঞ্চল ও খবরের জায়গা', 'Organisations, Strategic Regions & Places in News', 'ir'],
  ['ir-un', 'জাতিসংঘ (UN) ব্যবস্থা', 'United Nations System', 'ir'],
  ['gk-map', 'স্ট্যাটিক জিকে · মানুষ, পুরস্কার, আবিষ্কার ও প্রথম', 'Static GK — People, Awards, Science & Firsts', 'ir'],
  ['his-maps', 'সাম্রাজ্যের মানচিত্র (কালানুক্রমিক)', 'Empire Maps through Time', 'his'],
  ['his-pre', 'প্রাগৈতিহাসিক ও প্রাচীন ভারত', 'Prehistoric & Ancient India', 'his'],
  ['his-med', 'মধ্যযুগের ভারত', 'Medieval India', 'his'],
  ['his-mod', 'আধুনিক ভারত', 'Modern India', 'his'],
  ['his-world', 'এশিয়া ও বিশ্ব ইতিহাস', 'Asia & World History', 'his'],
  ['cul-arch', 'স্থাপত্য, ঐতিহ্য ও তীর্থ', 'Architecture, Heritage & Pilgrimage', 'cul'],
  ['cul-arts', 'নৃত্য, চিত্রকলা, কারুশিল্প ও উৎসব', 'Performing & Visual Arts, Crafts, Festivals', 'cul'],
  ['bk-dar', 'ভারতীয় দর্শন (ষড়দর্শন ও নাস্তিক মত)', 'Indian Philosophy — Darshanas', 'bk'],
  ['bk-in', 'প্রাচীন ও মধ্যযুগের ভারতীয় গ্রন্থ', 'Ancient & Medieval Indian Texts', 'bk'],
  ['bk-mod', 'আধুনিক ভারতের চিন্তাবিদ ও সাহিত্য', 'Modern Indian Thinkers & Literature', 'bk'],
  ['bk-w', 'বিশ্বের দর্শন, রাষ্ট্রচিন্তা ও বিজ্ঞান', 'World Philosophy, Political Thought & Science', 'bk'],
  ['mix', 'সব বিষয় মিশিয়ে', 'Mixed Challenge', 'mix']
];
// existing world-human pages → their subject homes
var REGROUP = { 'w-stadiums': 'w-pol', 'w-countries': 'w-pol', 'w-capitals': 'w-pol', 'w-rivercities': 'w-pol', 'w-news': 'ir-world', 'w-orgs': 'ir-world' };
GEO.pages.forEach(function (p) { if (REGROUP[p.id]) p.group = REGROUP[p.id]; else if (p.group === 'w-hum') p.group = 'w-econ'; });
var BASES = {
  physical: ['Physical (প্রাকৃতিক)', 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 8, attribution: 'Tiles © Esri, US National Park Service' }],
  relief: ['Relief (ভূমিরূপ)', 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 11, attribution: 'Tiles © Esri' }],
  sat: ['Satellite (উপগ্রহ)', 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 17, attribution: 'Tiles © Esri, Maxar, Earthstar Geographics' }],
  light: ['Light (হালকা)', 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 16, attribution: 'Tiles © Esri, HERE, Garmin' }],
  dark: ['Dark (গাঢ়)', 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 16, attribution: 'Tiles © Esri, HERE, Garmin' }],
  offline: ['Offline (ইন্টারনেট ছাড়া)', null, {}]
};
var LABELS = 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}';
var REMOTE = GEO.REMOTE || {};
var BG = {
  'in-rivercities': 'in-rivers', 'in-dams': 'in-rivers', 'in-falls': 'in-rivers', 'in-sources': 'in-rivers',
  'w-rivercities': 'w-rivers', 'w-falls': 'w-rivers', 'w-dams': 'w-rivers',
  'sec-in-phy': 'in-rivers', 'sec-w-phy': 'w-rivers'
};

var map, baseL, labelL, layerG, tmpG, bgG, stG, flowG, rvBar, namesEl, panel = $('#panel');
var cur = null, mode = 'study', sel = null, hidden = {}, showNames = store.get('showNames', true), Q = null, lastQ = null, qCount = 10, tick = null, autoT = null;
var rvFlow = store.get('rvFlow', true), rvArrows = store.get('rvArrows', true);
var isRiverPage = function (p) { return !!(p && GEO.RIVER_NET && GEO.RIVER_NET[p.id]); };
var sfxOn = store.get('sfx', true), audioCtx = null, homeSubjFilter = 'all';

function playTone(kind, streak) {
  if (!sfxOn) return;
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    var now = audioCtx.currentTime;
    var note = function (freq, start, dur, type, vol) {
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, now + start);
      g.gain.setValueAtTime(0.0001, now + start);
      g.gain.exponentialRampToValueAtTime(vol || 0.08, now + start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(now + start); o.stop(now + start + dur + 0.02);
    };
    if (kind === 'ok') {
      var lift = Math.min(8, Math.max(0, (streak || 1) - 1)) * 28;
      note(523.25 + lift, 0, 0.14, 'triangle', 0.08);
      note(659.25 + lift, 0.07, 0.18, 'triangle', 0.08);
      if (streak >= 3) note(783.99 + lift, 0.14, 0.22, 'sine', 0.07);
    } else if (kind === 'no') {
      note(240, 0, 0.14, 'sawtooth', 0.045);
      note(185, 0.09, 0.18, 'sawtooth', 0.04);
    } else if (kind === 'win') {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { note(f, i * 0.08, 0.28, 'triangle', 0.085); });
    } else if (kind === 'tap') {
      note(440, 0, 0.06, 'sine', 0.03);
    }
  } catch (e) {}
}
function confettiBurst() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var box = document.createElement('div'); box.className = 'geo-confetti';
  var cols = ['#0f766e', '#14b8a6', '#f59e0b', '#ec4899', '#3b82f6', '#22c55e', '#f97316'];
  for (var i = 0; i < 34; i++) {
    var s = document.createElement('i');
    s.style.left = (10 + Math.random() * 80).toFixed(1) + '%';
    s.style.background = cols[i % cols.length];
    s.style.animationDelay = (Math.random() * 0.35).toFixed(2) + 's';
    s.style.animationDuration = (1.35 + Math.random() * 0.9).toFixed(2) + 's';
    s.style.setProperty('--dx', ((Math.random() - 0.5) * 180).toFixed(0) + 'px');
    s.style.setProperty('--rot', ((Math.random() - 0.5) * 720).toFixed(0) + 'deg');
    box.appendChild(s);
  }
  document.body.appendChild(box);
  setTimeout(function () { box.remove(); }, 2500);
}
var ATLAS_RANKS = [
  [0, 'Novice Explorer', 'নতুন অভিযাত্রী'],
  [25, 'Map Scout', 'ম্যাপ স্কাউট'],
  [100, 'Cartographer', 'মানচিত্রকার'],
  [300, 'Atlas Scholar', 'অ্যাটলাস স্কলার'],
  [800, 'UPSC Pathfinder', 'পাথফাইন্ডার'],
  [2000, 'Grand Geographer', 'গ্র্যান্ড জিওগ্রাফার'],
  [5000, 'All-India Atlas Master', 'অ্যাটলাস মাস্টার']
];
function rankOf(cleared) {
  var curR = ATLAS_RANKS[0], nextR = ATLAS_RANKS[1];
  for (var i = 0; i < ATLAS_RANKS.length; i++) {
    if (cleared >= ATLAS_RANKS[i][0]) { curR = ATLAS_RANKS[i]; nextR = ATLAS_RANKS[i + 1] || null; }
  }
  return { name: curR[1], bn: curR[2], min: curR[0], next: nextR };
}
var DAILY_TARGET = 15;
function dailyProg() {
  var t = geoDay(0), d = store.get('daily', { day: '', n: 0 });
  var n = d.day === t ? (d.n || 0) : 0;
  return { n: n, target: DAILY_TARGET, pct: Math.min(100, Math.round((n / DAILY_TARGET) * 100)), done: n >= DAILY_TARGET };
}
function bumpDaily() {
  var t = geoDay(0), d = store.get('daily', { day: '', n: 0 });
  var n = d.day === t ? (d.n || 0) + 1 : 1;
  store.set('daily', { day: t, n: n });
}

function segLen(c) {
  var L = 0;
  for (var i = 1; i < c.length; i++) L += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
  return L;
}
function orientRiverSegs(segs, mouthPt) {
  if (!segs || !segs.length || !mouthPt) return segs;
  var n = segs.length, pts = [], i, j, d;
  for (i = 0; i < n; i++) { pts.push(segs[i][0], segs[i][segs[i].length - 1]); }
  var N = 2 * n, M = N, adj = [];
  for (i = 0; i <= N; i++) adj.push([]);
  for (i = 0; i < n; i++) {
    var w = Math.max(0.01, segLen(segs[i]));
    adj[2 * i].push([2 * i + 1, w]); adj[2 * i + 1].push([2 * i, w]);
  }
  for (i = 0; i < N; i++) {
    var si = i >> 1, bestJ = -1, bestD = Infinity;
    for (j = 0; j < N; j++) {
      if ((j >> 1) === si) continue;
      d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
      if (d < 1.2) adj[i].push([j, d * 5 + 0.005]);
      if (d < bestD) { bestD = d; bestJ = j; }
    }
    if (bestJ >= 0 && bestD >= 1.2) { adj[i].push([bestJ, bestD * 6]); adj[bestJ].push([i, bestD * 6]); }
  }
  var minMD = Infinity, bestM = 0;
  for (i = 0; i < N; i++) {
    d = Math.hypot(pts[i][0] - mouthPt[0], pts[i][1] - mouthPt[1]);
    if (d < minMD) { minMD = d; bestM = i; }
  }
  for (i = 0; i < N; i++) {
    d = Math.hypot(pts[i][0] - mouthPt[0], pts[i][1] - mouthPt[1]);
    if (i === bestM || d <= minMD + 0.6) adj[M].push([i, d * 4]);
  }
  var dist = [], vis = [];
  for (i = 0; i <= N; i++) { dist.push(Infinity); vis.push(false); }
  dist[M] = 0;
  for (var iter = 0; iter <= N; iter++) {
    var u = -1, bd = Infinity;
    for (i = 0; i <= N; i++) if (!vis[i] && dist[i] < bd) { bd = dist[i]; u = i; }
    if (u < 0) break;
    vis[u] = true;
    for (i = 0; i < adj[u].length; i++) {
      var e = adj[u][i];
      if (dist[u] + e[1] < dist[e[0]]) dist[e[0]] = dist[u] + e[1];
    }
  }
  return segs.map(function (c, idx) { return dist[2 * idx] < dist[2 * idx + 1] ? c.slice().reverse() : c; });
}

/* ---------------- data prep ---------------- */
function setAnchor(it) {
  var rn = it.p && GEO.RIVER_NET && GEO.RIVER_NET[it.p.id] && GEO.RIVER_NET[it.p.id][it.n] || null;
  if (rn) it.rn = rn;
  if (it.k === 'pt') it.a = L.latLng(it.lat, it.lng);
  else if (it.k === 'line') {
    if (rn && rn.mouth && !it._ori) { it.c = orientRiverSegs(it.c, rn.mouth); it._ori = true; }
    if (rn && rn.anchor) { it.a = L.latLng(rn.anchor[0], rn.anchor[1]); return; }
    var best = it.c[0]; it.c.forEach(function (s) { if (s.length > best.length) best = s; }); var m = best[best.length >> 1]; it.a = L.latLng(m[0], m[1]);
  } else {
    var lp = it.p && it.p.remote && it.p.remote.src === 'states' && LPOS[SHORT[it.n] || it.n];
    if (lp) { it.a = L.latLng(lp[0], lp[1]); return; }
    var c = polyCenter(it.geo); it.a = L.latLng(c[0], c[1]);
  }
}
function polyCenter(g) {
  var best = [0, 0], ba = -1, polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  polys.forEach(function (P) {
    var r = P[0], a = 0, cx = 0, cy = 0;
    for (var i = 0, j = r.length - 1; i < r.length; j = i++) { var f = r[j][0] * r[i][1] - r[i][0] * r[j][1]; a += f; cx += (r[j][0] + r[i][0]) * f; cy += (r[j][1] + r[i][1]) * f; }
    a /= 2; if (Math.abs(a) > ba && a !== 0) { ba = Math.abs(a); best = [cy / (6 * a), cx / (6 * a)]; }
  });
  return best;
}
function norm(p) {
  if (p.items) return;
  p.items = [];
  var R = regRec(p);
  p.pts.forEach(function (a, i) { if (typeof a[1] === 'number' && typeof a[2] === 'number') p.items.push({ k: 'pt', n: a[0], lat: a[1], lng: a[2], s: a[3] || '', d: a[4] || '', t: a[5] || '', dt: a[6] && typeof a[6] === 'object' ? a[6] : null, rk: R && R.pts ? tokKeys(R.pts[i]) : null }); });
  p.lines.forEach(function (a, i) { if (a[1] && a[1].length > 1) p.items.push({ k: 'line', n: a[0], c: [a[1]], s: a[2] || '', d: a[3] || '', t: a[4] || '', rk: R && R.lines ? tokKeys(R.lines[i]) : null }); });
  finish(p);
}
/* ---------------- regions: which state / country / continent / ocean each item is in ----------------
   Precomputed by scripts/regions.js into data/regions.js (point-in-polygon on the bundled boundaries).
   Keys: s:WB state · n:Pakistan country · c:AS continent · x:AS continent outside India · o:PA ocean · z:E zonal council */
var RG = GEO.REGIONS || null, RGC = {}, scope = '', CORD = ['AS', 'AF', 'EU', 'NA', 'SA', 'OC', 'AN'], ZORD = ['N', 'C', 'E', 'W', 'S', 'NE', 'I'];
function regRec(p) {   // this page's token lists, or null if the page has none / regions.js is out of date
  if (!RG || !RG.p[p.id]) return null;
  if (RGC[p.id] !== undefined) return RGC[p.id];
  var r = RG.p[p.id], n = [p.pts.length, p.lines.length, p.remote && p.remote.list ? p.remote.list.length : 0];
  if (r.n[0] !== n[0] || r.n[1] !== n[1] || r.n[2] !== n[2]) { console.warn('[GeoOnline] data/regions.js is out of date for', p.id, '— run: node scripts/regions.js'); return (RGC[p.id] = null); }
  return (RGC[p.id] = { pts: r.pts ? r.pts.split(' ') : null, lines: r.lines ? r.lines.split(' ') : null, list: r.list ? r.list.split(' ') : null });
}
function addCountry(out, nm, cc) { out.push('n:' + nm, 'c:' + cc); if (nm !== 'India') out.push('x:' + cc); }
function tokKeys(s) {
  if (!s || s === '-') return null;
  var out = [];
  s.split('+').forEach(function (t) {
    if (t.charAt(0) === '~') out.push('o:' + t.slice(1));
    else if (/^[A-Z]{2}$/.test(t)) out.push('s:' + t, 'n:India', 'c:AS');
    else if (RG.countries[+t]) addCountry(out, RG.countries[+t][0], RG.countries[+t][1]);
  });
  return out.filter(function (k, i) { return out.indexOf(k) === i; });
}
function countryKeys(nm, contName) {   // polygon pages (countries, groupings): by country name
  if (!RG) return null;
  var out = [];
  RG.countries.forEach(function (c) { if (c[0] === nm) addCountry(out, c[0], c[1]); });
  if (!out.length && RG.dots && RG.dots[nm]) return tokKeys(RG.dots[nm]);
  if (!out.length) { var cc = RG.cfix[nm] || Object.keys(RG.cont).filter(function (k) { return RG.cont[k] === contName; })[0]; if (cc) addCountry(out, nm, cc); }
  return out.length ? out.filter(function (k, i) { return out.indexOf(k) === i; }) : null;
}
function zoneKeys(k) { var c = RG && RG.stkey[k]; return c && RG.zone[c] ? ['z:' + RG.zone[c]] : null; }
function finish(p) { p.items.forEach(function (it, i) { it.i = i; it.p = p; setAnchor(it); }); }
function exactPct(done, total) {
  if (!total || done <= 0) return 0;
  if (done >= total) return 100;
  return Math.min(99, Math.floor((done / total) * 100));
}
function fmtPct(done, total) {
  if (!total || done <= 0) return '0%';
  if (done >= total) return '100%';
  var whole = Math.floor((done / total) * 100);
  if (whole >= 1) return Math.min(99, whole) + '%';
  var dec = Math.max(0.1, Math.floor((done / total) * 1000) / 10);
  return dec + '%';
}
function barPct(done, total) {
  if (!total || done <= 0) return 0;
  if (done >= total) return 100;
  return Math.min(99.5, (done / total) * 100);
}
function isItemCleared(r) {
  if (!r) return false;
  if (r.length >= 3) return r[2] === 1;
  return r[0] > 0 && r[1] === 0;
}
function isSyllabusItem(p, it) {
  return !(p && p.hideTypes && p.hideTypes.indexOf(it.t) >= 0);
}
function groupingNames(gKey) {
  var GR = (GEO.GROUPINGS || {})[gKey] || {}, seen = {}, out = [];
  ['members', 'observers', 'partners', 'applicants'].forEach(function (k) {
    (GR[k] || []).forEach(function (n) { if (!seen[n]) { seen[n] = 1; out.push(n); } });
  });
  return out;
}
function pageTotal(p) {
  if (!p) return 0;
  if (p.items && (!p.remote || p.built)) {
    if (!p.hideTypes) return p.items.length;
    var n = 0; p.items.forEach(function (it) { if (isSyllabusItem(p, it)) n++; }); return n;
  }
  if (p.remote) {
    if (p.remote.src === 'grouping') return groupingNames(p.remote.g).length + p.pts.length + p.lines.length;
    return (p.remote.n || (p.remote.list ? p.remote.list.length : 0)) + p.pts.length + p.lines.length;
  }
  return p.pts.length + p.lines.length;
}
function pageCleared(p, statAll) {
  if (!p) return 0;
  var all = statAll || store.get('stat', {});
  var tot = pageTotal(p);
  if (!tot) return 0;
  var c = 0;
  if (p._srcMap) {
    var srcItems = p.items || p.pts;
    srcItems.forEach(function (x) {
      var nm = p.items ? x.n : x[0];
      var sid = p._srcMap[nm];
      if (sid && all[sid] && isItemCleared(all[sid][nm])) c++;
    });
    return Math.min(c, tot);
  }
  var m = all[p.id];
  if (!m) return 0;
  if (p.items && (!p.remote || p.built)) {
    p.items.forEach(function (it) { if (isSyllabusItem(p, it) && isItemCleared(m[it.n])) c++; });
    return Math.min(c, tot);
  }
  if (!p.remote) {
    p.pts.forEach(function (a) { if (isItemCleared(m[a[0]])) c++; });
    p.lines.forEach(function (a) { if (isItemCleared(m[a[0]])) c++; });
    return Math.min(c, tot);
  }
  if (p.remote.src === 'rivers') {
    p.pts.forEach(function (a) { if (isItemCleared(m[a[0]])) c++; });
    p.lines.forEach(function (a) { if (isItemCleared(m[a[0]])) c++; });
    (p.remote.list || []).forEach(function (r) { if (isItemCleared(m[r[1]])) c++; });
    return Math.min(c, tot);
  }
  if (p.remote.src === 'states' && p.remote.info) {
    var seenSt = {};
    Object.keys(p.remote.info).forEach(function (k) {
      var nm = p.remote.info[k][0];
      if (!seenSt[nm]) { seenSt[nm] = 1; if (isItemCleared(m[nm])) c++; }
    });
    return Math.min(c, tot);
  }
  if (p.remote.src === 'grouping') {
    var seenG = {};
    groupingNames(p.remote.g).forEach(function (nm) { if (!seenG[nm]) { seenG[nm] = 1; if (isItemCleared(m[nm])) c++; } });
    p.pts.forEach(function (a) { if (!seenG[a[0]]) { seenG[a[0]] = 1; if (isItemCleared(m[a[0]])) c++; } });
    p.lines.forEach(function (a) { if (!seenG[a[0]]) { seenG[a[0]] = 1; if (isItemCleared(m[a[0]])) c++; } });
    return Math.min(c, tot);
  }
  Object.keys(m).forEach(function (k) { if (isItemCleared(m[k])) c++; });
  return Math.min(c, tot);
}
function pageProg(p, statAll) {
  var total = pageTotal(p), cleared = pageCleared(p, statAll);
  return {
    cleared: cleared,
    total: total,
    pct: exactPct(cleared, total),
    pctLabel: fmtPct(cleared, total),
    bar: barPct(cleared, total),
    done: total > 0 && cleared >= total
  };
}
function rollupPages(pages, statAll) {
  var cleared = 0, total = 0, doneCh = 0, totalCh = 0;
  pages.forEach(function (p) {
    var pr = pageProg(p, statAll);
    if (!pr.total) return;
    totalCh++;
    cleared += pr.cleared;
    total += pr.total;
    if (pr.done) doneCh++;
  });
  return {
    cleared: cleared,
    total: total,
    doneCh: doneCh,
    totalCh: totalCh,
    pct: exactPct(cleared, total),
    pctLabel: fmtPct(cleared, total),
    bar: barPct(cleared, total),
    done: total > 0 && cleared >= total
  };
}
function countOf(p) { return pageTotal(p) || ''; }

var cache = {};
function loadLocal(key) {   // bundled copy in data/geo/<key>.js (works offline and from file://)
  return new Promise(function (res, rej) {
    if (GEO.LOCAL && GEO.LOCAL[key]) return res(GEO.LOCAL[key]);
    var s = document.createElement('script'); s.src = 'data/geo/' + key + '.js';
    s.onload = function () { if (GEO.LOCAL && GEO.LOCAL[key]) res(GEO.LOCAL[key]); else rej(); };
    s.onerror = rej; document.head.appendChild(s);
  });
}
function loadRemote(key) {
  if (cache[key]) return cache[key];
  cache[key] = loadLocal(key).catch(function () {
    var urls = REMOTE[key] || [], i = 0;
    function next() {
      if (i >= urls.length) return Promise.reject(new Error('load ' + key));
      return fetch(urls[i++]).then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(next);
    }
    return next();
  });
  cache[key].catch(function () { delete cache[key]; });
  return cache[key];
}
var keyName = function (s) { return String(s || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z]/g, ''); };
function buildRemote(p) {
  if (p.built) return Promise.resolve();
  if (p._building) return p._building;
  var R = p.remote;
  p._building = loadRemote(R.key || R.src).then(function (data) {
    if (p.built) return;
    norm(p);
    if (R.src === 'rivers') {
      var idx = {}, idxN = {}, nk = function (s) { return String(s).toLowerCase().replace(/\s+/g, ' ').trim(); };
      data.features.forEach(function (f) {
        if (!f.geometry) return; var pr = f.properties || {};
        if (pr.name) { var k0 = nk(pr.name); (idxN[k0] = idxN[k0] || []).push(f); }
        [pr.name, pr.name_en].forEach(function (nm) { if (!nm) return; nm = nk(nm); (idx[nm] = idx[nm] || []).indexOf(f) < 0 && idx[nm].push(f); });
      });
      var RR = regRec(p);
      R.list.forEach(function (r, ri) {
        var segs = [], seen = [], B = r[5] || R.bbox;
        r[0].toLowerCase().split('|').forEach(function (a) {
          var src = a.charAt(0) === '=' ? idxN[a.slice(1)] : idx[a];
          (src || []).forEach(function (f) {
            if (seen.indexOf(f) >= 0) return; seen.push(f);
            var g = f.geometry, ls = g.type === 'LineString' ? [g.coordinates] : g.coordinates;
            ls.forEach(function (l) {
              if (!l || l.length < 2) return;
              var c = l.map(function (x) { return [x[1], x[0]]; }), m = c[c.length >> 1];
              if (B && (m[0] < B[0] || m[0] > B[2] || m[1] < B[1] || m[1] > B[3])) return;
              segs.push(c);
            });
          });
        });
        if (segs.length) p.items.push({ k: 'line', n: r[1], c: segs, s: r[2] || '', d: r[3] || '', t: r[4] || '', rk: RR && RR.list ? tokKeys(RR.list[ri]) : null });
        else console.warn('[GeoOnline] river not in dataset:', r[0]);
      });
    } else if (R.src === 'states') {
      var G = groupStates(data, R);
      var SF = GEO.STATEFACTS || {}, fmt = function (n) { return Number(n).toLocaleString('en-IN'); };
      var CE = GEO.CENSUS, M = R.metric && CE ? CE.metrics[R.metric] : null, rankOf = {};
      if (M) { Object.keys(CE.states).sort(function (a, b) { return CE.states[b][R.metric] - CE.states[a][R.metric]; }).forEach(function (k, i) { rankOf[k] = i + 1; }); }
      G.order.forEach(function (k) {
        var info = R.info[k], f = SF[k], x = null;
        if (M) {
          var v = CE.states[k] ? CE.states[k][R.metric] : null, cls = 'na';
          if (v != null) { cls = 'c0'; M.bins.forEach(function (b, i) { if (v >= b) cls = 'c' + (i + 1); }); }
          var vs = v == null ? 'n/a' : (R.metric === 'pop' ? fmt(v) : fmt(v) + (M.unit === '%' ? '%' : M.unit === '/km²' ? ' /km²' : ''));
          p.items.push({ k: 'poly', geo: { type: 'MultiPolygon', coordinates: G.grp[k].polys }, n: info ? info[0] : G.grp[k].raw, s: M.label + ': ' + vs,
            d: v == null ? '' : 'Rank ' + rankOf[k] + ' of ' + Object.keys(CE.states).length + ' · India: ' + fmt(CE.india[R.metric]) + (R.metric === 'pop' ? '' : M.unit === '%' ? '%' : M.unit === '/km²' ? ' /km²' : '') + ' (Census 2011)', t: cls, rk: zoneKeys(k) });
          return;
        }
        if (f) {
          x = ['Area: ' + fmt(f.area) + ' km² — rank ' + f.areaRank + ' among ' + (f.rankAmong === 'UTs' ? '8 UTs' : '28 states')];
          if (f.coastKm) x.push('Coastline: ' + fmt(f.coastKm) + ' km (2024 re-measurement)');
          if (f.intl && f.intl.length) x.push('Borders: ' + f.intl.map(function (b) { return b.country + (b.km ? ' (' + fmt(b.km) + ' km)' : ''); }).join(', '));
          if (f.neighbours && f.neighbours.length) x.push('Neighbouring states/UTs (' + f.neighbours.length + '): ' + f.neighbours.join(', '));
          var lines = []; if (f.tropic) lines.push('Tropic of Cancer passes'); if (f.meridian) lines.push('82.5°E Standard Meridian passes'); if (lines.length) x.push('Reference lines: ' + lines.join(' · '));
          if (f.formed) x.push('Formed: ' + f.formed);
          if (f.day) x.push('State day: ' + f.day);
          if (f.lang) x.push('Official language: ' + f.lang);
          if (f.hc) x.push('High Court: ' + f.hc);
          var sym = [['Animal', f.animal], ['Bird', f.bird], ['Flower', f.flower], ['Tree', f.tree]].filter(function (q) { return q[1]; });
          if (sym.length) x.push('State symbols — ' + sym.map(function (q) { return q[0] + ': ' + q[1]; }).join(' · '));
        }
        p.items.push({ k: 'poly', geo: { type: 'MultiPolygon', coordinates: G.grp[k].polys }, n: info ? info[0] : G.grp[k].raw, s: info ? 'Capital: ' + info[1] : '', d: info ? info[2] : '', x: x, t: info ? info[3] : '', rk: zoneKeys(k) });
      });
    } else if (R.src === 'grouping') {   // member countries of a grouping, coloured by status
      var GR = (GEO.GROUPINGS || {})[R.g] || {}, status = {}, notes = GR.notes || {};
      ['members', 'observers', 'partners', 'applicants'].forEach(function (k) { (GR[k] || []).forEach(function (n) { status[n] = k; }); });
      var found = {};
      data.features.forEach(function (f) {
        var pr = f.properties || {}, nm = pr.NAME || pr.name; if (!f.geometry || !status[nm] || found[nm]) return; found[nm] = 1;
        p.items.push({ k: 'poly', geo: f.geometry, n: nm, s: { members: 'Member', observers: 'Observer', partners: 'Partner / dialogue partner', applicants: 'Applicant / invited' }[status[nm]], d: notes[nm] || '', t: status[nm], rk: countryKeys(nm, pr.CONTINENT || pr.continent) });
      });
      var DOTS = GR.dots || {};
      Object.keys(status).forEach(function (n) {
        if (found[n]) return;
        if (DOTS[n]) p.items.push({ k: 'pt', n: n, lat: DOTS[n][0], lng: DOTS[n][1], s: { members: 'Member', observers: 'Observer', partners: 'Partner / dialogue partner', applicants: 'Applicant / invited' }[status[n]] + ' · small state (dot)', d: notes[n] || '', t: status[n], rk: countryKeys(n) });
        else console.warn('[GeoOnline] grouping country not on map:', R.g, n);
      });
    } else if (R.src === 'theme') {   // thematic area maps: merge polygons with the same name into one item
      var byName = {}, order = [];
      data.features.forEach(function (f) {
        if (!f.geometry) return; var pr = f.properties || {}, nm = pr.name || pr.cls;
        var polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
        if (!byName[nm]) { byName[nm] = { n: nm, t: pr.cls, d: pr.note || '', polys: [] }; order.push(nm); }
        byName[nm].polys = byName[nm].polys.concat(polys);
      });
      order.forEach(function (nm) { var b = byName[nm]; p.items.push({ k: 'poly', geo: { type: 'MultiPolygon', coordinates: b.polys }, n: b.n, s: p.types && p.types[b.t] ? p.types[b.t][0] : '', d: b.d, t: b.t }); });
    } else if (R.src === 'hist') {
      var PAL = ['#e4572e', '#2e86ab', '#7b2cbf', '#2a9d8f', '#f2a541', '#c2185b', '#5c6bc0', '#43a047', '#8d6e63', '#00838f', '#d81b60', '#6d4c41', '#1e88e5', '#fb8c00', '#3949ab', '#7cb342'];
      var generic = /\b(kingdoms|states|tribes|chiefdoms|cultures|culture|nomads|farmers|people|peoples|pastoralists|clans|principalities|societies)\b|^\?$|^minor|city-states/i;
      data.features.forEach(function (f, i) {
        var pr = f.properties, nm = pr.NAME, c = polyCenter(f.geometry), lat = c[0], lng = c[1];
        var isSA = lat >= 5 && lat <= 37 && ((lng >= 60 && lng <= 92.5 && !(lat > 31 && lng > 79)) || (lng > 92.5 && lng <= 97.5 && lat > 23.5));
        var t = generic.test(nm) ? 'minor' : isSA ? 'sa' : (lng < 60 && lat < 43) ? 'wa' : (lat >= 30 && lng < 105) ? 'ca' : 'ea';
        var note = R.notes[R.year + '|' + nm] || R.notes[nm] || '';
        var sub = pr.SUBJECTO && pr.SUBJECTO !== nm ? 'Under: ' + pr.SUBJECTO : '';
        var h = 0; for (var k = 0; k < nm.length; k++) h = (h * 31 + nm.charCodeAt(k)) >>> 0;
        p.items.push({ k: 'poly', geo: f.geometry, n: nm, s: [p.title.split(' — ')[0], sub].filter(Boolean).join(' · '), d: note, t: t, col: t === 'minor' ? '#bdbdbd' : PAL[h % PAL.length] });
      });
      // same-named polygons (e.g. "Hindu kingdoms" ×3) → keep names unique for the quiz
      var cnt = {}; p.items.forEach(function (it) { cnt[it.n] = (cnt[it.n] || 0) + 1; });
      var seenN = {}; p.items.forEach(function (it) { if (cnt[it.n] > 1) { seenN[it.n] = (seenN[it.n] || 0) + 1; it.n += ' (' + seenN[it.n] + ')'; } });
    } else if (R.src === 'countries') {
      var india = null;
      data.features.forEach(function (f) {
        if (!f.geometry) return; var pr = f.properties || {};
        var nm = pr.NAME || pr.name || pr.ADMIN || pr.admin, ct = pr.CONTINENT || pr.continent || '', ty = pr.TYPE || pr.type || 'Country';
        if (!nm || nm === 'Antarctica' || !/country/i.test(ty)) return;
        var bb = [999, 999, -999, -999];
        (function walk(c) { if (typeof c[0] === 'number') { bb[0] = Math.min(bb[0], c[0]); bb[1] = Math.min(bb[1], c[1]); bb[2] = Math.max(bb[2], c[0]); bb[3] = Math.max(bb[3], c[1]); } else c.forEach(walk); })(f.geometry.coordinates);
        if ((bb[2] - bb[0]) * (bb[3] - bb[1]) < 0.3) return;
        var pop = pr.POP_EST ? ' · Pop. ~' + (pr.POP_EST / 1e6).toFixed(pr.POP_EST < 1e7 ? 1 : 0) + ' million' : '';
        var it = { k: 'poly', geo: f.geometry, n: nm, s: pr.SUBREGION || pr.subregion || ct, d: (pr.NAME_LONG && pr.NAME_LONG !== nm ? pr.NAME_LONG : nm) + pop, t: keyName(ct), rk: countryKeys(nm, ct) }, cf = (GEO.COUNTRYFACTS || {})[nm];
        if (cf) {   // static-GK card: capital, currency, parliament, language, land neighbours
          it.x = [];
          if (cf.cap) it.x.push('Capital: ' + cf.cap);
          if (cf.cur) it.x.push('Currency: ' + cf.cur);
          if (cf.leg) it.x.push('Parliament: ' + cf.leg);
          if (cf.lang) it.x.push('Official language: ' + cf.lang);
          if (cf.nb && cf.nb.length) it.x.push('Land neighbours (' + cf.nb.length + '): ' + cf.nb.join(', '));
          if (cf.note) it.x.push('Note: ' + cf.note);
        }
        if (nm === 'India') india = it; else p.items.push(it);
      });
      if (india) {
        p.items.push(india); finish(p);
        return loadRemote('states').then(function (s) {
          var G = groupStates(s, { alias: {} }), polys = []; G.order.forEach(function (k) { polys = polys.concat(G.grp[k].polys); });
          if (polys.length) { india.geo = { type: 'MultiPolygon', coordinates: polys }; india.d += ' · boundary as per Survey of India map'; india.a = L.latLng(22.5, 79); }
          p.built = true; p._building = null;
        }).catch(function () { p.built = true; p._building = null; });
      }
    }
    finish(p); p.built = true; p._building = null;
  }).catch(function (err) { p._building = null; throw err; });
  return p._building;
}
function groupStates(data, R) {
  var grp = {}, order = [];
  data.features.forEach(function (f) {
    if (!f.geometry) return; var pr = f.properties || {};
    var raw = pr.st_nm || pr.ST_NM || pr.NAME_1 || pr.name || pr.NAME || pr.State_Name || pr.STATE || pr.state || '';
    var k = keyName(raw); k = (R.alias && R.alias[k]) || k;
    if (!grp[k]) { grp[k] = { raw: raw, polys: [] }; order.push(k); }
    grp[k].polys = grp[k].polys.concat(f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates);
  });
  return { grp: grp, order: order };
}

/* ---------------- map ---------------- */
function initMap() {
  map = L.map('map', { zoomControl: false, worldCopyJump: true, minZoom: 2, maxZoom: 12, zoomSnap: 0.5, zoomDelta: 0.5 });
  map.attributionControl.addAttribution('Data: <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a>, <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>, <a href="https://github.com/datameet/maps" target="_blank" rel="noopener">DataMeet</a>');
  L.control.zoom({ position: 'bottomright' }).addTo(map);
  var ResetCtrl = L.Control.extend({
    options: { position: 'bottomright' },
    onAdd: function () {
      var wrap = L.DomUtil.create('div', 'leaflet-bar leaflet-control geo-reset-ctrl');
      var a = L.DomUtil.create('a', 'geo-reset-btn', wrap);
      a.href = '#'; a.title = 'ম্যাপ রিসেট করো (Reset View)'; a.setAttribute('aria-label', 'Reset map view');
      a.innerHTML = window.GEO_ICON ? window.GEO_ICON.svg('crosshair', 15) : '⌖';
      L.DomEvent.disableClickPropagation(wrap);
      L.DomEvent.on(a, 'click', function (e) { L.DomEvent.preventDefault(e); if (cur) { fit(); playTone('tap'); } });
      return wrap;
    }
  });
  new ResetCtrl().addTo(map);
  L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(map);
  map.createPane('bg').style.zIndex = 350; map.getPane('bg').style.pointerEvents = 'none';
  map.createPane('names').style.zIndex = 640; map.getPane('names').style.pointerEvents = 'none';
  map.createPane('lbl').style.zIndex = 300; map.getPane('lbl').style.pointerEvents = 'none';
  map.createPane('bnd').style.zIndex = 355; map.getPane('bnd').style.pointerEvents = 'none';
  map.createPane('refl').style.zIndex = 390; map.getPane('refl').style.pointerEvents = 'none';
  map.createPane('flow').style.zIndex = 435; map.getPane('flow').style.pointerEvents = 'none';
  namesEl = document.createElement('div'); namesEl.id = 'names'; map.getPane('names').appendChild(namesEl);
  refEl = document.createElement('div'); refEl.id = 'refl'; map.getPane('refl').appendChild(refEl);
  rvBar = document.createElement('div'); rvBar.id = 'rvbar'; rvBar.setAttribute('aria-label', 'River flow controls');
  document.getElementById('map').appendChild(rvBar);
  L.DomEvent.disableClickPropagation(rvBar); L.DomEvent.disableScrollPropagation(rvBar);
  rvBar.addEventListener('click', function (e) {
    var b = e.target.closest('[data-rv]'); if (!b) return;
    var a = b.dataset.rv;
    if (a === 'flow') { rvFlow = !rvFlow; store.set('rvFlow', rvFlow); renderRiverFlow(); }
    else if (a === 'arrows') { rvArrows = !rvArrows; store.set('rvArrows', rvArrows); renderRiverFlow(); }
    else if (a === 'clear') clearRiverSel();
  });
  bRend = L.canvas({ pane: 'bnd', padding: 0.3 }); inG = L.layerGroup().addTo(map); extG = L.layerGroup().addTo(map);
  stG = L.layerGroup().addTo(map); bgG = L.layerGroup().addTo(map); layerG = L.featureGroup().addTo(map); flowG = L.layerGroup().addTo(map); tmpG = L.layerGroup().addTo(map);
  map.createPane('offbase').style.zIndex = 210; map.getPane('offbase').style.pointerEvents = 'none';
  offRend = L.canvas({ pane: 'offbase', padding: 0.3 });
  if (navigator.onLine === false) setBase('offline', true); else setBase(store.get('base', 'physical'));
  map.on('zoomstart', function () { namesEl.style.opacity = 0; refEl.style.opacity = 0; });
  map.on('zoomend moveend viewreset', drawNames);
  map.on('zoomend viewreset', function () { if (isRiverPage(cur) && mode === 'study' && !printing) renderRiverFlow(); });
  map.on('click', onMapClick);
  map.setView([22.5, 82], 5);
  if (bst.esri) setLabels(true);
  var rszT = null, rszT2 = null;
  var syncMapSize = function () {
    if (!map || printing || document.body.classList.contains('home')) return;
    map.invalidateSize({ animate: false });
    drawNames();
    if (isRiverPage(cur) && mode === 'study') renderRiverFlow();
  };
  var onResize = function () {
    clearTimeout(rszT); clearTimeout(rszT2);
    rszT = setTimeout(syncMapSize, 60);
    rszT2 = setTimeout(syncMapSize, 260);
  };
  if (window.ResizeObserver) {
    new ResizeObserver(onResize).observe(document.getElementById('map'));
  }
  window.addEventListener('resize', onResize);
}
var offL = null, offRend = null, curBase = '';
function setBase(k, auto) {
  if (!BASES[k]) k = 'physical';
  if (baseL) { map.removeLayer(baseL); baseL = null; }
  if (offL) { map.removeLayer(offL); offL = null; }
  curBase = k;
  if (k === 'offline') {   // plain land/sea map drawn from the bundled country shapes — needs no internet
    loadRemote('countries').then(function (d) {
      if (curBase !== 'offline' || offL) return;
      offL = L.geoJSON(d, { pane: 'offbase', interactive: false, renderer: offRend || L.canvas({ pane: 'offbase' }), style: { color: '#cbbf9f', weight: 0.6, fillColor: '#f4eedc', fillOpacity: 1 } }).addTo(map);
    }).catch(function () {});
  } else {
    var ok = 0, bad = 0, lyr = L.tileLayer(BASES[k][1], Object.assign({ maxZoom: 12, crossOrigin: true }, BASES[k][2]));
    lyr.on('tileload', function () { ok++; });
    lyr.on('tileerror', function () { if (++bad >= 4 && !ok && baseL === lyr) setBase('offline', true); });   // no internet → fall back
    baseL = lyr.addTo(map); baseL.bringToBack();
  }
  document.body.classList.toggle('dark', k === 'dark' || k === 'sat');
  if (!auto) store.set('base', k);
  packSoon(k);
  $('#bsel').value = k;
}
function setLabels(on) {
  if (!!on === !!labelL) return;   // already in the wanted state: no tile reload
  if (labelL) { map.removeLayer(labelL); labelL = null; }
  if (on) labelL = L.tileLayer(LABELS, { pane: 'lbl', maxZoom: 12, maxNativeZoom: 13, crossOrigin: true }).addTo(map);
}
function fit() {
  var p = cur, b = p.view ? null : (p.world ? [[-52, -165], [72, 175]] : [[6.5, 67.5], [36.8, 97.8]]), sb = scope && p.items ? scopeBounds() : null;
  if (sb) map.fitBounds(sb.pad(0.12), { padding: [10, 10], maxZoom: p.world ? 5 : 8 });
  else if (p.view) map.setView([p.view[0], p.view[1]], p.view[2]); else map.fitBounds(b, { padding: [10, 10] });
}
var inScope = function (it) { return !scope || !!(it.rk && it.rk.indexOf(scope) >= 0); };
var visible = function (it) { return !hidden[it.t] && inScope(it); };
function scopeBounds() {   // the area a chosen state / continent covers on this page
  var b = [90, 180, -90, -180], add = function (la, ln) { if (la < b[0]) b[0] = la; if (ln < b[1]) b[1] = ln; if (la > b[2]) b[2] = la; if (ln > b[3]) b[3] = ln; };
  cur.items.forEach(function (it) {
    if (!visible(it)) return;
    if (it.k === 'pt') add(it.a.lat, it.a.lng);
    else if (it.k === 'line') it.c.forEach(function (s) { s.forEach(function (q) { add(q[0], q[1]); }); });
    else (function walk(c) { if (typeof c[0] === 'number') add(c[1], c[0]); else c.forEach(walk); })(it.geo.coordinates);
  });
  return b[0] > b[2] ? null : L.latLngBounds([b[0], b[1]], [b[2], b[3]]);
}
function scopeOpts() {   // regions that actually have items on this page (respecting the type chips), with counts & cleared progress
  var p = cur; if (!RG || !p || !p.items) return null;
  var cnt = {}, clr = {}, tot = 0, totClr = 0, statAll = store.get('stat', {});
  p.items.forEach(function (it) {
    if (hidden[it.t]) return;
    var ok = isSyllabusItem(p, it) && isItemCleared(itemStatOf(it, statAll));
    tot++; if (ok) totClr++;
    (it.rk || []).forEach(function (k) { cnt[k] = (cnt[k] || 0) + 1; if (ok) clr[k] = (clr[k] || 0) + 1; });
  });
  var keys = Object.keys(cnt), pick = function (pre) { return keys.filter(function (k) { return k.indexOf(pre) === 0; }); };
  var nm = function (k) { var t = k.charAt(0), c = k.slice(2); return t === 's' ? RG.states[c] : t === 'c' || t === 'x' ? RG.cont[c] : t === 'o' ? RG.oceans[c] : t === 'z' ? RG.zones[c] : c; };
  var byName = function (a, b) { return nm(a).localeCompare(nm(b)); }, byOrd = function (O) { return function (a, b) { return O.indexOf(a.slice(2)) - O.indexOf(b.slice(2)); }; };
  var G = [], abroad = pick('n:').filter(function (k) { return k !== 'n:India'; });
  if (pick('z:').length) G.push(['অঞ্চল (Zonal Council)', pick('z:').sort(byOrd(ZORD))]);
  else if (pick('o:').reduce(function (s, k) { return s + cnt[k]; }, 0) * 2 >= tot) G.push(['মহাসাগর', pick('o:').sort(byName)]);   // currents, trenches
  else if (!p.world) G.push(['রাজ্য / কেন্দ্রশাসিত অঞ্চল', pick('s:').sort(byName)], ['ভারতের বাইরে', abroad.length <= 10 ? abroad.sort(byName) : pick('x:').sort(byOrd(CORD))]);
  else {
    G.push(['মহাদেশ', pick('c:').sort(byOrd(CORD))], ['মহাসাগর', pick('o:').sort(byName)]);
    if ((cnt['n:India'] || 0) >= 8 && pick('s:').length >= 2) G.push(['ভারতের রাজ্য', pick('s:').sort(byName)]);
  }
  G = G.filter(function (g) { return g[1].length; });
  return G.reduce(function (s, g) { return s + g[1].length; }, 0) < 2 ? null : { G: G, cnt: cnt, clr: clr, nm: nm, tot: tot, totClr: totClr };
}
function checkScope() { if (!scope) return; var o = scopeOpts(); if (!o || !o.cnt[scope]) scope = ''; }
function scopeHtml() {
  var o = scopeOpts(); if (!o) return '';
  var all = o.G[0][1][0].charAt(0) === 'z' ? 'সব রাজ্য' : cur.world ? 'সারা বিশ্ব' : 'সারা ভারত';
  var fmtOpt = function (c, t) {
    if (!c) return '(' + t + ')';
    return c >= t ? '(' + c + '/' + t + ' · 100% ✓)' : '(' + c + '/' + t + ' · ' + fmtPct(c, t) + ')';
  };
  return '<div class="seg scope"><span>অঞ্চল:</span><select id="scope" aria-label="অঞ্চল বেছে নাও — শুধু সেই রাজ্য / মহাদেশের জায়গা দেখাবে ও কুইজে আসবে">' +
    '<option value="">' + all + ' ' + fmtOpt(o.totClr, o.tot) + '</option>' + o.G.map(function (g) {
      return '<optgroup label="' + esc(g[0]) + '">' + g[1].map(function (k) {
        return '<option value="' + esc(k) + '"' + (k === scope ? ' selected' : '') + '>' + esc(o.nm(k)) + ' ' + fmtOpt(o.clr[k] || 0, o.cnt[k]) + '</option>';
      }).join('') + '</optgroup>';
    }).join('') + '</select></div>';
}
function setScope(v) {
  scope = v || ''; var sc = store.get('scope', {}); if (scope) sc[cur.id] = scope; else delete sc[cur.id]; store.set('scope', sc);
  sel = null; map.closePopup(); render(); fit(); renderPanel();
}
var bestKey = function (k) { return cur.id + ':' + k + (scope ? '@' + scope : ''); };   // a state's best score never mixes with the all-India one
function colorOf(it) {
  if (mode === 'quiz') return '#16324f';
  var p = it.p; if (it.col) return it.col; if (p.types && p.types[it.t]) return p.types[it.t][1];
  return p.color || '#d1495b';
}
function baseStyle(it) {
  var c = colorOf(it), q = mode === 'quiz';
  if (it.k === 'pt') return { radius: q ? 6.5 : 6, color: '#fff', weight: 1.5, fillColor: c, fillOpacity: 0.95 };
  if (it.k === 'line') return { color: c, weight: it.p.remote ? 2.6 : 4, opacity: 0.92 };
  return { color: '#fff', weight: 1, fillColor: c, fillOpacity: q ? 0.6 : 0.55 };
}
function render() {
  layerG.clearLayers(); tmpG.clearLayers(); if (flowG) flowG.clearLayers(); map.closePopup();
  document.body.classList.toggle('pin', !!(Q && Q.kind === 'pin'));
  if (Q && Q.kind === 'order') { layerG.clearLayers(); }
  if (!cur || !cur.items) { drawNames(); updateRvBar(null); return; }
  var noDraw = Q && (Q.kind === 'pin' || Q.kind === 'order');
  ['poly', 'line', 'pt'].forEach(function (kind) {
    cur.items.forEach(function (it) {
      if (it.k !== kind) return; it.L = it.H = null;
      if (!visible(it) || noDraw) return;
      var st = baseStyle(it);
      if (kind === 'pt') it.L = L.circleMarker(it.a, Object.assign({ bubblingMouseEvents: false }, st));
      else if (kind === 'line') {
        it.L = L.polyline(it.c, Object.assign({ interactive: false, lineCap: 'round', lineJoin: 'round' }, st));
        it.H = L.polyline(it.c, { color: '#000', weight: 18, opacity: 0, bubblingMouseEvents: false });
      } else it.L = L.geoJSON(it.geo, { style: Object.assign({ bubblingMouseEvents: false }, st) });
      var hit = it.H || it.L;
      hit.on('click', function (e) { L.DomEvent.stop(e); onItemClick(it); });
      hit.on('mouseover', function () { if (Q && (Q.lock || (Q.kind === 'name' && it === Q.cur))) return; if (mode === 'study' && it === sel) return; if (isRiverPage(cur) && mode === 'study' && sel) return; if (it.k === 'pt') it.L.setStyle({ radius: 9 }); else if (it.k === 'line') it.L.setStyle({ weight: st.weight + 3 }); else it.L.setStyle({ fillOpacity: 0.8 }); });
      hit.on('mouseout', function () { if (Q && (Q.lock || (Q.kind === 'name' && it === Q.cur))) return; if (isRiverPage(cur) && mode === 'study' && sel) return; if (it === sel) return; if (it.k === 'pt') it.L.setStyle({ radius: st.radius }); else if (it.k === 'line') it.L.setStyle({ weight: st.weight }); else it.L.setStyle({ fillOpacity: st.fillOpacity }); });
      if (mode === 'study') hit.bindTooltip(esc(it.n), { sticky: true, className: 'tt', direction: 'top', offset: [0, -6] });
      it.L.addTo(layerG); if (it.H) it.H.addTo(layerG);
    });
  });
  drawNames();
  renderRiverFlow();
}

/* ---------------- animated river flow, arrows & tributary/distributary basin ---------------- */
var RV_COL = {
  main: '#0369a1',
  head: '#0284c7',
  L: '#059669',
  R: '#7c3aed',
  D: '#ea580c',
  sub: '#0d9488',
  parent: '#475569'
};
function riverBasin(it, onlyVisible) {
  var empty = { main: it, heads: [], tribsL: [], tribsR: [], dists: [], subTribs: [], parents: [], roleOf: {} };
  if (!it || !cur || !cur.items || !isRiverPage(cur)) return empty;
  var byN = {}, kids = {};
  cur.items.forEach(function (x) {
    if (onlyVisible && x !== it && !visible(x)) return;
    byN[x.n] = x;
    if (x.rn && x.rn.parent) (kids[x.rn.parent] = kids[x.rn.parent] || []).push(x);
  });
  var roleOf = {}; roleOf[it.n] = 'main';
  // Walk upstream headstreams recursively (e.g. Brahmaputra <- Siang <- Yarlung Tsangpo)
  var heads = [], hq = (kids[it.n] || []).filter(function (x) { return x.rn && x.rn.bank === 'H'; });
  while (hq.length) {
    var h = hq.shift(); if (roleOf[h.n]) continue;
    roleOf[h.n] = 'head'; heads.push(h);
    (kids[h.n] || []).forEach(function (c) { if (c.rn && c.rn.bank === 'H' && !roleOf[c.n]) hq.push(c); });
  }
  // Direct left-bank & right-bank tributaries and distributaries
  var tribsL = [], tribsR = [], dists = [];
  (kids[it.n] || []).forEach(function (x) {
    if (roleOf[x.n]) return;
    var b = x.rn && x.rn.bank;
    if (b === 'L') { roleOf[x.n] = 'L'; tribsL.push(x); }
    else if (b === 'R') { roleOf[x.n] = 'R'; tribsR.push(x); }
    else if (b === 'D') { roleOf[x.n] = 'D'; dists.push(x); }
  });
  // Second-order sub-tributaries (e.g. Chambal -> Yamuna -> Ganga; Damodar -> Hooghly -> Ganga; Jhelum/Ravi -> Chenab -> Indus)
  var subTribs = [], sq = tribsL.concat(tribsR, dists, heads).slice();
  while (sq.length) {
    var curNode = sq.shift();
    (kids[curNode.n] || []).forEach(function (c) {
      if (roleOf[c.n]) return;
      roleOf[c.n] = c.rn && c.rn.bank === 'D' ? 'D' : 'sub';
      if (roleOf[c.n] === 'D') dists.push(c); else subTribs.push(c);
      sq.push(c);
    });
  }
  // Parent chain (so clicking Chambal shows Yamuna -> Ganga, or clicking Hooghly shows Ganga)
  var parents = [], pn = it.rn && it.rn.parent, guard = 0;
  while (pn && byN[pn] && !roleOf[pn] && guard++ < 4) {
    var par = byN[pn]; roleOf[par.n] = 'parent'; parents.push(par);
    pn = par.rn && par.rn.parent;
  }
  return { main: it, heads: heads, tribsL: tribsL, tribsR: tribsR, dists: dists, subTribs: subTribs, parents: parents, roleOf: roleOf };
}
function drawFlowArrows(segs, color, spacingPx, size, singleMid) {
  if (!rvArrows || !flowG || !map) return;
  var z = map.getZoom(), sz = size || 12;
  segs.forEach(function (c) {
    if (!c || c.length < 2) return;
    var pts = c.map(function (ll) { return map.latLngToContainerPoint(ll); });
    var total = 0, acc = [0];
    for (var i = 1; i < pts.length; i++) {
      total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      acc.push(total);
    }
    if (total < (singleMid ? 22 : 28)) return;
    var targets = [];
    if (singleMid) {
      targets.push(total * 0.5);
    } else {
      var step = Math.max(58, spacingPx || 88);
      var count = Math.min(10, Math.max(1, Math.floor(total / step)));
      for (var k = 1; k <= count; k++) targets.push((k / (count + 1)) * total);
    }
    targets.forEach(function (td) {
      var lo = 0, hi = acc.length - 1;
      while (lo < hi - 1) { var mid = (lo + hi) >> 1; if (acc[mid] <= td) lo = mid; else hi = mid; }
      var segD = acc[hi] - acc[lo] || 1, f = (td - acc[lo]) / segD;
      var lat = c[lo][0] + (c[hi][0] - c[lo][0]) * f, lng = c[lo][1] + (c[hi][1] - c[lo][1]) * f;
      // Compute smooth local tangent over ~10px window so sharp kinks don't twist arrowheads
      var i0 = Math.max(0, lo - 1), i1 = Math.min(pts.length - 1, hi + 1);
      var dx = pts[i1].x - pts[i0].x, dy = pts[i1].y - pts[i0].y;
      if (Math.hypot(dx, dy) < 2) { dx = pts[hi].x - pts[lo].x; dy = pts[hi].y - pts[lo].y; }
      var deg = Math.atan2(dy, dx) * 180 / Math.PI;
      var html = '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 12 12" style="transform:rotate(' + deg.toFixed(1) + 'deg)"><path d="M1.5 1.8 L10.8 6 L1.5 10.2 L4.2 6 Z" fill="' + color + '" stroke="#ffffff" stroke-width="1.15" stroke-linejoin="round"/></svg>';
      L.marker([lat, lng], {
        pane: 'flow', interactive: false, keyboard: false,
        icon: L.divIcon({ className: 'rv-arr', html: html, iconSize: [sz, sz], iconAnchor: [sz / 2, sz / 2] })
      }).addTo(flowG);
    });
  });
}
function addFlowTrack(it, color, weight, speedCls, dashArr, haloColor) {
  if (!it || !it.c || !flowG) return;
  if (haloColor) L.polyline(it.c, { pane: 'flow', color: haloColor, weight: weight + 4.5, opacity: 0.34, interactive: false, lineCap: 'round', lineJoin: 'round' }).addTo(flowG);
  L.polyline(it.c, { pane: 'flow', color: color, weight: weight, opacity: 0.96, interactive: false, lineCap: 'round', lineJoin: 'round' }).addTo(flowG);
  if (rvFlow) {
    L.polyline(it.c, { pane: 'flow', color: '#ffffff', weight: Math.max(1.6, weight * 0.44), opacity: 0.9, dashArray: dashArr || '7 13', interactive: false, lineCap: 'round', className: speedCls || 'rv-pulse' }).addTo(flowG);
  }
}
function updateRvBar(basin) {
  if (!rvBar) return;
  if (!cur || !isRiverPage(cur) || mode !== 'study' || printing) { rvBar.classList.remove('on'); return; }
  var GI = window.GEO_ICON;
  var h = '<div class="rvb-top">' +
    '<button type="button" class="rvb-btn' + (rvFlow ? ' on' : '') + '" data-rv="flow" title="Toggle animated water flow">' + (GI ? GI.svg('waves', 13) : '') + ' Flow ' + (rvFlow ? 'ON' : 'OFF') + '</button>' +
    '<button type="button" class="rvb-btn' + (rvArrows ? ' on' : '') + '" data-rv="arrows" title="Toggle downstream direction arrows">' + (GI ? GI.svg('navigation', 12) : '') + ' Arrows ' + (rvArrows ? 'ON' : 'OFF') + '</button>';
  if (basin && sel) {
    h += '<button type="button" class="rvb-btn clear" data-rv="clear" title="Show all rivers">' + (GI ? GI.svg('x', 12) : '✕') + ' Reset</button>';
  }
  h += '</div>';
  if (basin && sel) {
    var keys = [['Main', RV_COL.main]];
    if (basin.heads.length) keys.push(['Headstream', RV_COL.head]);
    if (basin.tribsL.length) keys.push(['Left-bank Trib.', RV_COL.L]);
    if (basin.tribsR.length) keys.push(['Right-bank Trib.', RV_COL.R]);
    if (basin.subTribs.length) keys.push(['Sub-tributary', RV_COL.sub]);
    if (basin.dists.length) keys.push(['Distributary', RV_COL.D]);
    if (basin.parents.length) keys.push(['Parent River', RV_COL.parent]);
    h += '<div class="rvb-leg">' + keys.map(function (k) { return '<span><i style="background:' + k[1] + '"></i>' + k[0] + '</span>'; }).join('') +
      '<span class="rvb-ep"><b class="s">S</b>Origin <b class="m">M</b>Mouth</span></div>';
  } else {
    h += '<div class="rvb-hint">যেকোনো নদীতে click করো — Tributary, Distributary ও Flow direction দেখতে</div>';
  }
  rvBar.innerHTML = h;
  rvBar.classList.add('on');
}
function clearSel() {
  if (sel && sel.L) sel.L.setStyle(baseStyle(sel));
  sel = null; tmpG.clearLayers(); map.closePopup();
  var dc = $('#dcard'); if (dc) dc.remove();
  var rows = panel.querySelectorAll('.row'); for (var i = 0; i < rows.length; i++) rows[i].classList.remove('on');
  renderRiverFlow();
  drawNames();
}
function clearRiverSel() { clearSel(); }
function renderRiverFlow() {
  if (!flowG) return;
  flowG.clearLayers();
  if (!cur || !cur.items || !isRiverPage(cur) || mode !== 'study' || printing) { updateRvBar(null); return; }
  if (sel && sel.k === 'line') {
    var B = riverBasin(sel, true);
    // Dim unrelated rivers cleanly so the selected basin stands out
    cur.items.forEach(function (it) {
      if (!it.L || it.k !== 'line') return;
      if (B.roleOf[it.n]) it.L.setStyle({ opacity: 0.08, weight: 1.5 });
      else it.L.setStyle({ color: colorOf(it), opacity: 0.18, weight: 1.6 });
    });
    // Draw parent river(s) first (bottom-most of active basin)
    B.parents.forEach(function (p) {
      addFlowTrack(p, RV_COL.parent, 3.0, 'rv-pulse-slow', '6 14');
      drawFlowArrows(p.c, RV_COL.parent, 125, 11, false);
    });
    // Sub-tributaries
    B.subTribs.forEach(function (s) {
      addFlowTrack(s, RV_COL.sub, 2.6, 'rv-pulse-slow', '6 14');
      drawFlowArrows(s.c, RV_COL.sub, 120, 10, false);
    });
    // Headstreams, Left-bank, Right-bank, Distributaries
    B.heads.forEach(function (h) {
      addFlowTrack(h, RV_COL.head, 3.4, 'rv-pulse', '7 13');
      drawFlowArrows(h.c, RV_COL.head, 95, 12, false);
    });
    B.tribsL.forEach(function (t) {
      addFlowTrack(t, RV_COL.L, 3.4, 'rv-pulse', '7 13');
      drawFlowArrows(t.c, RV_COL.L, 95, 12, false);
    });
    B.tribsR.forEach(function (t) {
      addFlowTrack(t, RV_COL.R, 3.4, 'rv-pulse', '7 13');
      drawFlowArrows(t.c, RV_COL.R, 95, 12, false);
    });
    B.dists.forEach(function (d) {
      addFlowTrack(d, RV_COL.D, 3.6, 'rv-pulse', '7 13');
      drawFlowArrows(d.c, RV_COL.D, 85, 12, false);
    });
    // Selected main river on top with warm amber halo + fast crisp white water flow
    addFlowTrack(sel, RV_COL.main, 4.8, 'rv-pulse-fast', '9 13', '#f59e0b');
    drawFlowArrows(sel.c, RV_COL.main, 80, 14, false);
    // Source (S) and Mouth/Confluence (M) badges on the selected river
    if (sel.rn && sel.rn.src) {
      L.marker([sel.rn.src[0], sel.rn.src[1]], {
        pane: 'flow', interactive: false, keyboard: false,
        icon: L.divIcon({ className: 'rv-ep rv-ep-s', html: '<span>S</span>', iconSize: [20, 20], iconAnchor: [10, 10] })
      }).addTo(flowG);
    }
    if (sel.rn && sel.rn.mouth) {
      L.marker([sel.rn.mouth[0], sel.rn.mouth[1]], {
        pane: 'flow', interactive: false, keyboard: false,
        icon: L.divIcon({ className: 'rv-ep rv-ep-m', html: '<span>M</span>', iconSize: [20, 20], iconAnchor: [10, 10] })
      }).addTo(flowG);
    }
    updateRvBar(B);
  } else {
    // Overview mode: restore normal colors + gentle global water pulse & 1 midpoint direction arrow per visible river
    cur.items.forEach(function (it) {
      if (!it.L || it.k !== 'line' || !it.c || !it.c.length) return;
      it.L.setStyle(baseStyle(it));
      if (rvFlow) {
        L.polyline(it.c, { pane: 'flow', color: '#ffffff', weight: 1.5, opacity: 0.62, dashArray: '5 15', interactive: false, lineCap: 'round', className: 'rv-pulse-all' }).addTo(flowG);
      }
      if (rvArrows) {
        var best = it.c[0]; it.c.forEach(function (s) { if (s.length > best.length) best = s; });
        drawFlowArrows([best], colorOf(it), 999, 10, true);
      }
    });
    updateRvBar(null);
  }
}
function riverDetailHtml(it) {
  if (!it || !it.rn || !isRiverPage(cur)) return '';
  var rn = it.rn, B = riverBasin(it), GI = window.GEO_ICON;
  var roleLabel = rn.role === 'main' ? 'Main River' :
    rn.role === 'head' ? ('Headstream of ' + rn.parent) :
    rn.role === 'dist' ? ('Distributary of ' + rn.parent) :
    (rn.bank === 'L' ? 'Left-Bank Tributary of ' : rn.bank === 'R' ? 'Right-Bank Tributary of ' : 'Tributary of ') + rn.parent;
  var roleColor = rn.role === 'main' ? RV_COL.main : rn.role === 'head' ? RV_COL.head : rn.role === 'dist' ? RV_COL.D : (rn.bank === 'L' ? RV_COL.L : RV_COL.R);
  var h = '<div class="rv-net">' +
    '<div class="rv-role"><i style="background:' + roleColor + '"></i><span>' + esc(roleLabel) + '</span></div>';
  if (rn.src && rn.mouth) {
    h += '<div class="rv-flow-strip">' +
      '<div><b class="s">S</b><span>' + esc(rn.src[2]) + '</span></div>' +
      '<div class="rv-fa">' + (GI ? GI.svg('arrowRight', 13) : '→') + '</div>' +
      '<div><b class="m">M</b><span>' + esc(rn.mouth[2]) + '</span></div></div>';
  }
  var pills = function (title, color, list, extraNames) {
    if (!list.length && (!extraNames || !extraNames.length)) return '';
    return '<div class="rv-grp"><small><i style="background:' + color + '"></i>' + title + '</small><div class="rv-pills">' +
      list.map(function (x) { return '<button type="button" class="rv-pill" data-act="rjump" data-i="' + x.i + '" style="--rc:' + color + '">' + esc(x.n) + '</button>'; }).join('') +
      (extraNames || []).map(function (nm) { return '<span class="rv-pill ghost">' + esc(nm) + '</span>'; }).join('') +
      '</div></div>';
  };
  var oth = rn.other || {};
  h += pills('Headstreams / Upper Course', RV_COL.head, B.heads, oth.H);
  h += pills('Left-Bank Tributaries', RV_COL.L, B.tribsL, oth.L);
  h += pills('Right-Bank Tributaries', RV_COL.R, B.tribsR, oth.R);
  h += pills('Distributaries', RV_COL.D, B.dists, oth.D);
  if (B.parents.length) {
    h += pills(rn.role === 'dist' ? 'Branches from' : 'Flows into (Parent River)', RV_COL.parent, B.parents, null);
  }
  return h + '</div>';
}
function drawNames() {
  if (!namesEl) return; namesEl.innerHTML = ''; namesEl.style.opacity = 1;
  var placed = [];
  var forceNamed = printing && printKind === 'named';
  if (!cur || !cur.items || (!forceNamed && (mode !== 'study' || !showNames))) { drawRef(placed); return; }
  var admin = cur.remote && /states|countries|grouping/.test(cur.remote.src);
  var b = map.getBounds().pad(0.05), list = cur.items.filter(function (it) { return it.L && b.contains(it.a); });
  if (admin) {
    list.forEach(function (it) {
      if (it.k === 'poly' && it._area == null && it.geo) it._area = bigPart(it.geo).area;
    });
    list.sort(function (x, y) { return ((y === sel) - (x === sel)) || ((y._area || 0) - (x._area || 0)); });
  } else if (sel) {
    list.sort(function (x, y) { return (y === sel) - (x === sel); });
  }
  var frag = document.createDocumentFragment();
  list.forEach(function (it) {
    var big = admin && it.k === 'poly', txt = big ? (SHORT[it.n] || it.n) : it.n;
    var pt = map.latLngToLayerPoint(it.a), w = big ? txt.length * 6.9 + 8 : txt.length * 6.3 + 12, h = 16;
    var x = it.k === 'pt' ? pt.x + 8 : pt.x - w / 2, y0 = pt.y - h / 2, y = null;
    var shifts = big ? [0, -14, 14] : [0];
    for (var si = 0; si < shifts.length; si++) {
      var ty = y0 + shifts[si], box = [x, ty, x + w, ty + h], ok = true;
      for (var i = 0; i < placed.length; i++) { var q = placed[i]; if (!(box[2] < q[0] || box[0] > q[2] || box[3] < q[1] || box[1] > q[3])) { ok = false; break; } }
      if (ok) { placed.push(box); y = ty; break; }
    }
    if (y === null) return;
    var d = document.createElement('div'); d.className = 'nm' + (big ? ' adm' : '') + (it === sel ? ' on' : ''); d.textContent = txt;
    d.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)'; frag.appendChild(d);
  });
  namesEl.appendChild(frag);
  drawRef(placed);
}
function ring(it, color) {
  if (it.k === 'pt') L.circleMarker(it.a, { radius: 15, color: color, weight: 4, fill: false, interactive: false, className: 'ring' }).addTo(tmpG);
  else if (it.L) { if (it.k === 'line') it.L.setStyle({ color: color, weight: 7, opacity: 1 }); else it.L.setStyle({ fillColor: color, fillOpacity: 0.9, color: '#222', weight: 2 }); it.L.bringToFront && it.L.bringToFront(); }
}
function tag(it, text, cls) { L.tooltip({ permanent: true, direction: 'top', className: 'tt ' + (cls || ''), offset: [0, -10], interactive: false }).setLatLng(it.a).setContent(esc(text)).addTo(tmpG); }
function focusOn(it, zoomIn) {
  if (it.k !== 'pt' && it.L && it.L.getBounds) { map.flyToBounds(it.L.getBounds().pad(0.35), { duration: 0.6, maxZoom: 8 }); return; }
  var z = Math.max(map.getZoom(), zoomIn ? (cur.world ? 4 : 6.5) : 0);
  if (z > map.getZoom() || !map.getBounds().pad(-0.15).contains(it.a)) map.flyTo(it.a, z, { duration: 0.6 });
}
/* ---------------- offline cache: service worker + India/Asia tile pack ---------------- */
var swReady = null, packTimer = null, packing = {};
if ('serviceWorker' in navigator && /^https:|^http:\/\/(localhost|127\.0\.0\.1)/.test(location.href)) {
  swReady = navigator.serviceWorker.register('sw.js').then(function () { return navigator.serviceWorker.ready; }).catch(function () { return null; });
  navigator.serviceWorker.addEventListener('message', function (e) {
    var d = e.data || {}; if (d.type !== 'pack') return;
    var el = $('#pack'); if (!el) return;
    if (!d.fin) { el.className = 'on'; el.textContent = 'India & Asia map offline-এ save হচ্ছে… ' + Math.round(d.done / d.total * 100) + '%'; return; }
    packing[d.base] = false;
    if (d.fail < d.total * 0.05) store.set('pack2.' + d.base, Date.now());
    el.className = 'on done'; el.textContent = d.fail < d.total * 0.05 ? '✓ ভারত ও এশিয়ার ম্যাপ এই ব্রাউজারে সংরক্ষিত — এবার দ্রুত খুলবে' : 'কিছু টাইল নামানো যায়নি — পরে আবার চেষ্টা হবে';
    setTimeout(function () { el.className = ''; }, 4000);
  });
}
function packSoon(k) {   // after the page settles, quietly download the India + Asia tiles of this basemap once (~4 MB)
  if (!swReady || !BASES[k] || !BASES[k][1] || packing[k] || navigator.onLine === false) return;
  var last = store.get('pack2.' + k, 0); if (last && Date.now() - last < 30 * 864e5) return;   // refresh monthly
  if (navigator.connection && navigator.connection.saveData) return;
  clearTimeout(packTimer);
  packTimer = setTimeout(function () {
    swReady.then(function (reg) {
      if (!reg || !reg.active) return; packing[k] = true;
      reg.active.postMessage({ type: 'pack', base: k, tpl: BASES[k][1].replace('{s}', 'a'), max: Math.min(7, BASES[k][2].maxNativeZoom || 7) });
    });
  }, 4000);
}

/* ---------------- boundaries (user-styled) ---------------- */
var BDEF = { st: { on: true, c: '#7a5c45', w: 1, o: 0.8, d: 'dash' }, in: { on: true, c: '#8e2a4a', w: 1.6, o: 0.9, d: 'solid' } };
var bst = (function () { var s = store.get('bstyle', null) || {}; return { st: Object.assign({}, BDEF.st, s.st), in: Object.assign({}, BDEF.in, s.in), esri: !!s.esri }; })();
var bRend = null, stL = null, inL = null, inG = null, extG = null, extSel = {};
function bStyle(k) {
  var s = bst[k], w = +s.w;
  var da = s.d === 'dash' ? (w * 4).toFixed(1) + ' ' + (w * 3).toFixed(1) : s.d === 'dot' ? '0.1 ' + (w * 2.6).toFixed(1) : s.d === 'dashdot' ? (w * 6).toFixed(1) + ' ' + (w * 2.5).toFixed(1) + ' 0.1 ' + (w * 2.5).toFixed(1) : null;
  return { color: s.c, weight: w, opacity: +s.o, fill: false, dashArray: da, lineCap: s.d === 'dot' || s.d === 'dashdot' ? 'round' : 'butt', lineJoin: 'round', interactive: false };
}
function restyleBounds() {
  if (stL) stL.setStyle(bStyle('st'));
  if (inL) inL.setStyle(bStyle('in'));
  if (bRend && bRend._redraw) bRend._redraw();
}
function syncBordersUI() {
  var cb = $('#tBorders');
  if (cb) {
    cb.checked = !!(bst.st.on || bst.in.on);
    cb.indeterminate = (!!bst.st.on !== !!bst.in.on);
  }
  var pop = $('#bPop');
  if (pop && pop.classList.contains('on')) {
    var stCb = pop.querySelector('input[data-k="st"][data-f="on"]');
    var inCb = pop.querySelector('input[data-k="in"][data-f="on"]');
    if (stCb) stCb.checked = !!bst.st.on;
    if (inCb) inCb.checked = !!bst.in.on;
  }
}
function clampPop(pop) {
  if (!pop || window.innerWidth <= 900) { if (pop) pop.style.transform = ''; return; }
  pop.style.transform = '';
  var r = pop.getBoundingClientRect(), dx = 0;
  if (r.left < 8) dx = 8 - r.left;
  else if (r.right > window.innerWidth - 8) dx = (window.innerWidth - 8) - r.right;
  if (dx) pop.style.transform = 'translateX(' + Math.round(dx) + 'px)';
}
var bgTok = 0, extTok = 0;
function loadBg() {
  bgG.clearLayers(); stG.clearLayers(); inG.clearLayers();
  var p = cur, tok = ++bgTok; if (!p) return;
  var src = BG[p.id] && GEO.byId[BG[p.id]], hist = p.remote && p.remote.src === 'hist';
  if (src) buildRemote(src).then(function () { if (cur !== p || tok !== bgTok) return; src.items.forEach(function (it) { if (it.k === 'line') L.polyline(it.c, { color: '#1f78b4', weight: 1.6, opacity: 0.75, interactive: false, pane: 'bg' }).addTo(bgG); }); }).catch(function () {});
  if (bst.st.on && !p.world && !(p.remote && /states|hist/.test(p.remote.src)))
    loadRemote('states').then(function (d) { if (cur !== p || tok !== bgTok) return; if (!stL) stL = L.geoJSON(d, { pane: 'bg', interactive: false, style: function () { return bStyle('st'); } }); stG.addLayer(stL); stL.setStyle(bStyle('st')); }).catch(function () {});
  if (bst.in.on && !hist)
    loadRemote('borders').then(function (d) { if (cur !== p || tok !== bgTok) return; if (!inL) inL = L.geoJSON(d, { pane: 'bnd', renderer: bRend, interactive: false, style: function () { return bStyle('in'); } }); inG.addLayer(inL); inL.setStyle(bStyle('in')); if (bRend && bRend._redraw) bRend._redraw(); }).catch(function () {});
}
var SWATCH = ['#8e2a4a', '#c0392b', '#e67e22', '#7a5c45', '#2c3e50', '#6c3483', '#1f618d', '#117a65', '#555555', '#000000'];
function bPopHtml() {
  var sec = function (k, title, note) {
    var s = bst[k];
    return '<div class="bsec"><label class="bh"><input type="checkbox" data-k="' + k + '" data-f="on"' + (s.on ? ' checked' : '') + '><b>' + title + '</b><small>' + note + '</small></label>' +
      '<div class="brow"><span>রং</span><div class="sw">' + SWATCH.map(function (c) { return '<button data-k="' + k + '" data-c="' + c + '" style="background:' + c + '"' + (c === s.c ? ' class="on"' : '') + ' aria-label="' + c + '"></button>'; }).join('') +
      '<input type="color" data-k="' + k + '" data-f="c" value="' + s.c + '" title="নিজের রং"></div></div>' +
      '<div class="brow"><span>বেধ</span><input type="range" min="0.4" max="5" step="0.1" data-k="' + k + '" data-f="w" value="' + s.w + '"><output>' + (+s.w).toFixed(1) + '</output></div>' +
      '<div class="brow"><span>স্পষ্টতা</span><input type="range" min="0.2" max="1" step="0.05" data-k="' + k + '" data-f="o" value="' + s.o + '"><output>' + Math.round(s.o * 100) + '%</output></div>' +
      '<div class="brow"><span>ধরন</span><div class="dsh">' + [['solid', '0'], ['dash', '7 5'], ['dot', '0.1 5'], ['dashdot', '10 4 0.1 4']].map(function (d) {
        return '<button data-k="' + k + '" data-d="' + d[0] + '"' + (s.d === d[0] ? ' class="on"' : '') + ' title="' + d[0] + '"><svg width="34" height="8"><line x1="2" y1="4" x2="32" y2="4" stroke="currentColor" stroke-width="2" stroke-linecap="round"' + (d[1] !== '0' ? ' stroke-dasharray="' + d[1] + '"' : '') + '/></svg></button>'; }).join('') + '</div></div></div>';
  };
  return '<div class="bhead"><b>সীমানার স্টাইল</b><button data-x="close" aria-label="বন্ধ">✕</button></div>' +
    sec('in', 'আন্তর্জাতিক সীমানা', 'ভারতের সরকারি দৃষ্টিভঙ্গি অনুযায়ী (Natural Earth — India view)') +
    sec('st', 'রাজ্য সীমানা (ভারত)', 'Survey of India ভিত্তিক রাজ্য/UT সীমানা') +
    '<label class="bh esri"><input type="checkbox" data-k="esri"' + (bst.esri ? ' checked' : '') + '><b>বেসম্যাপের নিজস্ব লেবেল</b><small>Esri — শুধু ইন্টারনেটে, ইংরেজি</small></label>' +
    '<button class="breset" data-x="reset">↺ আগের মতো (ডিফল্ট)</button>';
}
function bSave() { store.set('bstyle', bst); }
function initBoundsUI() {
  var btn = $('#bBtn'), pop = $('#bPop');
  var open = function (on) { if (on) closePrintPop(); pop.classList.toggle('on', on); btn.classList.toggle('on', on); if (on) { pop.innerHTML = bPopHtml(); clampPop(pop); } };
  btn.onclick = function (e) { e.stopPropagation(); open(!pop.classList.contains('on')); };
  document.addEventListener('click', function (e) { if (!e.target.closest('#bPop') && !e.target.closest('#bBtn')) open(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') open(false); });
  pop.addEventListener('input', function (e) {
    var t = e.target, k = t.dataset.k, f = t.dataset.f; if (!k || !f || f === 'on') return;
    bst[k][f] = f === 'c' ? t.value : +t.value;
    if (t.nextElementSibling && t.nextElementSibling.tagName === 'OUTPUT') t.nextElementSibling.textContent = f === 'o' ? Math.round(t.value * 100) + '%' : (+t.value).toFixed(1);
    if (f === 'c') pop.querySelectorAll('.sw button[data-k="' + k + '"]').forEach(function (b) { b.classList.toggle('on', b.dataset.c === t.value); });
    restyleBounds(); bSave();
  });
  pop.addEventListener('change', function (e) {
    var t = e.target, k = t.dataset.k;
    if (k === 'esri') { bst.esri = t.checked; setLabels(t.checked && mode === 'study'); bSave(); return; }
    if (t.dataset.f === 'on') { bst[k].on = t.checked; bSave(); syncBordersUI(); loadBg(); }
  });
  pop.addEventListener('click', function (e) {
    e.stopPropagation();   // the popover re-renders itself, so the outside-click closer must not see this click
    var b = e.target.closest('button'); if (!b) return; var k = b.dataset.k;
    if (b.dataset.x === 'close') { open(false); return; }
    if (b.dataset.x === 'reset') { bst.st = Object.assign({}, BDEF.st); bst.in = Object.assign({}, BDEF.in); bst.esri = false; setLabels(false); bSave(); syncBordersUI(); restyleBounds(); loadBg(); pop.innerHTML = bPopHtml(); return; }
    if (b.dataset.c) bst[k].c = b.dataset.c; else if (b.dataset.d) bst[k].d = b.dataset.d; else return;
    restyleBounds(); bSave(); pop.innerHTML = bPopHtml();
  });
  syncBordersUI();
}

/* ---------------- reference labels: country/state names, seas, cities ---------------- */
var showAdmin = store.get('showAdmin', true), showCities = store.get('showCities', false), refEl = null, REF = {};
function ringDist(x, y, rings) {   // signed distance from point to polygon (deg), + inside
  var inside = false, min = Infinity;
  for (var r = 0; r < rings.length; r++) {
    var R = rings[r];
    for (var i = 0, j = R.length - 1; i < R.length; j = i++) {
      var a = R[i], b = R[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
      var dx = b[0] - a[0], dy = b[1] - a[1], t = dx || dy ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))) : 0;
      var ex = a[0] + t * dx - x, ey = a[1] + t * dy - y; min = Math.min(min, ex * ex + ey * ey);
    }
  }
  return (inside ? 1 : -1) * Math.sqrt(min);
}
function polylabel(rings) {   // "pole of inaccessibility": the label sits well inside the shape
  var o = rings[0], x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  o.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
  var w = x1 - x0, h = y1 - y0, cs = Math.min(w, h), pr = Math.max(w, h) / 60; if (!cs) return [x0, y0];
  var cell = function (x, y, hh) { var d = ringDist(x, y, rings); return { x: x, y: y, h: hh, d: d, m: d + hh * Math.SQRT2 }; };
  var q = [], hh = cs / 2;
  for (var x = x0; x < x1; x += cs) for (var y = y0; y < y1; y += cs) q.push(cell(x + hh, y + hh, hh));
  var best = cell(x0 + w / 2, y0 + h / 2, 0);
  for (var n = 0; q.length && n < 3000; n++) {
    var bi = 0; for (var i = 1; i < q.length; i++) if (q[i].m > q[bi].m) bi = i;
    var c = q.splice(bi, 1)[0]; if (c.d > best.d) best = c;
    if (c.m - best.d <= pr) continue;
    hh = c.h / 2; q.push(cell(c.x - hh, c.y - hh, hh), cell(c.x + hh, c.y - hh, hh), cell(c.x - hh, c.y + hh, hh), cell(c.x + hh, c.y + hh, hh));
  }
  return [best.x, best.y];
}
function bigPart(geo) {
  var polys = geo.type === 'Polygon' ? [geo.coordinates] : geo.coordinates, best = null, ba = -1, tot = 0;
  polys.forEach(function (P) { var r = P[0], a = 0; for (var i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1]); a = Math.abs(a / 2); tot += a; if (a > ba) { ba = a; best = P; } });
  return { rings: best, area: tot };
}
var SHORT = { 'Dadra and Nagar Haveli and Daman and Diu': 'DNH & DD', 'Dadra & Nagar Haveli and Daman & Diu': 'DNH & DD', 'Andaman and Nicobar Islands': 'Andaman & Nicobar Is.', 'Andaman & Nicobar Islands': 'Andaman & Nicobar Is.', 'NCT of Delhi': 'Delhi', 'Jammu and Kashmir': 'Jammu & Kashmir' };
// hand-placed label points where the shape centre misleads (small or oddly shaped units)  [lat, lng]
var LPOS = {'Arunachal Pradesh': [28.45,94.75], 'Assam': [26.23,92.99], 'Chandigarh': [30.73,76.78], 'Karnataka': [15.32,75.56], 'Manipur': [24.63,93.79], 'Meghalaya': [25.54,91.76], 'Mizoram': [23.54,92.87], 'Nagaland': [26.13,94.63], 'Punjab': [30.7,75.5], 'Rajasthan': [27.02,73.89], 'Sikkim': [27.55,88.45], 'Tripura': [23.75,91.7], 'Uttarakhand': [30.1,79.2], 'Telangana': [17.84,78.99], 'Bihar': [25.7,85.54], 'Kerala': [10.2,76.35], 'Madhya Pradesh': [23.52,80.1], 'Andaman & Nicobar Is.': [11.7,92.75], 'Gujarat': [23.35,71.9], 'Lakshadweep': [10.6,72.6], 'Odisha': [20.75,84.62], 'DNH & DD': [20.3,73.05], 'Jammu & Kashmir': [33.79,74.54], 'Chhattisgarh': [22.19,82.58], 'Delhi (NCT)': [28.67,77.12], 'Goa': [15.35,74.05], 'Haryana': [29.05,76.26], 'Himachal Pradesh': [31.9,77.2], 'Jharkhand': [23.5,84.97], 'Tamil Nadu': [10.97,78.35], 'Uttar Pradesh': [26.83,80.66], 'West Bengal': [23.4,87.85], 'Andhra Pradesh': [14.82,78.86], 'Puducherry': [11.93,79.8], 'Maharashtra': [19.37,75.32], 'Ladakh': [34.26,77.71]};   // label points for every state (precomputed pole of inaccessibility; hand-set for small/odd shapes)
function refPrep(key) {
  if (REF[key]) return Promise.resolve(REF[key]);
  if (key === 'cities') return loadRemote('cities').then(function (d) { return (REF.cities = d.map(function (c) { return { n: c[0], a: L.latLng(c[1], c[2]), z: c[3], cap: c[4], ind: c[5] }; })); });
  if (key === 'states') return loadRemote('states').then(function (d) {
    var st = GEO.byId['in-states'], R = st && st.remote ? st.remote : { alias: {}, info: {} }, G = groupStates(d, R), out = [];
    G.order.forEach(function (k) {
      var nm = R.info && R.info[k] ? R.info[k][0] : G.grp[k].raw; nm = SHORT[nm] || nm;
      var bp = bigPart({ type: 'MultiPolygon', coordinates: G.grp[k].polys }), c = LPOS[nm] ? [LPOS[nm][1], LPOS[nm][0]] : polylabel(bp.rings);
      out.push({ n: nm, a: L.latLng(c[1], c[0]), z: bp.area > 6 ? 4 : bp.area > 2.5 ? 4.5 : bp.area > 0.7 ? 5 : bp.area > 0.1 ? 6 : 7, area: bp.area });
    });
    return (REF.states = out.sort(function (a, b) { return b.area - a.area; }));
  });
  return loadRemote('clabels').then(function (d) {   // [name, total area (deg²), label lat, label lng] — label points precomputed (pole of inaccessibility)
    var out = [];
    d.forEach(function (f) {
      var nm = f[0], ar = f[1]; if (!nm || nm === 'Antarctica') return;
      out.push({ n: nm, a: L.latLng(f[2], f[3]), z: ar > 300 ? 2 : ar > 60 ? 3 : ar > 12 ? 4 : ar > 2 ? 5 : ar > 0.3 ? 6 : 7.5, area: ar });
    });
    return (REF.countries = out.sort(function (a, b) { return b.area - a.area; }));
  });
}
// water bodies: [name, lat, lng, min zoom, 1 = India pages / 0 = world pages]
var SEAS = [['Arabian Sea', 15.5, 64.5, 3.5, 1], ['Bay of Bengal', 15.5, 88.5, 3.5, 1], ['Indian Ocean', 2, 78, 3, 1], ['Laccadive Sea', 9.5, 74.8, 5, 1], ['Andaman Sea', 11, 96.2, 4.5, 1], ['Gulf of Mannar', 8.6, 78.9, 6.5, 1], ['Gulf of Khambhat', 21.4, 72.45, 7, 1], ['Gulf of Kutch', 22.65, 69.6, 7, 1], ['Palk Strait', 9.95, 79.6, 6.5, 1],
  ['Pacific Ocean', 5, -150, 2, 0], ['Atlantic Ocean', 25, -40, 2, 0], ['Indian Ocean', -20, 78, 2, 0], ['Arctic Ocean', 82, 0, 2, 0], ['Southern Ocean', -60, 60, 2, 0], ['South China Sea', 14, 114, 4, 0], ['Mediterranean Sea', 35, 18, 4, 0], ['Red Sea', 20.5, 38.5, 5, 0], ['Persian Gulf', 26.8, 51.5, 5, 0], ['Caspian Sea', 41.8, 50.8, 4.5, 0], ['Black Sea', 43.2, 34.3, 4.5, 0], ['Gulf of Mexico', 25, -90, 4, 0], ['Caribbean Sea', 15, -75, 4, 0], ['Arabian Sea', 15, 64, 3, 0], ['Bay of Bengal', 14, 88, 3, 0], ['Sea of Japan', 40, 135, 4.5, 0], ['North Sea', 56, 3, 4.5, 0], ['Gulf of Aden', 12.5, 48, 5, 0], ['Coral Sea', -17, 155, 4, 0], ['Tasman Sea', -38, 162, 4, 0], ['Bering Sea', 58, -178, 4, 0], ['Baltic Sea', 57.5, 19.5, 4.5, 0]];
var refBusy = {};
function wantRef() {   // which reference layers make sense on this page
  var p = cur, src = p && p.remote && p.remote.src || '';
  return {
    states: !p.world && !/states|hist/.test(src),
    countries: !/countries|grouping|hist/.test(src),
    seas: !/hist/.test(src) && !(mode === 'quiz' && /seas|straits|coast|currents|indianocean/.test(p.id)),
    cities: !/hist/.test(src) && !/capitals|rivercities/.test(p.id)
  };
}
function drawRef(placed) {
  if (!refEl) return; refEl.innerHTML = ''; refEl.style.opacity = 1;
  if (!cur || (!showAdmin && !showCities)) return;
  var W = wantRef(), z = map.getZoom(), b = map.getBounds().pad(0.02), frag = document.createDocumentFragment(), cityOn = showCities && W.cities && mode === 'study';
  var need = [showAdmin && W.states && 'states', showAdmin && W.countries && 'countries', cityOn && 'cities'].filter(Boolean);
  need.filter(function (k) { return !REF[k]; }).forEach(function (k) { if (refBusy[k]) return; refBusy[k] = 1; refPrep(k).then(function () { refBusy[k] = 0; drawNames(); }).catch(function () { refBusy[k] = 0; }); });
  var hit = function (box) { for (var i = 0; i < placed.length; i++) { var q = placed[i]; if (!(box[2] < q[0] || box[0] > q[2] || box[3] < q[1] || box[1] > q[3])) return true; } return false; };
  var put = function (cls, html, x, y, w, h, pad) {
    var box = [x - pad, y - pad, x + w + pad, y + h + pad]; if (hit(box)) return false; placed.push(box);
    var d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)'; frag.appendChild(d); return true;
  };
  var caps = function (list, cls, fs, ls) {
    list.forEach(function (o) {
      if (o.z > z + 0.01 || !b.contains(o.a)) return;
      var nm = o.n.toUpperCase(), words = nm.split(' '), lines = [nm];
      if (nm.length > 13 && words.length > 1) { var best = 1, bd = 1e9; for (var i = 1; i < words.length; i++) { var l1 = words.slice(0, i).join(' ').length, d = Math.abs(l1 - (nm.length - l1)); if (d < bd) { bd = d; best = i; } } lines = [words.slice(0, best).join(' '), words.slice(best).join(' ')]; }
      var cw = fs * (0.68 + ls), w = Math.max.apply(null, lines.map(function (l) { return l.length; })) * cw, h = lines.length * fs * 1.15, pt = map.latLngToLayerPoint(o.a);
      var html = lines.map(esc).join('<br>');
      if ([0, -1, 1, -2, 2].some(function (k) { return put(cls, html, pt.x - w / 2, pt.y - h / 2 + k * h * 0.9, w, h, 3); })) { frag.lastChild.style.fontSize = fs + 'px'; frag.lastChild.style.width = Math.ceil(w) + 'px'; }   // nudge up/down to find room
    });
  };
  if (showAdmin) {
    var sfs = z < 4.5 ? 9.5 : z < 5.5 ? 11 : z < 6.5 ? 12.5 : z < 7.5 ? 14 : 15.5, cfs = z < 3 ? 10 : z < 4 ? 11.5 : z < 5.5 ? 12.5 : 14;
    if (W.states && REF.states) caps(REF.states, 'rl st', sfs, 0.14);
    if (W.countries && REF.countries) caps(REF.countries.filter(function (o) { return !(!cur.world && o.n === 'India'); }), 'rl co', cfs, 0.2);
    if (W.seas) SEAS.forEach(function (s) {
      if ((s[4] === 1) === !!cur.world || s[3] > z || !b.contains([s[1], s[2]])) return;
      var fs = z < 4 ? 10.5 : 12, w = s[0].length * fs * 0.55, pt = map.latLngToLayerPoint([s[1], s[2]]);
      put('rl sea', esc(s[0]), pt.x - w / 2, pt.y - fs / 2, w, fs * 1.2, 2);
    });
  }
  if (cityOn && REF.cities) {
    var n = 0, lim = Math.round(map.getSize().x * map.getSize().y / 9000);
    REF.cities.some(function (c) {
      if (c.z > z + 0.7 || !b.contains(c.a)) return false;
      if (!cur.world && !c.ind && z < 6) return false;
      var pt = map.latLngToLayerPoint(c.a), fs = c.cap ? 12 : 11, w = c.n.length * fs * 0.56 + 4;
      if (put('rl ct' + (c.cap ? ' cap' : ''), '<i></i>' + esc(c.n), pt.x - 4, pt.y - fs * 0.62, w + 10, fs * 1.25, 1)) n++;
      return n >= lim;
    });
  }
  refEl.appendChild(frag);
}

/* ---------------- empire extent (coloured territory under the pins) ---------------- */
function extList() { return cur && GEO.EXTENT ? GEO.EXTENT[cur.id] : null; }
function extIndex() { var E = extList(); if (!E) return -1; if (extSel[cur.id] != null) return extSel[cur.id]; for (var i = 0; i < E.length; i++) if (E[i].def) return i; return 0; }
function drawExtent() {
  if (!extG) return; extG.clearLayers();
  var E = extList(), i = extIndex(), p = cur, tok = ++extTok; if (!E || i < 0) return;
  var e = E[i];
  loadRemote('hist-' + e.y).then(function (d) {
    if (cur !== p || extIndex() !== i || tok !== extTok) return;
    d.features.forEach(function (f) {
      var part = e.parts.filter(function (x) { return x[0] === f.properties.NAME; })[0]; if (!part) return;
      L.geoJSON(f, { pane: 'bg', interactive: false, style: { color: part[1], weight: 1.6, opacity: 0.9, dashArray: '5 4', fillColor: part[1], fillOpacity: 0.22 } }).addTo(extG);
    });
  }).catch(function () {});
}
function extHtml() {
  var E = extList(); if (!E) return '';
  var i = extIndex();
  return '<div class="ext"><div class="exth"><small>রঙিন অংশ = সেই সময়ের আনুমানিক এলাকা</small></div>' + E.map(function (e, k) {
    return '<button data-act="ext" data-i="' + k + '"' + (k === i ? ' class="on"' : '') + '><span class="sw">' + e.parts.map(function (x) { return '<i style="background:' + x[1] + '"></i>'; }).join('') + '</span>' + esc(e.label) +
      (k === i && e.parts.length > 1 ? '<small>' + e.parts.map(function (x) { return '<em style="color:' + x[1] + '">■</em> ' + esc(x[0]); }).join(' · ') + '</small>' : '') + '</button>';
  }).join('') + '<button data-act="ext" data-i="-1"' + (i < 0 ? ' class="on"' : '') + '>✕ রঙ বন্ধ</button><p class="extsrc">সীমানা: historical-basemaps (GPL-3.0) — আনুমানিক, পরীক্ষার আগে NCERT অ্যাটলাস মিলিয়ে নিও।</p></div>';
}

/* ---------------- study ---------------- */
function oldClue(it) {   // old names only — strip eras in brackets, "→ new name" parts and any word of today's name
  var o = String(it.dt && it.dt.old || '').replace(/\([^)]*\)/g, '').split('→')[0];
  var words = it.n.toLowerCase().replace(/\(.*?\)/g, ' ').split(/[^a-z]+/).filter(function (w) { return w.length > 3; });
  o = o.split(/[;,\/]/).map(function (x) { return x.trim(); }).filter(function (x) { var l = x.toLowerCase(); return x && !words.some(function (w) { return l.indexOf(w) >= 0; }); }).join(' · ');
  return o.length > 2 ? o : '';
}
function nBooks(it) { return it.dt && it.dt.books ? it.dt.books.length : 0; }
var MEDIA = null, mediaBusy = false;
function mediaOf(it) { return MEDIA && it && it.p ? MEDIA[it.p.id + '|' + it.n] : null; }   // [wikipedia title, image file or '', credit]
function loadMedia() {
  if (MEDIA || mediaBusy) return; mediaBusy = true;
  loadRemote('media').then(function (d) { mediaBusy = false; if (d) { MEDIA = d; if (sel && $('#dcard')) showDetail(sel); } })
    .catch(function () { mediaBusy = false; });   // a failed load is retried on the next card instead of disabling images for the session
}
function tourList() {
  if (!cur || !cur.items) return [];
  return cur.items.filter(visible).sort(function (a, b) { return a.n.localeCompare(b.n); });
}
function tourStep(dir) {
  if (mode !== 'study' || !cur || !cur.items) return;
  var list = tourList(); if (!list.length) return;
  var idx = sel ? list.indexOf(sel) : -1;
  var next = idx < 0 ? (dir > 0 ? 0 : list.length - 1) : (idx + dir + list.length) % list.length;
  playTone('tap');
  select(list[next], true);
}
function detailHtml(it, open) {
  var D = it.dt || {}, M = mediaOf(it), ty = it.p.types && it.p.types[it.t] ? it.p.types[it.t][0] : '', GI = window.GEO_ICON;
  var tList = tourList(), tIdx = tList.indexOf(it);
  var tourBar = tList.length > 1 && tIdx >= 0
    ? '<div class="dtour"><button type="button" data-act="tourprev" title="আগের জায়গা (←)">' + (GI ? GI.svg('chevronLeft', 13) : '←') + ' Prev</button><span>' + (tIdx + 1) + ' / ' + tList.length + '</span><button type="button" data-act="tournext" title="পরের জায়গা (→)">Next ' + (GI ? GI.svg('chevronRight', 13) : '→') + '</button></div>'
    : '';
  var cleared = isSyllabusItem(cur, it) && isItemCleared(itemStatOf(it));
  var h = '<div class="dcard" id="dcard"><button class="dx" data-act="dclose" aria-label="বন্ধ">✕</button>' +
    '<h4>' + esc(it.n) + (cleared ? ' <span class="ck" title="Quiz-এ Cleared">✓</span>' : '') + '</h4>' +
    '<div class="dmeta">' + [D.era, D.place || it.s, ty].filter(Boolean).map(esc).join(' · ') + '</div>' + tourBar;
  if (M && M[1]) {
    var capTxt = M[2] ? esc(String(M[2]).replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")) : '';
    h += '<figure class="dimg"><img src="assets/img/' + esc(M[1]) + '" alt="' + esc(it.n) + '" loading="lazy" onerror="this.parentNode.remove()">' + (capTxt ? '<figcaption>' + (M[3] ? '<a href="https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(M[3]) + '" target="_blank" rel="noopener">' + capTxt + '</a>' : capTxt) + ' (resized)</figcaption>' : '') + '</figure>';
  }
  if (it.d) h += '<p class="dnote">' + esc(it.d) + '</p>';
  h += riverDetailHtml(it);
  if (D.old) h += '<p class="dold"><b>পুরনো / অন্য নাম</b>' + esc(D.old) + '</p>';
  if (D.idea) h += '<p class="didea"><b>মূল ভাবনা</b>' + esc(D.idea) + '</p>';
  if (D.more) h += '<p class="dmore">' + esc(D.more) + '</p>';
  if (it.x) h += '<p class="dfacts">' + it.x.map(esc).join('<br>') + '</p>';
  if (D.books && D.books.length) {
    h += '<h5>' + (GI ? GI.svg('bookMarked', 13) : '') + ' Books &amp; Works <small>' + D.books.length + 'টি — বইয়ে click করো</small></h5>' + D.books.map(function (b, i) {
      return '<details class="book"' + (open === i ? ' open' : '') + ' data-b="' + i + '"><summary><b>' + esc(b.t) + '</b><span>' + [b.y, b.lang].filter(Boolean).map(esc).join(' · ') + '</span></summary>' +
        (b.sum ? '<p>' + esc(b.sum) + '</p>' : '') + (b.key ? '<p class="bkey">Key: ' + esc(b.key) + '</p>' : '') + '</details>';
    }).join('');
  }
  if (M && M[0]) h += '<a class="dwiki" href="https://en.wikipedia.org/wiki/' + encodeURIComponent(M[0].replace(/ /g, '_')) + '" target="_blank" rel="noopener">Wikipedia: ' + esc(M[0]) + ' ↗</a>';
  return h + '</div>';
}
function showDetail(it, open) {
  if (mode !== 'study' || !it) return;
  loadMedia();
  var old = $('#dcard'); if (old) old.remove();
  panel.insertAdjacentHTML('afterbegin', detailHtml(it, open)); panel.scrollTop = 0;
  if (open != null) { var d = panel.querySelector('details.book[data-b="' + open + '"]'); if (d) setTimeout(function () { d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 30); }
}
function factsHtml(it) { return it.x ? '<span class="facts">' + it.x.map(esc).join('<br>') + '</span>' : ''; }
function select(it, fly) {
  if (!it) return;
  if (!visible(it) || !it.L) {
    if (it.t && hidden[it.t]) hidden[it.t] = false;
    if (scope && !inScope(it)) {
      scope = '';
      var sc = store.get('scope', {}); delete sc[cur.id]; store.set('scope', sc);
    }
    render(); renderPanel();
  }
  if (sel && sel.L) sel.L.setStyle(baseStyle(sel));
  tmpG.clearLayers(); sel = it;
  if (isRiverPage(cur) && mode === 'study') {
    renderRiverFlow();
    if (it.k !== 'line') ring(it, '#ffc53d');
  } else {
    ring(it, '#ffc53d');
  }
  var D = it.dt, extra = '';
  if (D && D.books && D.books.length) extra += '<div class="pbooks">' + D.books.map(function (b, i) { return '<a href="#" data-pb="' + i + '">' + esc(b.t) + (b.y ? ' <em>' + esc(b.y) + '</em>' : '') + '</a>'; }).join('') + '</div>';
  var panelHint = window.innerWidth <= 900 ? 'Details নিচের panel-এ দেখো' : 'Details পাশের panel-এ দেখো';
  L.popup({ offset: [0, -6], autoPan: !fly, maxWidth: 280 }).setLatLng(it.a).setContent('<b>' + esc(it.n) + '</b><small>' + esc(it.s) + (D && D.era ? ' · ' + esc(D.era) : '') + '</small>' + extra + '<span class="pside">' + panelHint + '</span>').openOn(map);
  showDetail(it);
  if (fly) focusOn(it, true);
  drawNames();
  var rows = panel.querySelectorAll('.row'); for (var i = 0; i < rows.length; i++) rows[i].classList.toggle('on', +rows[i].dataset.i === it.i);
  panel.scrollTop = 0;
}
function itemStatOf(it, statAll) {
  if (!it || !it.p) return null;
  var all = statAll || store.get('stat', {});
  var pid = (it.p._srcMap && it.p._srcMap[it.n]) || it.p.id;
  return all[pid] ? all[pid][it.n] : null;
}
function fillList(q) {
  var Lst = $('#list'); if (!Lst) return; q = (q || '').toLowerCase();
  var statAll = store.get('stat', {});
  var its = cur.items.filter(visible).filter(function (it) { return !q || (it.n + ' ' + it.s + ' ' + it.d + (it.dt ? ' ' + (it.dt.old || '') + ' ' + (it.dt.books || []).map(function (b) { return b.t; }).join(' ') : '')).toLowerCase().indexOf(q) >= 0; }).sort(function (a, b) { return a.n.localeCompare(b.n); });
  Lst.innerHTML = its.map(function (it) {
    var ok = isSyllabusItem(cur, it) && isItemCleared(itemStatOf(it, statAll));
    var nb = nBooks(it);
    return '<div class="row' + (it === sel ? ' on' : '') + (ok ? ' cleared' : '') + '" data-act="sel" tabindex="0" role="button" data-i="' + it.i + '"><i style="background:' + colorOf(it) + '"></i><div><b>' + esc(it.n) + (ok ? ' <span class="ck" title="Quiz-এ Cleared">✓</span>' : '') + (nb ? ' <span class="nb">' + nb + (nb === 1 ? ' book' : ' books') + '</span>' : '') + '</b><small>' + esc((it.dt && it.dt.era ? it.dt.era + ' · ' : '') + it.s) + '</small><p>' + esc(it.d) + factsHtml(it) + '</p></div></div>';
  }).join('') || '<div class="empty">কিছু পাওয়া যায়নি</div>';
}
function chipsHtml() {
  var p = cur; if (!p.types) return '';
  var statAll = store.get('stat', {});
  return '<div class="chips">' + Object.keys(p.types).map(function (k) {
    var list = p.items.filter(function (i) { return i.t === k && inScope(i); }), n = list.length;
    if (!n) return '';
    var clr = 0;
    list.forEach(function (it) { if (isSyllabusItem(p, it) && isItemCleared(itemStatOf(it, statAll))) clr++; });
    var full = clr >= n && isSyllabusItem(p, list[0]);
    var label = clr > 0 ? (clr + '/' + n + (full ? ' ✓' : '')) : String(n);
    return '<button class="chip' + (hidden[k] ? ' off' : '') + (full ? ' done' : '') + '" data-act="chip" data-t="' + k + '"><i style="background:' + p.types[k][1] + '"></i>' + esc(p.types[k][0]) + ' <b>' + label + '</b></button>';
  }).join('') + '</div>';
}
function fold(key, title, body, defOpen) {   // a section with a ＋/− header; state remembered per section kind
  var st = store.get('fold', {}), open = st[key] == null ? defOpen !== false : st[key];
  return '<section class="fold' + (open ? '' : ' shut') + '" data-fold="' + key + '"><button class="fh" data-act="fold" aria-expanded="' + open + '"><span>' + title + '</span><i>' + (open ? '−' : '＋') + '</i></button><div class="fbody">' + body + '</div></section>';
}
function renderPanel() {
  if (mode === 'quiz') { if (Q) quizPanel(); else quizSetup(); return; }
  var ex = extHtml(), ch = chipsHtml(), GI = window.GEO_ICON;
  var pr = pageProg(cur);
  var studyBar = '<div class="st-cta">' +
    '<div class="st-prog"><div class="st-top"><span>Chapter Mastery</span><b class="' + (pr.done ? 'pass' : '') + '">' + pr.cleared + '/' + pr.total + ' · ' + pr.pctLabel + (pr.done ? ' ✓' : '') + '</b></div>' +
    '<div class="st-bar' + (pr.done ? ' done' : '') + '"><i style="width:' + pr.bar + '%"></i></div></div>' +
    '<div class="st-btns">' +
      '<button type="button" class="st-tour" data-act="tournext" title="এক এক করে সব জায়গা ম্যাপে ঘোরো (→)">' + (GI ? GI.svg('navigation', 12) : '') + ' Guided Tour</button>' +
      '<button type="button" class="st-qz" data-act="goquiz">' + (GI ? GI.svg('target', 12) : '') + ' Quiz খেলো →</button>' +
    '</div></div>';
  panel.innerHTML = studyBar + fold('intro', 'Overview', '<p class="intro">' + esc(cur.intro || '') + '</p>') + (ex ? fold('ext', 'Empire Extent', ex) : '') + (ch ? fold('chips', 'Filter by Type', ch) : '') +
    scopeHtml() + '<input id="q" class="find" placeholder="এই page-এ Search করো… (' + cur.items.filter(inScope).length + ')"><div id="list" class="list"></div>';
  fillList('');
  $('#q').addEventListener('input', function (e) { fillList(e.target.value); });
}

/* ---------------- print / outline-map practice ---------------- */
var printing = false, printKind = '';
function printMap(kind) {   // num: numbered pins + answer key · dot: unnamed dots · blank: borders only · named: revision sheet
  if (printing || !cur || !cur.items) return; printing = true; printKind = kind;
  var vis = cur.items.filter(visible), base0 = curBase, prG = L.layerGroup(), view = [map.getCenter(), map.getZoom()];
  document.body.classList.add('printing', 'pr-' + kind);
  setLabels(false); setBase('offline', true); sel = null; tmpG.clearLayers(); if (flowG) flowG.clearLayers(); updateRvBar(null); map.closePopup();
  if (kind === 'blank') map.removeLayer(layerG);
  if (kind === 'num') vis.forEach(function (it, i) {
    L.marker(it.a, { interactive: false, keyboard: false, icon: L.divIcon({ className: 'pnum', html: String(i + 1), iconSize: null }) }).addTo(prG);
  });
  prG.addTo(map);
  var key = document.createElement('section'); key.id = 'printKey';
  var head = '<h2>' + esc(cur.title) + (cur.bn ? ' · ' + esc(cur.bn) : '') + '</h2>';
  if (kind === 'num') key.innerHTML = head + '<h3>উত্তরপত্র</h3><ol>' + vis.map(function (it) { return '<li><b>' + esc(it.n) + '</b>' + (it.s ? ' — ' + esc(it.s) : '') + '</li>'; }).join('') + '</ol>';
  else if (kind === 'dot' || kind === 'blank') key.innerHTML = head + '<h3>এই জায়গাগুলো ম্যাপে বসাও / চিনে লেখো</h3><ol>' + vis.map(function (it) { return '<li>' + esc(it.n) + '</li>'; }).join('') + '</ol>';
  else key.innerHTML = '';
  var ttl = document.createElement('div'); ttl.id = 'printTitle'; ttl.innerHTML = head + '<small>GeoOnline · geoonline.vercel.app</small>';
  document.body.appendChild(ttl); document.body.appendChild(key);
  map.invalidateSize({ animate: false });
  var fb = vis.length ? scopeBounds() : null;
  if (fb) map.fitBounds(fb.pad(0.08), { maxZoom: cur.world ? 5 : 8 }); else fit();
  drawNames();
  var done = function () {
    window.removeEventListener('afterprint', done); if (!printing) return; printing = false; printKind = '';
    document.body.classList.remove('printing', 'pr-' + kind); key.remove(); ttl.remove(); map.removeLayer(prG);
    if (!map.hasLayer(layerG)) layerG.addTo(map);
    setBase(base0, true); setLabels(mode === 'study' && bst.esri);
    map.invalidateSize({ animate: false }); map.setView(view[0], view[1]); drawNames(); renderRiverFlow();
  };
  window.addEventListener('afterprint', done);
  var launched = false;
  var goPrint = function () {
    if (launched || !printing) return; launched = true;
    drawNames();
    setTimeout(function () { window.print(); setTimeout(done, 400); }, 280);
  };
  loadRemote('countries').then(goPrint).catch(goPrint);
  setTimeout(goPrint, 1200);
}

/* ---------------- top-bar Print popover (beside Style) ---------------- */
var closePrintPop = function () {};
function initPrintUI() {
  var btn = $('#pBtn'), pop = $('#pPop');
  if (!btn || !pop) return;
  var open = function (on) {
    pop.classList.toggle('on', on);
    btn.classList.toggle('on', on);
    if (on) {
      var bp = $('#bPop'), bb = $('#bBtn');
      if (bp) bp.classList.remove('on');
      if (bb) bb.classList.remove('on');
      pop.innerHTML = '<div class="bhead"><b>Print / Blank Map Practice</b><button type="button" data-px="close" aria-label="বন্ধ">✕</button></div>' +
        '<p class="pp-intro">Map paper-এ print বা PDF করো (Print dialog-এ "Save as PDF")।</p>' +
        '<div class="prow">' +
          '<button type="button" data-pk="num">Numbered Map<small>Next page-এ Answer Key</small></button>' +
          '<button type="button" data-pk="dot">Dots Only<small>নাম লিখে practice</small></button>' +
          '<button type="button" data-pk="blank">Blank Outline<small>শুধু border</small></button>' +
          '<button type="button" data-pk="named">Named Sheet<small>Revision sheet</small></button>' +
        '</div>';
      clampPop(pop);
    }
  };
  closePrintPop = function () { open(false); };
  btn.onclick = function (e) { e.stopPropagation(); open(!pop.classList.contains('on')); };
  document.addEventListener('click', function (e) { if (!e.target.closest('#pPop') && !e.target.closest('#pBtn')) open(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') open(false); });
  pop.addEventListener('click', function (e) {
    e.stopPropagation();
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.px === 'close') { open(false); return; }
    if (b.dataset.pk) { open(false); printMap(b.dataset.pk); }
  });
}

/* ---------------- top-bar Info modal (UPSC · WBCS · SSC Master Sheet) ---------------- */
var closeInfoModal = function () {};
function autoChapterRecords(p) {
  var recs = [];
  if (!p || !p.items || !p.items.length) return recs;
  var items = p.items.filter(function (it) { return isSyllabusItem(p, it); });

  // 1. Census choropleth maps: automatic Top / Bottom / India average records
  if (p.remote && p.remote.metric && GEO.CENSUS && GEO.CENSUS.metrics[p.remote.metric]) {
    var CE = GEO.CENSUS, m = p.remote.metric, M = CE.metrics[m], fmt = function (v) { return Number(v).toLocaleString('en-IN'); };
    var unit = m === 'pop' ? '' : (M.unit === '%' ? '%' : M.unit === '/km²' ? ' /km²' : '');
    var ranked = Object.keys(CE.states).filter(function (k) { return CE.states[k][m] != null; })
      .sort(function (a, b) { return CE.states[b][m] - CE.states[a][m]; });
    var nmOf = function (k) { return (p.remote.info && p.remote.info[k] && p.remote.info[k][0]) || k; };
    if (ranked.length) {
      var hi = ranked[0], lo = ranked[ranked.length - 1];
      recs.push(['Highest in India', nmOf(hi) + ' (' + fmt(CE.states[hi][m]) + unit + ')', 'Top 3: ' + ranked.slice(0, 3).map(function (k) { return nmOf(k) + ' (' + fmt(CE.states[k][m]) + unit + ')'; }).join(' · ')]);
      recs.push(['Lowest in India', nmOf(lo) + ' (' + fmt(CE.states[lo][m]) + unit + ')', 'Bottom 3: ' + ranked.slice(-3).reverse().map(function (k) { return nmOf(k) + ' (' + fmt(CE.states[k][m]) + unit + ')'; }).join(' · ')]);
      recs.push(['All-India Average (Census 2011)', fmt(CE.india[m]) + unit, M.label + ' — ' + ranked.length + ' States & UTs ranked.']);
    }
    return recs;
  }

  // 2. International Grouping maps: automatic Members / Observers / India status
  if (p.remote && p.remote.src === 'grouping' && GEO.GROUPINGS && GEO.GROUPINGS[p.remote.g]) {
    var GR = GEO.GROUPINGS[p.remote.g];
    var mem = GR.members || [], obs = GR.observers || [], part = GR.partners || [], app = GR.applicants || [];
    var indRole = mem.indexOf('India') >= 0 ? 'Full Member' : obs.indexOf('India') >= 0 ? 'Observer' : part.indexOf('India') >= 0 ? 'Dialogue / Partner' : app.indexOf('India') >= 0 ? 'Applicant' : 'Not a Member';
    recs.push(['Total Members', mem.length + ' Member Countries', (obs.length ? obs.length + ' Observers' : '') + (part.length ? (obs.length ? ' · ' : '') + part.length + ' Partners' : '') + (app.length ? ' · ' + app.length + ' Applicants' : '') || 'Official full members shown on map.']);
    recs.push(['India\'s Status', indRole, (GR.notes && GR.notes.India) || 'Check India\'s strategic engagement in this grouping.']);
    if (obs.length) recs.push(['Observers (' + obs.length + ')', obs.slice(0, 6).join(', ') + (obs.length > 6 ? '…' : ''), 'Observer countries/states.']);
    if (part.length) recs.push(['Partners (' + part.length + ')', part.slice(0, 6).join(', ') + (part.length > 6 ? '…' : ''), 'Dialogue / partner states.']);
    return recs;
  }

  // 3. Smart Superlative & High-Yield Extractor for every chapter
  var BUCKETS = [
    ['Largest / Longest', /\b(largest|longest|biggest|widest|vastest)\b/i],
    ['Smallest / Shortest / Lowest', /\b(smallest|shortest|lowest|driest|tiniest)\b/i],
    ['Highest / Tallest / Deepest', /\b(highest|tallest|deepest|wettest)\b/i],
    ['Man-Made / Artificial', /\b(man-made|manmade|artificial|canal|barrage|reservoir|dam|dockyard|constructed|built by)\b/i],
    ['Oldest / First / Only', /\b(oldest|earliest|first|1st|only\s+(?:active|floating|natural|riverine|mixed|country|state|indian|site|lake|national))\b/i],
    ['UNESCO / Ramsar / Special Record', /\b(unesco|ramsar|world heritage|montreux|gi tag|biosphere|capital of|sorrow of|niagara|ruhr|granar)\b/i]
  ];
  var used = {};
  BUCKETS.forEach(function (bk) {
    var hits = [];
    items.forEach(function (it) {
      var txt = [it.d, it.s, it.dt && it.dt.idea, it.dt && it.dt.more].filter(Boolean).join(' · ');
      if (bk[1].test(txt) && hits.length < 4) {
        if (!used[bk[0] + '|' + it.n]) { used[bk[0] + '|' + it.n] = 1; hits.push(it); }
      }
    });
    if (hits.length) {
      var first = hits[0];
      var sub = hits.length > 1
        ? hits.map(function (x) { return x.n + (x.d ? ' — ' + x.d.slice(0, 95) + (x.d.length > 95 ? '…' : '') : ''); }).join(' | ')
        : (first.d || first.s || '');
      recs.push([bk[0], hits.map(function (x) { return x.n; }).slice(0, 3).join(' · '), sub]);
    }
  });
  return recs;
}
function chapterDistributionHtml(p) {
  if (!p || !p.items || !p.items.length) return '';
  var items = p.items.filter(function (it) { return isSyllabusItem(p, it); });
  var h = '';
  // Category/type breakdown
  if (p.types) {
    var tRows = Object.keys(p.types).map(function (k) {
      if (p.hideTypes && p.hideTypes.indexOf(k) >= 0) return null;
      var c = items.filter(function (it) { return it.t === k; }).length;
      return c ? [p.types[k][0], p.types[k][1], c] : null;
    }).filter(Boolean).sort(function (a, b) { return b[2] - a[2]; });
    if (tRows.length >= 2) {
      h += '<div class="im-dist-box"><h4>Category Breakdown</h4><div class="im-pills">' +
        tRows.map(function (r) { return '<span class="im-pill"><i style="background:' + r[1] + '"></i>' + esc(r[0]) + '<b>' + r[2] + '</b></span>'; }).join('') +
        '</div></div>';
    }
  }
  // Top States / Continents breakdown (high-yield for "maximum in which state?" questions)
  if (RG) {
    var cnt = {}, pre = p.world ? 'c:' : 's:';
    items.forEach(function (it) {
      (it.rk || []).forEach(function (k) { if (k.indexOf(pre) === 0) cnt[k] = (cnt[k] || 0) + 1; });
    });
    var keys = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 10);
    if (keys.length >= 2) {
      var labelOf = function (k) { var code = k.slice(2); return pre === 's:' ? (RG.states[code] || code) : (RG.cont[code] || code); };
      h += '<div class="im-dist-box"><h4>' + (p.world ? 'Continent Distribution' : 'Top States / UTs (Maximum Count)') + '</h4><div class="im-pills">' +
        keys.map(function (k, idx) { return '<span class="im-pill' + (idx === 0 ? ' top' : '') + '">' + esc(labelOf(k)) + '<b>' + cnt[k] + '</b></span>'; }).join('') +
        '</div></div>';
    }
  }
  return h ? '<div class="im-dist">' + h + '</div>' : '';
}
function itemExtraSummary(it, p) {
  var parts = [];
  if (it.rn) {
    var rn = it.rn;
    if (rn.src && rn.mouth) parts.push('Flow: ' + rn.src[2] + ' → ' + rn.mouth[2]);
    if (rn.parent) parts.push((rn.role === 'dist' ? 'Distributary of ' : rn.role === 'head' ? 'Headstream of ' : (rn.bank === 'L' ? 'Left-bank trib. of ' : rn.bank === 'R' ? 'Right-bank trib. of ' : 'Trib. of ')) + rn.parent);
  }
  if (it.d) parts.push(it.d);
  if (it.dt) {
    if (it.dt.old) parts.push('Old name: ' + it.dt.old);
    if (it.dt.idea) parts.push('Core idea: ' + it.dt.idea);
    if (it.dt.books && it.dt.books.length) parts.push('Works: ' + it.dt.books.map(function (b) { return b.t + (b.y ? ' (' + b.y + ')' : ''); }).join(', '));
  }
  if (it.x && it.x.length) parts.push(it.x.slice(0, 4).join(' · '));
  return parts.join(' · ');
}
function buildInfoHtml(p) {
  var cap = (window.GEO_INFO || {})[p.id] || null;
  var items = (p.items || []).filter(function (it) { return isSyllabusItem(p, it); });
  var records = cap && cap.records && cap.records.length ? cap.records : autoChapterRecords(p);
  var sub = (cap && cap.sub) || ((p.bn ? p.bn + ' · ' : '') + 'UPSC · WBCS · SSC Complete One-Page Revision Sheet');
  var statAll = store.get('stat', {});
  var pr = pageProg(p, statAll);

  var h = '<div class="im-box">' +
    '<header class="im-head">' +
      '<div class="im-ht">' +
        '<h2 id="infoTitle">' + esc(p.title) + ' — Master Info Sheet</h2>' +
        '<small>' + esc(sub) + ' · ' + items.length + ' items · Progress ' + pr.cleared + '/' + pr.total + ' (' + pr.pctLabel + ')</small>' +
      '</div>' +
      '<div class="im-acts">' +
        '<input id="infoFind" type="search" placeholder="Search notes &amp; table…">' +
        '<button type="button" class="im-btn" data-ix="print">Print / PDF</button>' +
        '<button type="button" class="im-x" data-ix="close" aria-label="Close">✕</button>' +
      '</div>' +
    '</header>' +
    '<div class="im-body" id="infoBody">';

  if (p.intro) {
    h += '<p class="im-intro">' + esc(p.intro) + '</p>';
  }

  if (records.length) {
    h += '<section class="im-sec"><h3>Superlatives, Records &amp; Must-Know Facts <small>(Largest · Smallest · Highest · Man-Made · First)</small></h3>' +
      '<div class="im-grid">' + records.map(function (r) {
        return '<div class="im-card"><small>' + esc(r[0]) + '</small><b>' + esc(r[1]) + '</b>' + (r[2] ? '<p>' + esc(r[2]) + '</p>' : '') + '</div>';
      }).join('') + '</div></section>';
  }

  if (cap && cap.tables && cap.tables.length) {
    cap.tables.forEach(function (tb) {
      h += '<section class="im-sec"><h3>' + esc(tb.title) + '</h3><div class="im-tw"><table class="im-tbl"><thead><tr>' +
        tb.head.map(function (x) { return '<th>' + esc(x) + '</th>'; }).join('') +
        '</tr></thead><tbody>' + tb.rows.map(function (row) {
          return '<tr>' + row.map(function (c, ci) { return ci === 0 ? '<td><b>' + esc(c) + '</b></td>' : '<td>' + esc(c) + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table></div></section>';
    });
  }

  if (cap && cap.traps && cap.traps.length) {
    h += '<section class="im-sec"><h3>UPSC / SSC Exam Traps &amp; One-Liners</h3><ul class="im-traps">' +
      cap.traps.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') +
      '</ul></section>';
  }

  h += chapterDistributionHtml(p);

  if (items.length) {
    var sorted = items.slice().sort(function (a, b) {
      var ta = p.types && p.types[a.t] ? p.types[a.t][0] : '';
      var tb = p.types && p.types[b.t] ? p.types[b.t][0] : '';
      return ta.localeCompare(tb) || a.n.localeCompare(b.n);
    });
    h += '<section class="im-sec"><h3>Complete Chapter Reference Table <small>(' + sorted.length + ' items — নাম click করলে map-এ যাবে)</small></h3>' +
      '<div class="im-tw"><table class="im-tbl im-all" id="infoTbl"><thead><tr><th>#</th><th>Name</th>' +
      (p.types ? '<th>Category</th>' : '') + '<th>Location / Meta</th><th>Complete Exam Notes</th></tr></thead><tbody>' +
      sorted.map(function (it, idx) {
        var cat = p.types && p.types[it.t] ? p.types[it.t][0] : '';
        var loc = (it.dt && it.dt.era ? it.dt.era + ' · ' : '') + (it.s || '');
        var note = itemExtraSummary(it, p);
        return '<tr data-itxt="' + esc((it.n + ' ' + cat + ' ' + loc + ' ' + note).toLowerCase()) + '">' +
          '<td>' + (idx + 1) + '</td>' +
          '<td><button type="button" class="im-jump" data-ij="' + it.i + '">' + esc(it.n) + '</button></td>' +
          (p.types ? '<td><span class="im-cat">' + esc(cat) + '</span></td>' : '') +
          '<td>' + esc(loc) + '</td>' +
          '<td>' + esc(note) + '</td></tr>';
      }).join('') + '</tbody></table></div></section>';
  }

  h += '</div></div>';
  return h;
}
function initInfoUI() {
  var btn = $('#infoBtn'), modal = $('#infoModal');
  if (!btn || !modal) return;
  var open = function (on) {
    if (on && !cur) return;
    if (on) {
      closePrintPop();
      var bp = $('#bPop'), bb = $('#bBtn');
      if (bp) bp.classList.remove('on');
      if (bb) bb.classList.remove('on');
      modal.innerHTML = cur.items ? buildInfoHtml(cur) : '<div class="im-box"><header class="im-head"><h2>Loading…</h2><button type="button" class="im-x" data-ix="close">✕</button></header><div class="im-body"><p class="im-intro">Map data load হচ্ছে…</p></div></div>';
    }
    modal.classList.toggle('on', on);
    btn.classList.toggle('on', on);
    modal.setAttribute('aria-hidden', !on);
    document.body.classList.toggle('modal-open', on);
  };
  closeInfoModal = function () { open(false); };
  btn.onclick = function () { open(!modal.classList.contains('on')); };
  modal.addEventListener('click', function (e) {
    if (e.target === modal) { open(false); return; }
    var x = e.target.closest('[data-ix]');
    if (x) {
      if (x.dataset.ix === 'close') open(false);
      else if (x.dataset.ix === 'print') {
        document.body.classList.add('printing-info');
        var fin = function () { window.removeEventListener('afterprint', fin); document.body.classList.remove('printing-info'); };
        window.addEventListener('afterprint', fin);
        setTimeout(function () { window.print(); setTimeout(fin, 400); }, 100);
      }
      return;
    }
    var j = e.target.closest('[data-ij]');
    if (j && cur && cur.items) {
      var it = cur.items[+j.dataset.ij];
      open(false);
      if (it) { if (mode !== 'study') setMode('study'); select(it, true); }
    }
  });
  modal.addEventListener('input', function (e) {
    if (e.target.id !== 'infoFind') return;
    var q = e.target.value.trim().toLowerCase();
    var rows = modal.querySelectorAll('#infoTbl tbody tr');
    for (var i = 0; i < rows.length; i++) {
      rows[i].hidden = !!(q && rows[i].dataset.itxt.indexOf(q) < 0);
    }
    var cards = modal.querySelectorAll('.im-card');
    for (var c = 0; c < cards.length; c++) {
      cards[c].hidden = !!(q && cards[c].textContent.toLowerCase().indexOf(q) < 0);
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('on')) open(false);
  });
}

/* ---------------- quiz ---------------- */
// per-place memory of right/wrong/latest answers: [rightCount, wrongCount, lastOk (1|0)]
function statsOf(pid) { var s = store.get('stat', {}); return s[pid] || {}; }
function recStat(it, ok) {
  if (!it || !it.p) return;
  if (!isSyllabusItem(it.p, it)) return;
  var pid = (it.p._srcMap && it.p._srcMap[it.n]) || (it.p.group !== 'mix' && !it.p._sec ? it.p.id : null);
  if (!pid) return;
  var s = store.get('stat', {}), m = s[pid] = s[pid] || {}, prev = m[it.n] || [0, 0, 0];
  m[it.n] = [prev[0] + (ok ? 1 : 0), prev[1] + (ok ? 0 : 1), ok ? 1 : 0];
  store.set('stat', s);
}
function weakItems() {
  var statAll = store.get('stat', {});
  return cur.items.filter(visible).filter(function (it) {
    if (!isSyllabusItem(cur, it)) return false;
    var r = itemStatOf(it, statAll);
    return r && !isItemCleared(r);
  });
}
function remItems() {
  var statAll = store.get('stat', {});
  return cur.items.filter(visible).filter(function (it) {
    return isSyllabusItem(cur, it) && !isItemCleared(itemStatOf(it, statAll));
  });
}
function prioritise(items) {   // wrong first, then uncleared, then already-cleared
  var statAll = store.get('stat', {});
  return items.map(function (it) {
    var r = itemStatOf(it, statAll);
    var cleared = isItemCleared(r);
    var tier = (r && !cleared) ? 2 : (!cleared ? 1 : 0);
    return { it: it, tier: tier, k: Math.random() };
  }).sort(function (a, b) { return (b.tier - a.tier) || (b.k - a.k); }).map(function (x) { return x.it; });
}
function quizSetup() {
  var GI = window.GEO_ICON, statAll = store.get('stat', {});
  var vis = cur.items.filter(visible), pts = vis.filter(function (i) { return i.k === 'pt'; });
  var ordPool = vis.filter(function (i) { return i.k === 'pt' || (isRiverPage(cur) && i.k === 'line'); });
  var visSyl = vis.filter(function (it) { return isSyllabusItem(cur, it); });
  var visClr = visSyl.filter(function (it) { return isItemCleared(itemStatOf(it, statAll)); }).length;
  var ptsClr = pts.filter(function (it) { return isSyllabusItem(cur, it) && isItemCleared(itemStatOf(it, statAll)); }).length;
  var chProg = pageProg(cur, statAll);
  var isFiltered = visSyl.length < chProg.total || !!scope;
  var weak = weakItems().length, rem = remItems().length;
  var scopeLabel = '';
  if (scope) {
    var so = scopeOpts();
    scopeLabel = so ? so.nm(scope) : scope;
  }
  var card = function (k, iconName, t, d, dis, meta) {
    return '<button class="qmode" data-act="qstart" data-kind="' + k + '"' + (dis ? ' disabled' : '') + '><span class="qm-ic">' + (GI ? GI.svg(iconName, 18) : '') + '</span><div><b>' + t + '</b><small>' + d + '</small></div><em>' + (meta || '') + '</em></button>';
  };
  var progBox = '<div class="qprog">' +
    '<div class="qp-row"><span>Chapter Progress (' + esc(cur.title) + ')</span><b class="' + (chProg.done ? 'pass' : '') + '">' + chProg.cleared + '/' + chProg.total + ' · ' + chProg.pctLabel + (chProg.done ? ' ✓' : '') + '</b></div>' +
    '<div class="qp-bar' + (chProg.done ? ' done' : '') + '"><i style="width:' + chProg.bar + '%"></i></div>' +
    (isFiltered && visSyl.length > 0
      ? '<div class="qp-row sub"><span>' + (scopeLabel ? esc(scopeLabel) : 'Filtered Selection') + '</span><b class="' + (visClr >= visSyl.length ? 'pass' : '') + '">' + visClr + '/' + visSyl.length + ' · ' + fmtPct(visClr, visSyl.length) + (visClr >= visSyl.length ? ' ✓' : '') + '</b></div>' +
        '<div class="qp-bar sub' + (visClr >= visSyl.length ? ' done' : '') + '"><i style="width:' + barPct(visClr, visSyl.length) + '%"></i></div>'
      : '') +
    '<p class="qp-note">' + (chProg.done ? 'এই Chapter-এর সব ' + chProg.total + 'টি জায়গা 100% Complete হয়েছে ✓' : 'সব ' + chProg.total + 'টি জায়গা সঠিকভাবে clear করলে এই Chapter 100% Complete হবে।') + '</p></div>';
  panel.innerHTML = '<h3>Quiz Contest</h3>' + progBox + chipsHtml() + scopeHtml() +
    '<div class="seg"><span>Questions:</span>' + [10, 20, 0].map(function (c) { return '<button data-act="qn" data-n="' + c + '"' + (qCount === c ? ' class="on"' : '') + '>' + (c || 'All (' + vis.length + ')') + '</button>'; }).join('') + '</div>' +
    (rem > 0 && rem < visSyl.length ? card('rem', 'target', 'বাকি জায়গাগুলো Clear করো (' + rem + ' বাকি)', 'যেগুলো এখনো clear হয়নি শুধু সেগুলো নিয়ে quiz — 100% complete করতে।', false, rem + ' left') : '') +
    card('find', 'mapPin', 'Map-এ খুঁজে বের করো', 'নাম দেওয়া থাকবে — map-এ ঠিক জায়গাটায় click করো।', !vis.length, visClr + '/' + visSyl.length) +
    card('name', 'target', 'এটা কোন জায়গা?', 'একটা জায়গা highlight হবে — 4 options থেকে সঠিক নাম বাছো (1–4)।', !vis.length, visClr + '/' + visSyl.length) +
    card('pin', 'compass', 'Blank Map-এ Pin বসাও', 'কোনো marker নেই — ঠিক জায়গায় click করো, distance দেখাবে।', !pts.length, pts.length ? ptsClr + '/' + pts.length : '') +
    card('order', 'route', 'North→South / West→East সাজাও', 'UPSC Prelims pattern — 4টি জায়গা সঠিক ক্রমে সাজাও।', ordPool.length < 4, ordPool.length >= 4 ? ordPool.length + ' pts' : '') +
    (cur.items.filter(visible).filter(nBooks).length >= 4 ? card('book', 'bookMarked', 'এই বইটি কার লেখা?', 'বইয়ের নাম ও সাল দেওয়া থাকবে — 4 জন লেখক থেকে বাছো।') : '') +
    (cur.items.filter(visible).filter(function (x) { return x.dt && x.dt.old && oldClue(x); }).length >= 4 ? card('old', 'hourglass', 'পুরনো নাম → আজকের জায়গা', 'ইতিহাসের নাম দেওয়া থাকবে — আজকের জায়গাটা বাছো।') : '') +
    card('weak', 'shuffle', 'ভুলগুলো আবার প্র্যাকটিস' + (weak ? ' (' + weak + ')' : ''), weak ? 'আগে যেগুলো ভুল করেছ শুধু সেগুলো।' : 'এখনো কোনো ভুল বাকি নেই।', !weak, weak ? weak + ' wrong' : '') +
    (chProg.cleared > 0 || weak ? '<button class="qacts-link" data-act="qreset">এই Chapter-এর Progress reset করো</button>' : '');
}
function mkOrder(items) {
  var gap = cur.world ? (scope ? 0.8 : 2) : (scope ? 0.12 : 0.45);   // a single state is small: allow closer places
  for (var t = 0; t < 60; t++) {
    var dir = Math.random() < 0.55 ? 'ns' : 'we', key = dir === 'ns' ? 'lat' : 'lng', pick = [];
    shuffle(items.slice()).some(function (it) {
      if (pick.every(function (o) { return Math.abs(o.a[key] - it.a[key]) >= gap && o.n !== it.n; })) pick.push(it);
      return pick.length === 4;
    });
    if (pick.length < 4) continue;
    var ans = pick.slice().sort(function (a, b) { return dir === 'ns' ? b.a.lat - a.a.lat : a.a.lng - b.a.lng; });
    return { order: true, dir: dir, items: shuffle(pick), ans: ans, p: cur,
      n: ans.map(function (x) { return x.n; }).join(' → '), s: dir === 'ns' ? 'উত্তর থেকে দক্ষিণ' : 'পশ্চিম থেকে পূর্ব',
      d: ans.map(function (x) { return x.n + ' (' + (dir === 'ns' ? Math.abs(x.a.lat).toFixed(2) + '°' + (x.a.lat >= 0 ? 'N' : 'S') : Math.abs(x.a.lng).toFixed(2) + '°' + (x.a.lng >= 0 ? 'E' : 'W')) + ')'; }).join(' · ') };
  }
  return null;
}
function quizStart(kind, pool, bks0) {
  clearTimeout(autoT);
  var label = kind, partial = !!pool;
  if (kind === 'weak') { kind = 'name'; pool = weakItems(); partial = true; }
  else if (kind === 'rem') { kind = 'name'; pool = remItems(); partial = true; }
  var bks = null;
  if ((kind === 'old' || kind === 'book') && pool && bks0 && bks0.length === pool.length) { bks = bks0; }   // replay of the missed questions only
  else if (kind === 'old') {
    var olds = prioritise(cur.items.filter(visible).filter(function (x) { return x.dt && x.dt.old && oldClue(x); })); if (olds.length < 4) return;
    if (qCount) olds = olds.slice(0, qCount);
    pool = olds; bks = olds.map(function (x) { return { t: oldClue(x), old: true }; });
  }
  else if (kind === 'book') {
    var pairs = []; cur.items.filter(visible).forEach(function (it) { (it.dt && it.dt.books || []).forEach(function (b) { pairs.push([it, b]); }); });
    if (cur.items.filter(visible).filter(nBooks).length < 4) return;
    pairs = shuffle(pairs); if (qCount) pairs = pairs.slice(0, qCount);
    pool = pairs.map(function (x) { return x[0]; }); bks = pairs.map(function (x) { return x[1]; });
  }
  var canOrd = function (it) { return it.k === 'pt' || (isRiverPage(cur) && it.k === 'line'); };
  var items = pool || cur.items.filter(visible).filter(function (it) { return kind === 'pin' ? it.k === 'pt' : kind === 'order' ? canOrd(it) : true; });
  if (kind === 'order') items = items.filter(canOrd);
  if (!items.length || (kind === 'order' && items.length < 4)) return;
  var qs;
  if (kind === 'order') {
    var want = qCount || Math.min(15, Math.max(5, Math.floor(items.length / 4))); qs = [];
    for (var i = 0; i < want * 3 && qs.length < want; i++) { var o = mkOrder(items); if (o) qs.push(o); }
    if (!qs.length) return;
  } else if (kind === 'book' || kind === 'old') qs = pool;
  else {
    qs = pool ? shuffle(items.slice()) : prioritise(items);
    if (label === 'rem' && qCount) qs = qs.slice(0, qCount);
    else if (!pool && qCount) qs = qs.slice(0, qCount);
  }
  Q = { kind: kind, label: label, partial: partial, bks: bks, wrongBk: [], qs: qs, i: 0, ok: 0, streak: 0, bestStreak: 0, wrong: [], t0: Date.now(), lock: false, km: 0 };
  setLabels(false);
  fit(); clearInterval(tick);
  tick = setInterval(function () { var e = $('#qt'); if (e && Q) { var s = Math.floor((Date.now() - Q.t0) / 1000); e.textContent = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); } }, 500);
  quizAsk();
}
function quizAsk() {
  clearTimeout(autoT); Q.lock = false; Q.cur = Q.qs[Q.i]; Q.bk = Q.bks ? Q.bks[Q.i] : null; Q.pick = []; sel = null;
  render(); quizPanel();
  if (Q.kind === 'name') { ring(Q.cur, '#ffc53d'); if (Q.cur.k === 'pt' && Q.cur.L) { Q.cur.L.setStyle({ fillColor: '#ffc53d', radius: 9, color: '#111' }); Q.cur.L.bringToFront(); } focusOn(Q.cur, false); }
}
function quizPanel() {
  var GI = window.GEO_ICON, it = Q.cur, n = Q.qs.length;
  var h = '<div class="qbar"><span>Q ' + (Q.i + 1) + '/' + n + '</span><span>' + (GI ? GI.svg('check', 13) : '') + ' ' + Q.ok + '</span><span>' + (GI ? GI.svg('flame', 13) : '') + ' ' + Q.streak + '</span><span id="qt">0:00</span></div><div class="prog"><i style="width:' + (Q.i / n * 100) + '%"></i></div>';
  if (Q.kind === 'order') {
    h += '<div class="ask"><small>' + (it.dir === 'ns' ? 'North → South সাজাও (সবচেয়ে উত্তরেরটা আগে)' : 'West → East সাজাও (সবচেয়ে পশ্চিমেরটা আগে)') + '</small><h2>' + (it.dir === 'ns' ? 'North ↓ South' : 'West → East') + '</h2><p class="hint">ক্রম অনুযায়ী click করো (1–4)</p></div><div class="opts">' +
      it.items.map(function (o, i) { var k = Q.pick.indexOf(o); return '<button data-act="ord" data-i="' + i + '"' + (k >= 0 ? ' class="picked"' : '') + '><kbd>' + (k >= 0 ? '#' + (k + 1) : i + 1) + '</kbd>' + esc(o.n) + ' <small>' + esc(o.s) + '</small></button>'; }).join('') + '</div>' +
      (Q.pick.length ? '<button class="btn ghost" data-act="ordreset">Reset Order</button>' : '');
  } else if (Q.kind === 'name' || Q.kind === 'book' || Q.kind === 'old') {
    var okx = function (x) { return x !== it && x.n !== it.n && (Q.kind !== 'book' || nBooks(x)); };
    var near = cur.items.filter(inScope), pool = near.filter(function (x) { return okx(x) && x.t === it.t; });
    if (pool.length < 3) pool = near.filter(okx);
    if (pool.length < 3) pool = cur.items.filter(function (x) { return okx(x) && x.t === it.t; });
    if (pool.length < 3) pool = cur.items.filter(okx);
    var seen = {}, opts = [it]; shuffle(pool).forEach(function (x) { if (opts.length < 4 && !seen[x.n]) { seen[x.n] = 1; opts.push(x); } }); shuffle(opts); Q.opts = opts;
    h += (Q.kind === 'old' ? '<div class="ask"><small>ইতিহাসে এই নামে পরিচিত ছিল — আজ কোন জায়গা?</small><h2 class="bkq">' + esc(Q.bk.t) + '</h2><p class="hint"></p></div>' : Q.kind === 'book' ? '<div class="ask"><small>এই বইটি কার লেখা?</small><h2 class="bkq">' + esc(Q.bk.t) + '</h2><p class="hint">' + esc([Q.bk.y, Q.bk.lang].filter(Boolean).join(' · ')) + '</p></div>'
      : '<div class="ask"><small>Highlight করা জায়গাটা কোনটা?</small><h2>?</h2><p class="hint"></p></div>') + '<div class="opts">' + opts.map(function (o, i) { return '<button data-act="opt" data-i="' + i + '"><kbd>' + (i + 1) + '</kbd>' + esc(o.n) + '</button>'; }).join('') + '</div>';
  } else {
    h += '<div class="ask"><small>' + (Q.kind === 'pin' ? 'Blank Map-এ ঠিক জায়গায় click করো' : 'Map-এ ঠিক চিহ্নে click করো') + '</small><h2>' + esc(it.n) + '</h2><p class="hint" id="hint"></p></div>';
  }
  h += '<div id="fb"></div><div class="qacts">' + (Q.kind === 'order' ? '' : '<button data-act="qhint">Hint</button>') + '<button data-act="qskip">Skip</button><button data-act="qquit">End Quiz</button></div>';
  panel.innerHTML = h; panel.scrollTop = 0;
}
function orderPick(i) {
  if (!Q || Q.lock || Q.kind !== 'order') return;
  var o = Q.cur.items[i]; if (!o || Q.pick.indexOf(o) >= 0) return;
  Q.pick.push(o);
  if (Q.pick.length < 4) { quizPanel(); return; }
  orderCheck(false);
}
function orderCheck(skipped) {
  var c = Q.cur, ok = !skipped && Q.pick.every(function (o, i) { return o === c.ans[i]; });
  c.ans.forEach(function (o, i) {
    if (o.k === 'line' && o.c) L.polyline(o.c, { color: ok ? '#1f9d7a' : '#0369a1', weight: 4, opacity: 0.9, interactive: false }).addTo(tmpG);
    L.circleMarker(o.a, { radius: 9, color: '#fff', weight: 2, fillColor: ok ? '#1f9d7a' : '#16324f', fillOpacity: 1, interactive: false }).addTo(tmpG);
    tag(o, (i + 1) + '. ' + o.n, ok ? 'ok' : '');
    recStat(o, ok);
  });
  map.fitBounds(L.latLngBounds(c.ans.map(function (o) { return o.a; })).pad(0.35), { maxZoom: cur.world ? 5 : 7 });
  var yours = skipped ? '' : 'Your order: <b>' + Q.pick.map(function (o) { return esc(o.n); }).join(' → ') + '</b>';
  answer(ok, yours, true);
}
function answer(ok, extra, noStat) {
  if (!Q || Q.lock) return; Q.lock = true; var it = Q.cur, GI = window.GEO_ICON;
  if (!noStat) recStat(it, ok);
  if (ok) {
    Q.ok++; Q.streak++; Q.bestStreak = Math.max(Q.bestStreak, Q.streak);
    bumpDaily();
    playTone('ok', Q.streak);
  } else {
    Q.streak = 0; Q.wrong.push(it); if (Q.bks) Q.wrongBk.push(Q.bk);
    playTone('no');
  }
  renderSideMe();
  var combo = ok && Q.streak >= 3
    ? '<span class="qcombo">' + (Q.streak >= 10 ? '🏆 ' + Q.streak + 'x Unstoppable!' : Q.streak >= 5 ? '⚡ ' + Q.streak + 'x On Fire!' : '🔥 ' + Q.streak + 'x Streak!') + '</span>'
    : '';
  var fb = $('#fb'); if (fb) fb.innerHTML = '<div class="fb ' + (ok ? 'ok' : 'no') + '"><div class="fb-top"><b>' + (ok ? 'Correct!' : 'Wrong') + '</b>' + combo + '</div> ' + (extra || '') + '<div class="fbn">' + esc(it.n) + ' <small>' + esc(it.s) + '</small></div><p>' + esc(it.d) + '</p></div><button class="next" data-act="qnext">' + (Q.i + 1 < Q.qs.length ? 'Next Question →' : 'See Result →') + '</button>';
  var qacts = panel.querySelector('.qacts');
  if (qacts) qacts.querySelectorAll('[data-act="qhint"],[data-act="qskip"]').forEach(function (b) { b.hidden = true; });
  var bar = panel.querySelector('.qbar'); if (bar) { bar.children[1].innerHTML = (GI ? GI.svg('check', 13) : '') + ' ' + Q.ok; bar.children[2].innerHTML = (GI ? GI.svg('flame', 13) : '') + ' ' + Q.streak; }
  if (ok && Q.kind !== 'pin' && Q.kind !== 'order' && Q.kind !== 'book' && Q.kind !== 'old') autoT = setTimeout(quizNext, 1400);
}
function geoDay(offsetDays) {
  var d = new Date(Date.now() + (offsetDays || 0) * 864e5);
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
}
function geoStreak() {
  var s = store.get('streak', { day: '', n: 0 });
  return (s.day === geoDay(0) || s.day === geoDay(-1)) ? (s.n || 0) : 0;
}
function bumpGeoStreak() {
  var s = store.get('streak', { day: '', n: 0 }), t = geoDay(0), y = geoDay(-1);
  if (s.day !== t) {
    s = { day: t, n: s.day === y ? (s.n || 0) + 1 : 1 };
    store.set('streak', s);
  }
}
function geoStats() {
  var statAll = store.get('stat', {});
  var pages = GEO.pages.filter(function (p) { return p.group !== 'mix' && !p._sec; });
  var roll = rollupPages(pages, statAll);
  var next = null;
  for (var i = 0; i < pages.length; i++) {
    if (!pageProg(pages[i], statAll).done) { next = pages[i]; break; }
  }
  return {
    totalCh: roll.totalCh,
    doneCh: roll.doneCh,
    total: roll.total,
    cleared: roll.cleared,
    pct: roll.pct,
    pctLabel: roll.pctLabel,
    bar: roll.bar,
    done: roll.done,
    streak: geoStreak(),
    rank: rankOf(roll.cleared),
    daily: dailyProg(),
    next: next || pages[0],
    stat: statAll
  };
}
function renderSideMe() {
  var el = $('#sideMe'); if (!el) return;
  var GI = window.GEO_ICON, st = geoStats();
  el.innerHTML =
    '<div class="me-top"><b title="' + esc(st.rank.bn) + '">' + (GI ? GI.svg('award', 12) : '') + ' ' + esc(st.rank.name) + '</b><span>' + st.pctLabel + '</span></div>' +
    '<div class="bar"><i style="width:' + st.bar + '%"></i></div>' +
    '<div class="me-bot"><span>' + st.cleared.toLocaleString() + '/' + st.total.toLocaleString() + '</span><span>' + (GI ? GI.svg('flame', 11) : '') + ' ' + st.streak + 'd · ' + st.doneCh + '/' + st.totalCh + ' Ch</span></div>';
}
function startSectionQuiz(groupKey) {
  var g = GROUPS.filter(function (x) { return x[0] === groupKey; })[0];
  var ps = GEO.pages.filter(function (p) { return p.group === groupKey && !p._sec; });
  if (!ps.length) return;
  var sid = 'sec-' + groupKey;
  if (!GEO.byId[sid]) {
    var pts = [], seen = {}, srcMap = {};
    var addPt = function (n, la, ln, s, d, title, pid) {
      var k = String(n).toLowerCase() + '|' + Math.round(la * 10) + '|' + Math.round(ln * 10);
      if (seen[k]) return; seen[k] = 1;
      srcMap[n] = pid;
      pts.push([n, la, ln, s || '', (d || '') + ' — [' + title + ']']);
    };
    ps.forEach(function (p) {
      (p.pts || []).forEach(function (a) { addPt(a[0], a[1], a[2], a[3], a[4], p.title, p.id); });
      if (isRiverPage(p)) {
        var rnet = GEO.RIVER_NET[p.id] || {};
        (p.lines || []).forEach(function (a) {
          var meta = rnet[a[0]], c = a[1], mid = c && c.length ? c[c.length >> 1] : null;
          var pt = (meta && meta.anchor) || mid || (meta && meta.src);
          if (pt) addPt(a[0], pt[0], pt[1], a[2], a[3], p.title, p.id);
        });
        ((p.remote && p.remote.list) || []).forEach(function (r) {
          var meta = rnet[r[1]];
          var pt = meta && (meta.anchor || (meta.src && meta.mouth ? [(meta.src[0] + meta.mouth[0]) / 2, (meta.src[1] + meta.mouth[1]) / 2] : meta.src));
          if (pt) addPt(r[1], pt[0], pt[1], r[2], r[3], p.title, p.id);
        });
      }
    });
    if (pts.length >= 4) {
      GEO.add({
        id: sid, group: groupKey, _sec: true, _srcMap: srcMap,
        title: (g ? g[2] : groupKey) + ' — Section Quiz',
        bn: (g ? g[1] : '') + ' · Section Exam',
        world: ps.some(function (p) { return !!p.world; }),
        color: '#0f766e',
        intro: 'এই Section-এর সব Chapter মিলিয়ে Mixed Exam — প্রতিটি সঠিক উত্তর মূল Chapter-এর Progress-এ যোগ হবে।',
        pts: pts
      });
    } else {
      location.hash = '#/' + ps[0].id + '/quiz';
      return;
    }
  }
  location.hash = '#/' + sid + '/quiz';
}

function quizNext() { if (!Q) return; clearTimeout(autoT); Q.i++; if (Q.i >= Q.qs.length) quizEnd(); else quizAsk(); }
function quizEnd() {
  clearInterval(tick); clearTimeout(autoT); var n = Q.qs.length, pc = exactPct(Q.ok, n), secs = Math.round((Date.now() - Q.t0) / 1000), bestStr = Q.bestStreak || 0;
  bumpGeoStreak();
  var statAll = store.get('stat', {});
  var chProg = pageProg(cur, statAll);
  var visSyl = cur.items.filter(visible).filter(function (it) { return isSyllabusItem(cur, it); });
  var visClr = visSyl.filter(function (it) { return isItemCleared(itemStatOf(it, statAll)); }).length;
  var isFiltered = visSyl.length < chProg.total || !!scope;
  var GI = window.GEO_ICON;
  var badgeIc = GI ? GI.svg(chProg.done ? 'trophy' : 'target', 28) : '';
  var wrong = Q.wrong, kind = Q.kind, again = (Q.label === 'weak' || Q.label === 'rem') ? Q.label : kind;
  var flat = kind === 'order' ? wrong.reduce(function (a, s) { return a.concat(s.items); }, []) : wrong;
  lastQ = { kind: kind, wrong: flat, bks: Q.bks ? Q.wrongBk : null }; Q = null; render(); buildNav(); renderSideMe();
  if (chProg.done || pc >= 80) { playTone('win'); confettiBurst(); }
  var remLeft = remItems().length;
  var row = function (it) { return it.order ? '<div class="row on"><i style="background:#d63f3f"></i><div><b>' + esc(it.n) + '</b><small>' + esc(it.s) + '</small><p>' + esc(it.d) + '</p></div></div>'
    : '<div class="row" data-act="review" tabindex="0" role="button" data-i="' + it.i + '"><i style="background:#d63f3f"></i><div><b>' + esc(it.n) + '</b><small>' + esc(it.s) + '</small><p>' + esc(it.d) + '</p></div></div>'; };
  panel.innerHTML = '<div class="score"><div class="med ' + (chProg.done ? 'pass' : '') + '">' + badgeIc + '</div><div class="big">' + (n - wrong.length) + '<small>/' + n + '</small></div>' +
    '<p>Quiz Score: <b>' + pc + '%</b> · Time ' + Math.floor(secs / 60) + ':' + ('0' + secs % 60).slice(-2) + (bestStr >= 3 ? ' · Best Streak <b>' + bestStr + '🔥</b>' : '') + '</p>' +
    '<div class="qprog end">' +
      '<div class="qp-row"><span>Chapter Progress</span><b class="' + (chProg.done ? 'pass' : '') + '">' + chProg.cleared + '/' + chProg.total + ' · ' + chProg.pctLabel + (chProg.done ? ' ✓ Complete' : '') + '</b></div>' +
      '<div class="qp-bar' + (chProg.done ? ' done' : '') + '"><i style="width:' + chProg.bar + '%"></i></div>' +
      (isFiltered && visSyl.length > 0
        ? '<div class="qp-row sub"><span>Current Filter / Region</span><b class="' + (visClr >= visSyl.length ? 'pass' : '') + '">' + visClr + '/' + visSyl.length + ' · ' + fmtPct(visClr, visSyl.length) + (visClr >= visSyl.length ? ' ✓' : '') + '</b></div>'
        : '') +
    '</div>' +
    (remLeft > 0 ? '<button class="btn" data-act="qstart" data-kind="rem">বাকিগুলো Clear করো (' + remLeft + ')</button> ' : '<button class="btn" data-act="qstart" data-kind="' + again + '">Try Again</button> ') +
    (flat.length >= (kind === 'order' ? 4 : 1) ? '<button class="btn ghost" data-act="qwrong">Wrong Only (' + wrong.length + ')</button> ' : '') +
    '<button class="btn ghost" data-act="study">Back to Study</button></div>' +
    (wrong.length ? '<h3>ভুল উত্তরগুলো</h3><div class="wrongs">' + wrong.map(row).join('') + '</div>' : '<p class="intro" style="text-align:center">' + (chProg.done ? 'দারুণ! পুরো Chapter 100% Complete হয়ে গেছে!' : 'এই Quiz-এ একটাও ভুল হয়নি! বাকিগুলো clear করলে Chapter 100% Complete হবে।') + '</p>');
}
function onItemClick(it) {
  if (mode === 'study') { select(it, false); return; }
  if (!Q || Q.lock || Q.kind !== 'find') return;
  var ok = it === Q.cur || it.n === Q.cur.n;
  if (ok) { ring(Q.cur, '#1f9d7a'); if (it.k === 'pt') it.L.setStyle({ fillColor: '#1f9d7a', radius: 9 }); tag(Q.cur, Q.cur.n, 'ok'); }
  else {
    if (it.k === 'pt') it.L.setStyle({ fillColor: '#d63f3f', radius: 9 }); else if (it.k === 'line') it.L.setStyle({ color: '#d63f3f', weight: 6 }); else it.L.setStyle({ fillColor: '#d63f3f', fillOpacity: 0.85 });
    tag(it, it.n, 'no'); ring(Q.cur, '#1f9d7a'); if (Q.cur.k === 'pt' && Q.cur.L) Q.cur.L.setStyle({ fillColor: '#1f9d7a', radius: 9 }); tag(Q.cur, Q.cur.n, 'ok');
    if (!map.getBounds().pad(-0.08).contains(Q.cur.a)) map.fitBounds(L.latLngBounds([it.a, Q.cur.a]).pad(0.4), { maxZoom: map.getZoom() });
  }
  answer(ok, ok ? '' : 'তুমি ক্লিক করেছ: <b>' + esc(it.n) + '</b>');
}
function onMapClick(e) {
  if (mode === 'study' && sel) { clearSel(); return; }
  if (mode !== 'quiz' || !Q || Q.lock || Q.kind !== 'pin') return;
  var it = Q.cur, km = map.distance(e.latlng, it.a) / 1000, T = cur.world ? 400 : 100, ok = km <= T; Q.km += km;
  L.circleMarker(e.latlng, { radius: 6, color: '#fff', weight: 2, fillColor: ok ? '#1f9d7a' : '#d63f3f', fillOpacity: 1, interactive: false }).addTo(tmpG);
  L.circleMarker(it.a, { radius: 8, color: '#fff', weight: 2, fillColor: '#ffc53d', fillOpacity: 1, interactive: false }).addTo(tmpG);
  L.polyline([e.latlng, it.a], { color: '#111', weight: 2, dashArray: '5 6', interactive: false }).addTo(tmpG);
  L.circle(it.a, { radius: T * 1000, color: '#1f9d7a', weight: 1, fillOpacity: 0.07, interactive: false }).addTo(tmpG);
  tag(it, it.n, 'ok');
  map.fitBounds(L.latLngBounds([e.latlng, it.a]).pad(0.6), { maxZoom: cur.world ? 5 : 7 });
  answer(ok, 'Distance: <b>' + Math.round(km).toLocaleString() + ' km</b> (limit ' + T + ' km)');
}
function reveal() {
  if (Q.kind === 'order') { orderCheck(true); return; }
  var it = Q.cur;
  if (Q.opts) {
    var bs = panel.querySelectorAll('.opts button');
    for (var i = 0; i < bs.length; i++) if (Q.opts[i] === it) bs[i].classList.add('ok');
  }
  if (Q.kind === 'pin') { render(); L.circleMarker(it.a, { radius: 8, color: '#fff', weight: 2, fillColor: '#ffc53d', fillOpacity: 1, interactive: false }).addTo(tmpG); }
  else ring(it, '#1f9d7a');
  tag(it, it.n, 'ok'); focusOn(it, false); answer(false, '(Answer shown)');
}

/* ---------------- chrome ---------------- */
function setMode(m) {
  mode = m; Q = null; clearInterval(tick); clearTimeout(autoT); sel = null; setLabels(m === 'study' && bst.esri);
  document.body.classList.remove('pin');
  document.body.classList.toggle('quiz-mode', m === 'quiz');
  $('#mStudy').classList.toggle('on', m === 'study'); $('#mQuiz').classList.toggle('on', m === 'quiz');
  if (cur && window.history && history.replaceState) {
    var wantHash = '#/' + cur.id + (m === 'quiz' ? '/quiz' : '');
    if (location.hash !== wantHash) history.replaceState(null, '', wantHash);
  }
  panel.scrollTop = 0;
  if (cur && cur.items) { if (m === 'quiz') fit(); render(); renderPanel(); }
}
function foldAllSvg(allOpen) {
  return '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" aria-hidden="true"><path d="M5.5 2.5h7a1 1 0 0 1 1 1v7"/><rect x="2.5" y="5.5" width="8" height="8" rx="1"/><path d="M4.5 9.5h4"/>' + (allOpen ? '' : '<path d="M6.5 7.5v4"/>') + '</svg>';
}
function buildNav() {
  var statAll = store.get('stat', {}), open = store.get('open', {}), subjOpen = store.get('subjOpen', {}), lastSub = '';
  var GI = window.GEO_ICON;
  var h = '<a class="nav-home' + (!cur ? ' on' : '') + '" href="#/"><span class="ic">' + (GI ? GI.svg('home', 14) : '') + '</span><span>Home</span></a>';
  var subjPages = {};
  GROUPS.forEach(function (g) {
    var ps = GEO.pages.filter(function (p) { return p.group === g[0] && !p._sec; });
    if (!subjPages[g[3]]) subjPages[g[3]] = [];
    subjPages[g[3]] = subjPages[g[3]].concat(ps);
  });
  var subjRolls = {};
  Object.keys(subjPages).forEach(function (sk) { subjRolls[sk] = rollupPages(subjPages[sk], statAll); });
  GROUPS.forEach(function (g) {
    var ps = GEO.pages.filter(function (p) { return p.group === g[0] && !p._sec; }); if (!ps.length) return;
    if (g[3] !== lastSub) {
      if (lastSub) h += '</div>';
      lastSub = g[3];
      var S = SUBJECTS.filter(function (s) { return s[0] === g[3]; })[0];
      var sOpen = subjOpen[g[3]] !== false || (cur && cur.group && GROUPS.some(function (x) { return x[0] === cur.group && x[3] === g[3]; }));
      var sr = subjRolls[g[3]] || { cleared: 0, total: 0, pctLabel: '0%', doneCh: 0, totalCh: 0 };
      h += '<div class="sgrp' + (sOpen ? '' : ' shut') + '" data-s="' + g[3] + '"><button class="subj" aria-expanded="' + sOpen + '" title="' + sr.cleared.toLocaleString() + '/' + sr.total.toLocaleString() + ' Cleared · ' + sr.doneCh + '/' + sr.totalCh + ' Chapters 100%">' +
        (GI ? '<span class="sic">' + GI.subj(g[3], 14) + '</span>' : '') +
        '<span class="stx">' + (S ? S[1] : g[3]) + '</span><small>' + sr.pctLabel + '</small><i>' + (sOpen ? '−' : '＋') + '</i></button>';
    }
    var gRoll = rollupPages(ps, statAll);
    var isOpen = open[g[0]] || (cur && cur.group === g[0]);
    h += '<div class="grp' + (isOpen ? '' : ' shut') + '" data-g="' + g[0] + '"><button title="' + gRoll.cleared.toLocaleString() + '/' + gRoll.total.toLocaleString() + ' Cleared · ' + gRoll.doneCh + '/' + gRoll.totalCh + ' Chapters 100%"><span class="gtx">' + g[1] + '</span><small>' + gRoll.pctLabel + '</small><i>' + (isOpen ? '−' : '＋') + '</i></button><div class="links">' + ps.map(function (p) {
      var pr = pageProg(p, statAll);
      return '<a href="#/' + p.id + '" data-id="' + p.id + '"' + (cur === p ? ' class="on"' : '') + ' title="' + pr.cleared + '/' + pr.total + ' Cleared">' +
        '<span class="ic">' + (GI ? GI.page(p, 14) : '') + '</span>' +
        '<span class="tx">' + esc(p.title) + '<small>' + esc(p.bn || '') + '</small></span>' +
        (pr.done ? '<span class="st pass">' + (GI ? GI.svg('check', 11) : '') + '100%</span>' : (pr.cleared > 0 ? '<span class="st">' + pr.pctLabel + '</span>' : '')) + '</a>';
    }).join('') + '</div></div>';
  });
  if (lastSub) h += '</div>';
  $('#nav').innerHTML = h;
  renderSideMe();
  syncAll();
}
function syncAll() {
  var b = $('#navAll'); if (!b) return;
  var open = !$('#nav').querySelector('.sgrp.shut, .grp.shut');
  b.innerHTML = foldAllSvg(open); b.dataset.on = open ? '1' : '0';
  b.title = open ? 'Collapse All' : 'Expand All'; b.setAttribute('aria-label', b.title);
}
function syncHomeAll() {
  var b = $('#homeFoldAll'); if (!b) return;
  var open = !$('#home').querySelector('.hsec.shut');
  b.innerHTML = foldAllSvg(open); b.dataset.on = open ? '1' : '0';
  b.title = open ? 'Collapse All' : 'Expand All'; b.setAttribute('aria-label', b.title);
}
function renderHome() {
  var GI = window.GEO_ICON, st = geoStats(), statAll = st.stat, dg = st.daily, rk = st.rank;
  var savedShut = store.get('hshut2', null);
  var nextRankNote = rk.next ? ('পরের Rank "' + rk.next[1] + '"-এর জন্য আরও ' + (rk.next[0] - st.cleared).toLocaleString() + 'টি জায়গা বাকি') : 'সর্বোচ্চ Atlas Master Rank অর্জিত!';
  var h = '<div class="hero">' +
    '<div class="hero-top">' +
      '<div class="hero-t">' +
        '<div class="hero-badges">' +
          '<span class="rank-pill" title="' + esc(nextRankNote) + '">' + (GI ? GI.svg('award', 13) : '') + ' ' + esc(rk.name) + ' <small>' + esc(rk.bn) + '</small></span>' +
          '<span class="daily-pill' + (dg.done ? ' done' : '') + '">' + (GI ? GI.svg(dg.done ? 'check' : 'zap', 12) : '') + ' আজকের টার্গেট: <b>' + dg.n + '/' + dg.target + '</b>' + (dg.done ? ' ✓' : '') + '</span>' +
        '</div>' +
        '<h1>GeoOnline Interactive Map Atlas</h1>' +
        '<p>প্রতিটি Chapter-এর ম্যাপ ঘোরো, Guided Tour দেখো, Master Info Sheet পড়ো আর 100% Quiz Clear করে Rank বাড়াও।</p>' +
      '</div>' +
      '<div class="hero-acts">' +
        (st.next ? '<a class="btn cta" href="#/' + st.next.id + '"><span>' + (st.cleared ? 'Continue' : 'শুরু করো') + ': ' + esc(st.next.title) + '</span>' + (GI ? GI.svg('arrowRight', 14) : '→') + '</a>' : '') +
        '<a class="btn cta-sec" href="#/mix-in/quiz">' + (GI ? GI.svg('sparkles', 14) : '') + '<span>Mega Quiz</span></a>' +
      '</div>' +
    '</div>' +
    '<div class="hero-bot">' +
      '<div class="stats">' +
        '<div><b>' + st.pctLabel + '</b><span>Progress</span></div>' +
        '<div><b>' + st.doneCh + '/' + st.totalCh + '</b><span>Chapters</span></div>' +
        '<div><b>' + st.cleared.toLocaleString() + '/' + st.total.toLocaleString() + '</b><span>Cleared</span></div>' +
        '<div><b>' + st.streak + 'd</b><span>Streak 🔥</span></div>' +
      '</div>' +
      '<div class="daily-bar-wrap" title="' + esc(nextRankNote) + '">' +
        '<div class="daily-bar"><i style="width:' + dg.pct + '%"></i></div>' +
        '<small>' + (dg.done ? 'আজকের লক্ষ্য পূর্ণ হয়েছে! দারুণ চালিয়ে যাও!' : 'আজ আরও ' + (dg.target - dg.n) + 'টি জায়গা clear করলে Daily Goal complete!') + '</small>' +
      '</div>' +
    '</div>' +
  '</div>';

  // Subject quick-filter tabs + Expand/Collapse All
  h += '<div class="hfilter">' +
    '<div class="hf-pills">' +
      '<button type="button" class="hf-pill' + (homeSubjFilter === 'all' ? ' on' : '') + '" data-hsubj="all">সব বিষয় (' + st.totalCh + ')</button>' +
      SUBJECTS.map(function (s) {
        return '<button type="button" class="hf-pill' + (homeSubjFilter === s[0] ? ' on' : '') + '" data-hsubj="' + s[0] + '">' + (GI ? GI.subj(s[0], 13) : '') + ' ' + s[1] + '</button>';
      }).join('') +
    '</div>' +
    '<div class="hf-right">' +
      '<input id="homeFind" type="search" placeholder="Chapter খুঁজো… (Rivers, Mughal)">' +
      '<button id="homeFoldAll" type="button" class="fold-all" title="Expand All" aria-label="Expand All"></button>' +
    '</div>' +
  '</div>';

  var subjPages = {};
  GROUPS.forEach(function (g) {
    var ps = GEO.pages.filter(function (p) { return p.group === g[0] && !p._sec; });
    if (!subjPages[g[3]]) subjPages[g[3]] = [];
    subjPages[g[3]] = subjPages[g[3]].concat(ps);
  });
  var subjRolls = {};
  Object.keys(subjPages).forEach(function (sk) { subjRolls[sk] = rollupPages(subjPages[sk], statAll); });

  var lastSub = '', gi = 0;
  GROUPS.forEach(function (g) {
    if (homeSubjFilter !== 'all' && g[3] !== homeSubjFilter) return;
    var ps = GEO.pages.filter(function (p) { return p.group === g[0] && !p._sec; }); if (!ps.length) return;
    if (g[3] !== lastSub) {
      lastSub = g[3];
      var S = SUBJECTS.filter(function (s) { return s[0] === g[3]; })[0];
      var sr = subjRolls[g[3]] || { cleared: 0, total: 0, pctLabel: '0%', bar: 0, doneCh: 0, totalCh: 0 };
      if (S) {
        h += '<div class="hsubj" data-subj="' + S[0] + '">' +
          '<span class="hsubj-ic">' + (GI ? GI.subj(S[0], 15) : '') + '</span>' +
          '<h2>' + S[1] + '</h2><small class="hsubj-en">' + S[2] + '</small>' +
          '<span class="hsubj-prog" title="' + sr.doneCh + '/' + sr.totalCh + ' Chapters 100% Complete"><span class="mbar"><i style="width:' + sr.bar + '%"></i></span><b>' + sr.cleared.toLocaleString() + '/' + sr.total.toLocaleString() + ' · ' + sr.pctLabel + '</b></span></div>';
      }
    }
    var gRoll = rollupPages(ps, statAll);
    var isShut = homeSubjFilter !== 'all' ? false : (savedShut ? !!savedShut[g[0]] : gi > 0);
    gi++;
    h += '<section class="hsec' + (isShut ? ' shut' : '') + '" data-h="' + g[0] + '" data-subj="' + g[3] + '">' +
      '<h3 class="fold-h"><button type="button" class="fold-t" data-hx="' + g[0] + '" aria-expanded="' + (!isShut) + '">' +
      '<span class="ft-title">' + g[1] + '</span><small>' + g[2] + ' · ' + gRoll.cleared.toLocaleString() + '/' + gRoll.total.toLocaleString() + ' (' + gRoll.pctLabel + ') · ' + gRoll.doneCh + '/' + gRoll.totalCh + ' Ch</small><i aria-hidden="true">' + (isShut ? '＋' : '−') + '</i></button>' +
      (g[0] !== 'mix' ? '<button type="button" class="sec-qz" data-secquiz="' + g[0] + '" title="এই Section-এর সব Chapter মিলিয়ে Quiz">Section Quiz ' + (GI ? GI.svg('arrowUpRight', 12) : '') + '</button>' : '') +
      '</h3>' +
      '<div class="cards">' + ps.map(function (p) {
        var pr = pageProg(p, statAll);
        return '<a class="tile' + (pr.done ? ' done' : '') + '" href="#/' + p.id + '" data-htxt="' + esc((p.title + ' ' + (p.bn || '') + ' ' + g[1] + ' ' + g[2]).toLowerCase()) + '">' +
          '<span class="tile-ic">' + (pr.done && GI ? GI.svg('check', 14) : (GI ? GI.page(p, 15) : '')) + '</span>' +
          '<span class="tile-name"><b>' + esc(p.title) + '</b><small title="' + esc(p.bn || '') + '">' + esc(p.bn || '') + '</small></span>' +
          '<span class="tile-meta">' +
          '<span class="tbar"><i style="width:' + pr.bar + '%"></i></span>' +
          '<small class="tile-ct' + (pr.done ? ' pass' : '') + '" title="' + pr.cleared + ' of ' + pr.total + ' cleared">' + pr.cleared + '/' + pr.total + ' · ' + pr.pctLabel + '</small>' +
          '<span class="tile-qz" data-quiz="' + p.id + '">Quiz ' + (GI ? GI.svg('arrowUpRight', 11) : '→') + '</span></span></a>';
      }).join('') + '</div></section>';
  });
  h += '<div class="hfoot">Basemap: Esri · Borders & Rivers: Natural Earth · Historical extents: A. Ourednik (GPL-3.0).<span class="copy"> © 2026 <b>Devnetra Consultancy</b> · <a href="https://github.com/DevnetraConsultancy/GeoOnline" target="_blank" rel="noopener">MIT License</a></span></div>';
  $('#home').innerHTML = h; $('#ptitle').textContent = 'GeoOnline'; $('#psub').textContent = 'UPSC Map Atlas & Quiz';
  syncHomeAll();
}
function go() {
  closePrintPop(); closeInfoModal();
  var wasHome = document.body.classList.contains('home');
  var m = location.hash.replace(/^#\/?/, '').split('/'), id = m[0], wantQuiz = m[1] === 'quiz', want = m[1] === 'at' ? decodeURIComponent(m[2] || '') : '';
  var p = GEO.byId[id] || null; cur = p; Q = null; clearInterval(tick); clearTimeout(autoT); mode = 'study'; hidden = {}; sel = null; scope = ''; setLabels(bst.esri);
  if (p && p.hideTypes) p.hideTypes.forEach(function (t) { hidden[t] = true; });
  document.body.classList.toggle('home', !p); document.body.classList.remove('nav', 'pin', 'quiz-mode');
  $('#mStudy').classList.add('on'); $('#mQuiz').classList.remove('on');
  panel.scrollTop = 0;
  buildNav();
  if (!p) { layerG.clearLayers(); tmpG.clearLayers(); if (flowG) flowG.clearLayers(); updateRvBar(null); bgG.clearLayers(); stG.clearLayers(); inG.clearLayers(); extG.clearLayers(); refEl.innerHTML = ''; renderHome(); return; }
  $('#ptitle').textContent = p.title; $('#psub').textContent = (p.bn || '') + ' · ' + countOf(p) + ' places';
  layerG.clearLayers(); tmpG.clearLayers(); if (flowG) flowG.clearLayers(); updateRvBar(null); namesEl.innerHTML = '';
  map.invalidateSize({ animate: false }); fit(); loadBg(); drawExtent();
  if (wasHome) {
    requestAnimationFrame(function () {
      if (cur !== p || printing) return;
      map.invalidateSize({ animate: false }); fit(); drawNames();
    });
  }
  var ready = function () {
    if (cur !== p) return;
    $('#psub').textContent = (p.bn || '') + ' · ' + p.items.length + ' places'; buildNav();
    scope = store.get('scope', {})[p.id] || ''; checkScope();
    if (want && scope && !p.items.some(function (x) { return x.n === want && inScope(x); })) scope = '';
    if (scope) fit();
    if (wantQuiz) setMode('quiz'); else { render(); renderPanel(); panel.scrollTop = 0; }
    if (want) { var it = p.items.filter(function (x) { return x.n === want; })[0]; if (it) setTimeout(function () { if (cur === p && mode === 'study') select(it, true); }, 200); }
  };
  if (p.remote && !p.built) {
    panel.innerHTML = '<div class="loading">Map data load হচ্ছে…</div>';
    buildRemote(p).then(ready).catch(function () { if (cur === p) panel.innerHTML = '<div class="err"><b>Data load করা যায়নি।</b><br>Internet connection চেক করে page-টা refresh করো।</div>'; });
  } else { norm(p); ready(); }
}
function buildCensus() {
  var CE = GEO.CENSUS, st = GEO.byId['in-states']; if (!CE || !st) return;
  var PAL = { sexratio: ['#f7f4f9', '#e7e1ef', '#d4b9da', '#c994c7', '#df65b0', '#91003f'], csr: ['#f7f4f9', '#e7e1ef', '#d4b9da', '#c994c7', '#df65b0', '#91003f'],
    literacy: ['#f7fcf0', '#ccebc5', '#a8ddb5', '#7bccc4', '#2b8cbe', '#084081'], urban: ['#f2f0f7', '#dadaeb', '#bcbddc', '#9e9ac8', '#756bb1', '#54278f'] };
  var DEF = ['#fff5eb', '#fdd0a2', '#fdae6b', '#fd8d3c', '#e6550d', '#a63603'];
  var BN = { pop: 'জনসংখ্যা', density: 'জনঘনত্ব', sexratio: 'লিঙ্গ অনুপাত', csr: 'শিশু লিঙ্গ অনুপাত (0–6)', literacy: 'সাক্ষরতার হার', urban: 'নগরায়ণ', growth: 'দশকীয় বৃদ্ধি 2001–11', st: 'তফসিলি উপজাতি %', sc: 'তফসিলি জাতি %' };
  var srcTxt = String(CE._meta && CE._meta.src || 'Census of India 2011').replace(/\.+$/, '');
  Object.keys(CE.metrics).forEach(function (m) {
    var M = CE.metrics[m], pal = PAL[m] || DEF, b = M.bins, types = {}, f = function (n) { return Number(n).toLocaleString('en-IN'); };
    for (var i = 0; i <= b.length; i++) types['c' + i] = [(i === 0 ? '< ' + f(b[0]) : i === b.length ? '≥ ' + f(b[i - 1]) : f(b[i - 1]) + ' – ' + f(b[i])), pal[i]];
    types.na = ['No data', '#cccccc'];
    GEO.add({ id: 'cen-' + m, group: 'in-census', title: M.label, bn: BN[m] || M.label, icon: '', world: false,
      intro: 'রাজ্যভিত্তিক map (Census 2011) — রং যত গাঢ়, মান তত বেশি। State-এ click করলে value ও rank দেখাবে। India: ' + f(CE.india[m]) + (M.unit === '%' ? '%' : '') + '। Source: ' + srcTxt + '।',
      types: types, remote: { src: 'states', key: 'states', metric: m, info: st.remote.info, alias: st.remote.alias, n: 36 } });
  });
}
function buildMix() {
  var isCul = function (p) { return /^(cul-|his)/.test(p.group); }, isBk = function (p) { return /^bk-/.test(p.group); };
  [['mix-in', 'India Geography Mega Challenge', 'পুরো ভারতের ভূগোল — সব বিষয় মিলিয়ে', false, function (p) { return !p.world && !isCul(p) && !isBk(p); }],
   ['mix-w', 'World Geography Mega Challenge', 'পুরো বিশ্বের ভূগোল — সব বিষয় মিলিয়ে', true, function (p) { return p.world && !isCul(p) && !isBk(p); }],
   ['mix-cul', 'Art, Culture & History Mega Challenge', 'শিল্প-সংস্কৃতি ও ইতিহাস — সব বিষয় মিলিয়ে', false, isCul]].forEach(function (m) {
    var pts = [], seen = {}, reg = [], srcMap = {};
    GEO.pages.forEach(function (p) { if (p.group === 'mix' || !m[4](p)) return; var R = regRec(p); p.pts.forEach(function (a, i) {
      var k = String(a[0]).toLowerCase().replace(/\(.*?\)|[^a-z]/g, '') + '|' + Math.round(a[1] * 10) + '|' + Math.round(a[2] * 10);
      if (seen[k]) return; seen[k] = 1; srcMap[a[0]] = p.id; pts.push([a[0], a[1], a[2], a[3], (a[4] || '') + ' — [' + p.title + ']']); reg.push(R && R.pts ? R.pts[i] : '-'); }); });
    if (RG && pts.length) RG.p[m[0]] = { pts: reg.join(' '), n: [pts.length, 0, 0] };   // regions travel with the copied pins
    if (pts.length) GEO.add({ id: m[0], group: 'mix', _srcMap: srcMap, title: m[1], bn: m[2], icon: '', world: m[3], color: '#7b2cbf', intro: 'সব map-এর জায়গা একসঙ্গে — Exam style random quiz। প্রতিটি সঠিক উত্তর মূল Chapter-এ যোগ হবে।', pts: pts });
  });
}
function gsearch(q) {
  var box = $('#gres'); q = q.trim().toLowerCase();
  if (q.length < 2) { box.classList.remove('on'); return; }
  var out = [];
  GEO.pages.forEach(function (p) {
    if (p.group === 'mix' || out.length > 40) return; if (!p.remote || p.built) norm(p);
    var list = p.items;
    if (!list) {   // line/polygon page not opened yet: search its names without building the geometry
      var R = p.remote || {}; list = [];
      (p.pts || []).forEach(function (a) { list.push({ n: a[0], s: a[3] || '', p: p }); });
      (p.lines || []).forEach(function (a) { list.push({ n: a[0], s: a[2] || '', p: p }); });
      (R.list || []).forEach(function (r) { list.push({ n: r[1], s: r[2] || '', p: p }); });
      if (R.info) Object.keys(R.info).forEach(function (k) { list.push({ n: R.info[k][0], s: R.info[k][1] || '', p: p }); });
    }
    list.forEach(function (it) { if (out.length <= 40 && String(it.n).toLowerCase().indexOf(q) >= 0) out.push(it); });
  });
  box.innerHTML = out.map(function (it) { return '<a href="#/' + it.p.id + '/at/' + encodeURIComponent(it.n) + '"><b>' + esc(it.n) + '</b><small>' + esc(it.p.title) + ' · ' + esc(it.s) + '</small></a>'; }).join('') || '<a>কিছু পাওয়া যায়নি</a>';
  box.classList.add('on');
}

/* ---------------- events ---------------- */
panel.addEventListener('click', function (e) {
  var t = e.target.closest('[data-act]'); if (!t) return; var a = t.dataset.act;
  if (a === 'sel') select(cur.items[+t.dataset.i], true);
  else if (a === 'chip') { hidden[t.dataset.t] = !hidden[t.dataset.t]; sel = null; checkScope(); render(); renderPanel(); }
  else if (a === 'ext') { extSel[cur.id] = +t.dataset.i; drawExtent(); var ex = panel.querySelector('.ext'); if (ex) ex.outerHTML = extHtml(); }
  else if (a === 'fold') { var sec = t.parentNode, shut = sec.classList.toggle('shut'), fs = store.get('fold', {}); fs[sec.dataset.fold] = !shut; store.set('fold', fs); t.querySelector('i').textContent = shut ? '＋' : '−'; t.setAttribute('aria-expanded', !shut); }
  else if (a === 'dclose') { clearSel(); }
  else if (a === 'tourprev') { tourStep(-1); }
  else if (a === 'tournext') { tourStep(1); }
  else if (a === 'goquiz') { if (cur) setMode('quiz'); }
  else if (a === 'rjump') { var rIt = cur && cur.items && cur.items[+t.dataset.i]; if (rIt) select(rIt, true); }
  else if (a === 'qn') { qCount = +t.dataset.n; quizSetup(); }
  else if (a === 'qstart') quizStart(t.dataset.kind);
  else if (a === 'qwrong') { if (lastQ) quizStart(lastQ.kind, lastQ.wrong, lastQ.bks); }
  else if (a === 'qnext') quizNext();
  else if (a === 'ord') orderPick(+t.dataset.i);
  else if (a === 'ordreset') { if (Q && !Q.lock) { Q.pick = []; quizPanel(); } }
  else if (a === 'qreset') { if (confirm('এই Chapter-এর Quiz Progress reset করবে?')) { var s = store.get('stat', {}); delete s[cur.id]; store.set('stat', s); buildNav(); quizSetup(); } }
  else if (a === 'qskip') { if (Q && !Q.lock) reveal(); }
  else if (a === 'qhint') { var hEl = $('#hint') || panel.querySelector('.hint'); if (hEl && Q) { var ty = Q.cur.p.types && Q.cur.p.types[Q.cur.t] ? Q.cur.p.types[Q.cur.t][0] : ''; hEl.textContent = 'Hint: ' + ([Q.kind === 'name' ? '' : Q.cur.s, ty].filter(Boolean).join(' · ') || 'No hint available'); } }
  else if (a === 'qquit') { var done = Q ? Q.i + (Q.lock ? 1 : 0) : 0; if (done > 0) { Q.qs = Q.qs.slice(0, done); quizEnd(); } else setMode('quiz'); }
  else if (a === 'study') setMode('study');
  else if (a === 'print') printMap(t.dataset.k);
  else if (a === 'review') { var it = cur.items[+t.dataset.i]; setMode('study'); select(it, true); }
  else if (a === 'opt') {
    if (!Q || Q.lock) return; var o = Q.opts[+t.dataset.i], ok = o === Q.cur;
    var bs = panel.querySelectorAll('.opts button'); for (var i = 0; i < bs.length; i++) { if (Q.opts[i] === Q.cur) bs[i].classList.add('ok'); else if (i === +t.dataset.i) bs[i].classList.add('no'); }
    if (Q.kind === 'book' || Q.kind === 'old') { ring(Q.cur, '#1f9d7a'); focusOn(Q.cur, true); }
    tag(Q.cur, Q.cur.n, ok ? 'ok' : 'no'); answer(ok, (ok ? '' : 'Your answer: <b>' + esc(o.n) + '</b>') + (Q.bk && Q.bk.sum ? '<p class="bksum">' + esc(Q.bk.sum) + '</p>' : '') + (Q.bk && Q.bk.old && Q.cur.dt ? '<p class="bksum">' + esc(Q.cur.dt.old) + '</p>' : ''));
  }
});
panel.addEventListener('change', function (e) { if (e.target.id === 'scope' && cur && !Q) setScope(e.target.value); });
document.addEventListener('keydown', function (e) {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.getAttribute && e.target.getAttribute('role') === 'button' && e.target.tagName === 'DIV') { e.preventDefault(); e.target.click(); return; }
  if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  if (mode === 'study' && cur && !document.body.classList.contains('modal-open') && !e.altKey && !e.ctrlKey && !e.metaKey) {
    if (sel && e.key === 'ArrowRight') { e.preventDefault(); tourStep(1); return; }
    if (sel && e.key === 'ArrowLeft') { e.preventDefault(); tourStep(-1); return; }
  }
  if (!Q) return;
  if (Q.lock && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); quizNext(); }
  else if (!Q.lock && (Q.kind === 'name' || Q.kind === 'order' || Q.kind === 'book' || Q.kind === 'old') && e.key >= '1' && e.key <= '4') { var b = panel.querySelectorAll('.opts button')[+e.key - 1]; if (b) b.click(); }
  else if (!Q.lock && (e.key === 'h' || e.key === 'H')) { var hb = panel.querySelector('[data-act="qhint"]'); if (hb && !hb.hidden) hb.click(); }
  else if (!Q.lock && (e.key === 's' || e.key === 'S')) { var sb = panel.querySelector('[data-act="qskip"]'); if (sb && !sb.hidden) sb.click(); }
});
$('#navAll').addEventListener('click', function () {
  var on = this.dataset.on !== '1', o = {}, so = {};
  GROUPS.forEach(function (g) { o[g[0]] = on; so[g[3]] = on; }); store.set('open', o); store.set('subjOpen', so); buildNav();
});
$('#nav').addEventListener('click', function () { setTimeout(syncAll, 0); });
$('#nav').addEventListener('click', function (e) {
  var sb = e.target.closest('.sgrp>.subj');
  if (sb) { var sg = sb.parentNode, so2 = store.get('subjOpen', {}), shut = sg.classList.toggle('shut'); so2[sg.dataset.s] = !shut; store.set('subjOpen', so2); sb.querySelector('i').textContent = shut ? '＋' : '−'; sb.setAttribute('aria-expanded', !shut); return; }
  var b = e.target.closest('.grp>button'); if (!b) return; var g = b.parentNode, s = store.get('open', {}), sh = g.classList.toggle('shut'); s[g.dataset.g] = !sh; store.set('open', s); b.querySelector('i').textContent = sh ? '＋' : '−';
});
$('#home').addEventListener('click', function (e) {
  var hs = e.target.closest('[data-hsubj]');
  if (hs) {
    homeSubjFilter = hs.dataset.hsubj || 'all';
    renderHome();
    return;
  }
  var fa = e.target.closest('#homeFoldAll');
  if (fa) {
    var wantOpen = fa.dataset.on !== '1', stAll = {};
    $('#home').querySelectorAll('.hsec').forEach(function (sec) {
      var id = sec.dataset.h, shut = !wantOpen;
      sec.classList.toggle('shut', shut);
      stAll[id] = shut;
      var btn = sec.querySelector('[data-hx]');
      if (btn) { btn.setAttribute('aria-expanded', !shut); var ic = btn.querySelector('i'); if (ic) ic.textContent = shut ? '＋' : '−'; }
    });
    store.set('hshut2', stAll);
    syncHomeAll();
    return;
  }
  var hx = e.target.closest('[data-hx]');
  if (hx) {
    var sec = hx.closest('.hsec'), st = store.get('hshut2', null) || {};
    if (!Object.keys(st).length) { $('#home').querySelectorAll('.hsec').forEach(function (s) { st[s.dataset.h] = s.classList.contains('shut'); }); }
    var shut = sec.classList.toggle('shut');
    st[hx.dataset.hx] = shut; store.set('hshut2', st);
    hx.setAttribute('aria-expanded', !shut);
    var ic2 = hx.querySelector('i'); if (ic2) ic2.textContent = shut ? '＋' : '−';
    syncHomeAll();
    return;
  }
  var sq = e.target.closest('[data-secquiz]');
  if (sq) { e.preventDefault(); e.stopPropagation(); startSectionQuiz(sq.dataset.secquiz); return; }
  var q = e.target.closest('[data-quiz]');
  if (q) { e.preventDefault(); e.stopPropagation(); location.hash = '#/' + q.dataset.quiz + '/quiz'; }
});
$('#home').addEventListener('input', function (e) {
  if (e.target.id !== 'homeFind') return;
  var q = e.target.value.trim().toLowerCase();
  var secs = $('#home').querySelectorAll('.hsec');
  secs.forEach(function (sec) {
    var tiles = sec.querySelectorAll('.tile'), shown = 0;
    tiles.forEach(function (tl) {
      var match = !q || (tl.dataset.htxt || '').indexOf(q) >= 0;
      tl.hidden = !match;
      if (match) shown++;
    });
    sec.hidden = !!(q && !shown);
    if (q && shown) sec.classList.remove('shut');
  });
  $('#home').querySelectorAll('.hsubj').forEach(function (hd) {
    if (!q) { hd.hidden = false; return; }
    var sk = hd.dataset.subj;
    var any = $('#home').querySelector('.hsec[data-subj="' + sk + '"]:not([hidden])');
    hd.hidden = !any;
  });
});
var resetBtn = $('#geoReset');
if (resetBtn) resetBtn.addEventListener('click', function () {
  if (confirm('সব Quiz Progress ও Score reset করবে? এটা undo করা যাবে না।')) {
    store.set('best', {}); store.set('stat', {}); store.set('streak', { day: '', n: 0 }); store.set('daily', { day: '', n: 0 });
    buildNav(); if (!cur) renderHome(); else renderPanel();
  }
});
$('#mStudy').onclick = function () { if (cur) setMode('study'); };
$('#mQuiz').onclick = function () { if (cur) setMode('quiz'); };
$('#tNames').checked = showNames; $('#tAdmin').checked = showAdmin; $('#tCities').checked = showCities;
$('#tNames').onchange = function (e) { showNames = e.target.checked; store.set('showNames', showNames); drawNames(); };
$('#tAdmin').onchange = function (e) { showAdmin = e.target.checked; store.set('showAdmin', showAdmin); drawNames(); };
if ($('#tBorders')) $('#tBorders').onchange = function (e) {
  var on = e.target.checked;
  bst.st.on = on; bst.in.on = on;
  bSave(); syncBordersUI(); loadBg();
};
$('#tCities').onchange = function (e) { showCities = e.target.checked; store.set('showCities', showCities); drawNames(); };
function syncSfxBtn() {
  var b = $('#sfxBtn'), GI = window.GEO_ICON;
  if (!b) return;
  b.innerHTML = GI ? GI.svg(sfxOn ? 'volume2' : 'volumeX', 14) : (sfxOn ? '🔊' : '🔇');
  b.classList.toggle('off', !sfxOn);
  b.title = sfxOn ? 'Sound ON (click to mute)' : 'Sound OFF (click to enable)';
}
if ($('#sfxBtn')) {
  syncSfxBtn();
  $('#sfxBtn').onclick = function () {
    sfxOn = !sfxOn; store.set('sfx', sfxOn); syncSfxBtn();
    if (sfxOn) playTone('tap');
  };
}
initBoundsUI();
initPrintUI();
initInfoUI();
var closeNav = function () { document.body.classList.remove('nav'); };
$('#burger').onclick = function () {
  if (window.innerWidth <= 900) {
    document.body.classList.toggle('nav');
  } else {
    var root = document.documentElement;
    var hiding = root.classList.toggle('side-hide');
    if (hiding) root.classList.remove('side-mini');
    try { localStorage.setItem('dn-side', hiding ? 'hide' : 'full'); } catch (er) {}
    window.dispatchEvent(new Event('resize'));
    setTimeout(function () { if (map) map.invalidateSize(); }, 230);
  }
};
$('#sideClose').onclick = closeNav;
$('#scrim').onclick = closeNav;
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('nav')) closeNav(); });
$('#nav').addEventListener('click', function (e) { if (e.target.closest('.links a, .nav-home')) closeNav(); });
(function () {   // swipe left on the menu to close it
  var x0 = null, y0 = 0, side = $('#side');
  side.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  side.addEventListener('touchend', function (e) {
    if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0, dy = Math.abs(e.changedTouches[0].clientY - y0); x0 = null;
    if (dx < -60 && dy < 50) closeNav();
  }, { passive: true });
})();
document.getElementById('map').addEventListener('click', function (e) {
  var a = e.target.closest('[data-pb]'); if (!a || !sel) return; e.preventDefault(); e.stopPropagation();
  var i = +a.dataset.pb; showDetail(sel, i >= 0 ? i : null);
  if (window.innerWidth <= 900) map.closePopup();
});
$('#gq').addEventListener('input', function (e) { gsearch(e.target.value); });
$('#gres').addEventListener('click', function () { $('#gres').classList.remove('on'); $('#gq').value = ''; });
document.addEventListener('click', function (e) { if (!e.target.closest('.gsearch')) $('#gres').classList.remove('on'); });
if (!window.L) { document.body.classList.remove('home'); panel.innerHTML = '<div class="err"><b>Map library load হয়নি।</b><br>Internet connection চালু করে page-টা refresh করো।</div>'; return; }
$('#bsel').innerHTML = Object.keys(BASES).map(function (k) { return '<option value="' + k + '">' + BASES[k][0] + '</option>'; }).join('');
$('#bsel').onchange = function (e) { setBase(e.target.value); };
buildCensus(); buildMix();
if (window.GEO_ICON && window.GEO_ICON.init) window.GEO_ICON.init(GEO.pages);
initMap();
window.addEventListener('hashchange', go);
window.GEOAPP = { map: function () { return map; }, load: loadRemote, cur: function () { return cur; }, Q: function () { return Q; } };
go();
})();
