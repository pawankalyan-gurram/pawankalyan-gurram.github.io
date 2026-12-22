/* Readability helpers, shared by every page.
   1. Keep the last two words of a paragraph together, so no line ends with one word alone.
   2. Plain-language explanations for terms such as ABHA and ABDM: every use is underlined with dots, and
      the pointer turns into a question mark over it. No icon is added to the text.
      Hover, focus or tap shows what it means. */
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
  root.querySelectorAll('p, li, figcaption, h2, h3, dd, .mwall span').forEach(function (el) { if (!el.closest('.refs, .flowchart, .seq, .tree, td')) glue(el); });

  /* ---------- 1b. a table wider than its box gets tighter spacing before it is allowed to scroll ---------- */
  function fit() {
    var boxes = root.querySelectorAll('.table-wrap');
    boxes.forEach(function (x) { x.classList.remove('tight', 'tighter', 'tightest'); });
    if (window.innerWidth <= 600) return;
    boxes.forEach(function (x) {
      if (x.scrollWidth - x.clientWidth > 1) x.classList.add('tight');
      if (x.scrollWidth - x.clientWidth > 1) x.classList.add('tighter');
      if (x.scrollWidth - x.clientWidth > 1) x.classList.add('tightest');
    });
  }
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  var fitT; window.addEventListener('resize', function () { clearTimeout(fitT); fitT = setTimeout(fit, 150); });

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
    'SpO2': 'Blood oxygen saturation: how much of the haemoglobin in the blood is carrying oxygen, measured by a clip on the finger or a watch.',
    'ECG': 'Electrocardiogram: a recording of the heart\u2019s electrical activity.',
    'GPU': 'Graphics processor: the chip that runs AI models quickly.',
    'LLM': 'Large language model: an AI model trained on text that can draft, summarise and answer.',
    'Schedule H': 'Medicines that Indian law allows to be sold only on a doctor\u2019s prescription.',
    'stockist': 'A licensed wholesaler who holds a maker\u2019s medicines and supplies the pharmacies and clinics of an area.',
    'take rate': 'The share of the money flowing through a platform that the platform keeps as its fee.',
    'embedded commerce': 'Software that earns from the business it carries, such as payments or orders, not only from subscriptions.',
    'PM-JAY': 'Pradhan Mantri Jan Arogya Yojana: the Ayushman Bharat health insurance scheme, which pays for hospital admissions of eligible families.',
    'WHO': 'World Health Organization: the United Nations agency for health.',
    'CERT-In': 'Indian Computer Emergency Response Team: the government body that handles cyber security incidents and approves security auditors.',
    'IRDAI': 'Insurance Regulatory and Development Authority of India: the insurance regulator.',
    'TB': 'Tuberculosis: an infectious disease, usually of the lungs, that must be reported to the government.',
    'SNOMED CT': 'An international dictionary of coded medical terms, so that different software records the same illness in the same way.',
    'CT': 'Computed tomography: a scan that builds detailed pictures of the body from many X-rays.',
    'MRI': 'Magnetic resonance imaging: a scan that uses magnets and radio waves, not X-rays.',
    'AIIMS': 'All India Institute of Medical Sciences: the central government\u2019s leading teaching hospitals.',
    'ICMR': 'Indian Council of Medical Research: the government\u2019s medical research body.',
    'EMR': 'Electronic medical record: the patient notes one clinic or hospital keeps in its software.',
    'ISO 27001': 'The international standard for keeping information secure, checked by an outside auditor.',
    'PIB': 'Press Information Bureau: the government\u2019s official news office.',
    'NHCX': 'National Health Claims Exchange: the government network for sending health insurance claims between hospitals and insurers.',
    'NFHS': 'National Family Health Survey: India\u2019s large government survey of family health.',
    'NSS': 'National Sample Survey: the government\u2019s household survey, which includes health spending.',
    'ICD': 'International Classification of Diseases: the World Health Organization\u2019s codes for illnesses.',
    'LOINC': 'Logical Observation Identifiers Names and Codes: the international codes for lab tests and measurements.',
    'NRCeS': 'National Resource Centre for EHR Standards: the government centre in Pune that supports health record standards.',
    'UCPMP': 'Uniform Code for Pharmaceutical Marketing Practices, 2024: the government code that bars medicine companies from giving gifts to doctors.',
    'NABL': 'National Accreditation Board for Testing and Calibration Laboratories: accredits labs in India.',
    'NSQ': 'Not of standard quality: a medicine that failed a government quality test.',
    'OTP': 'One-time password: a short code sent to a phone to confirm who is using it.',
    'RBI': 'Reserve Bank of India: the central bank, which also regulates lending and payments.',
    'EBITDA': 'Earnings before interest, tax, depreciation and amortisation: profit from operations, before those costs.',
    'NOTTO': 'National Organ and Tissue Transplant Organisation: the government body that coordinates organ donation.',
    'TPA': 'Third party administrator: a company that processes health insurance claims for insurers.',
    'HL7': 'Health Level Seven: the organisation that sets international standards for exchanging health data, including FHIR.',
    'CGHS': 'Central Government Health Scheme: health care for central government employees and pensioners.',
    'BP': 'Blood pressure.',
    'ICU': 'Intensive care unit: where the sickest hospital patients are watched all the time.',
    'HbA1c': 'A blood test that shows average blood sugar over about the last three months.',
    'MBBS': 'Bachelor of Medicine and Bachelor of Surgery: the basic degree of a modern medicine doctor in India.',
    'KYC': 'Know your customer: the identity checks a bank or payment company must do.',
    'UIDAI': 'Unique Identification Authority of India: the government body that issues Aadhaar.',
    'DICOM': 'Digital Imaging and Communications in Medicine: the international format for scans and X-rays.',
    'HPR': 'Healthcare Professionals Registry: the national register of verified doctors, nurses and other health workers.',
    'HFR': 'Health Facility Registry: the national register of clinics, hospitals, labs and pharmacies.',
    'HIS': 'Hospital information system: the software that runs a hospital, from registration to billing.',
    'HMIS': 'Hospital management information system: the software that runs a hospital, from registration to billing.',
    'PHC': 'Primary health centre: the government clinic, with a doctor, that serves a group of rural areas.',
    'ESI': 'Employees\u2019 State Insurance: health cover for lower-paid workers, paid for by employers and employees.',
    'NPPA': 'National Pharmaceutical Pricing Authority: the government body that sets ceiling prices for essential medicines.',
    'PCD': 'Propaganda cum distribution: a franchise in which a local seller markets a maker\u2019s brands in one area.',
    'NCISM': 'National Commission for Indian System of Medicine: regulates Ayurveda, Unani, Siddha and Sowa-Rigpa education and doctors.'
  };
  var keys = Object.keys(G).sort(function (a, b) { return b.length - a.length; });
  /* a space may have become a no-break space, and a hyphen a no-break hyphen, in part 1 */
  var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[ \\u00a0]').replace(/-/g, '[-\\u2011]'); };
  var norm = function (s) { return s.replace(/\u00a0/g, ' ').replace(/\u2011/g, '-'); };
  var re = new RegExp('(^|[^A-Za-z0-9])(' + keys.map(esc).join('|') + ')(s?)(?![A-Za-z0-9])', 'g');
  var SKIP = 'button, code, pre, script, style, svg, nav, header, .gl, .crumbs, .toc, .toc-rail, .refs, #sources, .kicker, .pk, .mk, .cite, label, select, option, textarea, input, [aria-hidden="true"]';
  /* one keyboard stop for each term, on its first use in ordinary text */
  var QUIET = 'a, summary, h1, h2, h3, h4, th, details:not([open])';
  var seen = {};
  var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: function (n) {
      if (!n.nodeValue || n.nodeValue.length < 2) return NodeFilter.FILTER_REJECT;
      var p = n.parentElement;
      if (!p || p.closest(SKIP)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  var nodes = [], n;
  while ((n = walker.nextNode())) nodes.push(n);
  nodes.forEach(function (node) {
    var text = node.nodeValue, m, at = 0, frag = null, parent = node.parentElement;
    re.lastIndex = 0;
    while ((m = re.exec(text))) {
      var key = norm(m[2]), start = m.index + m[1].length, end = start + m[2].length + m[3].length;
      if (!frag) frag = document.createDocumentFragment();
      if (start > at) frag.appendChild(document.createTextNode(text.slice(at, start)));
      var t = document.createElement('x-term');
      t.setAttribute('data-tip', G[key]);
      t.setAttribute('data-term', key);
      t.textContent = text.slice(start, end);
      if (!seen[key] && !parent.closest(QUIET)) {
        seen[key] = true;
        t.tabIndex = 0;
        t.setAttribute('aria-describedby', 'gl-tip');
      }
      frag.appendChild(t);
      at = end; re.lastIndex = end;
    }
    if (!frag) return;
    if (at < text.length) frag.appendChild(document.createTextNode(text.slice(at)));
    /* inside a flex or grid box, keep the text together as one item */
    if (/flex|grid/.test(getComputedStyle(parent).display)) {
      var w = document.createElement('x-text'); w.appendChild(frag); frag = w;
    }
    parent.replaceChild(frag, node);
  });

  if (!document.querySelector('[data-tip]')) return;
  var css = document.createElement('style');
  css.textContent =
    '[data-tip]{text-decoration:underline dotted;text-decoration-thickness:1px;text-underline-offset:3px;cursor:help;border-radius:2px}' +
    '@media print{[data-tip]{text-decoration:none}}' +
    '[data-tip]:focus-visible{outline:2px solid var(--rx,var(--blue,#0a5bd3));outline-offset:2px}' +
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
    var b = document.createElement('b'); b.textContent = el.getAttribute('data-term') || el.textContent;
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
  document.addEventListener('mouseover', function (e) { if (byTouch()) return; var g = e.target.closest && e.target.closest('[data-tip]'); if (g) show(g); });
  document.addEventListener('mouseout', function (e) { if (byTouch()) return; var g = e.target.closest && e.target.closest('[data-tip]'); if (g && !g.contains(e.relatedTarget)) hide(); });
  document.addEventListener('focusin', function (e) { if (e.target.hasAttribute && e.target.hasAttribute('data-tip')) show(e.target); });
  document.addEventListener('focusout', function (e) { if (e.target.hasAttribute && e.target.hasAttribute('data-tip')) hide(); });
  document.addEventListener('click', function (e) {
    var g = e.target.closest && e.target.closest('[data-tip]');
    /* a tap fires mouseover just before click: only a second tap closes it */
    if (g && g.closest('a, summary')) return; /* the link or the fold does its own job */
    if (g) { if (cur === g && Date.now() - shownAt > 450) hide(); else show(g); } else if (cur) hide();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
  window.addEventListener('scroll', function () {
    if (!cur) return;
    /* the page scrolls a keyboard stop into view: keep its note with it while it is on screen */
    var r = cur.getBoundingClientRect();
    if (document.activeElement === cur && !byTouch() && r.bottom > 0 && r.top < window.innerHeight) show(cur); else hide();
  }, { passive: true });
})();
