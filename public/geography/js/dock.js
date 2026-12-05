/* Devnetra shared sidebar foot — same app dock + collapse toggle (Ctrl+B) as Math, Polity, Static GK and Reasoning.
   Collapsed state: <html class="side-mini">, stored in localStorage 'dn-side' (shared on devnetra-study.pages.dev). */
(function () {
  var APPS = [
    ['home', 'https://devnetra.vercel.app/', 'Devnetra — সব অ্যাপ', ''],
    ['math', '/math', 'অঙ্ক চ্যাম্পিয়ন', '/icons/math.svg'],
    ['polity', '/polity', 'পলিটি মাস্টার', '/icons/polity.svg'],
    ['sgk', '/static-gk', 'স্ট্যাটিক জিকে', '/icons/sgk.svg'],
    ['rsn', '/reasoning', 'রিজনিং মাস্টার', '/icons/reasoning.svg'],
    ['geo', '/geography/', 'GeoOnline ম্যাপ', '/icons/geoonline.webp']
  ];
  var side = document.getElementById('side'); if (!side) return;
  var dock = document.createElement('div'); dock.className = 'dn-dock';
  var apps = '<div class="dn-apps" aria-label="Devnetra Study অ্যাপ">' + APPS.map(function (a) {
    return '<a href="' + a[1] + '" title="' + a[2] + '" aria-label="' + a[2] + '"' + (a[0] === 'geo' ? ' class="on"' : '') + '>' +
      (a[3] ? '<img src="' + a[3] + '" alt="">' : '<span>⌂</span>') + '</a>';
  }).join('') + '</div>';
  dock.innerHTML = apps + '<button type="button" class="dn-toggle"></button>';
  var foot = side.querySelector('.sfoot'); side.insertBefore(dock, foot || null);
  var btn = dock.querySelector('.dn-toggle'), root = document.documentElement;
  function label() {
    var mini = root.classList.contains('side-mini');
    btn.textContent = mini ? '»' : '« ছোট করো';
    btn.title = (mini ? 'সাইডবার বড় করো' : 'সাইডবার ছোট করো') + ' (Ctrl+B)';
  }
  function toggle() {
    var on = root.classList.toggle('side-mini');
    try { localStorage.setItem('dn-side', on ? 'mini' : 'full'); } catch (e) {}
    label(); window.dispatchEvent(new Event('resize'));
  }
  btn.addEventListener('click', toggle);
  window.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && (e.key || '').toLowerCase() === 'b') { e.preventDefault(); toggle(); } });
  label();
})();
