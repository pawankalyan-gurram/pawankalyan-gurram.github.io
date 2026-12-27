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
    'Allopathy': 'Modern, conventional medicine, as practised by most doctors. The word is common in India.',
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
    'NCISM': 'National Commission for Indian System of Medicine: regulates Ayurveda, Unani, Siddha and Sowa-Rigpa education and doctors.',
    "biologic": "A medicine made by living cells, such as insulin or an antibody. It is large and usually given by injection.",
    "biosimilar": "A medicine shown by tests to be highly similar to a biologic whose patent has ended. India calls it a similar biologic.",
    "bulk drug": "The active ingredient of a medicine, before it is made into a tablet, syrup or injection. Also called the API.",
    "active ingredient": "The part of a medicine that does the treating. The rest of the tablet is filler.",
    "excipient": "An ingredient that does not treat: starch, binder, coating, colour or solvent.",
    "finished medicine": "The product a patient uses: a packed tablet, capsule, syrup or injection.",
    "key starting material": "The first main chemical from which the active ingredient of a medicine is made.",
    "6-APA": "6-aminopenicillanic acid: the core from which amoxicillin and similar antibiotics are made. It is itself made from penicillin G.",
    "penicillin G": "The original penicillin, grown by a mould. Many common antibiotics are made from it.",
    "FDA": "Food and Drug Administration: the United States regulator for medicines, medical devices and food.",
    "NHS": "National Health Service: the United Kingdom\u2019s publicly funded health service.",
    "GDP": "Gross domestic product: the value of everything a country produces in a year.",
    "HIV": "Human immunodeficiency virus: the virus that causes AIDS if it is not treated.",
    "NAMASTE": "India\u2019s official list of coded names for Ayurveda, Siddha and Unani diagnoses.",
    "C-DAC": "Centre for Development of Advanced Computing: a government research body for computing.",
    "INDIAB": "A large national survey of diabetes and related conditions by the Indian Council of Medical Research.",
    "ERP": "Enterprise resource planning: software that runs a business\u2019s stock, billing and accounts.",
    "B2B": "Business to business: selling to other businesses, not to the public.",
    "NPCI": "National Payments Corporation of India: the body that runs UPI.",
    "NITI Aayog": "The Government of India\u2019s policy think tank.",
    "ORS": "Oral rehydration salts: a mix of salts and sugar in water that treats dehydration.",
    "DLT": "The telecom operators\u2019 register of businesses and their approved message texts in India.",
    "TSH": "Thyroid-stimulating hormone: a blood test that shows how the thyroid is working.",
    "MTP Act": "Medical Termination of Pregnancy Act: the law on when a pregnancy may be ended.",
    "PC-PNDT": "The law that bans telling anyone the sex of a baby before birth.",
    "NDPS": "Narcotic Drugs and Psychotropic Substances: the Act that controls strong opioids and similar medicines.",
    "ESIC": "Employees\u2019 State Insurance Corporation: runs health cover and hospitals for insured workers.",
    "TRAI": "Telecom Regulatory Authority of India.",
    "FIR": "First information report: the police record that opens a criminal case.",
    "SDK": "Software development kit: tools a company gives so that other apps can work with its product.",
    "CRISPR": "A tool that cuts and edits genes at a chosen place.",
    "CAR-T": "A cancer treatment: the patient\u2019s own immune cells are changed in a laboratory to attack the cancer, then given back.",
    "PRIP": "A government scheme that funds research and innovation in medicines and medical devices.",
    "HITECH Act": "The 2009 United States law that paid doctors and hospitals to move to electronic records.",
    "COPD": "Chronic obstructive pulmonary disease: lung damage that makes breathing hard, often from smoke.",
    "PCOS": "Polycystic ovary syndrome: a common hormone condition in women.",
    "HPV": "Human papillomavirus: the virus behind most cervical cancer.",
    "NGO": "Non-governmental organisation: usually a charity.",
    "OECD": "Organisation for Economic Co-operation and Development: a group of mostly richer countries that publishes comparable data.",
    "QALY": "Quality-adjusted life year: one year of life in full health, used to compare the value of treatments.",
    "PACS": "Picture archiving and communication system: software that stores scans and X-rays.",
    "HSN": "The code that sets which tax rate a product carries.",
    "ECHS": "Ex-Servicemen Contributory Health Scheme: health cover for retired armed forces members and their families.",
    "MSMED Act": "The Micro, Small and Medium Enterprises Development Act, 2006. Among other things, it sets how soon small suppliers must be paid.",
    "IQVIA": "A company that collects and sells data on medicines and health."
  };
  var keys = Object.keys(G).sort(function (a, b) { return b.length - a.length; });
  /* a space may have become a no-break space, and a hyphen a no-break hyphen, in part 1 */
  var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[ \\u00a0]').replace(/-/g, '[-\\u2011]'); };
  var norm = function (s) { return s.replace(/\u00a0/g, ' ').replace(/\u2011/g, '-'); };
  var re = new RegExp('(^|[^A-Za-z0-9])(' + keys.map(esc).join('|') + ')(s?)(?![A-Za-z0-9])', 'g');
  var SKIP = 'button, code, pre, script, style, svg, nav, header, .gl, .crumbs, .toc, .toc-rail, .refs, #sources, .kicker, .pk, .mk, .cite, label, select, option, textarea, input, [aria-hidden="true"]';
  /* one keyboard stop for each term, on its first use in ordinary text */
  var QUIET = 'a, summary, h1, h2, h3, h4, th, details:not([open])';
  var seen = {}, ONCE = { 'Allopathy': 1 }, shown = {}; /* ONCE: a common word, explained on its first use only */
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
      if (ONCE[key]) { if (shown[key] || parent.closest('h1, h2, h3, h4, a')) { re.lastIndex = end; continue; } shown[key] = 1; }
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

  /* ---------- 2b. where a number comes from: hover any sourced number, or its [n], to see the source and date ---------- */
  (function () {
    var li = {}, list = document.querySelectorAll('li[id^="ref-"]');
    list.forEach(function (x) {
      var b = (x.querySelector('.ref-body') || x).cloneNode(true);
      b.querySelectorAll('a').forEach(function (k) { k.remove(); });
      var t = b.textContent.replace(/\s+/g, ' ').trim();
      if (!/\b(19|20)\d\d\b/.test(t)) t += ' The page shows no date; read for this site in 2026.';
      li[x.id.slice(4)] = t;
    });
    var clip = function (t, n) { return t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n)) + '\u2026'; };
    var note = function (ids, own) {
      ids = ids.filter(function (x, i) { return li[x] && ids.indexOf(x) === i; });
      if (!ids.length) return '';
      var n = ids.length > 1 ? 210 : 400;
      return (own ? 'Worked out by us from: ' : 'Source: ') + ids.slice(0, 3).map(function (x) { return clip(li[x], n); }).join(' Also: ');
    };
    var idOf = function (c) { return (c.getAttribute('href') || '').replace('#ref-', ''); };
    var cites = function (el) { return Array.prototype.map.call(el.querySelectorAll('a.cite'), idOf); };
    var OWN = 'A 1Heath price, plan or estimate, December 2026, not an outside statistic. The working is on this page.';
    var ONE = '(?:US)?[\u20b9$\u00a3\u20ac]?\\s?\\d[\\d,]*(?:\\.\\d+)?';
    var UNIT = '(?:\\s?%|\\s(?:lakh|crore|thousand|million|billion|trillion)(?:\\s(?:lakh|crore))?)';
    var NUM = new RegExp('\u2212?(?:US)?[\u20b9$\u00a3\u20ac]?\\d[\\d,]*(?:\\.\\d+)?' + UNIT + '?(?:\\s?(?:(?:to|in|of)(?!\\s?(?:19|20)\\d\\d(?!,?\\d))|out of|\u2013|\u2011|-)\\s?' + ONE + UNIT + '?)?\\+?', 'g');
    var MONTH = /^\s*(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/;
    var NOT = /(?:Sections?|Schedule|Rules?|Articles?|Forms?|Class|Figure|Table|Phase|Step|Regulation|Clause|Part|Chapter|Page|Type|Tier|tier|Level|Stage|Windows|Android|iPhone|Watch|version|v|January|February|March|April|May|June|July|August|September|October|November|December|NFHS|ISO|ICD|HL7|No\.|G\.S\.R\.)[\s\u00a0\u2011-]*\(?$/;
    var LAW = /\b(?:sections?|clauses?|paragraphs?|paras?|rules?|articles?|forms?|regulations?|schedules?|chapters?|items?|question no\.?|page|pages|aged|ages?|Setu|version)[\s\u00a0]+(?:[\d(][\dA-Za-z().]*(?:,\s?|\s(?:and|to|or)\s|\s?\u2013\s?))*\(?$/i;
    var good = function (m, before, after, cell) {
      var t = m.replace(/[\s,]+$/, '');
      if (/^\d{5,}/.test(t) || /^1800\b/.test(t) || /(?:\b1800[\d\s\u00a0-]*|phone[\s\u00a0]|[Cc]all[\s\u00a0]|[Hh]elpline[\s\u00a0]|[Dd]ial[\s\u00a0]|\d:|f\u0113nix[\s\u00a0])$/.test(before)) return false;
      if (/^(?:108|112|102|104|155255|14555|14416|14567|14477)$/.test(t) && (/\b(?:on|or|dial|call|is|to|the|and|keep|runs|helpline,)[\s\u00a0]$|\d{3},?[\s\u00a0]$/i.test(before) || /^,?[\s\u00a0](?:or[\s\u00a0])?\d{3}\b/.test(after))) return false;
      if (LAW.test(before.slice(-120))) return false;
      if (/^(?:19|20)\d\d(?:\s?(?:[\u2013\u2011-]|to)\s?(?:\d\d){1,2})?$/.test(t)) return false;
      if (MONTH.test(after) || NOT.test(before) || /[A-Za-z0-9\/.\u2011-]$/.test(before) && !/[\s(]$/.test(before)) return false;
      if (/^[A-Za-z]/.test(after) || /^[\/:]\d/.test(after)) return false;
      if (cell) return true;
      if (/[\u20b9$\u00a3\u20ac%,.]|lakh|crore|illion|thousand|\d\s(?:in|of|out of)\s\d/.test(t)) return true;
      return /^\d{2,}/.test(t) && /^[\s\u00a0][A-Za-z]/.test(after);
    };
    var BAD = 'button, code, pre, script, style, svg, nav, .gl, x-num, .cite, .refs, #sources, select, option, textarea, input, .calc, [data-tip]:not(x-term)';
    var wrap = function (node, spans) {
      var t = node.nodeValue, f = document.createDocumentFragment(), at = 0;
      spans.forEach(function (x) {
        if (x[0] > at) f.appendChild(document.createTextNode(t.slice(at, x[0])));
        var e = document.createElement('x-num'); e.setAttribute('data-tip', x[2]); e.textContent = t.slice(x[0], x[1]);
        f.appendChild(e); at = x[1];
      });
      if (at < t.length) f.appendChild(document.createTextNode(t.slice(at)));
      var par = node.parentElement;
      if (/flex|grid/.test(getComputedStyle(par).display)) { var w = document.createElement('x-text'); w.appendChild(f); f = w; }
      par.replaceChild(f, node);
    };
    var texts = function (el) {
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n, out = [];
      while ((n = w.nextNode())) out.push(n);
      return out;
    };
    /* every number in an element, with one note */
    var all = function (el, tip, cell) {
      if (!tip) return;
      texts(el).forEach(function (n) {
        if (!n.parentElement || n.parentElement.closest(BAD + ', x-term')) return;
        var t = n.nodeValue, m, sp = []; NUM.lastIndex = 0;
        while ((m = NUM.exec(t))) if (good(m[0], t.slice(0, m.index), t.slice(m.index + m[0].length), cell)) sp.push([m.index, m.index + m[0].replace(/[\s,]+$/, '').length, tip]);
        if (sp.length) wrap(n, sp);
      });
    };
    /* 1. sentences: the numbers between the last citation or full stop and the next citation */
    var BLOCK = 'p, li, td, th, figcaption, dd, dt, .t';
    root.querySelectorAll(BLOCK).forEach(function (b) {
      if (b.querySelector(BLOCK) || !b.querySelector('a.cite') || b.closest('.refs, #sources, nav')) return;
      var w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT, null), n, parts = [], pend = [], run = null;
      while ((n = w.nextNode())) {
        var c = n.parentElement.closest('a.cite');
        if (c) { if (!run) { run = { ids: [], p: pend }; parts.push(run); pend = []; } run.ids.push(idOf(c)); continue; }
        if (!/\S/.test(n.nodeValue)) continue;
        run = null;
        if (n.parentElement.closest(BAD + ', x-term')) continue;
        var t = n.nodeValue, cut = 0, re2 = /[.!?;]["\u201d)]?[\s\u00a0]+(?=[A-Z\u20b9\u201c"(\d])/g, m;
        while ((m = re2.exec(t))) if (!/(?:Dr|Mr|Ms|Rs|vs|No|St)\.$/.test(t.slice(0, m.index + 1))) cut = m.index + m[0].length;
        if (cut) { pend = []; }
        pend.push([n, cut]);
      }
      parts.forEach(function (g) {
        var said = g.p.map(function (x) { return x[0].nodeValue.slice(x[1]); }).join(' ');
        var tip = note(g.ids, /our (?:own )?(?:arithmetic|estimate|calculation|assumption|working)/i.test(said));
        if (tip) g.tip = tip;
      });
      var by = [];
      parts.forEach(function (g) { if (g.tip) g.p.forEach(function (x) { by.push([x[0], x[1], g.tip]); }); });
      by.forEach(function (x) {
        var t = x[0].nodeValue, m, sp = []; NUM.lastIndex = x[1];
        while ((m = NUM.exec(t))) if (good(m[0], t.slice(0, m.index), t.slice(m.index + m[0].length), false)) sp.push([m.index, m.index + m[0].replace(/[\s,]+$/, '').length, x[2]]);
        if (sp.length && x[0].parentNode) wrap(x[0], sp);
      });
    });
    /* 2. a headline number whose source sits in the line under it */
    root.querySelectorAll('.fact .n, .stat .n, .n').forEach(function (x) {
      if (x.querySelector('[data-tip]') || x.closest(BAD) || !x.parentElement || !/\d/.test(x.textContent)) return;
      var c = cites(x.parentElement); if (c.length) { var tip = note(c); if (tip) { x.setAttribute('data-tip', tip); } }
    });
    /* 3. bars and charts written as text: the source is in the caption */
    root.querySelectorAll('figure').forEach(function (f) {
      var cap = f.querySelector('figcaption'); if (!cap) return;
      var c = cites(cap); if (!c.length) return;
      var tip = note(c, /our (?:arithmetic|estimate|calculation)/i.test(cap.textContent));
      f.querySelectorAll('.bar small, .bar .val, .bar b').forEach(function (x) { if (!x.querySelector('a.cite')) all(x, tip, true); });
    });
    /* 4. tables: the row's own source, then the column's, then the table's */
    root.querySelectorAll('table').forEach(function (t) {
      var own = t.hasAttribute('data-own'), src = (t.getAttribute('data-src') || '').split(',').filter(Boolean);
      var heads = Array.prototype.map.call(t.querySelectorAll('thead th'), cites);
      t.querySelectorAll('tbody tr').forEach(function (r) {
        var first = r.children[0] ? cites(r.children[0]) : [], row = (r.getAttribute('data-src') || '').split(',').filter(Boolean);
        if (row.length) first = row;
        if (!first.length) { var last = r.children[r.children.length - 1], rc = last ? cites(last) : []; if (rc.length && /source/i.test((last.getAttribute('data-label') || '') + (t.querySelector('thead th:last-child') || last).textContent)) first = rc; }
        Array.prototype.forEach.call(r.children, function (d, i) {
          if (!i || d.querySelector('a.cite')) return;
          var ids = first.length ? first : heads[i] && heads[i].length ? heads[i] : src;
          all(d, ids.length ? note(ids) : own ? OWN : '', true);
        });
      });
    });
    /* 4b. the same exact figure is sourced elsewhere on this page */
    var seen = {}, key = function (x) { return x.replace(/[\s\u00a0]+/g, ' ').trim(); };
    root.querySelectorAll('x-num, .n[data-tip]').forEach(function (x) {
      var k = key(x.textContent), v = x.getAttribute('data-tip');
      if (!/^Source: /.test(v) || !(/\d[.,]\d/.test(k) || /lakh|crore/.test(k))) return;
      seen[k] = seen[k] === undefined || seen[k] === v ? v : '';
    });
    /* 4c. on the health pages, a figure in a passage or card whose source is given beside it */
    var near = /^\/(?:india|world|health|guide|traditional)/.test(location.pathname);
    var passage = function (e) {
      for (var i = 0, k = e; k && k !== root && i < 5; k = k.parentElement, i++) {
        if (k.textContent.length > 1400 || /^(?:SECTION|TABLE|TBODY|UL|OL|ARTICLE|MAIN)$/.test(k.tagName)) return '';
        var c = cites(k); if (c.length) return note(c.slice(0, 2)).replace(/^Source: /, 'Source given with this passage: ');
      }
      return '';
    };
    texts(root).forEach(function (n) {
      var e = n.parentElement, t = n.nodeValue, m, sp = [];
      if (!e || !/\d/.test(t) || e.closest(BAD + ', x-term, h1, h2, h3, h4, aside, a, .axis, .ticks') || e.closest('table[data-own]')) return;
      var b = e.closest(BLOCK), calc = b && /illustrat|for example|imagine|picture|suppose/i.test(b.textContent), pas = null; NUM.lastIndex = 0;
      while ((m = NUM.exec(t))) {
        if (!good(m[0], t.slice(0, m.index), t.slice(m.index + m[0].length), false)) continue;
        var v = seen[key(m[0].replace(/[\s,]+$/, ''))];
        if (!v && near && !calc && !/^\s*\d+%\s*$/.test(t)) { var kk = key(m[0].replace(/[\s,]+$/, '')), hit = /\d[.,]\d|lakh|crore/.test(kk) ? Object.keys(li).filter(function (i) { var z = li[i].indexOf(kk); return z >= 0 && !/[\d.,]/.test(li[i].charAt(z - 1)) && !/^[.,]?\d/.test(li[i].slice(z + kk.length)); }) : [];
          if (hit.length === 1) v = note(hit); else { if (pas === null) pas = passage(e); v = pas; } }
        if (v) sp.push([m.index, m.index + m[0].replace(/[\s,]+$/, '').length, v]);
      }
      if (sp.length) wrap(n, sp);
    });
    /* 5. the [n] itself */
    root.querySelectorAll('a.cite').forEach(function (c) {
      var id = idOf(c); if (!li[id] || c.closest('.refs, #sources')) return;
      c.setAttribute('data-tip', clip(li[id], 420)); c.setAttribute('data-term', 'Source ' + id);
    });
  })();

  if (!document.querySelector('[data-tip]')) return;
  var css = document.createElement('style');
  css.textContent =
    '[data-tip]{text-decoration:underline dotted;text-decoration-thickness:1px;text-underline-offset:3px;cursor:help;border-radius:2px}' +
    'a.cite[data-tip]{text-decoration:none;cursor:pointer}' +
    '@media print{[data-tip]{text-decoration:none}}' +
    '[data-tip]:focus-visible{outline:2px solid var(--rx,var(--blue,#0a5bd3));outline-offset:2px}' +
    '#gl-tip{position:fixed;z-index:1000;max-width:min(360px,calc(100vw - 24px));overflow-wrap:anywhere;padding:10px 14px;border-radius:10px;' +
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
