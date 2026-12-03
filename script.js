// Some Times — static script. Loads one daily news file, nothing else.
// Daily file: news/YYYY-MM-DD.html
// ?date=YYYY-MM-DD loads a previous edition. Default: latest in data/archive.json, else today.
(function () {
  var toggle = document.getElementById('theme-toggle');
// const sunIcon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`;
const sunIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24">
  <path d="M0 0h24v24H0z" fill="none" />
  <path fill="currentColor" d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5s5-2.24 5-5s-2.24-5-5-5M2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1m18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1M11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1m0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1M5.99 4.58a.996.996 0 0 0-1.41 0a.996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41zm12.37 12.37a.996.996 0 0 0-1.41 0a.996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0a.996.996 0 0 0 0-1.41zm1.06-10.96a.996.996 0 0 0 0-1.41a.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0zM7.05 18.36a.996.996 0 0 0 0-1.41a.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0z" />
</svg>

`;
const moonIcon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;

function setTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  try { localStorage.setItem('some-times-theme', t); } catch (e) {}
  if (toggle) {
    toggle.innerHTML = t === 'dark' ? sunIcon : moonIcon;
    toggle.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }
}

if (toggle) {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  toggle.innerHTML = isDark ? sunIcon : moonIcon;
  toggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  
  toggle.addEventListener('click', function () {
    setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });
}


  var params = new URLSearchParams(window.location.search);
  var requested = params.get('date');
  var newsEl = document.getElementById('news');
  if (!newsEl) return;

  function pretty(dateStr) {
    var d = new Date(dateStr + 'T12:00:00');
    if (isNaN(d)) return dateStr;
    return d.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  }
  function load(dateStr) {
    fetch('news/' + dateStr + '.html')
      .then(function (r) { if (!r.ok) throw new Error('not found'); return r.text(); })
      .then(function (html) {
        newsEl.innerHTML = html;
        document.title = 'Some Times — ' + pretty(dateStr);
        var md = document.getElementById('masthead-date');
        var ed = document.getElementById('edition-line');
        if (md) md.textContent = pretty(dateStr);
        if (ed) ed.textContent = (requested ? 'Edition — ' : 'Today\u2019s edition — ') + pretty(dateStr);
      })
      .catch(function () {
        newsEl.innerHTML = '<p style="text-align:center;">No edition for ' + dateStr + ' yet. <a href="archive.html">See the archive</a>.</p>';
      });
  }
  if (requested) { load(requested); return; }
  fetch('data/archive.json')
    .then(function (r) { return r.json(); })
    .then(function (list) {
      if (list && list.length) load(list[list.length - 1].date);
      else load(new Date().toISOString().slice(0, 10));
    })
    .catch(function () { load(new Date().toISOString().slice(0, 10)); });
})();

// PWA: register the service worker so the paper installs like an app
// and opens offline with the last fetched edition.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  });
}
