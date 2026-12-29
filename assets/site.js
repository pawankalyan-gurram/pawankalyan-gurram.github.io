/* Site search (loaded separately so pages stay light). */
(function () { var s = document.createElement('script'); s.src = '/assets/search.js?v=1215h2'; s.defer = true; document.head.appendChild(s); })();
/* Small reading aids shared by every page. Runs after the page has loaded; the page works without it. */
(function () {
  var main = document.querySelector('main');
  if (!main) return;

  /* 1. A copy-link anchor on every section heading, so a reader can share a section. */
  main.querySelectorAll('h2[id], h3[id], section[id] > h2, section[id] > h3').forEach(function (h) {
    var id = h.id || (h.parentElement && h.parentElement.id);
    if (!id || h.querySelector('.h-anchor') || id === 'sources-h') return;
    var a = document.createElement('a');
    a.className = 'h-anchor';
    a.href = '#' + id;
    a.setAttribute('aria-label', 'Link to this section: ' + h.textContent.trim());
    a.textContent = '#';
    h.appendChild(a);
  });

  /* 2. Each source gets a back-link to where it was first cited. */
  var firstCite = {};
  main.querySelectorAll('a.cite[href^="#ref-"]').forEach(function (a, i) {
    var target = a.getAttribute('href').slice(1);
    if (!a.id) a.id = 'cite-' + i;
    if (!firstCite[target]) firstCite[target] = a.id;
  });
  Object.keys(firstCite).forEach(function (refId) {
    var li = document.getElementById(refId);
    if (!li || li.querySelector('.ref-back')) return;
    var b = document.createElement('a');
    b.className = 'ref-back';
    b.href = '#' + firstCite[refId];
    b.setAttribute('aria-label', 'Back to where this source is cited');
    b.textContent = '↩';
    (li.querySelector('.ref-body') || li).appendChild(b);
  });

  /* 3. Long section menus: show the reader's own group open and fold the rest. */
  document.querySelectorAll('.docs-side .side-nav, .docs-browse .side-nav').forEach(function (navEl) {
    var groups = navEl.querySelectorAll('.side-group');
    if (navEl.querySelectorAll('.side-group a').length < 30) return;
    groups.forEach(function (g) {
      var title = g.querySelector('.side-title');
      var list = g.querySelector('ul');
      if (!title || !list) return;
      var open = !!g.querySelector('[aria-current="page"]');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'side-toggle';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      while (title.firstChild) btn.appendChild(title.firstChild);
      title.appendChild(btn);
      if (!open) g.classList.add('folded');
      btn.addEventListener('click', function () {
        var nowOpen = g.classList.toggle('folded') === false;
        btn.setAttribute('aria-expanded', nowOpen ? 'true' : 'false');
      });
    });
  });
})();

/* print and Save as PDF: open every collapsed answer, then restore */
(function () {
  var opened = [];
  window.addEventListener('beforeprint', function () {
    opened = [].filter.call(document.querySelectorAll('details:not([open])'), function (d) { d.open = true; return true; });
  });
  window.addEventListener('afterprint', function () { opened.forEach(function (d) { d.open = false; }); opened = []; });
})();


/* readability helpers: no single word alone on a line; plain explanations of terms such as ABHA */
(function () {
  var s = document.createElement('script');
  s.src = '/assets/read.js?v=480aabfaec'; s.defer = true;
  document.head.appendChild(s);
})();

/* open a fold-out part when a link points at it or inside it */
(function(){function go(){var h=location.hash.slice(1);if(!h)return;var e;try{e=document.getElementById(decodeURIComponent(h))}catch(x){}if(!e)return;var d=e.closest('details.fold')||e.querySelector(':scope > details.fold');if(d&&!d.open){d.open=true;e.scrollIntoView()}}
go();addEventListener('hashchange',go);document.addEventListener('click',function(ev){var a=ev.target.closest&&ev.target.closest('a[href^="#"]');if(a&&a.getAttribute('href')===location.hash)setTimeout(go,0)});
addEventListener('beforeprint',function(){document.querySelectorAll('details.fold').forEach(function(d){d.open=true})})})();
