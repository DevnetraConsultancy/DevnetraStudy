(function () {
'use strict';
var $ = function (s, r) { return (r || document).querySelector(s); };
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
var store = {
  get: function (k, d) { try { var v = localStorage.getItem('geo.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem('geo.' + k, JSON.stringify(v)); } catch (e) {} if (/^(stat|streak|daily|last)$/.test(k)) window.dispatchEvent(new Event('sentinel-save')); }   // account.js saves these in the reader's account
};
var shuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
/* ---------------- language ---------------- */
var I = window.GEO_I18N, _ = I.t, num = I.num, fact = I.fact, EN = GEO.EN || { intro: {}, note: {}, ext: {} }, BNT = GEO.BN_TYPES || {};
var ic = function (n, s) { return window.GEO_ICON ? window.GEO_ICON.svg(n, s || 18) : ''; };
var T = function (p) { return I.lang() === 'bn' && p.bn ? p.bn : p.title; };
var nm = function (it) { return I.name(it.n); };
var ABC = {}, byNm = function (a, b) { var l = I.lang(); return (ABC[l] = ABC[l] || new Intl.Collator(l)).compare(nm(a), nm(b)); };
var tyName = function (s) { return I.lang() === 'bn' ? (BNT[s] || num(s)) : s; };
var introOf = function (p) { return I.lang() === 'bn' ? p.intro || '' : EN.intro[p.id] || p.introEn || ''; };
function srcPage(it) { var id = it.p && it.p._srcMap && it.p._srcMap[it.n]; return id && GEO.byId[id] || null; }
function noteOf(it) {   // the note in the chosen language; mixed chapters also name the chapter it comes from
  var d = String(it.d || ''), sp = srcPage(it), m = sp && d.match(/^([\s\S]*?) — \[[^\]]*\]$/);
  if (m) d = m[1];
  d = I.lang() === 'en' ? it.p && EN.note[(sp || it.p).id + '|' + it.n] || d : fact(d);
  return sp ? (d ? d + ' ' : '') + '(' + T(sp) + ')' : d;
}

// Subjects: [key, Bengali, English, short Bengali tab, short English tab]
var SUBJECTS = [
  ['geo', 'ভূগোল', 'Geography', 'ভূগোল', 'Geography'],
  ['ir', 'বিশ্ব ও আন্তর্জাতিক সম্পর্ক', 'World and international relations', 'বিশ্ব', 'World'],
  ['his', 'ইতিহাস', 'History', 'ইতিহাস', 'History'],
  ['cul', 'শিল্প ও সংস্কৃতি', 'Art and culture', 'সংস্কৃতি', 'Culture'],
  ['bk', 'বই, লেখক ও দর্শন', 'Books, authors and philosophy', 'বই', 'Books'],
  ['mix', 'মিশ্র কুইজ', 'Mixed quiz', 'মিশ্র', 'Mixed']
];
// Sections: [key, Bengali, English, subject]
var GROUPS = [
  ['in-phy', 'ভারতের প্রাকৃতিক ভূগোল', 'Physical India', 'geo'],
  ['in-env', 'ভারতের পরিবেশ ও জীববৈচিত্র্য', 'Environment and ecology of India', 'geo'],
  ['in-eco', 'ভারতের অর্থনৈতিক ভূগোল', 'Economy of India', 'geo'],
  ['in-trans', 'ভারতের পরিবহন, পরিকাঠামো ও প্রতিষ্ঠান', 'Transport and institutions of India', 'geo'],
  ['in-census', 'ভারতের জনগণনা ২০১১', 'Census of India 2011', 'geo'],
  ['in-hum', 'ভারতের রাজ্য, শহর, সীমান্ত ও মানুষ', 'States, cities, borders and people of India', 'geo'],
  ['w-phy', 'বিশ্বের প্রাকৃতিক ভূগোল', 'Physical world', 'geo'],
  ['w-oce', 'মহাসাগর, প্রণালী ও উপসাগর', 'Oceans, straits and gulfs', 'geo'],
  ['w-econ', 'বিশ্বের অর্থনৈতিক ও মানব ভূগোল', 'Economy and people of the world', 'geo'],
  ['w-pol', 'দেশ, রাজধানী ও শহর', 'Countries, capitals and cities', 'ir'],
  ['ir-india', 'ভারতের কূটনৈতিক মানচিত্র', 'India and its partners', 'ir'],
  ['ir-groups', 'আন্তর্জাতিক গোষ্ঠী ও জোট', 'Groupings and alliances', 'ir'],
  ['ir-world', 'সংস্থা, কৌশলগত অঞ্চল ও খবরের জায়গা', 'Organisations, strategic regions and places in news', 'ir'],
  ['ir-un', 'জাতিসংঘ ব্যবস্থা', 'United Nations system', 'ir'],
  ['gk-map', 'মানুষ, পুরস্কার, আবিষ্কার ও প্রথম', 'People, awards, science and firsts', 'ir'],
  ['his-maps', 'সাম্রাজ্যের মানচিত্র, কালানুক্রমে', 'Empires through time', 'his'],
  ['his-pre', 'প্রাগৈতিহাসিক ও প্রাচীন ভারত', 'Prehistoric and ancient India', 'his'],
  ['his-med', 'মধ্যযুগের ভারত', 'Medieval India', 'his'],
  ['his-mod', 'আধুনিক ভারত', 'Modern India', 'his'],
  ['his-world', 'এশিয়া ও বিশ্ব ইতিহাস', 'Asian and world history', 'his'],
  ['cul-arch', 'স্থাপত্য, ঐতিহ্য ও তীর্থ', 'Architecture, heritage and pilgrimage', 'cul'],
  ['cul-arts', 'নৃত্য, চিত্রকলা, কারুশিল্প ও উৎসব', 'Performing and visual arts, crafts, festivals', 'cul'],
  ['bk-dar', 'ভারতীয় দর্শন', 'Indian philosophy', 'bk'],
  ['bk-in', 'প্রাচীন ও মধ্যযুগের ভারতীয় গ্রন্থ', 'Ancient and medieval Indian texts', 'bk'],
  ['bk-mod', 'আধুনিক ভারতের চিন্তাবিদ ও সাহিত্য', 'Modern Indian thinkers and literature', 'bk'],
  ['bk-w', 'বিশ্বের দর্শন, রাষ্ট্রচিন্তা ও বিজ্ঞান', 'World philosophy, political thought and science', 'bk'],
  ['mix', 'সব বিষয় মিশিয়ে', 'Every subject together', 'mix']
];
// existing world-human pages → their subject homes
var REGROUP = { 'w-stadiums': 'w-pol', 'w-countries': 'w-pol', 'w-capitals': 'w-pol', 'w-rivercities': 'w-pol', 'w-news': 'ir-world', 'w-orgs': 'ir-world' };
GEO.pages.forEach(function (p) { if (REGROUP[p.id]) p.group = REGROUP[p.id]; else if (p.group === 'w-hum') p.group = 'w-econ'; });
var BASES = {
  physical: [['Physical', 'প্রাকৃতিক'], 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 8, attribution: 'Tiles © Esri, US National Park Service' }],
  relief: [['Relief', 'ভূমিরূপ'], 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 12, attribution: 'Tiles © Esri' }],
  sat: [['Satellite', 'উপগ্রহ'], 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 17, attribution: 'Tiles © Esri, Maxar, Earthstar Geographics' }],
  light: [['Light', 'হালকা'], null, { land: '#ffffff', sea: '#dce8ec', line: '#c9d4d6', hill: 1 }],
  dark: [['Dark', 'গাঢ়'], null, { land: '#3b4144', sea: '#14181a', line: '#5b6367', hill: 1 }],
  offline: [['Offline', 'অফলাইন'], null, { land: '#f4f7f5', sea: '#dfe7e5', line: '#c3d1cd' }]
};
var HILL = 'https://server.arcgisonline.com/ArcGIS/rest/services/Elevation/World_Hillshade/MapServer/tile/{z}/{y}/{x}', HILL_BY = 'Hills © Esri';   // hill shading, without any names in it
var REMOTE = GEO.REMOTE || {};
var BG = {
  'in-rivercities': 'in-rivers', 'in-dams': 'in-rivers', 'in-falls': 'in-rivers', 'in-sources': 'in-rivers',
  'w-rivercities': 'w-rivers', 'w-falls': 'w-rivers', 'w-dams': 'w-rivers',
  'sec-in-phy': 'in-rivers', 'sec-w-phy': 'w-rivers'
};

var map, baseL, layerG, tmpG, bgG, stG, flowG, rvBar, namesEl, panel = $('#panel');
var cur = null, mode = 'study', sel = null, hidden = {}, showNames = store.get('showNames', true), Q = null, lastQ = null, qCount = 10, tick = null, autoT = null;
var rvFlow = store.get('rvFlow', true), rvArrows = store.get('rvArrows', true);
var isRiverPage = function (p) { return !!(p && GEO.RIVER_NET && GEO.RIVER_NET[p.id]); };
var sfxOn = store.get('sfx', true), audioCtx = null, homeSubjFilter = 'geo';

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
  var cols = ['#0b4f4a', '#2f8f7f', '#8fc9ba', '#ffc53d'];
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
    s.onload = function () {
      if (GEO.PACKED && GEO.PACKED[key]) { GEO.LOCAL = GEO.LOCAL || {}; GEO.LOCAL[key] = GEO.unpack(GEO.PACKED[key]); delete GEO.PACKED[key]; }
      if (GEO.LOCAL && GEO.LOCAL[key]) res(GEO.LOCAL[key]); else rej();
    };
    s.onerror = rej; document.head.appendChild(s);
  });
}
var notesP = null;
function loadNotes() {   // the long texts of every chapter: one file, asked for once (in the repository they are part of the data files)
  if (!GEO.NOTES) return Promise.resolve();
  if (notesP) return notesP;
  notesP = new Promise(function (res, rej) {
    var s = document.createElement('script'); s.src = GEO.NOTES; s.onload = res; s.onerror = rej; document.head.appendChild(s);
  }).then(function () {
    GEO.addNotes(GEO.NOTES_DATA); GEO.NOTES = GEO.NOTES_DATA = null;
    GEO.pages.forEach(function (p) { if (p._from) fillMix(p); if (!p.built) p.items = null; });   // lists made before the texts came are made again
  });
  notesP.catch(function () { notesP = null; });
  return notesP;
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
  p._building = Promise.all([loadRemote(R.key || R.src), loadNotes()]).then(function (got) {
    var data = got[0];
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
      a.href = '#'; a.setAttribute('role', 'button');
      a.innerHTML = window.GEO_ICON ? window.GEO_ICON.svg('crosshair', 18) : '';
      L.DomEvent.disableClickPropagation(wrap);
      L.DomEvent.on(a, 'click', function (e) { L.DomEvent.preventDefault(e); if (cur) { fit(); playTone('tap'); } });
      return wrap;
    }
  });
  new ResetCtrl().addTo(map);
  mapLabels();
  L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(map);
  map.createPane('bg').style.zIndex = 350; map.getPane('bg').style.pointerEvents = 'none';
  map.createPane('names').style.zIndex = 640; map.getPane('names').style.pointerEvents = 'none';
  map.createPane('hill').style.zIndex = 220; map.getPane('hill').style.pointerEvents = 'none';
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
    if (a === 'clear') clearRiverSel();
  });
  bRend = L.canvas({ pane: 'bnd', padding: 0.3 }); inG = L.layerGroup().addTo(map); extG = L.layerGroup().addTo(map);
  stG = L.layerGroup().addTo(map); bgG = L.layerGroup().addTo(map); layerG = L.featureGroup().addTo(map); flowG = L.layerGroup().addTo(map); tmpG = L.layerGroup().addTo(map);
  map.createPane('offbase').style.zIndex = 210; map.getPane('offbase').style.pointerEvents = 'none';
  offRend = L.canvas({ pane: 'offbase', padding: 0.3 });
  map.on('zoomstart', function () { namesEl.style.opacity = 0; refEl.style.opacity = 0; });
  map.on('zoomend moveend viewreset', drawNames);
  map.on('zoomend viewreset', function () { if (isRiverPage(cur) && mode === 'study' && !printing) renderRiverFlow(); });
  map.on('click', onMapClick);
  map.setView([22.5, 82], 5);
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
var offL = null, offRend = null, curBase = '', hillL = null, baseArea = null;
var NET = navigator.connection || {}, SHARP = !NET.saveData && !/2g|3g/.test(NET.effectiveType || '');
var INDIA = L.latLngBounds([3, 60], [40, 101]);   // India and its surroundings
function sharpArea() {   // where the map is drawn from twice the pixels: India on its own chapters, everything on the others
  var p = cur; return !SHARP ? 'none' : p && !p.world && (!p.view || INDIA.contains([p.view[0], p.view[1]])) ? 'india' : 'all';
}
function tiles(url, o) {
  var area = sharpArea(), g = L.layerGroup(), add = function (x) { return L.tileLayer(url, Object.assign({ maxZoom: 12, crossOrigin: true, keepBuffer: 3 }, o, x)).addTo(g); };
  var fine = { tileSize: 128, zoomOffset: 1, maxNativeZoom: o.maxNativeZoom - 1 };   // pictures of the next zoom at half their size
  g.first = add(area === 'all' ? fine : {});
  if (area === 'india') add(Object.assign(fine, { bounds: INDIA, zIndex: (o.zIndex || 1) + 1 }));
  return g;
}
function setBase(k, auto) {
  if (!BASES[k]) k = 'physical';
  [baseL, hillL, offL].forEach(function (l) { if (l) map.removeLayer(l); }); baseL = hillL = offL = null;
  curBase = k; baseArea = sharpArea();
  var B = BASES[k], o = B[2], box = map.getContainer();
  box.style.background = o.sea || '';
  if (!B[1]) {   // land and sea drawn from our own country shapes: sharp at every zoom, no printed names, and they need no internet
    loadRemote('countries').then(function (d) {
      if (curBase !== k || offL) return;
      var at = { pane: 'offbase', interactive: false, renderer: offRend };
      offL = L.layerGroup().addTo(map);   // the sea is painted too, and first, or the hill shading would leave it white
      L.rectangle([[-85.06, -900], [85.06, 900]], Object.assign({ stroke: false, fillColor: o.sea, fillOpacity: 1 }, at)).addTo(offL);
      L.geoJSON(d, Object.assign({ style: { color: o.line, weight: 0.6, fillColor: o.land, fillOpacity: 1 } }, at)).addTo(offL);
    }).catch(function () {});
  } else {
    var ok = 0, bad = 0, lyr = tiles(B[1], o);
    lyr.first.on('tileload', function () { ok++; });
    lyr.first.on('tileerror', function () { if (++bad >= 4 && !ok && baseL === lyr) setBase('offline', true); });   // no internet → fall back
    baseL = lyr.addTo(map);
  }
  map.getPane('hill').style.opacity = o.hill || 0.7;
  if (o.hill || k === 'physical') hillL = tiles(HILL, { pane: 'hill', minZoom: o.hill ? 0 : 8, maxNativeZoom: 13, attribution: HILL_BY }).addTo(map);   // the Physical pictures stop at zoom 8; the hills carry on
  document.body.classList.toggle('dark', k === 'dark' || k === 'sat');
  if (!auto) store.set('base', k);
  packSoon(k);
  document.querySelectorAll('[data-base]').forEach(function (b) { b.setAttribute('aria-checked', b.dataset.base === k); });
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
  var nm = function (k) { var t = k.charAt(0), c = k.slice(2); return I.name(t === 's' ? RG.states[c] : t === 'c' || t === 'x' ? RG.cont[c] : t === 'o' ? RG.oceans[c] : t === 'z' ? RG.zones[c] : c); };
  var byName = function (a, b) { return nm(a).localeCompare(nm(b)); }, byOrd = function (O) { return function (a, b) { return O.indexOf(a.slice(2)) - O.indexOf(b.slice(2)); }; };
  var G = [], abroad = pick('n:').filter(function (k) { return k !== 'n:India'; });
  if (pick('z:').length) G.push([_('Zonal councils', 'আঞ্চলিক পরিষদ'), pick('z:').sort(byOrd(ZORD))]);
  else if (pick('o:').reduce(function (s, k) { return s + cnt[k]; }, 0) * 2 >= tot) G.push([_('Oceans', 'মহাসাগর'), pick('o:').sort(byName)]);   // currents, trenches
  else if (!p.world) G.push([_('States and union territories', 'রাজ্য ও কেন্দ্রশাসিত অঞ্চল'), pick('s:').sort(byName)], [_('Outside India', 'ভারতের বাইরে'), abroad.length <= 10 ? abroad.sort(byName) : pick('x:').sort(byOrd(CORD))]);
  else {
    G.push([_('Continents', 'মহাদেশ'), pick('c:').sort(byOrd(CORD))], [_('Oceans', 'মহাসাগর'), pick('o:').sort(byName)]);
    if ((cnt['n:India'] || 0) >= 8 && pick('s:').length >= 2) G.push([_('States of India', 'ভারতের রাজ্য'), pick('s:').sort(byName)]);
  }
  G = G.filter(function (g) { return g[1].length; });
  return G.reduce(function (s, g) { return s + g[1].length; }, 0) < 2 ? null : { G: G, cnt: cnt, clr: clr, nm: nm, tot: tot, totClr: totClr };
}
function mapLabels() {   // names of the map buttons in the chosen language
  var set = function (q, en, bn) { var a = document.querySelector(q); if (a) { a.title = _(en, bn); a.setAttribute('aria-label', _(en, bn)); } };
  set('.leaflet-control-zoom-in', 'Zoom in', 'বড় করো'); set('.leaflet-control-zoom-out', 'Zoom out', 'ছোট করো'); set('.geo-reset-btn', 'Reset view', 'শুরুর দৃশ্যে ফেরো');
}
function scopeHtml() {
  var o = scopeOpts(); if (!o) return '';
  var all = o.G[0][1][0].charAt(0) === 'z' ? _('All states', 'সব রাজ্য') : cur.world ? _('Whole world', 'সারা বিশ্ব') : _('All India', 'সারা ভারত');
  var cnt = function (c, t) { return ' (' + (c ? num(c) + '/' : '') + num(t) + ')'; };
  return '<label class="scope"><span class="vh">' + _('Region', 'অঞ্চল') + '</span><select id="scope"><option value="">' + all + cnt(o.totClr, o.tot) + '</option>' + o.G.map(function (g) {
    return '<optgroup label="' + esc(g[0]) + '">' + g[1].map(function (k) { return '<option value="' + esc(k) + '"' + (k === scope ? ' selected' : '') + '>' + esc(o.nm(k)) + cnt(o.clr[k] || 0, o.cnt[k]) + '</option>'; }).join('') + '</optgroup>';
  }).join('') + '</select>' + ic('chevronDown', 16) + '</label>';
}
function checkScope() { if (!scope) return; var o = scopeOpts(); if (!o || !o.cnt[scope]) scope = ''; }
function setScope(v) {
  scope = v || ''; var sc = store.get('scope', {}); if (scope) sc[cur.id] = scope; else delete sc[cur.id]; store.set('scope', sc);
  sel = null; map.closePopup(); render(); fit(); renderPanel();
}
var bestKey = function (k) { return cur.id + ':' + k + (scope ? '@' + scope : ''); };   // a state's best score never mixes with the all-India one
function colorOf(it) {
  if (mode === 'quiz') return '#0b4f4a';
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
      if (mode === 'study') hit.bindTooltip(esc(nm(it)), { sticky: true, className: 'tt', direction: 'top', offset: [0, -6] });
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
function updateRvBar(basin) {   // colour key for the selected river; the flow and arrow switches live in the Layers panel
  if (!rvBar) return;
  if (!cur || !isRiverPage(cur) || mode !== 'study' || printing || !basin || !sel) { rvBar.classList.remove('on'); return; }
  var keys = [[_('Main river', 'মূল নদী'), RV_COL.main]];
  if (basin.heads.length) keys.push([_('Headstream', 'উৎসধারা'), RV_COL.head]);
  if (basin.tribsL.length) keys.push([_('Left tributary', 'বাম উপনদী'), RV_COL.L]);
  if (basin.tribsR.length) keys.push([_('Right tributary', 'ডান উপনদী'), RV_COL.R]);
  if (basin.subTribs.length) keys.push([_('Sub-tributary', 'উপনদীর উপনদী'), RV_COL.sub]);
  if (basin.dists.length) keys.push([_('Distributary', 'শাখানদী'), RV_COL.D]);
  if (basin.parents.length) keys.push([_('Flows into', 'যে নদীতে মেশে'), RV_COL.parent]);
  rvBar.innerHTML = keys.map(function (k) { return '<span><i style="background:' + k[1] + '"></i>' + k[0] + '</span>'; }).join('') +
    '<span><b class="s">S</b>' + _('Source', 'উৎস') + '</span><span><b class="m">M</b>' + _('Mouth', 'মোহনা') + '</span>' +
    '<button type="button" data-rv="clear">' + _('Show all rivers', 'সব নদী দেখাও') + '</button>';
  rvBar.classList.add('on');
}
function clearSel() {
  if (sel && sel.L) sel.L.setStyle(baseStyle(sel));
  sel = null; tmpG.clearLayers(); map.closePopup();
  closeDetail();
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
  var rn = it.rn, B = riverBasin(it);
  var roleLabel = rn.role === 'main' ? _('Main river', 'মূল নদী') :
    rn.role === 'head' ? _('Headstream of ' + rn.parent, I.name(rn.parent) + '-এর উৎসধারা') :
    rn.role === 'dist' ? _('Distributary of ' + rn.parent, I.name(rn.parent) + '-এর শাখানদী') :
    rn.bank === 'L' ? _('Left-bank tributary of ' + rn.parent, I.name(rn.parent) + '-এর বাম তীরের উপনদী') :
    rn.bank === 'R' ? _('Right-bank tributary of ' + rn.parent, I.name(rn.parent) + '-এর ডান তীরের উপনদী') : _('Tributary of ' + rn.parent, I.name(rn.parent) + '-এর উপনদী');
  var roleColor = rn.role === 'main' ? RV_COL.main : rn.role === 'head' ? RV_COL.head : rn.role === 'dist' ? RV_COL.D : (rn.bank === 'L' ? RV_COL.L : RV_COL.R);
  var h = '<div class="rv-net"><p class="rv-role"><i style="background:' + roleColor + '"></i>' + esc(roleLabel) + '</p>';
  if (rn.src && rn.mouth) h += '<dl class="rv-ends"><div><dt>' + _('Source', 'উৎস') + '</dt><dd>' + esc(I.name(rn.src[2])) + '</dd></div><div><dt>' + _('Mouth', 'মোহনা') + '</dt><dd>' + esc(I.name(rn.mouth[2])) + '</dd></div></dl>';
  var pills = function (title, color, list, extraNames) {
    if (!list.length && (!extraNames || !extraNames.length)) return '';
    return '<div class="rv-grp"><h4><i style="background:' + color + '"></i>' + title + '</h4><p>' +
      list.map(function (x) { return '<button type="button" data-act="rjump" data-i="' + x.i + '">' + esc(nm(x)) + '</button>'; }).join('') +
      (extraNames || []).map(function (x) { return '<span>' + esc(I.name(x)) + '</span>'; }).join('') + '</p></div>';
  };
  var oth = rn.other || {};
  h += pills(_('Headstreams', 'উৎসধারা'), RV_COL.head, B.heads, oth.H);
  h += pills(_('Left-bank tributaries', 'বাম তীরের উপনদী'), RV_COL.L, B.tribsL, oth.L);
  h += pills(_('Right-bank tributaries', 'ডান তীরের উপনদী'), RV_COL.R, B.tribsR, oth.R);
  h += pills(_('Distributaries', 'শাখানদী'), RV_COL.D, B.dists, oth.D);
  if (B.parents.length) h += pills(rn.role === 'dist' ? _('Branches from', 'যে নদী থেকে বেরিয়েছে') : _('Flows into', 'যে নদীতে মেশে'), RV_COL.parent, B.parents, null);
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
    var big = admin && it.k === 'poly', txt = big ? I.name(SHORT[it.n] || it.n) : nm(it);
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
    var d = e.data || {}; if (d.type !== 'pack' || !d.fin) return;   // the map is saved quietly, nothing is shown
    packing[d.base] = false;
    if (d.fail < d.total * 0.05) store.set('pack2.' + d.base, Date.now());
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
var bst = (function () { var s = store.get('bstyle', null) || {}; return { st: Object.assign({}, BDEF.st, s.st), in: Object.assign({}, BDEF.in, s.in) }; })();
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
  if (pop) {
    var stCb = pop.querySelector('input[data-k="st"][data-f="on"]');
    var inCb = pop.querySelector('input[data-k="in"][data-f="on"]');
    if (stCb) stCb.checked = !!bst.st.on;
    if (inCb) inCb.checked = !!bst.in.on;
  }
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
  var sec = function (k, title) {
    var s = bst[k];
    return '<fieldset><legend>' + title + '</legend>' +
      '<label class="sw-row"><span>' + _('Show', 'দেখাও') + '</span><input type="checkbox" class="switch" data-k="' + k + '" data-f="on"' + (s.on ? ' checked' : '') + '></label>' +
      '<div class="brow"><span>' + _('Colour', 'রং') + '</span><div class="sw">' + SWATCH.map(function (c) { return '<button type="button" data-k="' + k + '" data-c="' + c + '" style="--c:' + c + '"' + (c === s.c ? ' class="on"' : '') + ' aria-label="' + _('Colour', 'রং') + ' ' + c + '"></button>'; }).join('') +
      '<input type="color" data-k="' + k + '" data-f="c" value="' + s.c + '" aria-label="' + _('Own colour', 'নিজের রং') + '"></div></div>' +
      '<label class="brow"><span>' + _('Width', 'বেধ') + '</span><input type="range" min="0.4" max="5" step="0.1" data-k="' + k + '" data-f="w" value="' + s.w + '"></label>' +
      '<label class="brow"><span>' + _('Opacity', 'স্পষ্টতা') + '</span><input type="range" min="0.2" max="1" step="0.05" data-k="' + k + '" data-f="o" value="' + s.o + '"></label>' +
      '<div class="brow"><span>' + _('Line', 'রেখা') + '</span><div class="dsh">' + [['solid', '0', _('Solid', 'টানা')], ['dash', '7 5', _('Dashed', 'ড্যাশ')], ['dot', '0.1 5', _('Dotted', 'বিন্দু')], ['dashdot', '10 4 0.1 4', _('Dash and dot', 'ড্যাশ ও বিন্দু')]].map(function (d) {
        return '<button type="button" data-k="' + k + '" data-d="' + d[0] + '"' + (s.d === d[0] ? ' class="on"' : '') + ' aria-label="' + d[2] + '"><svg width="34" height="8" aria-hidden="true"><line x1="2" y1="4" x2="32" y2="4" stroke="currentColor" stroke-width="2" stroke-linecap="round"' + (d[1] !== '0' ? ' stroke-dasharray="' + d[1] + '"' : '') + '/></svg></button>'; }).join('') + '</div></div></fieldset>';
  };
  return sec('in', _('International boundary', 'আন্তর্জাতিক সীমানা')) + sec('st', _('State boundary', 'রাজ্য সীমানা')) +
    '<p class="src">' + _('India as per the Government of India view (Natural Earth). State lines: Survey of India, via DataMeet.', 'ভারত সরকারের দৃষ্টিভঙ্গি অনুযায়ী (Natural Earth)। রাজ্যের সীমানা: Survey of India, DataMeet থেকে।') + '</p>' +
    '<button type="button" class="link" data-x="reset">' + _('Restore default lines', 'আগের রেখা ফিরিয়ে আনো') + '</button>';
}
function bSave() { store.set('bstyle', bst); }
function initBoundsUI() {
  var pop = $('#bPop'); if (!pop) return;
  pop.addEventListener('input', function (e) {
    var t = e.target, k = t.dataset.k, f = t.dataset.f; if (!k || !f || f === 'on') return;
    bst[k][f] = f === 'c' ? t.value : +t.value;
    if (f === 'c') pop.querySelectorAll('.sw button[data-k="' + k + '"]').forEach(function (b) { b.classList.toggle('on', b.dataset.c === t.value); });
    restyleBounds(); bSave();
  });
  pop.addEventListener('change', function (e) {
    var t = e.target, k = t.dataset.k;
    if (t.dataset.f === 'on') { bst[k].on = t.checked; bSave(); syncBordersUI(); loadBg(); }
  });
  pop.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var k = b.dataset.k;
    if (b.dataset.x === 'reset') { bst.st = Object.assign({}, BDEF.st); bst.in = Object.assign({}, BDEF.in); bSave(); syncBordersUI(); restyleBounds(); loadBg(); pop.innerHTML = bPopHtml(); return; }
    if (b.dataset.c) bst[k].c = b.dataset.c; else if (b.dataset.d) bst[k].d = b.dataset.d; else return;
    restyleBounds(); bSave();
    var sel2 = b.dataset.c ? '[data-k="' + k + '"][data-c="' + b.dataset.c + '"]' : '[data-k="' + k + '"][data-d="' + b.dataset.d + '"]';
    pop.innerHTML = bPopHtml(); var nb = pop.querySelector(sel2); if (nb) nb.focus();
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
  var used = {}, key = function (n) { return String(n).replace(/\s*\(.*/, '').toLowerCase(); };   // each name is written once: first the places of the chapter, then states and countries, then cities
  (cur.items || []).forEach(function (it) { if (it.k === 'pt' && visible(it)) used[key(it.n)] = 1; });
  var caps = function (list, cls, fs, ls) {
    if (I.lang() === 'bn') { ls = 0; fs += 1.5; }
    list.forEach(function (o) {
      if (o.z > z + 0.01 || used[key(o.n)] || !b.contains(o.a)) return;
      var nm = I.name(o.n).toUpperCase(), words = nm.split(' '), lines = [nm];
      if (nm.length > 13 && words.length > 1) { var best = 1, bd = 1e9; for (var i = 1; i < words.length; i++) { var l1 = words.slice(0, i).join(' ').length, d = Math.abs(l1 - (nm.length - l1)); if (d < bd) { bd = d; best = i; } } lines = [words.slice(0, best).join(' '), words.slice(best).join(' ')]; }
      var cw = fs * (0.68 + ls), w = Math.max.apply(null, lines.map(function (l) { return l.length; })) * cw, h = lines.length * fs * 1.15, pt = map.latLngToLayerPoint(o.a);
      var html = lines.map(esc).join('<br>');
      if ([0, -1, 1, -2, 2].some(function (k) { return put(cls, html, pt.x - w / 2, pt.y - h / 2 + k * h * 0.9, w, h, 3); })) { frag.lastChild.style.fontSize = fs + 'px'; frag.lastChild.style.width = Math.ceil(w) + 'px'; used[key(o.n)] = 1; }   // nudge up/down to find room
    });
  };
  if (showAdmin) {
    var sfs = z < 4.5 ? 9.5 : z < 5.5 ? 11 : z < 6.5 ? 12.5 : z < 7.5 ? 14 : 15.5, cfs = z < 3 ? 10 : z < 4 ? 11.5 : z < 5.5 ? 12.5 : 14;
    if (W.states && REF.states) caps(REF.states, 'rl st', sfs, 0.14);
    if (W.countries && REF.countries) caps(REF.countries.filter(function (o) { return !(!cur.world && o.n === 'India'); }), 'rl co', cfs, 0.2);
    if (W.seas) SEAS.forEach(function (s) {
      if ((s[4] === 1) === !!cur.world || s[3] > z || !b.contains([s[1], s[2]])) return;
      var sn = I.name(s[0]), fs = z < 4 ? 11.5 : 13, w = sn.length * fs * 0.55, pt = map.latLngToLayerPoint([s[1], s[2]]);
      put('rl sea', esc(sn), pt.x - w / 2, pt.y - fs / 2, w, fs * 1.2, 2);
    });
  }
  if (cityOn && REF.cities) {
    var n = 0, lim = Math.round(map.getSize().x * map.getSize().y / 9000);
    REF.cities.some(function (c) {
      if (c.z > z + 0.7 || used[key(c.n)] || !b.contains(c.a)) return false;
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
  var i = extIndex(), en = I.lang() === 'en';
  return '<div class="ext">' + E.map(function (e, k) {
    var lab = en ? EN.ext[cur.id + '|' + e.y] || e.label : num(e.label);
    return '<button type="button" data-act="ext" data-i="' + k + '" aria-pressed="' + (k === i) + '"><span>' + esc(lab) + '</span><small>' + e.parts.map(function (x) { return '<i style="background:' + x[1] + '"></i>' + esc(I.name(x[0])); }).join(' ') + '</small></button>';
  }).join('') + '<button type="button" data-act="ext" data-i="-1" aria-pressed="' + (i < 0) + '"><span>' + _('None', 'কোনোটা নয়') + '</span></button><p class="src">' + _('Approximate extents from historical-basemaps (GPL-3.0). Check with the NCERT atlas before an exam.', 'আনুমানিক এলাকা, historical-basemaps (GPL-3.0) থেকে। পরীক্ষার আগে NCERT অ্যাটলাস মিলিয়ে নিও।') + '</p></div>';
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
  return cur.items.filter(visible).sort(byNm);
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
  var D = it.dt || {}, M = mediaOf(it), ty = it.p.types && it.p.types[it.t] ? tyName(it.p.types[it.t][0]) : '';
  var tList = tourList(), tIdx = tList.indexOf(it);
  var cleared = isSyllabusItem(cur, it) && isItemCleared(itemStatOf(it));
  var h = '<article class="dcard" id="dcard"><div class="dtop"><button type="button" class="back" data-act="dclose">' + ic('chevronLeft', 18) + _('All places', 'সব জায়গা') + '</button>' +
    (tList.length > 1 && tIdx >= 0 ? '<span class="dpos">' + num(tIdx + 1) + ' / ' + num(tList.length) + '</span><button type="button" class="icb" data-act="tourprev" aria-label="' + _('Previous place', 'আগের জায়গা') + '" title="' + _('Previous place', 'আগের জায়গা') + ' (←)">' + ic('arrowLeft', 18) + '</button><button type="button" class="icb" data-act="tournext" aria-label="' + _('Next place', 'পরের জায়গা') + '" title="' + _('Next place', 'পরের জায়গা') + ' (→)">' + ic('arrowRight', 18) + '</button>' : '') + '</div>' +
    '<h2>' + esc(nm(it)) + (cleared ? learnedMark() : '') + '</h2>' +
    '<p class="dmeta">' + [fact(D.era), fact(D.place || it.s)].filter(Boolean).map(esc).join(', ') + (ty ? '<span class="dty"><i style="background:' + colorOf(it) + '"></i>' + esc(ty) + '</span>' : '') + '</p>';
  if (M && M[1]) {
    var capTxt = M[2] ? esc(String(M[2]).replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")) : '';
    h += '<figure class="dimg"><img src="assets/img/' + esc(M[1]) + '" alt="' + esc(nm(it)) + '" loading="lazy" onerror="this.parentNode.remove()">' + (capTxt ? '<figcaption>' + (M[3] ? '<a href="https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(M[3]) + '" target="_blank" rel="noopener">' + capTxt + '</a>' : capTxt) + ' (resized)</figcaption>' : '') + '</figure>';
  }
  var nt = noteOf(it);
  if (nt) h += '<p class="dnote">' + esc(nt) + '</p>';
  h += riverDetailHtml(it);
  if (D.old) h += '<h3>' + _('Other names', 'অন্য নাম') + '</h3><p>' + esc(fact(D.old)) + '</p>';
  if (D.idea) h += '<h3>' + _('Core idea', 'মূল ভাবনা') + '</h3><p>' + esc(fact(D.idea)) + '</p>';
  if (D.more) h += '<p>' + esc(fact(D.more)) + '</p>';
  if (it.x) h += factsHtml(it);
  if (D.books && D.books.length) {
    h += '<h3>' + _('Books and works', 'বই ও রচনা') + '</h3><div class="books">' + D.books.map(function (b, i) {
      return '<details class="book"' + (open === i ? ' open' : '') + ' data-b="' + i + '"><summary><b>' + esc(fact(b.t)) + '</b><span>' + [b.y, b.lang].filter(Boolean).map(fact).map(esc).join(', ') + '</span></summary>' +
        (b.sum ? '<p>' + esc(fact(b.sum)) + '</p>' : '') + (b.key ? '<p class="bkey">' + esc(fact(b.key)) + '</p>' : '') + '</details>';
    }).join('') + '</div>';
  }
  if (M && M[0]) h += '<a class="dwiki" href="https://en.wikipedia.org/wiki/' + encodeURIComponent(M[0].replace(/ /g, '_')) + '" target="_blank" rel="noopener">Wikipedia: ' + esc(M[0]) + ic('arrowUpRight', 15) + '</a>';
  return h + '</article>';
}
var listTop = 0;
function closeDetail() {
  var dc = $('#dcard'); if (dc) dc.remove();
  if (panel.classList.contains('has-detail')) { panel.classList.remove('has-detail'); panel.scrollTop = listTop; }
}
function showDetail(it, open) {
  if (mode !== 'study' || !it) return;
  loadMedia();
  var old = $('#dcard'); if (old) old.remove(); else listTop = panel.scrollTop;
  panel.classList.add('has-detail');
  panel.insertAdjacentHTML('afterbegin', detailHtml(it, open)); panel.scrollTop = 0;
  if (open != null) { var d = panel.querySelector('details.book[data-b="' + open + '"]'); if (d) setTimeout(function () { d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 30); }
}
function factsHtml(it) {
  return '<dl class="dfacts">' + it.x.map(function (x) {
    var s = fact(x).replace('State symbols — ', 'State symbols: '), i = s.indexOf(': '); if (i < 0 || i > 60) return '<div><dd>' + esc(s) + '</dd></div>';
    return '<div><dt>' + esc(s.slice(0, i)) + '</dt><dd>' + esc(s.slice(i + 2)) + '</dd></div>';
  }).join('') + '</dl>';
}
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
  if (!isPhone() && document.documentElement.classList.contains('side-hide')) {   // with the panel open, the card already says this
    var D = it.dt, extra = '';
    if (D && D.books && D.books.length) extra = '<div class="pbooks">' + D.books.map(function (b, i) { return '<a href="#" data-pb="' + i + '">' + esc(b.t) + (b.y ? ' <em>' + esc(b.y) + '</em>' : '') + '</a>'; }).join('') + '</div>';
    L.popup({ offset: [0, -6], autoPan: !fly, maxWidth: 280 }).setLatLng(it.a).setContent('<b>' + esc(nm(it)) + '</b><small>' + esc([D && fact(D.era), fact(it.s)].filter(Boolean).join(', ')) + '</small>' + extra).openOn(map);
  } else { map.closePopup(); if (isPhone() && sheet !== 'half') setSheet('half'); }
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
  var its = cur.items.filter(visible).filter(function (it) { return !q || (it.n + ' ' + nm(it) + ' ' + it.s + ' ' + fact(it.s) + ' ' + it.d + ' ' + noteOf(it) + (it.dt ? ' ' + (it.dt.old || '') + ' ' + (fact(it.dt.old) || '') + ' ' + (it.dt.books || []).map(function (b) { return b.t + ' ' + fact(b.t); }).join(' ') : '')).toLowerCase().indexOf(q) >= 0; }).sort(byNm);
  Lst.innerHTML = its.map(function (it) {
    var ok = isSyllabusItem(cur, it) && isItemCleared(itemStatOf(it, statAll));
    return '<button type="button" class="row' + (it === sel ? ' on' : '') + '" data-act="sel" data-i="' + it.i + '"><i style="background:' + colorOf(it) + '"></i><span><b>' + esc(nm(it)) + '</b><small>' + esc([it.dt && fact(it.dt.era), fact(it.s)].filter(Boolean).join(', ')) + '</small></span>' + (ok ? learnedMark() : '') + '</button>';
  }).join('') || '<p class="empty">' + _('No place matches.', 'এমন কোনো জায়গা নেই।') + '</p>';
}
function learnedMark() { return '<span class="ck" role="img" aria-label="' + _('Learned', 'শেখা হয়েছে') + '" title="' + _('Learned', 'শেখা হয়েছে') + '">' + ic('check', 16) + '</span>'; }
function chipsHtml() {
  var p = cur; if (!p.types) return '';
  var statAll = store.get('stat', {});
  return '<div class="key">' + Object.keys(p.types).map(function (k) {
    var list = p.items.filter(function (i) { return i.t === k && inScope(i); }), n = list.length;
    if (!n) return '';
    var clr = 0;
    list.forEach(function (it) { if (isSyllabusItem(p, it) && isItemCleared(itemStatOf(it, statAll))) clr++; });
    return '<button type="button" data-act="chip" data-t="' + esc(k) + '" aria-pressed="' + !hidden[k] + '"><i style="--c:' + (/^emp-/.test(p.id) ? '#5f7a77' : p.types[k][1]) + '"></i><span>' + esc(tyName(p.types[k][0])) + '</span><small>' + (clr > 0 ? num(clr) + '/' + num(n) : num(n)) + '</small></button>';
  }).join('') + '</div>';
}
function fold(key, title, body, defOpen) {   // a section that opens and closes; state remembered per section kind
  var st = store.get('fold', {}), open = st[key] == null ? defOpen !== false : st[key];
  return '<section class="fold' + (open ? '' : ' shut') + '" data-fold="' + key + '"><h3><button type="button" data-act="fold" aria-expanded="' + open + '">' + title + ic('chevronDown', 18) + '</button></h3><div class="fbody">' + body + '</div></section>';
}
function progLine(done, total, label) {
  return '<div class="learned"><p><span>' + label + '</span>' + _(num(done) + ' of ' + num(total) + ' learned', num(total) + '-এর মধ্যে ' + num(done) + 'টি শেখা') + '</p><div class="bar"><i style="width:' + barPct(done, total) + '%"></i></div></div>';
}
function renderPanel() {
  panel.classList.remove('has-detail');
  document.body.classList.toggle('quiz-live', !!Q);
  if (mode === 'quiz') { if (Q) quizPanel(); else quizSetup(); return; }
  var ex = extHtml(), ch = chipsHtml(), pr = pageProg(cur), intro = introOf(cur), nTy = cur.types ? Object.keys(cur.types).length : 0;
  panel.innerHTML = (intro ? '<p class="intro' + (intro.length > 190 ? ' clamp' : '') + '">' + esc(intro) + '</p>' + (intro.length > 190 ? '<button type="button" class="link more" data-act="more" aria-expanded="false">' + _('Read more', 'আরও পড়ো') + '</button>' : '') : '') +
    '<div class="start"><button type="button" class="btn" data-act="tournext">' + _('Start Tour', 'ঘুরে দেখো') + '</button>' + progLine(pr.cleared, pr.total, '') + '</div>' +
    (ex ? fold('ext', _('Territory', 'সাম্রাজ্যের বিস্তার'), ex) : '') + (ch ? fold('chips', _('Map key', 'মানচিত্রের সংকেত'), ch, nTy <= 8) : '') +
    '<div class="findbar"><label class="find">' + ic('search', 18) + '<input id="q" type="search" autocomplete="off" placeholder="' + _('Find', 'খোঁজো') + '" aria-label="' + _('Find in this chapter', 'এই অধ্যায়ে খোঁজো') + '"></label>' + scopeHtml() + '</div><div id="list" class="list"></div>';
  fillList('');
  $('#q').addEventListener('input', function (e) { fillList(e.target.value); });
}
/* ---------------- print / outline-map practice ---------------- */
var printing = false, printKind = '';
function printMap(kind) {   // num: numbered pins + answer key · dot: unnamed dots · blank: borders only · named: revision sheet
  if (printing || !cur || !cur.items) return; printing = true; printKind = kind;
  var vis = cur.items.filter(visible), base0 = curBase, prG = L.layerGroup(), view = [map.getCenter(), map.getZoom()];
  document.body.classList.add('printing', 'pr-' + kind);
  setBase('offline', true); sel = null; tmpG.clearLayers(); if (flowG) flowG.clearLayers(); updateRvBar(null); map.closePopup();
  if (kind === 'blank') map.removeLayer(layerG);
  if (kind === 'num') vis.forEach(function (it, i) {
    L.marker(it.a, { interactive: false, keyboard: false, icon: L.divIcon({ className: 'pnum', html: String(i + 1), iconSize: null }) }).addTo(prG);
  });
  prG.addTo(map);
  var key = document.createElement('section'); key.id = 'printKey';
  var head = '<h2>' + esc(T(cur)) + '</h2>';
  if (kind === 'num') key.innerHTML = head + '<h3>' + _('Answer key', 'উত্তর') + '</h3><ol>' + vis.map(function (it) { return '<li><b>' + esc(nm(it)) + '</b>' + (it.s ? ', ' + esc(fact(it.s)) : '') + '</li>'; }).join('') + '</ol>';
  else if (kind === 'dot' || kind === 'blank') key.innerHTML = head + '<h3>' + _('Mark these places on the map', 'এই জায়গাগুলো মানচিত্রে বসাও') + '</h3><ol>' + vis.map(function (it) { return '<li>' + esc(nm(it)) + '</li>'; }).join('') + '</ol>';
  else key.innerHTML = '';
  var ttl = document.createElement('div'); ttl.id = 'printTitle'; ttl.innerHTML = head + '<small>GeoOnline</small>';
  document.body.appendChild(ttl); document.body.appendChild(key);
  map.invalidateSize({ animate: false });
  var fb = vis.length ? scopeBounds() : null;
  if (fb) map.fitBounds(fb.pad(0.08), { maxZoom: cur.world ? 5 : 8 }); else fit();
  drawNames();
  var done = function () {
    window.removeEventListener('afterprint', done); if (!printing) return; printing = false; printKind = '';
    document.body.classList.remove('printing', 'pr-' + kind); key.remove(); ttl.remove(); map.removeLayer(prG);
    if (!map.hasLayer(layerG)) layerG.addTo(map);
    setBase(base0, true);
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
/* ---------------- popovers over the map: layers and print ---------------- */
var closePops = function () {};
function layersHtml() {
  var sw = function (id, on, en, bn, cls) { return '<label class="sw-row' + (cls ? ' ' + cls : '') + '"><span>' + _(en, bn) + '</span><input type="checkbox" class="switch" id="' + id + '"' + (on ? ' checked' : '') + '></label>'; };
  return '<header><h2>' + _('Layers', 'স্তর') + '</h2><button type="button" class="icb" data-x="close" aria-label="' + _('Close', 'বন্ধ করো') + '">' + ic('x', 20) + '</button></header>' +
    '<div class="bases" role="radiogroup" aria-label="' + _('Base map', 'মূল মানচিত্র') + '">' + Object.keys(BASES).map(function (k) {
      var B = BASES[k], u = B[1] || B[2].hill ? (B[1] || HILL).replace('{z}', 4).replace('{y}', 6).replace('{x}', 11) : '';
      return '<button type="button" role="radio" aria-checked="' + (k === curBase) + '" data-base="' + k + '"><span' + ' style="' + (u ? 'background-image:url(' + u + ');' : '') + 'background-color:' + (B[2].land || '#fff') + '"' + '></span>' + _(B[0][0], B[0][1]) + '</button>';
    }).join('') + '</div>' +
    sw('tNames', showNames, 'Place names', 'জায়গার নাম', 'study-only') + sw('tAdmin', showAdmin, 'States, countries and seas', 'রাজ্য, দেশ ও সাগরের নাম') +
    sw('tCities', showCities, 'Cities', 'শহর', 'study-only') + sw('tBorders', bst.st.on || bst.in.on, 'Borders', 'সীমানা') +
    (isRiverPage(cur) ? sw('tFlow', rvFlow, 'River flow', 'নদীর স্রোত', 'study-only') + sw('tArrows', rvArrows, 'Flow direction arrows', 'স্রোতের দিকের তির', 'study-only') : '') +
    '<details' + (layBoundsOpen ? ' open' : '') + '><summary>' + _('Border style', 'সীমানার ধরন') + ic('chevronDown', 18) + '</summary><div id="bPop">' + bPopHtml() + '</div></details>';
}
var layBoundsOpen = false;
function printHtml() {
  var row = function (k, en, bn, en2, bn2) { return '<button type="button" class="pick" data-pk="' + k + '"><b>' + _(en, bn) + '</b><small>' + _(en2, bn2) + '</small></button>'; };
  return '<header><h2>' + _('Print this map', 'মানচিত্র প্রিন্ট') + '</h2><button type="button" class="icb" data-x="close" aria-label="' + _('Close', 'বন্ধ করো') + '">' + ic('x', 20) + '</button></header>' +
    row('num', 'Numbered', 'নম্বর দেওয়া', 'Answer key on the next page', 'পরের পাতায় উত্তর') + row('dot', 'Dots only', 'শুধু বিন্দু', 'Write the names yourself', 'নাম নিজে লেখো') +
    row('blank', 'Blank outline', 'ফাঁকা মানচিত্র', 'Borders and nothing else', 'শুধু সীমানা') + row('named', 'With names', 'নামসহ', 'For revision', 'রিভিশনের জন্য');
}
function initPops() {
  var P = { lay: [$('#layBtn'), $('#layPop'), layersHtml], prt: [$('#pBtn'), $('#pPop'), printHtml] };
  var show = function (k) {
    Object.keys(P).forEach(function (j) {
      var on = j === k && !P[j][1].classList.contains('on');
      if (on) { P[j][1].innerHTML = P[j][2](); if (j === 'lay') { syncBordersUI(); initBoundsUI(); } }
      P[j][1].classList.toggle('on', on); P[j][0].setAttribute('aria-expanded', on);
      if (on) { var f = P[j][1].querySelector('button'); if (f && isPhone()) f.focus({ preventScroll: true }); }
    });
    document.body.classList.toggle('pop', Object.keys(P).some(function (j) { return P[j][1].classList.contains('on'); }));
  };
  closePops = function () { show(null); };
  Object.keys(P).forEach(function (k) {
    P[k][0].onclick = function (e) { e.stopPropagation(); show(k); };
    P[k][1].addEventListener('click', function (e) { e.stopPropagation(); if (e.target.closest('[data-x="close"]')) { show(null); P[k][0].focus(); } });
  });
  document.addEventListener('click', function () { show(null); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('pop')) { var o = P.lay[1].classList.contains('on') ? P.lay[0] : P.prt[0]; show(null); o.focus(); } });
  P.prt[1].addEventListener('click', function (e) { var b = e.target.closest('[data-pk]'); if (b) { show(null); printMap(b.dataset.pk); } });
  var lay = P.lay[1];
  lay.addEventListener('click', function (e) {
    var b = e.target.closest('[data-base]'); if (b) setBase(b.dataset.base);
  });
  lay.addEventListener('toggle', function (e) { layBoundsOpen = e.target.open; }, true);
  lay.addEventListener('change', function (e) {
    var on = e.target.checked;
    switch (e.target.id) {
      case 'tNames': showNames = on; store.set('showNames', on); drawNames(); break;
      case 'tAdmin': showAdmin = on; store.set('showAdmin', on); drawNames(); break;
      case 'tCities': showCities = on; store.set('showCities', on); drawNames(); break;
      case 'tBorders': bst.st.on = bst.in.on = on; bSave(); syncBordersUI(); loadBg(); break;
      case 'tFlow': rvFlow = on; store.set('rvFlow', on); renderRiverFlow(); break;
      case 'tArrows': rvArrows = on; store.set('rvArrows', on); renderRiverFlow(); break;
    }
  });
}
/* ---------------- info sheet ---------------- */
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
    var val = function (v) { return num(fmt(v)) + (unit === ' /km²' ? _(' /km²', ' প্রতি বর্গকিমি') : unit); };
    var nmOf = function (k) { return I.name((p.remote.info && p.remote.info[k] && p.remote.info[k][0]) || k) + ' (' + val(CE.states[k][m]) + ')'; };
    if (ranked.length) {
      recs.push([_('Highest in India', 'ভারতে সর্বোচ্চ'), nmOf(ranked[0]), _('Top 3: ', 'প্রথম ৩: ') + ranked.slice(0, 3).map(nmOf).join(' · ')]);
      recs.push([_('Lowest in India', 'ভারতে সর্বনিম্ন'), nmOf(ranked[ranked.length - 1]), _('Bottom 3: ', 'শেষ ৩: ') + ranked.slice(-3).reverse().map(nmOf).join(' · ')]);
      recs.push([_('All-India Average (Census 2011)', 'সর্বভারতীয় মান (জনগণনা ২০১১)'), val(CE.india[m]), _(M.label + ' — ' + ranked.length + ' States & UTs ranked.', T(p) + ', ' + num(ranked.length) + 'টি রাজ্য ও কেন্দ্রশাসিত অঞ্চলের ক্রম।')]);
    }
    return recs;
  }

  // 2. International Grouping maps: automatic Members / Observers / India status
  if (p.remote && p.remote.src === 'grouping' && GEO.GROUPINGS && GEO.GROUPINGS[p.remote.g]) {
    var GR = GEO.GROUPINGS[p.remote.g];
    var mem = GR.members || [], obs = GR.observers || [], part = GR.partners || [], app = GR.applicants || [];
    var has = function (l) { return l.indexOf('India') >= 0; }, some = function (l) { return l.slice(0, 6).map(I.name).join(', ') + (l.length > 6 ? '…' : ''); };
    var indRole = has(mem) ? _('Full Member', 'পূর্ণ সদস্য') : has(obs) ? _('Observer', 'পর্যবেক্ষক') : has(part) ? _('Dialogue / Partner', 'অংশীদার') : has(app) ? _('Applicant', 'আবেদনকারী') : _('Not a Member', 'সদস্য নয়');
    recs.push([_('Total Members', 'মোট সদস্য'), _(mem.length + ' Member Countries', num(mem.length) + 'টি সদস্য দেশ'),
      [obs.length && _(obs.length + ' Observers', num(obs.length) + ' পর্যবেক্ষক'), part.length && _(part.length + ' Partners', num(part.length) + ' অংশীদার'), app.length && _(app.length + ' Applicants', num(app.length) + ' আবেদনকারী')].filter(Boolean).join(' · ') || _('Official full members shown on map.', 'মানচিত্রে আনুষ্ঠানিক পূর্ণ সদস্যদের দেখানো হয়েছে।')]);
    recs.push([_('India\'s Status', 'ভারতের অবস্থান'), indRole, fact(GR.notes && GR.notes.India) || '']);
    if (obs.length) recs.push([_('Observers (' + obs.length + ')', 'পর্যবেক্ষক (' + num(obs.length) + ')'), some(obs), _('Observer countries/states.', 'পর্যবেক্ষক দেশ।')]);
    if (part.length) recs.push([_('Partners (' + part.length + ')', 'অংশীদার (' + num(part.length) + ')'), some(part), _('Dialogue / partner states.', 'সংলাপ/অংশীদার দেশ।')]);
    return recs;
  }

  // 3. Smart Superlative & High-Yield Extractor for every chapter
  var BUCKETS = [
    [_('Largest / Longest', 'বৃহত্তম / দীর্ঘতম'), /\b(largest|longest|biggest|widest|vastest)\b/i],
    [_('Smallest / Shortest / Lowest', 'ক্ষুদ্রতম / হ্রস্বতম / নিম্নতম'), /\b(smallest|shortest|lowest|driest|tiniest)\b/i],
    [_('Highest / Tallest / Deepest', 'উচ্চতম / গভীরতম'), /\b(highest|tallest|deepest|wettest)\b/i],
    [_('Man-Made / Artificial', 'মানুষের তৈরি'), /\b(man-made|manmade|artificial|canal|barrage|reservoir|dam|dockyard|constructed|built by)\b/i],
    [_('Oldest / First / Only', 'প্রাচীনতম / প্রথম / একমাত্র'), /\b(oldest|earliest|first|1st|only\s+(?:active|floating|natural|riverine|mixed|country|state|indian|site|lake|national))\b/i],
    [_('UNESCO / Ramsar / Special Record', 'ইউনেস্কো / রামসার / বিশেষ রেকর্ড'), /\b(unesco|ramsar|world heritage|montreux|gi tag|biosphere|capital of|sorrow of|niagara|ruhr|granar)\b/i]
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
        ? hits.map(function (x) { var d = noteOf(x); return nm(x) + (d ? ' — ' + d.slice(0, 95) + (d.length > 95 ? '…' : '') : ''); }).join(' | ')
        : (noteOf(first) || fact(first.s) || '');
      recs.push([bk[0], hits.map(nm).slice(0, 3).join(' · '), sub]);
    }
  });
  return recs;
}
function chapterDistributionHtml(p) {
  if (!p || !p.items || !p.items.length) return '';
  var items = p.items.filter(function (it) { return isSyllabusItem(p, it); }), h = '';
  var block = function (title, rows) {
    var top = Math.max.apply(null, rows.map(function (r) { return r[2]; }));
    return '<section class="im-sec im-dist"><h3>' + title + '</h3><ul>' + rows.map(function (r) { return '<li><span>' + esc(r[0]) + '</span><i style="width:' + (r[2] / top * 100).toFixed(1) + '%;background:' + r[1] + '"></i><b>' + num(r[2]) + '</b></li>'; }).join('') + '</ul></section>';
  };
  if (p.types) {
    var tRows = Object.keys(p.types).map(function (k) {
      if (p.hideTypes && p.hideTypes.indexOf(k) >= 0) return null;
      var c = items.filter(function (it) { return it.t === k; }).length;
      return c ? [tyName(p.types[k][0]), p.types[k][1], c] : null;
    }).filter(Boolean).sort(function (a, b) { return b[2] - a[2]; });
    if (tRows.length >= 2) h += block(_('By type', 'ধরন অনুযায়ী'), tRows);
  }
  if (RG) {
    var cnt = {}, pre = p.world ? 'c:' : 's:';
    items.forEach(function (it) { (it.rk || []).forEach(function (k) { if (k.indexOf(pre) === 0) cnt[k] = (cnt[k] || 0) + 1; }); });
    var keys = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 10);
    if (keys.length >= 2) h += block(p.world ? _('By continent', 'মহাদেশ অনুযায়ী') : _('States with the most', 'যে রাজ্যে সবচেয়ে বেশি'), keys.map(function (k) { var c = k.slice(2); return [I.name(pre === 's:' ? (RG.states[c] || c) : (RG.cont[c] || c)), 'var(--ink)', cnt[k]]; }));
  }
  return h;
}
function itemExtraSummary(it, p) {
  var parts = [], nt = noteOf(it);
  if (it.rn) {
    var rn = it.rn;
    if (rn.src && rn.mouth) parts.push(_('From ', 'উৎস ') + I.name(rn.src[2]) + _(' to ', ', মোহনা ') + I.name(rn.mouth[2]) + _('.', '।'));
    if (rn.parent) parts.push((rn.role === 'dist' ? _('Distributary of ' + rn.parent, I.name(rn.parent) + '-এর শাখানদী') : rn.role === 'head' ? _('Headstream of ' + rn.parent, I.name(rn.parent) + '-এর উৎসধারা') : rn.bank === 'L' ? _('Left-bank tributary of ' + rn.parent, I.name(rn.parent) + '-এর বাম তীরের উপনদী') : rn.bank === 'R' ? _('Right-bank tributary of ' + rn.parent, I.name(rn.parent) + '-এর ডান তীরের উপনদী') : _('Tributary of ' + rn.parent, I.name(rn.parent) + '-এর উপনদী')) + '.');
  }
  if (nt) parts.push(nt);
  if (it.dt) {
    if (it.dt.old) parts.push(_('Other names: ', 'অন্য নাম: ') + fact(it.dt.old));
    if (it.dt.idea) parts.push(_('Core idea: ', 'মূল ভাবনা: ') + fact(it.dt.idea));
    if (it.dt.books && it.dt.books.length) parts.push(_('Works: ', 'রচনা: ') + it.dt.books.map(function (b) { return fact(b.t) + (b.y ? ' (' + fact(b.y) + ')' : ''); }).join(', '));
  }
  if (it.x && it.x.length) parts.push(it.x.slice(0, 4).map(fact).join('; '));
  return parts.join(' ');
}
function buildInfoHtml(p) {
  var cap = (window.GEO_INFO || {})[p.id] || null;
  var items = (p.items || []).filter(function (it) { return isSyllabusItem(p, it); });
  var records = cap && cap.records && cap.records.length ? cap.records : autoChapterRecords(p), intro = introOf(p);
  var h = '<div class="im-box"><header class="im-head"><div><h2 id="infoTitle">' + esc(T(p)) + '</h2><p>' + _(num(items.length) + ' places', num(items.length) + 'টি জায়গা') + '</p></div>' +
    '<label class="find">' + ic('search', 18) + '<input id="infoFind" type="search" autocomplete="off" placeholder="' + _('Find in this sheet', 'এই পাতায় খোঁজো') + '" aria-label="' + _('Find in this sheet', 'এই পাতায় খোঁজো') + '"></label>' +
    '<button type="button" class="btn ghost" data-ix="print">' + ic('printer', 18) + _('Print', 'প্রিন্ট') + '</button>' +
    '<button type="button" class="icb" data-ix="close" aria-label="' + _('Close', 'বন্ধ করো') + '">' + ic('x', 22) + '</button></header><div class="im-body" id="infoBody">';
  if (intro) h += '<p class="im-intro">' + esc(intro) + '</p>';
  if (records.length) h += '<section class="im-sec"><h3>' + _('Records and key facts', 'রেকর্ড ও দরকারি তথ্য') + '</h3><dl class="im-rec">' + records.map(function (r) {
    return '<div class="im-card"><dt>' + esc(fact(r[0])) + '</dt><dd><b>' + esc(fact(r[1])) + '</b>' + (r[2] ? '<p>' + esc(fact(r[2])) + '</p>' : '') + '</dd></div>'; }).join('') + '</dl></section>';
  (cap && cap.tables || []).forEach(function (tb) {
    h += '<section class="im-sec"><h3>' + esc(fact(tb.title)) + '</h3><div class="im-tw" tabindex="0"><table class="im-tbl"><thead><tr>' + tb.head.map(function (x) { return '<th scope="col">' + esc(fact(x)) + '</th>'; }).join('') +
      '</tr></thead><tbody>' + tb.rows.map(function (row) { return '<tr>' + row.map(function (c, ci) { return ci === 0 ? '<th scope="row">' + esc(fact(c)) + '</th>' : '<td>' + esc(fact(c)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></section>';
  });
  if (cap && cap.traps && cap.traps.length) h += '<section class="im-sec"><h3>' + _('Easy to get wrong', 'যেখানে ভুল হয়') + '</h3><ul class="im-traps">' + cap.traps.map(function (t) { return '<li>' + esc(fact(t)) + '</li>'; }).join('') + '</ul></section>';
  h += chapterDistributionHtml(p);
  if (items.length) {
    var sorted = items.slice().sort(function (a, b) {
      var ta = p.types && p.types[a.t] ? p.types[a.t][0] : '', tb = p.types && p.types[b.t] ? p.types[b.t][0] : '';
      return ta.localeCompare(tb) || byNm(a, b);
    });
    h += '<section class="im-sec"><h3>' + _('Every place in this chapter', 'এই অধ্যায়ের সব জায়গা') + '</h3><div class="im-tw" tabindex="0"><table class="im-tbl im-all" id="infoTbl"><thead><tr><th scope="col">' + _('Name', 'নাম') + '</th>' +
      (p.types ? '<th scope="col">' + _('Type', 'ধরন') + '</th>' : '') + '<th scope="col">' + _('Where', 'কোথায়') + '</th><th scope="col">' + _('Notes', 'টীকা') + '</th></tr></thead><tbody>' +
      sorted.map(function (it) {
        var cat = p.types && p.types[it.t] ? tyName(p.types[it.t][0]) : '', loc = [it.dt && fact(it.dt.era), fact(it.s)].filter(Boolean).join(', '), note = itemExtraSummary(it, p);
        return '<tr data-itxt="' + esc((it.n + ' ' + nm(it) + ' ' + cat + ' ' + loc + ' ' + note).toLowerCase()) + '"><th scope="row"><button type="button" class="im-jump" data-ij="' + it.i + '">' + esc(nm(it)) + '</button></th>' +
          (p.types ? '<td>' + esc(cat) + '</td>' : '') + '<td>' + esc(loc) + '</td><td>' + esc(note) + '</td></tr>';
      }).join('') + '</tbody></table></div></section>';
  }
  return h + '</div></div>';
}
function initInfoUI() {
  var btn = $('#infoBtn'), modal = $('#infoModal');
  if (!btn || !modal) return;
  var open = function (on) {
    if (on && (!cur || !cur.items)) return;
    var was = modal.classList.contains('on');
    if (on) { closePops(); modal.innerHTML = buildInfoHtml(cur); }
    modal.classList.toggle('on', on);
    modal.setAttribute('aria-hidden', !on);
    document.body.classList.toggle('modal-open', on);
    ['#side', '#stage'].forEach(function (s) { $(s).inert = on; });
    if (on) modal.querySelector('[data-ix="close"]').focus({ preventScroll: true }); else if (was && cur) btn.focus({ preventScroll: true });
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
    modal.querySelectorAll('#infoTbl tbody tr').forEach(function (r) { r.hidden = !!(q && r.dataset.itxt.indexOf(q) < 0); });
    modal.querySelectorAll('.im-card').forEach(function (c) { c.hidden = !!(q && c.textContent.toLowerCase().indexOf(q) < 0); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('on')) open(false); });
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
  document.body.classList.remove('quiz-live');
  var statAll = store.get('stat', {});
  var vis = cur.items.filter(visible), pts = vis.filter(function (i) { return i.k === 'pt'; });
  var ordPool = vis.filter(function (i) { return i.k === 'pt' || (isRiverPage(cur) && i.k === 'line'); });
  var visSyl = vis.filter(function (it) { return isSyllabusItem(cur, it); });
  var visClr = visSyl.filter(function (it) { return isItemCleared(itemStatOf(it, statAll)); }).length;
  var chProg = pageProg(cur, statAll), isFiltered = visSyl.length < chProg.total || !!scope;
  var weak = weakItems().length, rem = remItems().length, scopeLabel = '';
  if (scope) { var so = scopeOpts(); scopeLabel = so ? so.nm(scope) : scope; }
  var m = function (k, icon, en, bn, dEn, dBn) {
    return '<button type="button" class="qmode" data-act="qstart" data-kind="' + k + '">' + ic(icon, 22) + '<span><b>' + _(en, bn) + '</b><small>' + _(dEn, dBn) + '</small></span></button>';
  };
  var types = chipsHtml(), region = scopeHtml(), h = '';
  h += progLine(chProg.cleared, chProg.total, '');
  if (isFiltered && visSyl.length) h += progLine(visClr, visSyl.length, '<b>' + esc(scopeLabel || _('Chosen places', 'বাছাই করা জায়গা')) + '</b> ');
  h += '<div class="qlen"><span id="qnl">' + _('Questions', 'প্রশ্ন') + '</span><div class="seg" role="group" aria-labelledby="qnl">' + [10, 20, 0].map(function (c) { return '<button type="button" data-act="qn" data-n="' + c + '" aria-pressed="' + (qCount === c) + '">' + (c ? num(c) : _('All ' + num(vis.length), 'সব ' + num(vis.length) + 'টি')) + '</button>'; }).join('') + '</div></div><div class="qmodes">';
  if (rem > 0 && rem < visSyl.length) h += m('rem', 'listChecks', 'What is left', 'যা বাকি', num(rem) + ' places not learned yet', num(rem) + 'টি জায়গা এখনও শেখা বাকি');
  if (weak) h += m('weak', 'rotateCcw', 'Your mistakes', 'তোমার ভুলগুলো', num(weak) + ' to try again', num(weak) + 'টি আবার চেষ্টা করো');
  if (vis.length) h += m('find', 'mapPin', 'Find it on the map', 'মানচিত্রে খোঁজো', 'You get a name, you tap the place', 'নাম দেখে জায়গাটা ছোঁও') + m('name', 'target', 'Name the place', 'জায়গার নাম বলো', 'One place lights up, four choices', 'একটা জায়গা জ্বলবে, চারটে উত্তর');
  if (pts.length) h += m('pin', 'compass', 'Blank map', 'ফাঁকা মানচিত্র', 'Drop a pin, see how close you were', 'পিন বসাও, দূরত্ব দেখো');
  if (ordPool.length >= 4) h += m('order', 'route', 'Put in order', 'ক্রমে সাজাও', 'North to south or west to east', 'উত্তর থেকে দক্ষিণ বা পশ্চিম থেকে পূর্ব');
  if (vis.filter(nBooks).length >= 4) h += m('book', 'bookMarked', 'Who wrote it?', 'কার লেখা?', 'Match a book to its author', 'বই দেখে লেখক বাছো');
  if (vis.filter(function (x) { return x.dt && x.dt.old && oldClue(x); }).length >= 4) h += m('old', 'hourglass', 'Old names', 'পুরনো নাম', 'Match an old name to the place today', 'পুরনো নাম থেকে আজকের জায়গা');
  h += '</div>';
  if (types || region) h += fold('qfilter', _('Choose places', 'জায়গা বাছো'), region + types, false);
  if (chProg.cleared > 0 || weak) h += '<button type="button" class="link" data-act="qreset">' + _('Reset this chapter', 'এই অধ্যায় আবার শুরু করো') + '</button>';
  panel.innerHTML = h;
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
      n: ans.map(function (x) { return x.n; }).join(' → '), s: '', d: '' };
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
  clearInterval(tick);
  tick = setInterval(function () { var e = $('#qt'); if (e && Q) { var s = Math.floor((Date.now() - Q.t0) / 1000); e.textContent = num(Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2)); } }, 500);
  quizAsk();
}
/* Where a question looks: the state the place lies in, abroad its country, for a river all of it. Questions about a whole state or country keep the full map. */
var QAREA = {};
function partOf(poly) {   // [west, south, east, north, outer ring]
  var b = [180, 90, -180, -90, poly[0]];
  poly[0].forEach(function (c) { if (c[0] < b[0]) b[0] = c[0]; if (c[1] < b[1]) b[1] = c[1]; if (c[0] > b[2]) b[2] = c[0]; if (c[1] > b[3]) b[3] = c[1]; });
  return b;
}
function partHas(b, x, y) {
  if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) return false;
  for (var r = b[4], i = 0, j = r.length - 1, inside = false; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) inside = !inside;
  return inside;
}
function quizAreas(kind) {   // the parts of every state, by its code, or of every country
  if (!QAREA[kind]) QAREA[kind] = loadRemote(kind).then(function (d) {
    var out = {}, st = GEO.byId['in-states'], G = kind === 'states' && groupStates(d, st && st.remote || {});
    if (G) G.order.forEach(function (k) { out[RG && RG.stkey[k] || k] = G.grp[k].polys.map(partOf); });
    else d.features.forEach(function (f, i) { if (f.geometry) out[i] = (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map(partOf); });
    return out;
  }).catch(function () { QAREA[kind] = null; return {}; });
  return QAREA[kind];
}
function quizBox(it) {   // bounds for one place, or null when there is nothing better than the full map
  var x = it.a.lng, y = it.a.lat, world = !!cur.world;
  var find = function (A) { return Object.keys(A).filter(function (k) { return A[k].some(function (b) { return partHas(b, x, y); }); })[0]; };
  var box = function (parts, dx, dy) {   // never farther from the place than dx, dy degrees, so a huge country stays readable
    var b = [x, y, x, y]; parts.forEach(function (q) { b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])]; });
    return L.latLngBounds([Math.max(b[1], y - dy, -80), Math.max(b[0], x - dx)], [Math.min(b[3], y + dy, 82), Math.min(b[2], x + dx)]);
  };
  var abroad = function () {
    return quizAreas('countries').then(function (A) {
      var k = find(A), m = world ? [24, 15] : [6, 5], low = world ? [5, 4] : [2, 1.6], parts = k ? A[k].filter(function (q) { return partHas(q, x, y); }) : [[x - m[0], y - m[1], x + m[0], y + m[1]]];
      var b = box(parts, m[0], m[1]);
      return L.latLngBounds([Math.min(b.getSouth(), y - low[1]), Math.min(b.getWest(), x - low[0])], [Math.max(b.getNorth(), y + low[1]), Math.max(b.getEast(), x + low[0])]);
    });
  };
  if (world) return abroad();
  return quizAreas('states').then(function (A) {
    var codes = (it.rk || []).filter(function (k) { return k.indexOf('s:') === 0 && A[k.slice(2)]; }).map(function (k) { return k.slice(2); }), at = find(A);
    if (codes.length !== 1) codes = at ? [at] : codes.slice(0, 1);
    if (!codes.length) return abroad();
    var parts = A[codes[0]], big = Math.max.apply(null, parts.map(function (q) { return (q[2] - q[0]) * (q[3] - q[1]); }));
    return big < 1.2 ? L.latLngBounds([y - 0.9, x - 0.9], [y + 0.9, x + 0.9]) : box(parts, 11, 11);   // Delhi, Goa, Puducherry and other small ones: with their surroundings
  });
}
function quizLook(slow) {
  var it = Q && Q.cur, q = Q; if (!it) return; Q.tol = 0;
  if (it.order || it.k === 'poly') { if (!it.order && (slow || (cur.world && Q.kind === 'name'))) focusOn(it, false); else fit(); return; }
  var go = function (b) {
    if (Q !== q || q.cur !== it || (q.lock && !slow) || printing) return;
    if (map._animatingZoom) { map.once('zoomend', function () { setTimeout(function () { go(b); }, 0); }); return; }   // let the running zoom end, or it would undo this one
    var o = { padding: [12, 12], maxZoom: cur.world ? 6 : 9 };
    if (q.kind === 'pin') {   // the closer the map, the closer the pin has to be: a tenth of what is shown
      var km = Math.min(map.distance([b.getSouth(), it.a.lng], [b.getNorth(), it.a.lng]), map.distance([it.a.lat, b.getWest()], [it.a.lat, b.getEast()])) / 1000;
      q.tol = Math.max(10, Math.min(cur.world ? 400 : 100, Math.round(km / 50) * 5));
    }
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) map.fitBounds(b, Object.assign({ animate: false }, o)); else map.flyToBounds(b, Object.assign({ duration: 0.6 }, o));
  };
  if (it.k === 'line') { go(L.latLngBounds([].concat.apply([], it.c)).pad(0.15)); return; }
  quizBox(it).then(function (b) { if (b) go(b.pad(0.06)); });
}
function quizAsk() {
  clearTimeout(autoT); Q.lock = false; Q.cur = Q.qs[Q.i]; Q.bk = Q.bks ? Q.bks[Q.i] : null; Q.pick = []; sel = null;
  render(); quizPanel();
  if (Q.kind === 'name') { ring(Q.cur, '#ffc53d'); if (Q.cur.k === 'pt' && Q.cur.L) { Q.cur.L.setStyle({ fillColor: '#ffc53d', radius: 9, color: '#111' }); Q.cur.L.bringToFront(); } }
  if (Q.kind === 'book' || Q.kind === 'old') fit();   // here the state would give the answer away: it is shown after the answer
  else quizLook();
}
function quizPanel() {
  document.body.classList.add('quiz-live');
  var it = Q.cur, n = Q.qs.length;
  var ask = function (q, big, hint, cls) { return '<div class="ask"><p>' + q + '</p>' + (big ? '<h2' + (cls ? ' class="' + cls + '"' : '') + '>' + big + '</h2>' : '') + '<p class="hint" id="hint">' + (hint || '') + '</p></div>'; };
  var h = '<div class="qbar"><button type="button" class="icb" data-act="qquit" aria-label="' + _('End quiz', 'কুইজ শেষ করো') + '" title="' + _('End quiz', 'কুইজ শেষ করো') + '">' + ic('x', 20) + '</button><span class="qn">' + num(Q.i + 1) + ' / ' + num(n) + '</span><span class="qok">' + okHtml() + '</span><span class="qst">' + stHtml() + '</span><span id="qt">' + num('0:00') + '</span>' +
    '<button type="button" class="icb" data-act="sfx" id="sfxQ"></button></div><div class="bar"><i style="width:' + (Q.i / n * 100) + '%"></i></div>';
  if (Q.kind === 'order') {
    h += ask(it.dir === 'ns' ? _('Tap them from north to south', 'উত্তর থেকে দক্ষিণে পরপর ছোঁও') : _('Tap them from west to east', 'পশ্চিম থেকে পূর্বে পরপর ছোঁও'), '') + '<div class="opts">' +
      it.items.map(function (o, i) { var k = Q.pick.indexOf(o); return '<button type="button" data-act="ord" data-i="' + i + '"' + (k >= 0 ? ' class="picked"' : '') + '><kbd>' + num(k >= 0 ? k + 1 : i + 1) + '</kbd><span>' + esc(nm(o)) + '</span></button>'; }).join('') + '</div>';
  } else if (Q.kind === 'name' || Q.kind === 'book' || Q.kind === 'old') {
    var okx = function (x) { return x !== it && x.n !== it.n && (Q.kind !== 'book' || nBooks(x)); };
    var near = cur.items.filter(inScope), pool = near.filter(function (x) { return okx(x) && x.t === it.t; });
    if (pool.length < 3) pool = near.filter(okx);
    if (pool.length < 3) pool = cur.items.filter(function (x) { return okx(x) && x.t === it.t; });
    if (pool.length < 3) pool = cur.items.filter(okx);
    var seen = {}, opts = [it]; shuffle(pool).forEach(function (x) { if (opts.length < 4 && !seen[x.n]) { seen[x.n] = 1; opts.push(x); } }); shuffle(opts); Q.opts = opts;
    h += (Q.kind === 'old' ? ask(_('Which place had this name?', 'এই নাম ছিল কোন জায়গার?'), esc(Q.bk.t), '', 'long') : Q.kind === 'book' ? ask(_('Who wrote this?', 'এটা কার লেখা?'), esc(Q.bk.t), esc([Q.bk.y, Q.bk.lang].filter(Boolean).join(', ')), 'long')
      : ask(_('Which place is lit?', 'কোন জায়গাটা জ্বলছে?'), '')) + '<div class="opts">' + opts.map(function (o, i) { return '<button type="button" data-act="opt" data-i="' + i + '"><kbd>' + num(i + 1) + '</kbd><span>' + esc(nm(o)) + '</span></button>'; }).join('') + '</div>';
  } else h += ask(Q.kind === 'pin' ? _('Drop a pin on', 'পিন বসাও') : _('Tap on the map', 'মানচিত্রে ছোঁও'), esc(nm(it)));
  h += '<div id="fb" aria-live="polite"></div><div class="qacts">' + (Q.kind === 'order' ? (Q.pick.length ? '<button type="button" class="btn ghost" data-act="ordreset">' + _('Start over', 'আবার সাজাও') + '</button>' : '') : '<button type="button" class="btn ghost" data-act="qhint">' + _('Hint', 'ইঙ্গিত') + '</button>') + '<button type="button" class="btn ghost" data-act="qskip">' + _('Show answer', 'উত্তর দেখাও') + '</button></div>';
  panel.innerHTML = h; panel.scrollTop = 0; syncSfx();
}
function okHtml() { return ic('check', 16) + '<span class="vh">' + _('Correct', 'ঠিক') + ' </span>' + num(Q.ok); }
function stHtml() { return ic('flame', 16) + '<span class="vh">' + _('In a row', 'পরপর') + ' </span>' + num(Q.streak); }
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
    if (o.k === 'line' && o.c) L.polyline(o.c, { color: ok ? '#1f8a5b' : '#0369a1', weight: 4, opacity: 0.9, interactive: false }).addTo(tmpG);
    L.circleMarker(o.a, { radius: 9, color: '#fff', weight: 2, fillColor: ok ? '#1f8a5b' : '#0b4f4a', fillOpacity: 1, interactive: false }).addTo(tmpG);
    tag(o, num(i + 1) + '. ' + nm(o), ok ? 'ok' : '');
    recStat(o, ok);
  });
  map.fitBounds(L.latLngBounds(c.ans.map(function (o) { return o.a; })).pad(0.35), { maxZoom: cur.world ? 5 : 7 });
  answer(ok, skipped || ok ? '' : '<p>' + _('Your order: ', 'তোমার ক্রম: ') + Q.pick.map(function (o) { return esc(nm(o)); }).join(', ') + '</p>', true);
}
function answer(ok, extra, noStat) {
  if (!Q || Q.lock) return; Q.lock = true; var it = Q.cur;
  if (!noStat) recStat(it, ok);
  if (ok) {
    Q.ok++; Q.streak++; Q.bestStreak = Math.max(Q.bestStreak, Q.streak);
    bumpDaily();
    playTone('ok', Q.streak);
  } else {
    Q.streak = 0; Q.wrong.push(it); if (Q.bks) Q.wrongBk.push(Q.bk);
    playTone('no');
  }
  var combo = ok && Q.streak >= 3 ? '<span class="combo">' + ic('flame', 16) + _(num(Q.streak) + ' in a row', 'পরপর ' + num(Q.streak) + 'টি') + '</span>' : '';
  var isOrd = !!it.order, body = isOrd ? '<ol class="ordans">' + it.ans.map(function (x) { return '<li><b>' + esc(nm(x)) + '</b> <small>' + num(it.dir === 'ns' ? Math.abs(x.a.lat).toFixed(2) + '°' + (x.a.lat >= 0 ? 'N' : 'S') : Math.abs(x.a.lng).toFixed(2) + '°' + (x.a.lng >= 0 ? 'E' : 'W')) + '</small></li>'; }).join('') + '</ol>'
    : '<h3>' + esc(nm(it)) + '</h3><p class="where">' + esc(fact(it.s)) + '</p><p>' + esc(noteOf(it)) + '</p>';
  var fb = $('#fb'); if (fb) fb.innerHTML = '<div class="fb ' + (ok ? 'ok' : 'no') + '"><p class="verdict">' + ic(ok ? 'check' : 'x', 18) + (ok ? _('Correct', 'ঠিক') : Q.shown ? _('Answer', 'উত্তর') : _('Not this one', 'এটা নয়')) + combo + '</p>' + (extra || '') + body + '</div><button type="button" class="btn next" data-act="qnext">' + (Q.i + 1 < Q.qs.length ? _('Next', 'পরের প্রশ্ন') : _('See result', 'ফল দেখো')) + '</button>';
  Q.shown = false;
  var qacts = panel.querySelector('.qacts'); if (qacts) qacts.hidden = true;
  var b1 = panel.querySelector('.qok'), b2 = panel.querySelector('.qst'); if (b1) b1.innerHTML = okHtml(); if (b2) b2.innerHTML = stHtml();
  if (isPhone()) { var nx = panel.querySelector('.fb'); if (nx) nx.scrollIntoView({ block: 'nearest' }); }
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
function makeSection(groupKey) {   // a quiz over every chapter of one section; returns the page to open
  var g = GROUPS.filter(function (x) { return x[0] === groupKey; })[0];
  var ps = GEO.pages.filter(function (p) { return p.group === groupKey && !p._sec; });
  if (!ps.length) return null;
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
        title: g ? g[2] : groupKey,
        bn: g ? g[1] : '',
        world: ps.some(function (p) { return !!p.world; }),
        color: '#0b4f4a',
        intro: 'এই বিভাগের সব অধ্যায়ের জায়গা একসঙ্গে। প্রতিটা ঠিক উত্তর মূল অধ্যায়ের অগ্রগতিতে যোগ হয়।',
        introEn: 'Every place in this section. Each correct answer also counts in its own chapter.',
        pts: pts
      });
    } else {
      return ps[0].id;
    }
  }
  return sid;
}
function startSectionQuiz(groupKey) { var id = makeSection(groupKey); if (id) location.hash = '#/' + id + '/quiz'; }

function quizNext() { if (!Q) return; clearTimeout(autoT); Q.i++; if (Q.i >= Q.qs.length) quizEnd(); else quizAsk(); }
function quizEnd() {
  clearInterval(tick); clearTimeout(autoT); var n = Q.qs.length, pc = exactPct(Q.ok, n), secs = Math.round((Date.now() - Q.t0) / 1000), bestStr = Q.bestStreak || 0;
  bumpGeoStreak();
  var statAll = store.get('stat', {}), chProg = pageProg(cur, statAll);
  var visSyl = cur.items.filter(visible).filter(function (it) { return isSyllabusItem(cur, it); });
  var visClr = visSyl.filter(function (it) { return isItemCleared(itemStatOf(it, statAll)); }).length;
  var isFiltered = visSyl.length < chProg.total || !!scope;
  var wrong = Q.wrong, kind = Q.kind, again = (Q.label === 'weak' || Q.label === 'rem') ? Q.label : kind;
  var flat = kind === 'order' ? wrong.reduce(function (a, s) { return a.concat(s.items); }, []) : wrong;
  lastQ = { kind: kind, wrong: flat, bks: Q.bks ? Q.wrongBk : null }; Q = null; render(); buildNav();
  document.body.classList.remove('quiz-live');
  if (isPhone()) setSheet('half');
  if (chProg.done || pc >= 80) { playTone('win'); confettiBurst(); }
  var remLeft = remItems().length;
  var row = function (it) { return it.order ? '<div class="row"><i style="background:var(--no)"></i><span><b>' + it.ans.map(function (x) { return esc(nm(x)); }).join(', ') + '</b><small>' + esc(it.dir === 'ns' ? _('North to south', 'উত্তর থেকে দক্ষিণ') : _('West to east', 'পশ্চিম থেকে পূর্ব')) + '</small></span></div>'
    : '<button type="button" class="row" data-act="review" data-i="' + it.i + '"><i style="background:var(--no)"></i><span><b>' + esc(nm(it)) + '</b><small>' + esc(fact(it.s)) + '</small></span></button>'; };
  panel.innerHTML = '<div class="score"><p class="big">' + num(n - wrong.length) + ' <span>/ ' + num(n) + '</span></p>' +
    '<p class="sline">' + _('correct in ', 'ঠিক, সময় ') + num(Math.floor(secs / 60) + ':' + ('0' + secs % 60).slice(-2)) + (bestStr >= 3 ? _(', best run ' + num(bestStr), ', সবচেয়ে বেশি পরপর ' + num(bestStr)) : '') + '</p>' +
    progLine(chProg.cleared, chProg.total, '') + (isFiltered && visSyl.length ? progLine(visClr, visSyl.length, '<b>' + _('Chosen places', 'বাছাই করা জায়গা') + '</b> ') : '') +
    '<div class="sbtns">' + (remLeft > 0 ? '<button type="button" class="btn" data-act="qstart" data-kind="rem">' + _('Continue with ' + num(remLeft) + ' left', 'বাকি ' + num(remLeft) + 'টি নিয়ে এগোও') + '</button>' : '<button type="button" class="btn" data-act="qstart" data-kind="' + again + '">' + _('Play again', 'আবার খেলো') + '</button>') +
    (flat.length >= (kind === 'order' ? 4 : 1) ? '<button type="button" class="btn ghost" data-act="qwrong">' + _('Retry mistakes', 'ভুলগুলো আবার') + '</button>' : '') +
    '<button type="button" class="btn ghost" data-act="qsetup">' + _('Other quizzes', 'অন্য কুইজ') + '</button></div></div>' +
    (wrong.length ? '<h3 class="lh">' + _('Mistakes', 'ভুল হয়েছে') + '</h3><div class="list">' + wrong.map(row).join('') + '</div>' : '');
  panel.scrollTop = 0;
}
function onItemClick(it) {
  if (mode === 'study') { select(it, false); return; }
  if (!Q || Q.lock || Q.kind !== 'find') return;
  var ok = it === Q.cur || it.n === Q.cur.n, G = '#1f8a5b', R = '#c8372d';
  if (ok) { ring(Q.cur, G); if (it.k === 'pt') it.L.setStyle({ fillColor: G, radius: 9 }); tag(Q.cur, nm(Q.cur), 'ok'); }
  else {
    if (it.k === 'pt') it.L.setStyle({ fillColor: R, radius: 9 }); else if (it.k === 'line') it.L.setStyle({ color: R, weight: 6 }); else it.L.setStyle({ fillColor: R, fillOpacity: 0.85 });
    tag(it, nm(it), 'no'); ring(Q.cur, G); if (Q.cur.k === 'pt' && Q.cur.L) Q.cur.L.setStyle({ fillColor: G, radius: 9 }); tag(Q.cur, nm(Q.cur), 'ok');
    if (!map.getBounds().pad(-0.08).contains(Q.cur.a)) map.fitBounds(L.latLngBounds([it.a, Q.cur.a]).pad(0.4), { maxZoom: map.getZoom() });
  }
  answer(ok, ok ? '' : '<p>' + _('You tapped ', 'তুমি ছুঁয়েছ ') + esc(nm(it)) + '</p>');
}
function onMapClick(e) {
  if (mode === 'study' && sel) { clearSel(); return; }
  if (mode !== 'quiz' || !Q || Q.lock || Q.kind !== 'pin') return;
  var it = Q.cur, km = map.distance(e.latlng, it.a) / 1000, T0 = Q.tol || (cur.world ? 400 : 100), ok = km <= T0; Q.km += km;
  L.circleMarker(e.latlng, { radius: 6, color: '#fff', weight: 2, fillColor: ok ? '#1f8a5b' : '#c8372d', fillOpacity: 1, interactive: false }).addTo(tmpG);
  L.circleMarker(it.a, { radius: 8, color: '#fff', weight: 2, fillColor: '#ffc53d', fillOpacity: 1, interactive: false }).addTo(tmpG);
  L.polyline([e.latlng, it.a], { color: '#0a2f2c', weight: 2, dashArray: '5 6', interactive: false }).addTo(tmpG);
  L.circle(it.a, { radius: T0 * 1000, color: '#1f8a5b', weight: 1, fillOpacity: 0.07, interactive: false }).addTo(tmpG);
  tag(it, nm(it), 'ok');
  map.fitBounds(L.latLngBounds([e.latlng, it.a]).pad(0.6), { maxZoom: cur.world ? 5 : 7 });
  answer(ok, '<p>' + _(num(Math.round(km)) + ' km away. Up to ' + num(T0) + ' km counts.', num(Math.round(km)) + ' কিমি দূরে। ' + num(T0) + ' কিমি পর্যন্ত ঠিক ধরা হয়।') + '</p>');
}
function reveal() {
  Q.shown = true;
  if (Q.kind === 'order') { orderCheck(true); return; }
  var it = Q.cur;
  if (Q.opts) {
    var bs = panel.querySelectorAll('.opts button');
    for (var i = 0; i < bs.length; i++) if (Q.opts[i] === it) bs[i].classList.add('ok');
  }
  if (Q.kind === 'pin') { render(); L.circleMarker(it.a, { radius: 8, color: '#fff', weight: 2, fillColor: '#ffc53d', fillOpacity: 1, interactive: false }).addTo(tmpG); }
  else ring(it, '#1f8a5b');
  tag(it, nm(it), 'ok'); quizLook(true); answer(false, '');
}
/* ---------------- chrome ---------------- */
var isPhone = function () { return window.innerWidth < 720; };
var sheet = 'half';
function setSheet(s) {   // phone only: how much of the screen the panel covers
  sheet = s; document.body.dataset.sheet = s;
  var side = $('#side'); side.style.height = '';
  var g = $('#grab'); g.setAttribute('aria-expanded', s !== 'peek'); g.setAttribute('aria-label', s === 'full' ? _('Show the map', 'মানচিত্র দেখাও') : _('Expand panel', 'প্যানেল বড় করো'));
}
function initSheet() {
  var side = $('#side'), head = $('#sheetHead'), root = document.documentElement, y0 = null, h0 = 0, t0 = 0, moved = false;
  var sync = function () {   // the map ends where the sheet begins, so "fit" always centres on the visible part
    if (!isPhone() || document.body.classList.contains('home')) { root.style.removeProperty('--sheet'); return; }
    if (sheet === 'full' || y0 != null) return;
    root.style.setProperty('--sheet', Math.min(side.offsetHeight, window.innerHeight * 0.62) + 'px');
  };
  if (window.ResizeObserver) new ResizeObserver(sync).observe(side);
  window.addEventListener('resize', sync);
  head.addEventListener('pointerdown', function (e) { if (!isPhone() || document.body.classList.contains('quiz-live') || e.target.closest('button:not(#grab), a')) return; y0 = e.clientY; h0 = side.offsetHeight; t0 = Date.now(); moved = false; head.setPointerCapture(e.pointerId); });
  head.addEventListener('pointermove', function (e) {
    if (y0 == null) return; var d = y0 - e.clientY; if (Math.abs(d) > 5) moved = true;
    if (moved) { side.style.transition = 'none'; side.style.height = Math.max(110, Math.min(window.innerHeight - 64, h0 + d)) + 'px'; }
  });
  var up = function (e) {
    if (y0 == null) return; var d = y0 - e.clientY, v = d / Math.max(1, Date.now() - t0), h = h0 + d, H = window.innerHeight; y0 = null; side.style.transition = '';
    if (!moved) { setSheet(sheet === 'half' ? 'full' : 'half'); return; }
    var order = ['peek', 'half', 'full'], i = order.indexOf(sheet);
    if (Math.abs(v) > 0.45) i = Math.max(0, Math.min(2, i + (v > 0 ? 1 : -1))); else i = h < H * 0.3 ? 0 : h < H * 0.72 ? 1 : 2;
    setSheet(order[i]); sync();
  };
  head.addEventListener('pointerup', up); head.addEventListener('pointercancel', function () { y0 = null; setSheet(sheet); });
  $('#grab').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSheet(sheet === 'half' ? 'full' : 'half'); } });
  setSheet('half');
}
function setMode(m) {
  mode = m; Q = null; clearInterval(tick); clearTimeout(autoT); sel = null;
  document.body.classList.remove('pin', 'quiz-live');
  document.body.classList.toggle('quiz-mode', m === 'quiz');
  markMode();
  if (cur && window.history && history.replaceState) {
    var wantHash = '#/' + cur.id + (m === 'quiz' ? '/quiz' : '');
    if (location.hash !== wantHash) history.replaceState(null, '', wantHash);
  }
  panel.scrollTop = 0;
  if (cur && cur.items) { if (m === 'quiz') fit(); render(); renderPanel(); }
}
function markMode() { $('#mStudy').setAttribute('aria-pressed', mode === 'study'); $('#mQuiz').setAttribute('aria-pressed', mode === 'quiz'); }
function groupPages(g) { return GEO.pages.filter(function (p) { return p.group === g && !p._sec; }); }
function buildNav() {   // the menu: every subject, section and chapter
  var statAll = store.get('stat', {}), open = store.get('open', {}), subjOpen = store.get('subjOpen', {}), h = '';
  SUBJECTS.forEach(function (S) {
    var gs = GROUPS.filter(function (g) { return g[3] === S[0] && groupPages(g[0]).length; }); if (!gs.length) return;
    var here = cur && gs.some(function (g) { return g[0] === cur.group; }), sOpen = subjOpen[S[0]] === true || here;
    h += '<div class="sgrp' + (sOpen ? '' : ' shut') + '" data-s="' + S[0] + '"><button type="button" class="subj" aria-expanded="' + !!sOpen + '">' + window.GEO_ICON.subj(S[0], 20) + '<span>' + _(S[2], S[1]) + '</span>' + ic('chevronDown', 18) + '</button><div class="sub">' + gs.map(function (g) {
      var isOpen = open[g[0]] || (cur && cur.group === g[0]);
      return '<div class="grp' + (isOpen ? '' : ' shut') + '" data-g="' + g[0] + '"><button type="button" aria-expanded="' + !!isOpen + '"><span>' + _(g[2], g[1]) + '</span>' + ic('chevronDown', 16) + '</button><div class="links">' + groupPages(g[0]).map(function (p) {
        return '<a href="#/' + p.id + '"' + (cur === p ? ' class="on" aria-current="page"' : '') + '>' + esc(T(p)) + (pageProg(p, statAll).done ? learnedMark() : '') + '</a>';
      }).join('') + '</div></div>';
    }).join('') + '</div></div>';
  });
  $('#nav').innerHTML = h;
  syncAll(); renderMe();
}
function syncAll() {
  var b = $('#navAll'); if (!b) return;
  var open = !$('#nav').querySelector('.sgrp.shut, .grp.shut');
  b.dataset.on = open ? '1' : '0'; b.textContent = open ? _('Close all', 'সব গুটাও') : _('Open all', 'সব খোলো');
}
function meText(st) {   // today, streak and rank, in one plain line each
  var d = st.daily, rk = st.rank;
  return [[_('Today', 'আজ'), num(d.n) + ' / ' + num(d.target)], [_('Streak', 'টানা'), _(st.streak === 1 ? '1 day' : num(st.streak) + ' days', num(st.streak) + ' দিন')], [_('Rank', 'র‍্যাঙ্ক'), _(rk.name, rk.bn)]];
}
function renderMe() {
  var st = geoStats(), el = $('#sideMe'); if (!el) return;
  el.innerHTML = progLine(st.cleared, st.total, '') + '<dl class="me">' + meText(st).map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>' +
    (st.rank.next ? '<p class="src">' + _(num(st.rank.next[0] - st.cleared) + ' more places to ' + st.rank.next[1] + '.', 'আর ' + num(st.rank.next[0] - st.cleared) + 'টি জায়গা শিখলে ' + st.rank.next[2] + '।') + '</p>' : '');
}
function setDrawer(on) {
  document.body.classList.toggle('nav', on); $('#burger').setAttribute('aria-expanded', on);
  var d = $('#drawer'); d.inert = !on; $('#side').inert = on; $('#stage').inert = on;
  if (on) { var a = $('#nav a.on'); if (a) a.scrollIntoView({ block: 'center' }); $('#drawerClose').focus({ preventScroll: true }); } else { $('#gres').classList.remove('on'); $('#gq').value = ''; }
}

/* ---------------- home: chapter index beside the dot map ---------------- */
var homeQ = '';
function renderHome() {
  var st = geoStats(), last = GEO.byId[store.get('last', '')], next = last && !last._sec && !pageProg(last, st.stat).done ? last : st.next;
  if (!SUBJECTS.some(function (s) { return s[0] === homeSubjFilter; })) homeSubjFilter = 'geo';
  $('#home').innerHTML = '<section class="hello"><h1 class="vh">' + _('Map atlas of India and the world', 'ভারত ও বিশ্বের মানচিত্র') + '</h1>' +
    '<label class="find">' + ic('search', 18) + '<input id="homeFind" type="search" autocomplete="off" placeholder="' + _('Find a place or chapter', 'জায়গা বা অধ্যায় খোঁজো') + '" aria-label="' + _('Find a place or chapter', 'জায়গা বা অধ্যায় খোঁজো') + '" value="' + esc(homeQ) + '"></label>' +
    '<div class="hgo"><a class="btn" href="#/' + next.id + '"><span>' + _(st.cleared || last ? 'Continue: ' : 'Start: ', st.cleared || last ? 'চালিয়ে যাও: ' : 'শুরু: ') + esc(T(next)) + '</span></a></div>' +
    '<dl class="me">' + meText(st).map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl></section>' +
    '<div class="tabs" role="group" aria-label="' + _('Subjects', 'বিষয়') + '">' + SUBJECTS.map(function (s) { return '<button type="button" data-hsubj="' + s[0] + '" aria-pressed="' + (homeSubjFilter === s[0]) + '">' + _(s[4], s[3]) + '</button>'; }).join('') + '</div>' +
    '<div id="hlist"></div>';
  renderIndex(st.stat);
  $('#dotcap').innerHTML = '<p class="dc-n">' + num(st.cleared) + '</p><p>' + _('of ' + num(st.total) + ' places learned', num(st.total) + 'টি জায়গার মধ্যে শেখা') + '</p>';
  if (window.GEO_DOTS) window.GEO_DOTS.show(function (d) { var m = st.stat[d.pid]; return !!(m && isItemCleared(m[d.n])); });
}
function idxRow(p, statAll) {
  var pr = pageProg(p, statAll);
  return '<li data-dot="' + p.id + '"><a href="#/' + p.id + '"><span>' + esc(T(p)) + '</span>' + (pr.done ? learnedMark() : '<small>' + (pr.cleared ? num(pr.cleared) + '/' : '') + num(pr.total) + '</small>') + '</a><a class="icb" href="#/' + p.id + '/quiz" aria-label="' + _('Quiz: ', 'কুইজ: ') + esc(T(p)) + '" title="' + _('Quiz', 'কুইজ') + '">' + ic('target', 18) + '</a></li>';
}
function renderIndex(statAll) {
  var box = $('#hlist'); if (!box) return; statAll = statAll || store.get('stat', {});
  $('#home').classList.toggle('searching', homeQ.trim().length > 1);
  if (homeQ.trim().length > 1) { box.innerHTML = searchHtml(homeQ); return; }
  var gs = GROUPS.filter(function (g) { return g[3] === homeSubjFilter && groupPages(g[0]).length; }), open = openSec(gs);
  box.innerHTML = gs.map(function (g) {
    var ps = groupPages(g[0]), isOpen = g[0] === open;
    return '<section class="hsec' + (isOpen ? '' : ' shut') + '" data-h="' + g[0] + '"><h2><button type="button" data-hx="' + g[0] + '" aria-expanded="' + isOpen + '"><span>' + _(g[2], g[1]) + '</span><small>' + num(ps.length) + '</small>' + ic('chevronDown', 16) + '</button></h2><div class="hbody"><ul class="idx">' + ps.map(function (p) { return idxRow(p, statAll); }).join('') + '</ul>' +
      (g[0] !== 'mix' ? '<button type="button" class="link" data-secquiz="' + g[0] + '">' + _('Quiz on This Section', 'এই বিভাগের কুইজ') + '</button>' : '') + '</div></section>';
  }).join('');
}
function openSec(gs) {   // one section of a subject is open at a time, so the list stays short; '' means all are closed
  var v = (store.get('hopen', null) || {})[homeSubjFilter];
  return v === '' || gs.some(function (g) { return g[0] === v; }) ? v : gs[0][0];
}
function searchHtml(q) {
  q = q.trim().toLowerCase(); if (q.length < 2) return '';
  var ch = GEO.pages.filter(function (p) { return !p._sec && (p.title + ' ' + (p.bn || '')).toLowerCase().indexOf(q) >= 0; }).slice(0, 12), out = [], statAll = store.get('stat', {});
  GEO.pages.forEach(function (p) {
    if (p.group === 'mix' || p._sec || out.length > 40) return; if (!p.remote || p.built) norm(p);
    var list = p.items;
    if (!list) {   // line/polygon page not opened yet: search its names without building the geometry
      var R = p.remote || {}; list = [];
      (p.pts || []).forEach(function (a) { list.push({ n: a[0], s: a[3] || '', p: p }); });
      (p.lines || []).forEach(function (a) { list.push({ n: a[0], s: a[2] || '', p: p }); });
      (R.list || []).forEach(function (r) { list.push({ n: r[1], s: r[2] || '', p: p }); });
      if (R.info) Object.keys(R.info).forEach(function (k) { list.push({ n: R.info[k][0], s: R.info[k][1] || '', p: p }); });
    }
    list.forEach(function (it) { if (out.length <= 40 && (String(it.n) + ' ' + nm(it)).toLowerCase().indexOf(q) >= 0) out.push(it); });
  });
  if (!ch.length && !out.length) return '<p class="empty">' + _('Nothing found. Try the English spelling of the place.', 'কিছু পাওয়া গেল না। জায়গার নাম ইংরেজি বানানে লিখে দেখো।') + '</p>';
  return (ch.length ? '<h2 class="lh">' + _('Chapters', 'অধ্যায়') + '</h2><ul class="idx">' + ch.map(function (p) { return idxRow(p, statAll); }).join('') + '</ul>' : '') +
    (out.length ? '<h2 class="lh">' + _('Places', 'জায়গা') + '</h2><ul class="hits">' + out.map(function (it) { return '<li><a href="#/' + it.p.id + '/at/' + encodeURIComponent(it.n) + '"><b>' + esc(nm(it)) + '</b><small>' + esc(T(it.p)) + '</small></a></li>'; }).join('') + '</ul>' : '');
}
function setHead() {
  document.title = (cur ? T(cur) + ' | ' : '') + 'GeoOnline';
  if (!cur) return;
  $('#ptitle').textContent = T(cur);
}
var bnFailed = false;
function go() {
  if (location.hash.replace(/^#\/?/, '') && !I.ready() && !bnFailed) {   // a chapter in Bengali waits for its Bengali text; if that cannot load, it opens in English
    I.load(function (ok) { bnFailed = !ok; if (ok) keepBn(); go(); }); return;
  }
  if (/^#\/?sec-/.test(location.hash) && GEO.NOTES) { loadNotes().then(go, go); return; }   // a section quiz copies the texts of its chapters
  closePops(); closeInfoModal();
  var wasHome = document.body.classList.contains('home');
  var m = location.hash.replace(/^#\/?/, '').split('/'), id = m[0], wantQuiz = m[1] === 'quiz', want = m[1] === 'at' ? decodeURIComponent(m[2] || '') : '';
  if (/^sec-/.test(id) && !GEO.byId[id]) makeSection(id.slice(4));   // section quizzes are built on demand, so a reload or a shared link works too
  var p = GEO.byId[id] || null; cur = p; Q = null; clearInterval(tick); clearTimeout(autoT); mode = 'study'; hidden = {}; sel = null; scope = '';
  if (p && p.hideTypes) p.hideTypes.forEach(function (t) { hidden[t] = true; });
  document.body.classList.toggle('home', !p); document.body.classList.remove('pin', 'quiz-mode', 'quiz-live');
  if (document.body.classList.contains('nav')) setDrawer(false);
  markMode(); panel.classList.remove('has-detail'); panel.scrollTop = 0; window.scrollTo(0, 0);
  buildNav(); setHead();
  if (!p) { layerG.clearLayers(); tmpG.clearLayers(); if (flowG) flowG.clearLayers(); updateRvBar(null); bgG.clearLayers(); stG.clearLayers(); inG.clearLayers(); extG.clearLayers(); refEl.innerHTML = ''; renderHome(); return; }
  if (!p._sec) store.set('last', p.id);
  if (window.GEO_DOTS) window.GEO_DOTS.hide();
  setSheet(want ? 'half' : sheet === 'full' ? 'half' : sheet);
  layerG.clearLayers(); tmpG.clearLayers(); if (flowG) flowG.clearLayers(); updateRvBar(null); namesEl.innerHTML = '';
  if (!curBase) { var b0 = (/[?&]base=(\w+)/.exec(location.search) || [])[1]; setBase(navigator.onLine === false ? 'offline' : BASES.hasOwnProperty(b0) ? b0 : store.get('base', 'physical'), true); }   // the map starts with the first chapter; ?base=light opens it on that map
  else if (sharpArea() !== baseArea) setBase(curBase, true);
  map.invalidateSize({ animate: false }); fit(); loadBg(); drawExtent();
  if (wasHome) {
    requestAnimationFrame(function () {
      if (cur !== p || printing) return;
      map.invalidateSize({ animate: false }); fit(); drawNames();
    });
    setTimeout(function () { if (cur === p && !printing && !sel && !want) { map.invalidateSize({ animate: false }); fit(); } }, 380);
  }
  var ready = function () {
    if (cur !== p) return;
    buildNav();
    scope = store.get('scope', {})[p.id] || ''; checkScope();
    if (want && scope && !p.items.some(function (x) { return x.n === want && inScope(x); })) scope = '';
    if (scope) fit();
    if (wantQuiz) setMode('quiz'); else { render(); renderPanel(); panel.scrollTop = 0; }
    if (want) { var it = p.items.filter(function (x) { return x.n === want; })[0]; if (it) setTimeout(function () { if (cur === p && mode === 'study') select(it, true); }, 420); }
  };
  if ((p.remote && !p.built) || GEO.NOTES) {
    if (p.remote && !p.built) loadRemote(p.remote.key || p.remote.src).catch(function () {});   // shapes and texts come side by side
    panel.innerHTML = '<p class="empty">' + _('Loading map data', 'মানচিত্রের ডেটা আসছে') + '</p>';
    loadNotes().then(function () { return p.remote && !p.built ? buildRemote(p) : norm(p); }).then(ready).catch(function () { if (cur === p) panel.innerHTML = '<p class="empty">' + _('The map data did not load. Check your connection, then try again.', 'মানচিত্রের ডেটা আসেনি। ইন্টারনেট দেখে আবার চেষ্টা করো।') + '</p><button type="button" class="btn" data-act="reload">' + _('Try again', 'আবার চেষ্টা করো') + '</button>'; });
  } else { norm(p); ready(); }
}
function buildCensus() {
  var CE = GEO.CENSUS, st = GEO.byId['in-states']; if (!CE || !st) return;
  var PAL = { sexratio: ['#f7f4f9', '#e7e1ef', '#d4b9da', '#c994c7', '#df65b0', '#91003f'], csr: ['#f7f4f9', '#e7e1ef', '#d4b9da', '#c994c7', '#df65b0', '#91003f'],
    literacy: ['#f7fcf0', '#ccebc5', '#a8ddb5', '#7bccc4', '#2b8cbe', '#084081'], urban: ['#f2f0f7', '#dadaeb', '#bcbddc', '#9e9ac8', '#756bb1', '#54278f'] };
  var DEF = ['#fff5eb', '#fdd0a2', '#fdae6b', '#fd8d3c', '#e6550d', '#a63603'];
  var BN = { pop: 'জনসংখ্যা', density: 'জনঘনত্ব', sexratio: 'লিঙ্গ অনুপাত', csr: 'শিশু লিঙ্গ অনুপাত (০–৬)', literacy: 'সাক্ষরতার হার', urban: 'নগরায়ণ', growth: 'দশকীয় বৃদ্ধি ২০০১–১১', st: 'তফসিলি উপজাতি %', sc: 'তফসিলি জাতি %' };
    Object.keys(CE.metrics).forEach(function (m) {
    var M = CE.metrics[m], pal = PAL[m] || DEF, b = M.bins, types = {}, f = function (n) { return Number(n).toLocaleString('en-IN'); };
    for (var i = 0; i <= b.length; i++) types['c' + i] = [(i === 0 ? '< ' + f(b[0]) : i === b.length ? '≥ ' + f(b[i - 1]) : f(b[i - 1]) + ' – ' + f(b[i])), pal[i]];
    types.na = ['No data', '#cccccc'];
    GEO.add({ id: 'cen-' + m, group: 'in-census', title: M.label, bn: BN[m] || M.label, icon: '', world: false,
      intro: 'রং যত গাঢ়, মান তত বেশি। সারা ভারতে ' + I.num(f(CE.india[m]) + (M.unit === '%' ? '%' : '')) + '। সূত্র: ভারতের জনগণনা ২০১১।',
      introEn: 'The darker the state, the higher the value. All India: ' + f(CE.india[m]) + (M.unit === '%' ? '%' : '') + '. Source: Census of India 2011.',
      types: types, remote: { src: 'states', key: 'states', metric: m, info: st.remote.info, alias: st.remote.alias, n: 36 } });
  });
}
function buildMix() {
  var isCul = function (p) { return /^(cul-|his)/.test(p.group); }, isBk = function (p) { return /^bk-/.test(p.group); };
  [['mix-in', 'Geography of India, mixed', 'ভারতের ভূগোল, সব মিলিয়ে', false, function (p) { return !p.world && !isCul(p) && !isBk(p); }],
   ['mix-w', 'World geography, mixed', 'বিশ্বের ভূগোল, সব মিলিয়ে', true, function (p) { return p.world && !isCul(p) && !isBk(p); }],
   ['mix-cul', 'Art, culture and history, mixed', 'শিল্প, সংস্কৃতি ও ইতিহাস, সব মিলিয়ে', false, isCul]].forEach(function (m) {
    var pts = [], seen = {}, reg = [], srcMap = {}, from = [];
    GEO.pages.forEach(function (p) { if (p.group === 'mix' || !m[4](p)) return; var R = regRec(p); p.pts.forEach(function (a, i) {
      var k = String(a[0]).toLowerCase().replace(/\(.*?\)|[^a-z]/g, ''), near = seen[k] = seen[k] || [];
      if (near.some(function (q) { return Math.abs(q[0] - a[1]) < 2.5 && Math.abs(q[1] - a[2]) < 2.5; })) return;   // the same place, told again in another chapter
      near.push([a[1], a[2]]); srcMap[a[0]] = p.id; pts.push([a[0], a[1], a[2], a[3], '']); from.push([a, p.title]); reg.push(R && R.pts ? R.pts[i] : '-'); }); });
    if (RG && pts.length) RG.p[m[0]] = { pts: reg.join(' '), n: [pts.length, 0, 0] };   // regions travel with the copied pins
    if (pts.length) GEO.add({ id: m[0], group: 'mix', _srcMap: srcMap, _from: from, title: m[1], bn: m[2], icon: '', world: m[3], color: '#0b4f4a', intro: 'অনেক অধ্যায়ের জায়গা একসঙ্গে। প্রতিটা ঠিক উত্তর মূল অধ্যায়ের অগ্রগতিতে যোগ হয়।', introEn: 'Places from many chapters together. Each correct answer also counts in its own chapter.', pts: pts });
  });
}
function fillMix(p) { p.pts.forEach(function (x, i) { x[4] = (p._from[i][0][4] || '') + ' — [' + p._from[i][1] + ']'; }); }
/* ---------------- events ---------------- */
panel.addEventListener('click', function (e) {
  var t = e.target.closest('[data-act]'); if (!t) return; var a = t.dataset.act;
  if (a === 'sel') select(cur.items[+t.dataset.i], true);
  else if (a === 'chip') {
    var ty0 = t.dataset.t, top = panel.scrollTop, fo = t.closest('.fold');
    hidden[ty0] = !hidden[ty0]; sel = null; checkScope(); render(); renderPanel();
    if (fo) { var f2 = panel.querySelector('.fold[data-fold="' + fo.dataset.fold + '"]'); if (f2) { f2.classList.remove('shut'); f2.querySelector('[data-act="fold"]').setAttribute('aria-expanded', true); } }
    panel.scrollTop = top;
    panel.querySelectorAll('[data-act="chip"]').forEach(function (b) { if (b.dataset.t === ty0) b.focus({ preventScroll: true }); });
  }
  else if (a === 'more') { var ip = panel.querySelector('.intro'), op = ip.classList.toggle('clamp'); t.textContent = op ? _('Read more', 'আরও পড়ো') : _('Show less', 'কম দেখাও'); t.setAttribute('aria-expanded', !op); }
  else if (a === 'ext') { extSel[cur.id] = +t.dataset.i; drawExtent(); var ex = panel.querySelector('.ext'); if (ex) ex.outerHTML = extHtml(); }
  else if (a === 'fold') { var sec = t.closest('.fold'), shut = sec.classList.toggle('shut'), fs = store.get('fold', {}); fs[sec.dataset.fold] = !shut; store.set('fold', fs); t.setAttribute('aria-expanded', !shut); }
  else if (a === 'dclose') { clearSel(); }
  else if (a === 'tourprev') { tourStep(-1); }
  else if (a === 'tournext') { tourStep(1); }
  else if (a === 'rjump') { var rIt = cur && cur.items && cur.items[+t.dataset.i]; if (rIt) select(rIt, true); }
  else if (a === 'reload') go();
  else if (a === 'sfx') toggleSfx();
  else if (a === 'qn') { qCount = +t.dataset.n; panel.querySelectorAll('[data-act="qn"]').forEach(function (b) { b.setAttribute('aria-pressed', b === t); }); }
  else if (a === 'qstart') quizStart(t.dataset.kind);
  else if (a === 'qsetup') { render(); renderPanel(); panel.scrollTop = 0; }
  else if (a === 'qwrong') { if (lastQ) quizStart(lastQ.kind, lastQ.wrong, lastQ.bks); }
  else if (a === 'qnext') quizNext();
  else if (a === 'ord') orderPick(+t.dataset.i);
  else if (a === 'ordreset') { if (Q && !Q.lock) { Q.pick = []; quizPanel(); } }
  else if (a === 'qreset') { if (confirm(_('Reset your progress in this chapter?', 'এই অধ্যায়ের অগ্রগতি মুছে দেবে?'))) { var s = store.get('stat', {}); delete s[cur.id]; store.set('stat', s); buildNav(); quizSetup(); } }
  else if (a === 'qskip') { if (Q && !Q.lock) reveal(); }
  else if (a === 'qhint') { var hEl = $('#hint'); if (hEl && Q) { var ty = Q.cur.p.types && Q.cur.p.types[Q.cur.t] ? tyName(Q.cur.p.types[Q.cur.t][0]) : ''; hEl.textContent = [Q.kind === 'name' ? '' : fact(Q.cur.s), ty].filter(Boolean).join(', ') || _('No hint for this one', 'এটার কোনো ইঙ্গিত নেই'); } }
  else if (a === 'qquit') { var done = Q ? Q.i + (Q.lock ? 1 : 0) : 0; if (done > 0) { Q.qs = Q.qs.slice(0, done); quizEnd(); } else { setMode('quiz'); setSheet('half'); } }
  else if (a === 'review') { var it = cur.items[+t.dataset.i]; setMode('study'); select(it, true); }
  else if (a === 'opt') {
    if (!Q || Q.lock) return; var o = Q.opts[+t.dataset.i], ok = o === Q.cur;
    var bs = panel.querySelectorAll('.opts button'); for (var i = 0; i < bs.length; i++) { if (Q.opts[i] === Q.cur) bs[i].classList.add('ok'); else if (i === +t.dataset.i) bs[i].classList.add('no'); }
    if (Q.kind === 'book' || Q.kind === 'old') { ring(Q.cur, '#1f8a5b'); quizLook(true); }
    tag(Q.cur, nm(Q.cur), ok ? 'ok' : 'no'); answer(ok, (Q.bk && Q.bk.sum ? '<p>' + esc(Q.bk.sum) + '</p>' : '') + (Q.bk && Q.bk.old && Q.cur.dt ? '<p>' + esc(Q.cur.dt.old) + '</p>' : ''));
  }
});
panel.addEventListener('change', function (e) { if (e.target.id === 'scope' && cur && !Q) { setScope(e.target.value); var s = $('#scope'); if (s) s.focus({ preventScroll: true }); } });
document.addEventListener('keydown', function (e) {
  if ((e.ctrlKey || e.metaKey) && (e.key || '').toLowerCase() === 'b') { e.preventDefault(); if (!cur || isPhone()) setDrawer(!document.body.classList.contains('nav')); else togglePanel(); return; }
  if (e.key === 'Escape' && document.body.classList.contains('nav')) { setDrawer(false); $('#burger').focus(); return; }
  if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || document.body.classList.contains('nav') || document.body.classList.contains('modal-open')) return;
  if (mode === 'study' && cur && !e.altKey && !e.ctrlKey && !e.metaKey && !(e.target.closest && e.target.closest('#map'))) {
    if (sel && e.key === 'ArrowRight') { e.preventDefault(); tourStep(1); return; }
    if (sel && e.key === 'ArrowLeft') { e.preventDefault(); tourStep(-1); return; }
  }
  if (sel && e.key === 'Escape') { clearSel(); return; }
  if (!Q || e.altKey || e.ctrlKey || e.metaKey) return;
  if (Q.lock && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); quizNext(); }
  else if (!Q.lock && (Q.kind === 'name' || Q.kind === 'order' || Q.kind === 'book' || Q.kind === 'old') && e.key >= '1' && e.key <= '4') { var b = panel.querySelectorAll('.opts button')[+e.key - 1]; if (b) b.click(); }
  else if (!Q.lock && (e.key === 'h' || e.key === 'H')) { var hb = panel.querySelector('[data-act="qhint"]'); if (hb) hb.click(); }
  else if (!Q.lock && (e.key === 's' || e.key === 'S')) { var sb = panel.querySelector('[data-act="qskip"]'); if (sb) sb.click(); }
});
$('#navAll').addEventListener('click', function () {
  var on = this.dataset.on !== '1', o = {}, so = {};
  GROUPS.forEach(function (g) { o[g[0]] = on; so[g[3]] = on; }); store.set('open', o); store.set('subjOpen', so); buildNav();
});
$('#nav').addEventListener('click', function (e) {
  if (e.target.closest('.links a')) { setDrawer(false); return; }
  var b = e.target.closest('.subj, .grp>button'); if (!b) return;
  var box = b.parentNode, isS = box.classList.contains('sgrp'), k = isS ? 'subjOpen' : 'open', s = store.get(k, {}), sh = box.classList.toggle('shut');
  s[isS ? box.dataset.s : box.dataset.g] = !sh; store.set(k, s); b.setAttribute('aria-expanded', !sh); syncAll();
});
$('#home').addEventListener('click', function (e) {
  var hs = e.target.closest('[data-hsubj]');
  if (hs) {
    homeSubjFilter = hs.dataset.hsubj; store.set('hsubj', homeSubjFilter); homeQ = ''; $('#homeFind').value = '';
    $('#home').querySelectorAll('[data-hsubj]').forEach(function (b) { b.setAttribute('aria-pressed', b === hs); });
    renderIndex(); return;
  }
  var hx = e.target.closest('[data-hx]');
  if (hx) {
    var sec = hx.closest('.hsec'), willOpen = sec.classList.contains('shut'), st = store.get('hopen', null) || {};
    $('#home').querySelectorAll('.hsec').forEach(function (s) { var on = s === sec && willOpen; s.classList.toggle('shut', !on); s.querySelector('[data-hx]').setAttribute('aria-expanded', on); });
    st[homeSubjFilter] = willOpen ? hx.dataset.hx : ''; store.set('hopen', st);
    if (willOpen) hx.scrollIntoView({ block: 'nearest' });
    return;
  }
  var sq = e.target.closest('[data-secquiz]'); if (sq) startSectionQuiz(sq.dataset.secquiz);
});
$('#home').addEventListener('input', function (e) { if (e.target.id === 'homeFind') { homeQ = e.target.value; renderIndex(); } });
var dotFor = function (e) {
  var li = e.target.closest ? e.target.closest('[data-dot]') : null, p = li && GEO.byId[li.dataset.dot];
  if (window.GEO_DOTS) window.GEO_DOTS.focus(p ? p.id : null, p && !!p.world);
};
$('#home').addEventListener('mouseover', dotFor); $('#home').addEventListener('mouseleave', dotFor); $('#home').addEventListener('focusin', dotFor);
$('#geoReset').addEventListener('click', function () {
  if (confirm(_('Erase all quiz progress and scores? This cannot be undone.', 'সব কুইজের অগ্রগতি ও স্কোর মুছে দেবে? আর ফেরানো যাবে না।'))) {
    store.set('best', {}); store.set('stat', {}); store.set('streak', { day: '', n: 0 }); store.set('daily', { day: '', n: 0 });
    buildNav(); if (!cur) renderHome(); else if (cur.items) { Q = null; render(); renderPanel(); }
  }
});
window.addEventListener('sentinel-progress', function () { buildNav(); if (!cur) renderHome(); else if (cur.items && !Q) renderPanel(); });
$('#mStudy').onclick = function () { if (cur) setMode('study'); };
$('#mQuiz').onclick = function () { if (cur) setMode('quiz'); };
function syncSfx() {
  [$('#sfxBtn'), $('#sfxQ')].forEach(function (b) {
    if (!b) return;
    var txt = b.id === 'sfxBtn' ? '<span>' + _('Quiz sound', 'কুইজের আওয়াজ') + '</span>' : '';
    b.innerHTML = ic(sfxOn ? 'volume2' : 'volumeX', 20) + txt;
    b.setAttribute('aria-pressed', sfxOn); if (!txt) { b.setAttribute('aria-label', _('Quiz sound', 'কুইজের আওয়াজ')); b.title = sfxOn ? _('Sound on', 'আওয়াজ চালু') : _('Sound off', 'আওয়াজ বন্ধ'); }
    else b.lastChild.textContent = sfxOn ? _('Sound on', 'আওয়াজ চালু') : _('Sound off', 'আওয়াজ বন্ধ');
  });
}
function toggleSfx() { sfxOn = !sfxOn; store.set('sfx', sfxOn); syncSfx(); if (sfxOn) playTone('tap'); }
$('#sfxBtn').onclick = toggleSfx;
function togglePanel() {
  var hid = document.documentElement.classList.toggle('side-hide');
  try { localStorage.setItem('dn-side', hid ? 'hide' : 'full'); } catch (er) {}
  syncPanelBtn();
}
function syncPanelBtn() {
  var b = $('#panelBtn'), hid = document.documentElement.classList.contains('side-hide'), t = hid ? _('Show panel', 'প্যানেল দেখাও') : _('Hide panel', 'প্যানেল লুকাও');
  b.innerHTML = ic(hid ? 'panelOpen' : 'panelClose', 20); b.setAttribute('aria-label', t); b.title = t + ' (Ctrl+B)';
}
$('#panelBtn').onclick = togglePanel;
$('#burger').onclick = function () { setDrawer(true); };
$('#drawerClose').onclick = function () { setDrawer(false); $('#burger').focus(); };
$('#scrim').onclick = function () { setDrawer(false); closePops(); };
(function () {   // swipe left on the menu to close it
  var x0 = null, y0 = 0, d = $('#drawer');
  d.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  d.addEventListener('touchend', function (e) {
    if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0, dy = Math.abs(e.changedTouches[0].clientY - y0); x0 = null;
    if (dx < -60 && dy < 50) setDrawer(false);
  }, { passive: true });
})();
document.getElementById('map').addEventListener('click', function (e) {
  var a = e.target.closest('[data-pb]'); if (!a || !sel) return; e.preventDefault(); e.stopPropagation();
  var i = +a.dataset.pb; showDetail(sel, i >= 0 ? i : null);
});
$('#gq').addEventListener('input', function (e) { var h = searchHtml(e.target.value), b = $('#gres'); b.innerHTML = h; b.classList.toggle('on', !!h); });
$('#gres').addEventListener('click', function (e) { if (e.target.closest('a')) setDrawer(false); });
document.querySelectorAll('[data-langswitch]').forEach(function (b) { b.addEventListener('click', function () {
  I.set(I.lang() === 'bn' ? 'en' : 'bn'); bnFailed = false;
  if (I.ready()) refreshLang(); else I.load(function (ok) { bnFailed = !ok; if (ok) keepBn(); refreshLang(); });
}); });
function keepBn() {   // the Bengali text joins the offline copy of the app only for people who use it
  if (!window.caches) return;
  swReady.then(function (r) { return r && caches.keys(); }).then(function (ks) {
    (ks || []).filter(function (k) { return k.indexOf('geo-app-') === 0; }).forEach(function (k) {
      caches.open(k).then(function (c) { I.files.forEach(function (f) { c.match(f).then(function (hit) { if (!hit) c.add(f).catch(function () {}); }); }); });
    });
  }).catch(function () {});
}
function keepFirst() {   // map files read before the service worker took over join the offline copy too
  if (!window.caches || !window.performance || !performance.getEntriesByType || !navigator.serviceWorker || navigator.serviceWorker.controller) return;
  swReady.then(function (r) { return r && caches.keys(); }).then(function (ks) {
    var fs = performance.getEntriesByType('resource').map(function (e) { return e.name; }).filter(function (u) { return u.indexOf(location.origin) === 0 && /\/data\/geo\//.test(u); });
    (ks || []).filter(function (k) { return k.indexOf('geo-app-') === 0; }).forEach(function (k) {
      caches.open(k).then(function (c) { fs.forEach(function (f) { c.match(f).then(function (hit) { if (!hit) c.add(f).catch(function () {}); }); }); });
    });
  }).catch(function () {});
}
function refreshLang() {   // redraw every visible string without losing the place, the filters or a running quiz
  I.apply(); setHead(); buildNav(); syncPanelBtn(); syncSfx(); setSheet(sheet); mapLabels(); closePops(); closeInfoModal();
  if (window.GEO_DOTS) window.GEO_DOTS.lang();
  if (!cur) { renderHome(); return; }
  if (!cur.items) return;
  var keep = sel, top = listTop;
  if (mode === 'quiz' && Q) { if (!Q.lock) quizPanel(); } else renderPanel();
  if (keep) { showDetail(keep); listTop = top; }
  drawNames(); if (isRiverPage(cur) && mode === 'study') renderRiverFlow();
}
I.apply();
if (!window.L) { document.body.classList.remove('home'); panel.innerHTML = '<p class="empty">' + _('The map library did not load. Check your connection and reload the page.', 'মানচিত্রের লাইব্রেরি আসেনি। ইন্টারনেট দেখে পাতাটা আবার খোলো।') + '</p>'; return; }
homeSubjFilter = store.get('hsubj', 'geo');
buildCensus(); buildMix(); GEO.pages.forEach(function (p) { if (p._from) fillMix(p); });
if (window.GEO_ICON && window.GEO_ICON.init) window.GEO_ICON.init(GEO.pages);
initMap(); initPops(); initInfoUI(); initSheet(); syncPanelBtn(); syncSfx();
if (window.GEO_DOTS) window.GEO_DOTS.init({ isRiver: isRiverPage, statePos: LPOS, short: SHORT, load: loadRemote, title: T, name: I.name, t: _ });
window.addEventListener('hashchange', go);
window.GEOAPP = { detail: detailHtml, info: buildInfoHtml, note: noteOf, map: function () { return map; }, load: loadRemote, cur: function () { return cur; }, Q: function () { return Q; }, sel: function () { return sel; } };
if (I.lang() === 'bn') I.load(function (ok) { if (ok) keepBn(); });
keepFirst();
go();
if (GEO.NOTES) window.addEventListener('load', function () { setTimeout(function () { loadNotes().catch(function () {}); }, 600); });   // ready before the first chapter is opened
})();
