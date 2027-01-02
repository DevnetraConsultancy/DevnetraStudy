// Google sign-in for all of Sentinel, and the reader's progress saved in the account.
// The apps keep writing to this browser's storage as before; this file carries it to the account and back.
//   <sentinel-account row="class">  the button: signs in, or opens the account box
//   'sentinel-save'      an app says: something was learnt
//   'sentinel-progress'  this file says: read your progress again, it came from another device
(function () {
  'use strict';
  var NAMES = ['geo.stat', 'geo.streak', 'geo.daily', 'geo.last', 'onko-champion-v1', 'reasoning-master-v1', 'devnetra-polity-v1', 'sgk-v1'];
  var WHO = 'sentinel-account', KEPT = 'sentinel-kept:', BASE = 'sentinel-base:', WAIT = 12000;
  var TEXT = {
    en: { in: 'Sign In with Google', title: 'Your Account', ok: 'Your progress is saved.', busy: 'Saving your progress…', wait: 'Not saved yet. It will be saved when you are online.', wrong: 'Your progress could not be saved. It is still in this browser.', out: 'Sign Out', del: 'Delete Account', close: 'Close', sure: 'Delete your account and the progress saved in it? This cannot be undone. This browser keeps its own copy.', offline: 'You are offline. Connect to the internet, then try again.', failed: 'Google sign-in did not finish. Try again.' },
    bn: { in: 'Google দিয়ে সাইন ইন', title: 'তোমার অ্যাকাউন্ট', ok: 'তোমার অগ্রগতি সেভ হয়ে আছে।', busy: 'অগ্রগতি সেভ হচ্ছে…', wait: 'এখনও সেভ হয়নি। ইন্টারনেট এলে সেভ হবে।', wrong: 'অগ্রগতি সেভ করা গেল না। এই ব্রাউজারে সেটা আছে।', out: 'সাইন আউট', del: 'অ্যাকাউন্ট মুছে ফেলো', close: 'বন্ধ করো', sure: 'অ্যাকাউন্ট আর তাতে সেভ করা অগ্রগতি মুছে ফেলবে? আর ফেরানো যাবে না। এই ব্রাউজারের কপিটা থাকবে।', offline: 'ইন্টারনেট নেই। সংযোগ দিয়ে আবার চেষ্টা করো।', failed: 'Google সাইন ইন শেষ হয়নি। আবার চেষ্টা করো।' }
  };

  /* ---------- this browser's storage ---------- */
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function drop(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function parse(t) { try { return t == null ? undefined : JSON.parse(t); } catch (e) { return undefined; } }
  function read(name) { var v = parse(get(name)); return v === null ? undefined : v; }
  function baseOf(name) { var b = parse(get(BASE + name)); return b && typeof b.rev === 'number' ? b : { rev: 0 }; }   // what the account held when last seen

  /* ---------- joining two devices ---------- */
  function isMap(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined; }
  function same(a, b) {
    if (a === b) return true;
    if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every(function (x, i) { return same(x, b[i]); });
    if (!isMap(a) || !isMap(b)) return false;
    var k = Object.keys(a);
    return k.length === Object.keys(b).length && k.every(function (x) { return Object.prototype.hasOwnProperty.call(b, x) && same(a[x], b[x]); });
  }
  // was: the version both started from. What only one side changed is taken from that side; what both changed is joined.
  function join(was, mine, theirs, scores) {
    if (same(mine, theirs) || same(was, theirs)) return mine;
    if (same(was, mine)) return theirs;
    if (mine == null) return theirs;
    if (theirs == null) return mine;
    if (typeof mine === 'number' && typeof theirs === 'number') return Math.max(mine, theirs);
    if (Array.isArray(mine) && Array.isArray(theirs)) {
      if (scores) return (mine.length >= theirs.length ? mine : theirs).map(function (x, i) { return Math.max(mine[i] || 0, theirs[i] || 0); });
      var has = function (list, x) { return list.some(function (y) { return same(x, y); }); }, old = Array.isArray(was) ? was : [];
      var all = mine.concat(theirs.filter(function (x) { return !has(mine, x); })).filter(function (x) { return !has(old, x) || (has(mine, x) && has(theirs, x)); });
      if (all.length && isMap(all[0]) && typeof all[0].d === 'string') all = all.sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; }).slice(0, 60);   // finished tests, newest first
      return all;
    }
    if (!isMap(mine) || !isMap(theirs)) return mine;
    var out = {}, w = isMap(was) ? was : {};
    Object.keys(theirs).concat(Object.keys(mine)).forEach(function (k) {
      if (k === '__proto__' || Object.prototype.hasOwnProperty.call(out, k)) return;
      var v = join(own(w, k), own(mine, k), own(theirs, k), scores || k === 's'); if (v !== undefined) out[k] = v;
    });
    if (typeof mine.day === 'string' && typeof theirs.day === 'string' && mine.day !== theirs.day) {   // a run of days counts up to its last day
      var late = mine.day > theirs.day ? mine : theirs;
      ['day', 'streak', 'n'].forEach(function (k) { if (k in late && !isMap(late[k])) out[k] = late[k]; });
    }
    return out;
  }

  /* ---------- the account ---------- */
  var who = parse(get(WHO)) || null, signedIn = false, state = 'ok', running = null, again = false, timer = 0, lastPull = 0;
  function cookie() { var m = document.cookie.match(/(?:^|;\s*)sentinel-in=(\w+)/); return m ? m[1] : ''; }
  function ask(method, path, body, last) {
    var o = { method: method, credentials: 'same-origin', cache: 'no-store' };
    if (body) { o.headers = { 'content-type': 'application/json' }; o.body = JSON.stringify(body); }
    if (last && (!o.body || o.body.length < 20000)) o.keepalive = true;   // may finish after the page is closed
    return fetch('/sentinel/' + path, o).then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { status: r.status, data: d }; }); });
  }
  function fail(status) { var e = new Error(String(status)); e.status = status; return e; }
  function take(name, v) { if (v === undefined) drop(name); else set(name, JSON.stringify(v)); }

  // Another person signed in here: what the last one left unsaved is put aside for them, never mixed in.
  function putAside() { var left = {}; NAMES.forEach(function (n) { left[n] = [get(n), get(BASE + n)]; }); return set(KEPT + who.id, JSON.stringify(left)); }
  function changeTo(id, email) {
    var other = !!who && who.id !== id;
    if (other) {
      if (!putAside()) throw fail(0);
      NAMES.forEach(function (n) { drop(n); drop(BASE + n); });
      var mine = parse(get(KEPT + id));
      if (mine) { NAMES.forEach(function (n) { var x = mine[n] || []; if (x[0] != null) set(n, x[0]); if (x[1] != null) set(BASE + n, x[1]); }); drop(KEPT + id); }
    }
    who = { id: id, email: email }; set(WHO, JSON.stringify(who));
    return other;
  }
  function say() { window.dispatchEvent(new Event('sentinel-progress')); }

  function pull() {
    var have = NAMES.map(function (n) { return n + ':' + baseOf(n).rev; }).join(',');
    return ask('GET', 'api/account?have=' + encodeURIComponent(have)).then(function (r) {
      if (r.status !== 200 || typeof r.data.id !== 'number' || !isMap(r.data.items)) throw fail(r.status);
      if (changeTo(r.data.id, String(r.data.email))) { location.reload(); return new Promise(function () {}); }   // the open page still holds the other person's progress
      signedIn = true; lastPull = Date.now();
      var news = false;
      NAMES.forEach(function (n) {
        var item = own(r.data.items, n), base = baseOf(n); if (!item) { if (base.rev) drop(BASE + n); return; }
        if (!('data' in item)) return;
        var mine = read(n), all = join(base.data, mine, item.data, n === 'geo.stat');
        set(BASE + n, JSON.stringify({ rev: item.rev, data: item.data }));
        if (!same(mine, all)) { take(n, all); news = true; }
      });
      if (news) say();
    });
  }
  function push(last) {   // true when another device was faster
    var late = false;
    return NAMES.reduce(function (p, n) {
      return p.then(function () {
        var mine = read(n), base = baseOf(n); if (mine === undefined || same(mine, base.data)) return;
        return ask('PUT', 'api/progress', { name: n, rev: base.rev, data: mine }, last).then(function (r) {
          if (r.status === 409) { late = true; return; }
          if (r.status !== 200) throw fail(r.status);
          set(BASE + n, JSON.stringify({ rev: r.data.rev, data: mine }));
        });
      });
    }, Promise.resolve()).then(function () { return late; });
  }
  function sync(fetchFirst, last) {
    clearTimeout(timer); timer = 0;
    if (running) { again = true; return running; }
    state = 'busy'; draw();
    var tries = 0;
    var round = function (first) { return (first ? pull() : Promise.resolve()).then(function () { return push(last); }).then(function (late) { if (late && ++tries < 4) return round(true); if (late) throw fail(409); }); };
    running = round(fetchFirst || !signedIn).then(function () { state = 'ok'; }, function (e) {
      if (e.status === 401) { signedIn = false; state = 'ok'; }
      else state = e.status === 400 || e.status === 413 || e.status === 0 ? 'wrong' : 'wait';
    }).then(function () {
      running = null; draw();
      if (again) { again = false; if (signedIn) soon(); } else if (state === 'wait' && signedIn) soon(60000);
      return state;
    });
    return running;
  }
  function soon(ms) { if (!timer) timer = setTimeout(function () { sync(false); }, ms || WAIT); }

  function signOut() {
    if (!navigator.onLine) { alert(words().offline); return; }
    sync(false).then(function () { return sync(false); }).then(function (s) {
      if (s === 'wait' || (s === 'wrong' && !putAside())) { alert(words().offline); return; }
      return ask('POST', 'auth/logout').then(function (r) {
        if (r.status !== 200) throw fail(r.status);
        NAMES.forEach(function (n) { drop(n); drop(BASE + n); }); drop(WHO); signedIn = false; who = null; location.reload();
      });
    }).catch(function () { alert(words().offline); });
  }
  function remove() {
    if (!confirm(words().sure)) return;
    ask('DELETE', 'api/account').then(function (r) {
      if (r.status !== 200) throw fail(r.status);
      NAMES.forEach(function (n) { drop(BASE + n); }); drop(WHO); signedIn = false; who = null; location.reload();
    }).catch(function () { alert(words().offline); });
  }

  /* ---------- the button and the box ---------- */
  var ICON = { in: '<path d="m10 17 5-5-5-5"/><path d="M15 12H3"/><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>', me: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>' };   // Lucide
  var box = null, lang = 'en';
  function words() { return TEXT[lang]; }
  function langOf(el) { return (el.getAttribute('lang') || document.documentElement.lang) === 'bn' ? 'bn' : 'en'; }
  function make(tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function icon(name) { var t = document.createElement('template'); t.innerHTML = '<svg class="lu" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[name] + '</svg>'; return t.content.firstChild; }
  function toGoogle() { location.href = '/sentinel/auth/login?next=' + encodeURIComponent(location.pathname + (/^#\/[a-z0-9-]{1,80}$/.test(location.hash) ? location.hash : '')); }
  function fillBox() {
    if (!box || !who) return;
    var t = words(); box.lang = lang; box.replaceChildren();
    var head = make('h2', t.title), mail = make('p', who.email, 'mail'), now = make('p', t[state]), row = make('div'), out = make('button', t.out, 'main'), close = make('button', t.close), del = make('button', t.del, 'del');
    head.id = 'sentinel-box'; now.setAttribute('role', 'status');
    [out, close, del].forEach(function (b) { b.type = 'button'; });
    out.onclick = signOut; close.onclick = function () { box.close(); }; del.onclick = remove;
    row.append(out, close); box.append(head, mail, now, row, del);
  }
  function openBox(el) {
    if (!box) {
      var css = make('style', '#sentinel-dialog{box-sizing:border-box;width:min(360px,calc(100vw - 32px));margin:auto;padding:24px;border:0;border-radius:0;background:#fff;color:#000;font-family:inherit;font-size:15px;line-height:1.5;text-align:left}#sentinel-dialog::backdrop{background:rgba(0,0,0,.55)}#sentinel-dialog h2{margin:0 0 8px;font-size:18px;font-weight:700;color:#000}#sentinel-dialog p{margin:0 0 4px;color:#333}#sentinel-dialog .mail{font-weight:600;color:#000;overflow-wrap:anywhere}#sentinel-dialog div{display:flex;gap:8px;margin:18px 0 10px}#sentinel-dialog button{display:block;flex:1;min-height:44px;padding:0 12px;border:0;border-radius:0;background:#ededed;color:#000;font-family:inherit;font-size:15px;font-weight:600;line-height:1.2;text-align:center;cursor:pointer}#sentinel-dialog button.main{background:#000;color:#fff}#sentinel-dialog button.del{width:100%;background:none;color:#b3261e}#sentinel-dialog button:focus-visible{outline:2px solid #000;outline-offset:2px}');
      box = make('dialog'); box.id = 'sentinel-dialog'; box.setAttribute('aria-labelledby', 'sentinel-box');
      box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
      document.head.append(css); document.body.append(box);
    }
    lang = langOf(el); fillBox(); box.showModal();
  }
  function fill(el) {
    var t = TEXT[langOf(el)], b = el.firstChild || el.appendChild(make('button'));
    b.type = 'button'; b.className = el.getAttribute('row') || ''; b.replaceChildren(icon(signedIn ? 'me' : 'in'), make('span', signedIn ? who.email : t.in));
    b.setAttribute('aria-label', signedIn ? t.title + ': ' + who.email : t.in);
    b.onclick = function () { if (signedIn) openBox(el); else toGoogle(); };
  }
  function draw() { document.querySelectorAll('sentinel-account').forEach(fill); if (box && box.open) { if (signedIn) fillBox(); else box.close(); } }

  signedIn = cookie() === 'yes' && !!who;   // shown at once; the server has the last word
  customElements.define('sentinel-account', class extends HTMLElement { connectedCallback() { fill(this); } });
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  window.addEventListener('sentinel-save', function () { if (signedIn) soon(); });
  window.addEventListener('storage', function (e) { if (NAMES.indexOf(e.key) >= 0) say(); else if (e.key === WHO) location.reload(); });   // another tab
  window.addEventListener('online', function () { if (cookie() === 'yes') sync(true); });
  document.addEventListener('visibilitychange', function () {
    if (cookie() !== 'yes') return;
    if (document.visibilityState === 'hidden') { if (timer) sync(false, true); }
    else if (Date.now() - lastPull > 60000) sync(true);
  });
  if (cookie() === 'yes') sync(true);
  else if (cookie() === 'failed') { document.cookie = 'sentinel-in=; Path=/sentinel; Max-Age=0; Secure; SameSite=Lax'; setTimeout(function () { lang = langOf(document.querySelector('sentinel-account') || document.documentElement); alert(words().failed); }, 600); }
})();
