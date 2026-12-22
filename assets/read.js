/* Readability helpers, shared by every page.
   1. Keep the last two words of a paragraph together, so no line ends with one word alone.
   2. Plain-language explanations for terms such as ABHA and ABDM: the first use on a page is underlined
      with dots; hover, focus or tap shows what it means. */
(function () {
  'use strict';
  var root = document.querySelector('main') || document.body;

  /* ---------- 1. no single word alone on the last line ---------- */
  function glue(el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n, last = null;
    while ((n = w.nextNode())) { if (/\S/.test(n.nodeValue)) last = n; }
    if (!last) return;
    var t = last.nodeValue.replace(/\s+$/, ''), i = t.lastIndexOf(' ');
    if (i < 0) {
      var p = last.parentNode;
      while (p && p !== el && !p.previousSibling) p = p.parentNode;
      var prev = p && p !== el ? p.previousSibling : null;
      if (prev && prev.nodeType === 3 && /\S/.test(prev.nodeValue)) {
        if (/ $/.test(prev.nodeValue)) { if (t.length <= 14) prev.nodeValue = prev.nodeValue.replace(/ $/, '\u00a0'); }
        else { /* a citation or link stuck to the last word: keep that word with the one before it */
          var v = prev.nodeValue, k = v.lastIndexOf(' ');
          if (k >= 0 && v.length - k <= 16) prev.nodeValue = v.slice(0, k) + '\u00a0' + v.slice(k + 1);
        }
      }
      return;
    }
    if (t.length - i > 16) return;
    last.nodeValue = t.slice(0, i) + '\u00a0' + t.slice(i + 1).replace(/-/g, '\u2011') + last.nodeValue.slice(t.length);
  }
  root.querySelectorAll('p, li, figcaption, h2, h3, dd, td, .mwall span').forEach(function (el) { if (!el.closest('.refs, .flowchart, .seq, .tree')) glue(el); });

  /* ---------- 2. term explanations ---------- */
  var G = {
    'ABHA': 'Ayushman Bharat Health Account: India\u2019s free 14-digit health ID, which links a person\u2019s health records with their consent.',
    'ABDM': 'Ayushman Bharat Digital Mission: the government network that lets health records move between hospitals, clinics and apps, with the patient\u2019s consent.',
    'NHA': 'National Health Authority: the government body that runs ABDM and the Ayushman Bharat health insurance scheme.',
    'ASR': 'Automatic speech recognition: AI that turns speech into text. 1Heath uses it to write down what the doctor says.',
    'MRP': 'Maximum retail price: the price printed on every medicine pack in India, which includes GST. Trade discounts are counted off it.',
    'AYUSH': 'Ayurveda, Yoga and Naturopathy, Unani, Siddha, Sowa-Rigpa and Homeopathy: India\u2019s traditional systems of medicine.',
    'CDSCO': 'Central Drugs Standard Control Organisation: India\u2019s national regulator of medicines and medical devices, including medical software.',
    'NMC': 'National Medical Commission: the body that regulates medical colleges and doctors of modern medicine in India.',
    'DPDP': 'Digital Personal Data Protection Act, 2023: India\u2019s data protection law.',
    'OPD': 'Outpatient department: where patients see a doctor without being admitted.',
    'EHR': 'Electronic health record: a patient\u2019s medical history kept in software.',
    'FHIR': 'Fast Healthcare Interoperability Resources: the international standard for exchanging health records between software.',
    'GST': 'Goods and Services Tax: India\u2019s tax on goods and services. Software carries 18%; healthcare by clinics is exempt.',
    'UPI': 'Unified Payments Interface: India\u2019s instant bank-to-bank payment system.',
    'SaaS': 'Software as a service: software paid for by subscription, usually per user or per seat.',
    'CAC': 'Customer acquisition cost: everything spent to win paying customers, divided by the number won.',
    'DPIIT': 'Department for Promotion of Industry and Internal Trade: the government department that recognises start-ups.',
    'NABH': 'National Accreditation Board for Hospitals and Healthcare Providers: India\u2019s quality accreditation for hospitals and clinics.',
    'HRV': 'Heart rate variability: how much the time between heartbeats varies; read as a trend, not a diagnosis.',
    'SpO2': 'Blood oxygen saturation: the share of oxygen-carrying blood, measured by a clip on the finger or a watch.',
    'ECG': 'Electrocardiogram: a recording of the heart\u2019s electrical activity.',
    'GPU': 'Graphics processor: the chip that runs AI models quickly.',
    'LLM': 'Large language model: an AI model trained on text that can draft, summarise and answer.',
    'Schedule H': 'Medicines that Indian law allows to be sold only on a doctor\u2019s prescription.',
    'stockist': 'A licensed wholesaler who holds a maker\u2019s medicines and supplies the pharmacies and clinics of an area.',
    'take rate': 'The share of the money flowing through a platform that the platform keeps as its fee.',
    'embedded commerce': 'Software that earns from the business it carries, such as payments or orders, not only from subscriptions.'
  };
  var keys = Object.keys(G).sort(function (a, b) { return b.length - a.length; });
  var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  var re = new RegExp('(^|[^A-Za-z0-9-])(' + keys.map(esc).join('|') + ')(s?)(?![A-Za-z0-9-])');
  var SKIP = 'a, button, code, pre, script, style, svg, h1, h2, h3, h4, th, nav, header, .gl, .crumbs, .toc, .toc-rail, .refs, #sources, .kicker, .pk, .mk, .cite, label, select, option, textarea, input, [aria-hidden="true"]';
  var seen = {};
  var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: function (n) {
      if (!n.nodeValue || n.nodeValue.length < 3) return NodeFilter.FILTER_REJECT;
      var p = n.parentElement;
      if (!p || p.closest(SKIP)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  var nodes = [], n;
  while ((n = walker.nextNode())) nodes.push(n);
  nodes.forEach(function (cur) {
    var guard = 0;
    while (cur && guard++ < 8) {
      var text = cur.nodeValue, rg = new RegExp(re.source, 'g'), m, found = null;
      while ((m = rg.exec(text))) {
        if (G[m[2]] && !seen[m[2]]) { found = m; break; }
        if (m.index === rg.lastIndex) rg.lastIndex++;
      }
      if (!found) break;
      seen[found[2]] = true;
      var word = cur.splitText(found.index + found[1].length);
      var after = word.splitText(found[2].length + found[3].length);
      var span = document.createElement('span');
      span.className = 'gl';
      span.tabIndex = 0;
      span.setAttribute('data-tip', G[found[2]]);
      span.setAttribute('aria-describedby', 'gl-tip');
      span.textContent = word.nodeValue;
      word.parentNode.replaceChild(span, word);
      cur = after;
    }
  });

  if (!document.querySelector('.gl')) return;
  var css = document.createElement('style');
  css.textContent =
    '.gl{text-decoration:underline dotted;text-decoration-thickness:1px;text-underline-offset:3px;cursor:help;border-radius:2px}' +
    '.gl:focus-visible{outline:2px solid var(--rx,var(--blue,#0a5bd3));outline-offset:2px}' +
    '#gl-tip{position:fixed;z-index:1000;max-width:min(320px,calc(100vw - 24px));padding:10px 14px;border-radius:10px;' +
    'background:var(--ink,#0f1f29);color:var(--surface,#fff);font-size:15px;line-height:1.45;font-weight:400;' +
    'box-shadow:0 6px 24px rgba(0,0,0,.18);pointer-events:none;opacity:0;transition:opacity .12s ease}' +
    '#gl-tip.on{opacity:1}#gl-tip b{display:block;margin-bottom:2px;color:inherit;font-weight:700}' +
    '@media (prefers-reduced-motion:reduce){#gl-tip{transition:none}}';
  document.head.appendChild(css);
  var tip = document.createElement('div');
  tip.id = 'gl-tip'; tip.setAttribute('role', 'tooltip');
  document.body.appendChild(tip);
  var cur = null, shownAt = 0;
  function show(el) {
    if (cur !== el) shownAt = Date.now();
    cur = el;
    tip.innerHTML = '';
    var b = document.createElement('b'); b.textContent = el.textContent.replace(/s$/, '');
    tip.appendChild(b); tip.appendChild(document.createTextNode(el.getAttribute('data-tip')));
    tip.style.left = '0px'; tip.style.top = '0px'; tip.classList.add('on');
    var r = el.getBoundingClientRect(), t = tip.getBoundingClientRect(), vw = document.documentElement.clientWidth;
    var x = Math.min(Math.max(12, r.left + r.width / 2 - t.width / 2), vw - t.width - 12);
    var y = r.bottom + 8;
    if (y + t.height > window.innerHeight - 8) y = r.top - t.height - 8;
    tip.style.left = x + 'px'; tip.style.top = Math.max(8, y) + 'px';
  }
  function hide() { cur = null; tip.classList.remove('on'); }
  var lastTouch = 0;
  document.addEventListener('touchstart', function () { lastTouch = Date.now(); }, { passive: true });
  var byTouch = function () { return Date.now() - lastTouch < 1000; };
  document.addEventListener('mouseover', function (e) { if (byTouch()) return; var g = e.target.closest && e.target.closest('.gl'); if (g) show(g); });
  document.addEventListener('mouseout', function (e) { if (byTouch()) return; var g = e.target.closest && e.target.closest('.gl'); if (g && !g.contains(e.relatedTarget)) hide(); });
  document.addEventListener('focusin', function (e) { if (e.target.classList && e.target.classList.contains('gl')) show(e.target); });
  document.addEventListener('focusout', function (e) { if (e.target.classList && e.target.classList.contains('gl')) hide(); });
  document.addEventListener('click', function (e) {
    var g = e.target.closest && e.target.closest('.gl');
    /* a tap fires mouseover just before click: only a second tap closes it */
    if (g) { if (cur === g && Date.now() - shownAt > 450) hide(); else show(g); } else if (cur) hide();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
  window.addEventListener('scroll', function () { if (cur) hide(); }, { passive: true });
})();
