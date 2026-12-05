#!/usr/bin/env node
/* Builds data/regions.js — the state / country / continent / ocean of every item, so each map page can
   be studied and quizzed one region at a time (e.g. only West Bengal's national parks, only Africa's lakes).

   Run from the GeoOnline folder after editing any data file:   node scripts/regions.js   [--report]

   How an item is placed (all geometry is the data bundled in data/geo/):
   - Point inside an Indian state/UT polygon (DataMeet, Survey of India view)  → that state.
   - Otherwise inside a country polygon (Natural Earth)                         → that country.
   - Otherwise (sea, coast, generalised shoreline)                              → the nearest state/country,
     plus any other one almost as near (a strait between two countries counts for both).
   - India items whose label (the place line, e.g. "Rajasthan / MP / UP") names several states, one of them
     the state found by geometry, count for every named state. A label naming one other state that lies
     within 20 km of the pin wins over the geometry (boundary file is generalised / pre-2014 in places).
   - Lines (rivers, ranges, corridors): every state/country in which at least 15 km (and 2 % of the land
     length) of the line lies.
   - Currents & trenches pages are grouped by ocean instead (place line first, then coordinates).
   Each page stores one token list per item, in the same order as the page's pts / lines / remote list.
   Tokens: two-letter state code (WB) · country index (57) · ocean (~PA); several joined with '+'. */
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const REPO = path.resolve(__dirname, '..');
const ROOT = fs.existsSync(path.join(REPO, 'public/geography/index.html')) ? path.join(REPO, 'public/geography') : REPO;
const REPORT = process.argv.includes('--report');

/* ---------- load the app's data exactly as the browser does ---------- */
const ctx = { console: { log() {}, warn() {}, error() {} } }; ctx.window = ctx; vm.createContext(ctx);
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const files = [...html.matchAll(/src="((?:js\/core|data\/[^"]+)\.js)"/g)].map(m => m[1]).filter(f => f !== 'data/regions.js');
for (const f of files) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
for (const k of ['states', 'countries', 'rivers']) vm.runInContext(fs.readFileSync(path.join(ROOT, 'data/geo/' + k + '.js'), 'utf8'), ctx);
const GEO = ctx.GEO, LOCAL = GEO.LOCAL;

/* ---------- regions ---------- */
const STATES = { AN: 'Andaman & Nicobar Islands', AP: 'Andhra Pradesh', AR: 'Arunachal Pradesh', AS: 'Assam', BR: 'Bihar', CH: 'Chandigarh', CG: 'Chhattisgarh',
  DH: 'Dadra & Nagar Haveli and Daman & Diu', DL: 'Delhi', GA: 'Goa', GJ: 'Gujarat', HR: 'Haryana', HP: 'Himachal Pradesh', JK: 'Jammu & Kashmir', JH: 'Jharkhand',
  KA: 'Karnataka', KL: 'Kerala', LA: 'Ladakh', LD: 'Lakshadweep', MP: 'Madhya Pradesh', MH: 'Maharashtra', MN: 'Manipur', ML: 'Meghalaya', MZ: 'Mizoram', NL: 'Nagaland',
  OD: 'Odisha', PY: 'Puducherry', PB: 'Punjab', RJ: 'Rajasthan', SK: 'Sikkim', TN: 'Tamil Nadu', TG: 'Telangana', TR: 'Tripura', UP: 'Uttar Pradesh', UK: 'Uttarakhand', WB: 'West Bengal' };
const keyName = s => String(s || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z]/g, '');
const STKEY = {}; Object.keys(STATES).forEach(c => { STKEY[keyName(STATES[c])] = c; });
Object.assign(STKEY, { andamanandnicobar: 'AN', andamanandnicobarisland: 'AN', dadraandnagarhavelianddamananddiu: 'DH', dnhdd: 'DH', nctofdelhi: 'DL', orissa: 'OD', uttaranchal: 'UK', pondicherry: 'PY' });
// Zonal councils (+ islands) — used on the States page and the Census maps, where each item is a whole state
const ZONES = { N: ['Northern', 'CH DL HR HP JK LA PB RJ'], C: ['Central', 'CG MP UP UK'], E: ['Eastern', 'BR JH OD WB'], W: ['Western', 'DH GA GJ MH'],
  S: ['Southern', 'AP KA KL PY TN TG'], NE: ['North-Eastern', 'AR AS MN ML MZ NL SK TR'], I: ['Islands', 'AN LD'] };
const CONT = { 'Asia': 'AS', 'Africa': 'AF', 'Europe': 'EU', 'North America': 'NA', 'South America': 'SA', 'Oceania': 'OC', 'Antarctica': 'AN' };
const CONT_FIX = { 'Maldives': 'AS', 'Br. Indian Ocean Ter.': 'AS', 'Mauritius': 'AF', 'Seychelles': 'AF', 'Saint Helena': 'AF', 'S. Geo. and the Is.': 'AN', 'Fr. S. Antarctic Lands': 'AN', 'Heard I. and McDonald Is.': 'AN' };
const OCEANS = { PA: 'Pacific Ocean', AT: 'Atlantic Ocean', IN: 'Indian Ocean', AR: 'Arctic Ocean', SO: 'Southern Ocean' };
const OCEAN_PAGES = { 'w-currents': 1, 'w-trenches': 1 };
const SKIP_PAGES = { 'w-parallels': 'lines of latitude circle the whole globe' };

/* ---------- geometry ---------- */
const polysOf = g => g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
function shape(geo) {
  const polys = polysOf(geo), bb = [180, 90, -180, -90];
  polys.forEach(P => P[0].forEach(([x, y]) => { if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y; }));
  return { polys, bb };
}
function inside(S, x, y) {
  if (x < S.bb[0] || x > S.bb[2] || y < S.bb[1] || y > S.bb[3]) return false;
  for (const P of S.polys) {
    let c = false;
    for (const R of P) for (let i = 0, j = R.length - 1; i < R.length; j = i++) {
      const a = R[i], b = R[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    if (c) return true;
  }
  return false;
}
function distKm(S, x, y, best) {   // km from point to the shape's outline (equirectangular — fine at these distances)
  const k = Math.cos(y * Math.PI / 180) * 111.32, ky = 110.57;
  const bx = Math.max(S.bb[0] - x, 0, x - S.bb[2]) * k, by = Math.max(S.bb[1] - y, 0, y - S.bb[3]) * ky;
  if (Math.hypot(bx, by) > best) return Infinity;
  let m = Infinity;
  for (const P of S.polys) for (const R of P) for (let i = 1; i < R.length; i++) {
    const ax = (R[i - 1][0] - x) * k, ay = (R[i - 1][1] - y) * ky, cx = (R[i][0] - x) * k, cy = (R[i][1] - y) * ky, dx = cx - ax, dy = cy - ay;
    const t = dx || dy ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy))) : 0;
    const d = Math.hypot(ax + t * dx, ay + t * dy); if (d < m) m = d;
  }
  return m;
}
// India states (merged per state)
const ST = {};
LOCAL.states.features.forEach(f => {
  const c = STKEY[keyName(f.properties.ST_NM || f.properties.st_nm)]; if (!c) throw new Error('unknown state ' + f.properties.ST_NM);
  const s = shape(f.geometry); if (!ST[c]) ST[c] = { polys: [], bb: [180, 90, -180, -90] };
  ST[c].polys.push(...s.polys); ST[c].bb = [Math.min(ST[c].bb[0], s.bb[0]), Math.min(ST[c].bb[1], s.bb[1]), Math.max(ST[c].bb[2], s.bb[2]), Math.max(ST[c].bb[3], s.bb[3])];
});
// countries — index in COUNTRIES is the token. Russia east of the Urals counts as Asia.
const COUNTRIES = [], CIDX = {}, CSH = [];
function cIndex(name, cont) { const k = name + '|' + cont; if (CIDX[k] == null) { CIDX[k] = COUNTRIES.length; COUNTRIES.push([name, cont]); } return CIDX[k]; }
LOCAL.countries.features.forEach(f => {
  const p = f.properties, nm = p.NAME; if (!f.geometry) return;
  const cont = CONT_FIX[nm] || CONT[p.CONTINENT]; if (!cont) { console.error('no continent', nm, p.CONTINENT); return; }
  CSH.push({ n: nm, cont, india: nm === 'India' || nm === 'Siachen Glacier', ...shape(f.geometry) });
});
const tokC = (c, x) => String(cIndex(c.n, c.n === 'Russia' && x >= 59 ? 'AS' : c.cont));
const INDIA = cIndex('India', 'AS');

const ocache = new Map();
function classify(lat, lng, wantNear) {   // → { st, c (country obj), near: [[token, km]] }
  const key = lat.toFixed(4) + ',' + lng.toFixed(4) + (wantNear ? '*' : '');
  if (ocache.has(key)) return ocache.get(key);
  let r = null;
  for (const c in ST) if (inside(ST[c], lng, lat)) { r = { tok: [c], how: 'in' }; break; }
  if (!r) for (const c of CSH) if (inside(c, lng, lat)) { r = c.india ? null : { tok: [tokC(c, lng)], how: 'in' }; if (c.india) r = { indiaOutside: true }; break; }
  if ((!r || r.indiaOutside) && wantNear) {
    const cand = [];
    let best = Infinity;
    for (const c in ST) { const d = distKm(ST[c], lng, lat, best + 60); if (d < Infinity) { cand.push([c, d]); best = Math.min(best, d); } }
    if (!(r && r.indiaOutside)) for (const c of CSH) { if (c.india) continue; const d = distKm(c, lng, lat, best + 60); if (d < Infinity) { cand.push([tokC(c, lng), d]); best = Math.min(best, d); } }
    cand.sort((a, b) => a[1] - b[1]);
    const lim = Math.max(cand[0][1] * 1.5, cand[0][1] + 30);
    const tok = [...new Set(cand.filter(x => x[1] <= lim).slice(0, 3).map(x => x[0]))];
    r = { tok, how: 'near', km: cand[0][1] };
  }
  if (r && r.indiaOutside && !wantNear) r = null;
  ocache.set(key, r); return r;
}
const isState = t => /^[A-Z]{2}$/.test(t);

/* ---------- label parsing (India) ---------- */
const NAMES = Object.entries(STATES).map(([c, n]) => [c, n]);
const EXTRA = [['JK', 'Jammu and Kashmir'], ['JK', 'J&K'], ['JK', 'J & K'], ['AN', 'Andaman & Nicobar'], ['AN', 'Andaman and Nicobar'], ['AN', 'Andaman'], ['AN', 'Nicobar'], ['OD', 'Orissa'],
  ['UK', 'Uttaranchal'], ['PY', 'Pondicherry'], ['HP', 'Himachal'], ['JK', 'Kashmir'], ['AR', 'Arunachal'], ['AP', 'Andhra'], ['DH', 'Daman'], ['DH', 'Diu'], ['DH', 'Dadra'], ['DL', 'New Delhi'], ['DL', 'NCT'],
  ['MP', 'MP'], ['UP', 'UP'], ['HP', 'HP'], ['TN', 'TN'], ['AP', 'AP'], ['WB', 'WB']];
const RX = NAMES.concat(EXTRA).map(([c, n]) => [c, new RegExp('(^|[^A-Za-z])' + n.replace(/[&().]/g, '\\$&').replace(/ /g, '\\s*') + '(?![A-Za-z])', /^[A-Z]{2}$/.test(n) ? '' : 'i')]);
function statesInLabel(s) {
  s = String(s || '').replace(/\([^)]*\)/g, ' ');   // "(…)" is commentary, not location
  if (/pakistan|bangladesh|nepal|tibet|china|sri lanka|myanmar|bhutan|afghanistan/i.test(s) && !/[\/,–-]/.test(s)) return [];
  const out = new Set(); RX.forEach(([c, re]) => { if (re.test(s)) out.add(c); });
  // "Andhra Pradesh" also matches nothing else; but "Pradesh" alone never matches — fine
  return [...out];
}
const C_ALIAS = { 'USA': 'United States of America', 'US': 'United States of America', 'United States': 'United States of America', 'UK': 'United Kingdom', 'Britain': 'United Kingdom',
  'England': 'United Kingdom', 'Scotland': 'United Kingdom', 'UAE': 'United Arab Emirates', 'DR Congo': 'Dem. Rep. Congo', 'DRC': 'Dem. Rep. Congo', 'Czech Republic': 'Czechia',
  'Bosnia': 'Bosnia and Herz.', 'Solomon Islands': 'Solomon Is.', 'Marshall Islands': 'Marshall Is.', 'Ivory Coast': "Côte d'Ivoire", 'Burma': 'Myanmar' };
const STATE_ALIAS_INDIA = /Himachal|Kashmir|Arunachal|Andhra|Uttarakhand|Lakshadweep|Andaman/;
function countriesInLabel(s, lng) {
  s = String(s || '').replace(/\b(South|East) China Sea\b|\bSea of Japan\b|\b(Gulf|Bay|Sea) of [A-Z][a-z]+\b|\bPhilippine Sea\b|\bArabian Sea\b/g, ' ');   // water bodies named after countries
  const names = [...new Set(CSH.map(c => c.n))].concat(Object.keys(C_ALIAS)).sort((a, b) => b.length - a.length), out = [];
  for (const n of names) {
    const re = new RegExp('(^|[^A-Za-z])' + n.replace(/[.()]/g, '\\$&') + '(?![A-Za-z])');
    if (!re.test(s)) continue;
    s = s.replace(re, '$1 ');
    const real = C_ALIAS[n] || n, c = CSH.find(x => x.n === real); if (c) out.push(c.india ? String(INDIA) : tokC(c, lng));
  }
  const bare = s.replace(/\([^)]*\)/g, ' ');
  if (STATE_ALIAS_INDIA.test(bare) || statesInLabel(bare).length) out.push(String(INDIA));
  return [...new Set(out)];
}
function oceanOf(lat, lng, label) {
  const s = String(label || '').toLowerCase();
  if (/arctic/.test(s)) return 'AR';
  if (/southern ocean|antarctic|circumpolar/.test(s)) return 'SO';
  const hits = ['pacific', 'atlantic', 'indian'].filter(w => s.indexOf(w) >= 0);
  if (hits.length === 1) return { pacific: 'PA', atlantic: 'AT', indian: 'IN' }[hits[0]];
  if (lat > 66) return 'AR';
  if (lat < -56) return 'SO';
  if (lat >= 30 && lng >= -6 && lng <= 42) return 'AT';                  // Mediterranean & Black Sea
  if (lng >= 20 && lng <= 100 && lat < 31) return 'IN';
  if (lng > 100 && lng <= 130 && lat < -8) return 'IN';
  if (lng > 130 && lng <= 147 && lat < -30) return 'IN';
  if (lng > 100 || lng < -100) return 'PA';
  if (lat < 9 && lng < -78 + (lat < 0 ? -2 : 0)) return 'PA';               // west of South/Central America
  if (lat >= 9 && lat < 18 && lng < -85) return 'PA';
  if (lat >= 18 && lng < -98) return 'PA';
  return 'AT';
}

/* ---------- per item ---------- */
const flags = { near: [], label: [], mismatch: [] };
function pointTokens(p, a) {
  const lat = a[1], lng = a[2], label = a[3] || '';
  if (OCEAN_PAGES[p.id]) return ['~' + oceanOf(lat, lng, label)];
  const r = classify(lat, lng, true);
  let tok = r.tok.slice();
  if (r.how === 'near') {   // small islands / sea features: the place line names the country better than the nearest coast does
    const lc = countriesInLabel(label, lng);
    if (lc.length) {
      tok = lc.filter(t => t !== String(INDIA));
      if (lc.length > tok.length) { const ls = statesInLabel(label); tok = tok.concat(ls.length ? ls : r.tok.filter(isState)); }
    }
    tok = [...new Set(tok)];
    if (r.km > 3) flags.near.push([p.id, a[0], tok.map(nameOf).join(' + '), Math.round(r.km) + ' km' + (lc.length ? ' (country from label)' : '')]);
  }
  const geoSt = tok.filter(isState);
  if (geoSt.length) {
    const lab = statesInLabel(label);
    if (lab.length) {
      if (geoSt.some(c => lab.includes(c))) { if (lab.length > 1) tok = [...new Set(tok.concat(lab))]; }
      else if (lab.length === 1 && distKm(ST[lab[0]], lng, lat, 25) <= 20) { flags.label.push([p.id, a[0], nameOf(geoSt[0]) + ' → ' + STATES[lab[0]], label]); tok = [lab[0]]; }
      else flags.mismatch.push([p.id, a[0], 'pin in ' + geoSt.map(nameOf).join('+'), 'label: ' + label]);
    }
  }
  return tok;
}
function lineTokens(p, segs) {   // segs: [[lat,lng],…][]
  const len = {}; let tot = 0;
  segs.forEach(c => {
    let acc = 0, start = c[0];
    for (let i = 1; i < c.length; i++) {
      const a = c[i - 1], b = c[i], k = Math.cos(a[0] * Math.PI / 180) * 111.32;
      acc += Math.hypot((b[1] - a[1]) * k, (b[0] - a[0]) * 110.57);
      if (acc < 5 && i < c.length - 1) continue;
      const m = [(start[0] + b[0]) / 2, (start[1] + b[1]) / 2], r = classify(m[0], m[1], false);
      if (r) r.tok.forEach(t => { len[t] = (len[t] || 0) + acc; }); if (r) tot += acc;
      acc = 0; start = b;
    }
  });
  let tok = Object.keys(len).filter(t => len[t] >= 15 && len[t] >= tot * 0.02);
  if (!tok.length && tot) tok = [Object.keys(len).sort((a, b) => len[b] - len[a])[0]];
  if (!tok.length) { const c = segs[0], m = c[c.length >> 1]; tok = classify(m[0], m[1], true).tok; }
  return tok;
}
const nameOf = t => isState(t) ? STATES[t] : t[0] === '~' ? OCEANS[t.slice(1)] : COUNTRIES[+t][0];

// rivers: the same feature matching as app.js buildRemote()
let RIV = null;
function riverSegs(R) {
  if (!RIV) {
    RIV = { idx: {}, idxN: {} }; const nk = s => String(s).toLowerCase().replace(/\s+/g, ' ').trim();
    LOCAL.rivers.features.forEach(f => {
      if (!f.geometry) return; const pr = f.properties || {};
      if (pr.name) { const k0 = nk(pr.name); (RIV.idxN[k0] = RIV.idxN[k0] || []).push(f); }
      [pr.name, pr.name_en].forEach(nm => { if (!nm) return; nm = nk(nm); (RIV.idx[nm] = RIV.idx[nm] || []).indexOf(f) < 0 && RIV.idx[nm].push(f); });
    });
  }
  return R.list.map(r => {
    const segs = [], seen = [], B = r[5] || R.bbox;
    r[0].toLowerCase().split('|').forEach(a => {
      const src = a.charAt(0) === '=' ? RIV.idxN[a.slice(1)] : RIV.idx[a];
      (src || []).forEach(f => {
        if (seen.indexOf(f) >= 0) return; seen.push(f);
        const g = f.geometry, ls = g.type === 'LineString' ? [g.coordinates] : g.coordinates;
        ls.forEach(l => {
          if (!l || l.length < 2) return;
          const c = l.map(x => [x[1], x[0]]), m = c[c.length >> 1];
          if (B && (m[0] < B[0] || m[0] > B[2] || m[1] < B[1] || m[1] > B[3])) return;
          segs.push(c);
        });
      });
    });
    return segs;
  });
}

/* ---------- build ---------- */
const OUT = {}, summary = [];
for (const p of GEO.pages) {
  if (SKIP_PAGES[p.id]) continue;
  const rec = {};
  if (p.pts.length) rec.pts = p.pts.map(a => typeof a[1] === 'number' && typeof a[2] === 'number' ? pointTokens(p, a).join('+') : '-').join(' ');
  if (p.lines.length) rec.lines = p.lines.map(a => a[1] && a[1].length > 1 ? lineTokens(p, [a[1]]).join('+') : '-').join(' ');
  if (p.remote && p.remote.src === 'rivers') rec.list = riverSegs(p.remote).map(s => s.length ? lineTokens(p, s).join('+') : '-').join(' ');
  if (!rec.pts && !rec.lines && !rec.list) continue;
  rec.n = [p.pts.length, p.lines.length, p.remote && p.remote.list ? p.remote.list.length : 0];
  OUT[p.id] = rec;
}
// grouping pages: small member states drawn as dots (not in the country shapes) — region from the dot
const DOTS = {};
Object.values(GEO.GROUPINGS || {}).forEach(GR => Object.entries(GR.dots || {}).forEach(([n, d]) => {
  if (DOTS[n] || CSH.some(c => c.n === n)) return;
  const lc = countriesInLabel(n, d[1]);
  DOTS[n] = (lc.length ? lc : classify(d[0], d[1], true).tok).join('+');
}));
const zones = {}; Object.keys(ZONES).forEach(z => ZONES[z][1].split(' ').forEach(c => { zones[c] = z; }));
const data = { v: 1, states: STATES, stkey: STKEY, zone: zones, zones: Object.fromEntries(Object.entries(ZONES).map(([k, v]) => [k, v[0]])), cont: { AS: 'Asia', AF: 'Africa', EU: 'Europe', NA: 'North America', SA: 'South America', OC: 'Oceania', AN: 'Antarctica' },
  oceans: OCEANS, countries: COUNTRIES, cfix: CONT_FIX, dots: DOTS, p: OUT };
// every country of the map gets a row too (Countries page, groupings): name → continent
LOCAL.countries.features.forEach(f => { const c = CSH.find(x => x.n === f.properties.NAME); if (c) cIndex(c.n, c.cont); });
const js = '/* Generated by scripts/regions.js — do not edit by hand; re-run the script after changing any data file.\n' +
  '   Region of every item (state / country / continent / ocean), aligned with each page\'s pts, lines and remote list. */\n' +
  'GEO.REGIONS=' + JSON.stringify(data) + ';\n';
fs.writeFileSync(path.join(ROOT, 'data/regions.js'), js);
console.log('wrote data/regions.js — ' + (js.length / 1024).toFixed(0) + ' KB, ' + Object.keys(OUT).length + ' pages');
console.log('offshore/edge items placed by nearest land (>3 km): ' + flags.near.length + ' · label overrides: ' + flags.label.length + ' · label/pin disagreements kept as pin: ' + flags.mismatch.length);
if (REPORT) {
  const tbl = rows => rows.map(r => '  ' + r.join(' | ')).join('\n');
  console.log('\n# label overrides\n' + tbl(flags.label));
  console.log('\n# label/pin disagreements (pin kept)\n' + tbl(flags.mismatch));
  console.log('\n# placed by nearest land\n' + tbl(flags.near));
}
module.exports = { classify, nameOf };
