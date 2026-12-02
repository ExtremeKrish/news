// Some Times — static script. Loads one daily news file, nothing else.
// Daily file: news/YYYY-MM-DD.html
// ?date=YYYY-MM-DD loads a previous edition. Default: latest in data/archive.json, else today.
(function () {
  var toggle = document.getElementById('theme-toggle');
  function setTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('some-times-theme', t); } catch (e) {}
    if (toggle) toggle.textContent = t === 'dark' ? 'Light mode' : 'Dark mode';
  }
  if (toggle) {
    toggle.textContent = document.documentElement.getAttribute('data-theme') === 'dark' ? 'Light mode' : 'Dark mode';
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
