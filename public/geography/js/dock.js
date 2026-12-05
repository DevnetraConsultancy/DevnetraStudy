/* Devnetra shared sidebar foot — same app dock + collapse toggle (Ctrl+B) as Math, Polity, Static GK and Reasoning.
   Collapsed state: <html class="side-mini"> or <html class="side-hide">, stored in localStorage 'dn-side'. */
(function () {
  var APPS = [
    ['home', 'https://devnetra.vercel.app/', 'Devnetra — সব Apps', ''],
    ['geo', '/geography/', 'GeoOnline Map Atlas', '/icons/geoonline.webp'],
    ['math', '/math', 'Math Champion', '/icons/math.svg'],
    ['polity', '/polity', 'Polity Master', '/icons/polity.svg'],
    ['rsn', '/reasoning', 'Reasoning Master', '/icons/reasoning.svg'],
    ['sgk', '/static-gk', 'Static GK', '/icons/sgk.svg']
  ];
  var ic = function (n, s) { return window.GEO_ICON ? window.GEO_ICON.svg(n, s) : ''; };
  var side = document.getElementById('side'); if (!side) return;
  var dock = document.createElement('div'); dock.className = 'dn-dock';
  var apps = '<div class="dn-apps" aria-label="Devnetra Study Apps">' + APPS.map(function (a) {
    return '<a href="' + a[1] + '" title="' + a[2] + '" aria-label="' + a[2] + '"' + (a[0] === 'geo' ? ' class="on"' : '') + '>' +
      (a[3] ? '<img src="' + a[3] + '" alt="">' : ic('home', 16)) + '</a>';
  }).join('') + '</div>';
  dock.innerHTML = apps + '<button type="button" class="dn-toggle"></button>';
  var foot = side.querySelector('.sfoot'); side.insertBefore(dock, foot || null);
  var btn = dock.querySelector('.dn-toggle'), root = document.documentElement;
  function label() {
    var mini = root.classList.contains('side-mini');
    btn.innerHTML = mini ? ic('panelOpen', 15) : ic('panelClose', 15) + '<span>Collapse</span>';
    btn.title = (mini ? 'Sidebar Expand করো' : 'Sidebar Collapse করো') + ' (Ctrl+B)';
    btn.setAttribute('aria-label', btn.title);
  }
  function toggleMini() {
    root.classList.remove('side-hide');
    var on = root.classList.toggle('side-mini');
    try { localStorage.setItem('dn-side', on ? 'mini' : 'full'); } catch (e) {}
    label(); window.dispatchEvent(new Event('resize'));
  }
  btn.addEventListener('click', toggleMini);
  window.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key || '').toLowerCase() === 'b') {
      e.preventDefault();
      if (window.innerWidth <= 900) {
        document.body.classList.toggle('nav');
      } else if (root.classList.contains('side-hide')) {
        root.classList.remove('side-hide');
        try { localStorage.setItem('dn-side', root.classList.contains('side-mini') ? 'mini' : 'full'); } catch (er) {}
        window.dispatchEvent(new Event('resize'));
      } else {
        toggleMini();
      }
    }
  });
  label();
})();
