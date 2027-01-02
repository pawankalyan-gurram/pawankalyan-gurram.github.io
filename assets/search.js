/* Site search for pawankalyan.dev: section-level results, synonyms, prefix and typo matching.
   Opens with the Search button, "/" or Ctrl/Cmd+K. The index loads only when search is first opened. */
(function () {
  'use strict';
  var INDEX_URL = '/assets/search-index.json?v=1215h3';
  var docs = null, loading = null, df = {}, N = 0, avgLen = {};

  /* Words investors and doctors use, mapped to the words the site uses. Each group is searched together. */
  var GROUPS = [
    ['business model', 'revenue model', 'monetisation', 'monetization', 'how you make money', 'make money', 'making money', 'how it earns', 'earn', 'earns', 'revenue', 'income', 'who pays', 'pricing', 'price', 'prices', 'cost', 'fees', 'fee', 'membership', 'subscription'],
    ['unit economics', 'per doctor', 'per active doctor', 'margin', 'margins', 'contribution', 'ltv', 'cac', 'payback', 'profit', 'profitability', 'break even', 'breakeven'],
    ['competitors', 'competition', 'competitor', 'rivals', 'alternatives', 'compare', 'comparison', 'eka', 'eka care', 'healthplix', 'practo', 'mocdoc', 'marg', 'versus', 'vs'],
    ['pcd', 'pcd pharma', 'franchise', 'pharma franchise', 'small pharma', 'small makers', 'mid-size makers', 'medium pharma', 'msme pharma', 'pharma companies', 'how many pharma companies', 'pharma market size', 'ipm', 'mat', 'trade generics'],
    ['moat', 'defensibility', 'differentiation', 'different', 'why win', 'advantage', 'unique', 'usp'],
    ['market size', 'market', 'tam', 'sam', 'som', 'opportunity', 'how many doctors', 'clinics in india'],
    ['funding', 'raise', 'raising', 'investment', 'investor', 'investors', 'round', 'valuation', 'ask', 'use of funds', 'seed'],
    ['team', 'founder', 'hiring', 'hire', 'people', 'who is building', 'cofounder', 'co-founder'],
    ['traction', 'progress', 'status', 'where we stand', 'built so far', 'prototype', 'demo', 'working'],
    ['roadmap', 'plan', 'timeline', 'milestones', 'next six months', 'six months', 'phases', 'vision', 'future'],
    ['go to market', 'gtm', 'sales', 'distribution', 'pilot', 'first customers', 'launch', 'rollout', 'adoption'],
    ['risk', 'risks', 'what could go wrong', 'failure', 'weakness', 'weaknesses', 'challenges', 'critics'],
    ['regulation', 'regulatory', 'law', 'legal', 'compliance', 'approval', 'approvals', 'licence', 'license', 'cdsco', 'medical device', 'nmc', 'clearance', 'clearances'],
    ['privacy', 'data protection', 'dpdp', 'security', 'consent', 'encryption', 'data governance', 'hipaa', 'cert-in'],
    ['abha', 'abdm', 'health id', 'health account', 'ayushman bharat digital mission', 'nha', 'national health authority'],
    ['ehr', 'emr', 'electronic health record', 'electronic medical record', 'records', 'record', 'health record', 'medical records', 'history'],
    ['standards', 'fhir', 'snomed', 'loinc', 'icd', 'dicom', 'hl7', 'interoperability', 'openemr', 'openehr'],
    ['scribe', 'ai scribe', 'ambient', 'transcription', 'dictation', 'voice', 'speech', 'speech to text', 'asr', 'listens', 'note', 'notes'],
    ['ai', 'artificial intelligence', 'llm', 'model', 'models', 'gemma', 'medgemma', 'sarvam', 'saaras', 'machine learning', 'hallucination'],
    ['safety', 'safety checks', 'checks', 'errors', 'error', 'allergy', 'allergies', 'interaction', 'interactions', 'dose', 'verification', 'verify'],
    ['pharmacy', 'chemist', 'medical store', 'medical shop', 'dispensing', 'dispense', 'counter', 'pharmacist'],
    ['stock', 'inventory', 'expiry', 'reorder', 'batches'],
    ['stockist', 'stockists', 'distributor', 'distributors', 'wholesaler', 'wholesale', 'supply', 'supply chain', 'medicine supply', 'b2b', 'ordering', 'orders'],
    ['makers', 'manufacturers', 'pharma companies', 'pharma', 'small makers', 'msme'],
    ['credit', 'credit card', 'trade credit', 'payment terms', 'loan', 'bank', 'banks', 'cash on delivery', 'cod'],
    ['payments', 'payment', 'upi', 'qr', 'mdr', 'billing', 'bill', 'bills', 'gst', 'invoice'],
    ['whatsapp', 'messages', 'sms', 'reminders', 'notifications'],
    ['devices', 'device', 'wearable', 'wearables', 'glucose', 'cgm', 'libre', 'blood pressure', 'bp monitor', 'smartwatch', 'health connect', 'integrations', 'integration', 'api', 'apis'],
    ['labs', 'lab', 'laboratory', 'diagnostics', 'tests', 'pathology', 'reports'],
    ['ayurveda', 'ayush', 'homeopathy', 'homoeopathy', 'unani', 'siddha', 'traditional medicine', 'herbal', 'systems of medicine'],
    ['languages', 'language', 'telugu', 'hindi', 'tamil', 'indian languages', 'code mixed', 'multilingual', 'english'],
    ['insurance', 'pmjay', 'pm-jay', 'ayushman', 'ayushman card', 'health insurance', 'claims', 'nhcx', 'cashless'],
    ['offline', 'internet', 'connectivity', 'network', 'online only'],
    ['phone', 'phones', 'tablet', 'ipad', 'android', 'iphone', 'web app', 'hardware', 'device tiers', 'platforms'],
    ['doctors', 'doctor', 'physician', 'physicians', 'gp', 'clinician', 'clinicians'],
    ['patients', 'patient', 'family', 'families'],
    ['hospital', 'hospitals', 'his', 'hmis', 'corporate hospitals', 'nursing home', 'nursing homes', 'hospital management', 'hospital administration', 'healthcare management', 'hospital software', 'hims', 'ehospital', 'e-hospital', 'karexpert', 'suvarna', 'akhil', 'lifeline', 'insta'],
    ['occupancy', 'arpob', 'alos', 'length of stay', 'bed occupancy', 'payer mix', 'hospital revenue', 'hospital margins', 'apollo', 'max healthcare', 'kims', 'narayana', 'aravind', 'fortis'],
    ['nabh', 'accreditation', 'nqas', 'jci', 'quality', 'tpa', 'pre-authorisation', 'preauthorisation', 'discharge', 'nurse attrition', 'nurses'],
    ['ai costs', 'cost per visit', 'running costs', 'cloud', 'server', 'infrastructure', 'architecture'],
    ['blood', 'blood bank', 'eraktkosh', 'transfusion'],
    ['mortality', 'deaths', 'die', 'causes of death', 'disease burden'],
    ['out of pocket', 'oop', 'health spending', 'expenditure', 'national health accounts'],
    ['medical tourism', 'foreign patients', 'medical visa'],
    ['contact', 'email', 'reach', 'get in touch', 'demo request'],
    ['take rate', 'take', 'gmv', 'order fee', 'order fees', 'platform fee', 'maker fee', 'per order'],
    ['burn', 'burn rate', 'runway', 'cash', 'spend', 'spending', 'budget', 'capital', 'costs to build', 'how much money', 'how much do you need'],
    ['kickback', 'kickbacks', 'bribe', 'bribes', 'commission', 'commissions', 'referral fee', 'conflict of interest', 'firewall', 'ucpmp', 'inducement', 'gifts', 'ethics'],
    ['e-sushrut', 'esushrut', 'sushrut', 'government software', 'c-dac', 'cdac'],
    ['launch price', 'standard price', 'list price', 'discount', 'trial', 'free trial', 'free months', 'trial period', 'server', 'servers', 'server cost', 'salaries', 'salary', 'recurring costs', 'monthly costs', 'app store', 'play store', '999', '499'],
    ['validation', 'clinical validation', 'evidence', 'accuracy', 'accurate', 'tested', 'testing', 'trial', 'proof']
  ];
  /* The best page for each intent, lifted to the top when the intent is asked. */
  var PINS = {
    'business model': ['/1heath-business.html', '/1heath-revenue.html'], 'unit economics': ['/1heath-business.html', '/1heath-revenue.html'],
    'competitors': ['/1heath-compare.html', '/1heath-competition.html'], 'moat': ['/1heath-compare.html', '/1heath-competition.html'],
    'market size': ['/1heath-clinic-economics.html'], 'funding': ['/1heath-finance.html', '/1heath-investor-faq.html'],
    'team': ['/1heath-investor-faq.html', '/#building-h'], 'traction': ['/1heath.html'], 'roadmap': ['/1heath-roadmap.html', '/1heath-vision.html'],
    'go to market': ['/1heath-go-to-market.html', '/1heath-pilot.html'], 'risk': ['/1heath-investor-faq.html', '/1heath-competition.html'],
    'regulation': ['/1heath-legal.html', '/1heath-simple-compliance.html'], 'privacy': ['/1heath-data-governance.html', '/1heath-security-privacy.html'],
    'abha': ['/1heath-abdm.html', '/guide-abha.html', '/1heath-patient-identity.html'], 'ehr': ['/1heath-ehr-standards.html', '/1heath-ehr-market.html'],
    'standards': ['/1heath-ehr-standards.html', '/1heath-interoperability.html'], 'scribe': ['/1heath-doctor-app.html', '/1heath-models-data.html'],
    'ai': ['/1heath-models-data.html', '/1heath-ai-costs.html'], 'safety': ['/1heath-clinical-validation.html', '/1heath-clinical-governance.html'],
    'pharmacy': ['/1heath-pharmacy-app.html', '/1heath-pharmacy-money.html'], 'stock': ['/1heath-pharmacy-app.html', '/1heath-supply.html'],
    'stockist': ['/1heath-supply.html', '/1heath-transaction-model.html'], 'makers': ['/1heath-small-pharma.html'], 'credit': ['/1heath-clinic-credit.html'],
    'payments': ['/1heath-integrations.html', '/1heath-supply.html'], 'whatsapp': ['/1heath-integrations.html', '/1heath-health-app.html'],
    'devices': ['/1heath-integrations.html'], 'labs': ['/1heath-labs.html'], 'ayurveda': ['/1heath-medicine-systems.html', '/traditional-medicine.html'],
    'insurance': ['/guide-ayushman-card.html', '/india-health-insurance.html'], 'offline': ['/1heath-architecture.html', '/1heath-platforms.html'],
    'phone': ['/1heath-platforms.html', '/1heath-devices.html'], 'ai costs': ['/1heath-ai-costs.html'], 'blood': ['/guide-blood-bank.html'],
    'medical tourism': ['/india-medical-tourism.html'], 'out of pocket': ['/world-paying-for-care.html', '/india-health-insurance.html'],
    'mortality': ['/india-diseases.html', '/india-health.html'], 'hospital': ['/india-hospital-management.html', '/india-hospitals-labs.html', '/1heath-beyond-clinics.html'],
    'occupancy': ['/india-hospital-management.html'], 'nabh': ['/india-hospital-management.html', '/1heath-beyond-clinics.html'],
    'contact': ['/#contact'], 'take rate': ['/1heath-business.html', '/1heath-transaction-model.html'],
    'burn': ['/1heath-finance.html', '/1heath-business.html'], 'kickback': ['/1heath-business.html', '/1heath-legal.html'],
    'e-sushrut': ['/1heath-compare.html'], 'validation': ['/1heath-clinical-validation.html', '/1heath-pilot.html'],
    'launch price': ['/1heath-pricing.html', '/1heath-business.html'],
    'pcd': ['/1heath-small-pharma.html'], 'phr': ['/1heath-health-app.html', '/1heath-abdm.html'], 'patient app': ['/1heath-health-app.html'], 'health app': ['/1heath-health-app.html'], 'personal health record': ['/1heath-health-app.html'], 'pharma companies': ['/1heath-small-pharma.html', '/india-pharma-industry.html'],
    'msme': ['/1heath-small-pharma.html'], 'pharma market': ['/1heath-small-pharma.html', '/india-pharma-industry.html']
  };
  var SYN = {};
  GROUPS.forEach(function (g) {
    g.forEach(function (w) { (SYN[w] = SYN[w] || []).push(g); });
  });

  var STOP = {the:1,a:1,an:1,and:1,or:1,of:1,to:1,in:1,on:1,for:1,is:1,are:1,it:1,its:1,be:1,by:1,with:1,at:1,as:1,how:1,what:1,why:1,does:1,do:1,can:1,you:1,your:1,we:1,our:1,this:1,that:1,from:1,will:1,i:1,me:1,my:1,about:1,there:1,which:1,who:1,when:1,'1heath':1};

  function norm(s) { return s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/₹/g, ' ').replace(/[^a-z0-9.\-\s]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function stem(w) {
    if (w.length > 5 && /ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (w.length > 5 && /ing$/.test(w)) return w.slice(0, -3);
    if (w.length > 4 && /ed$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
    return w;
  }
  function tokens(s) {
    return norm(s).split(' ').map(function (w) { return w.replace(/^[.\-]+|[.\-]+$/g, ''); })
      .filter(function (w) { return w && !STOP[w]; }).map(stem);
  }

  var FIELDS = { t: 3, h: 5, d: 2, x: 1 };
  function prepare(raw) {
    docs = raw;
    N = docs.length;
    var lenSum = { t: 0, h: 0, d: 0, x: 0 };
    docs.forEach(function (d) {
      d._tf = {};
      d._len = {};
      Object.keys(FIELDS).forEach(function (f) {
        var tk = tokens(d[f] || '');
        d._len[f] = tk.length; lenSum[f] += tk.length;
        var tf = {};
        tk.forEach(function (w) { tf[w] = (tf[w] || 0) + 1; });
        d._tf[f] = tf;
      });
      var seen = {};
      Object.keys(FIELDS).forEach(function (f) { Object.keys(d._tf[f]).forEach(function (w) { seen[w] = 1; }); });
      Object.keys(seen).forEach(function (w) { df[w] = (df[w] || 0) + 1; });
      d._text = norm((d.h || '') + ' ' + (d.t || '') + ' ' + (d.d || '') + ' ' + (d.x || ''));
    });
    Object.keys(FIELDS).forEach(function (f) { avgLen[f] = lenSum[f] / N || 1; });
  }
  var VOCAB = null;
  function vocab() { if (!VOCAB) VOCAB = Object.keys(df); return VOCAB; }

  function edit1(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    var i = 0, j = 0, e = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++e > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
    }
    return e + (a.length - i) + (b.length - j) <= 1;
  }

  /* Expand the query: phrases from the synonym groups, then each word with prefixes and near-misses. */
  function expand(q) {
    var nq = norm(q), terms = [], used = {}, groupsHit = [];
    var phrases = Object.keys(SYN).sort(function (a, b) { return b.length - a.length; });
    phrases.forEach(function (p) {
      if (p.indexOf(' ') > 0 && (' ' + nq + ' ').indexOf(' ' + p + ' ') >= 0) {
        SYN[p].forEach(function (g) { if (groupsHit.indexOf(g) < 0) groupsHit.push(g); });
        p.split(' ').forEach(function (w) { used[stem(w)] = 1; });
      }
    });
    var words = tokens(q);
    var concepts = [];
    words.forEach(function (w, idx) {
      var alts = {}; alts[w] = 1;
      var raw = norm(q).split(' ').filter(function (x) { return x && !STOP[x]; });
      if (used[w]) return;
      (SYN[raw[idx]] || SYN[w] || []).forEach(function (g) { if (groupsHit.indexOf(g) < 0) groupsHit.push(g); });
      var last = idx === words.length - 1;
      var v = vocab();
      if (!df[w] || last) {
        for (var k = 0; k < v.length; k++) {
          var t = v[k];
          if (t === w) continue;
          if ((last || !df[w]) && w.length >= 3 && t.indexOf(w) === 0 && t.length - w.length <= 8) alts[t] = 0.6;
          else if (!df[w] && w.length >= 5 && edit1(w, t)) alts[t] = 0.7;
        }
      }
      concepts.push({ w: w, alts: alts });
    });
    groupsHit.forEach(function (g) {
      var alts = {};
      g.forEach(function (p) { tokens(p).forEach(function (t) { alts[t] = Math.max(alts[t] || 0, 0.55); }); });
      concepts.push({ w: g[0], alts: alts, syn: true });
    });
    concepts.pins = [];
    groupsHit.forEach(function (g) { (PINS[g[0]] || []).forEach(function (u) { concepts.pins.push(u); }); });
    return concepts;
  }

  function score(d, concepts, phrase) {
    var s = 0, matched = 0, k1 = 1.2, b = 0.75;
    concepts.forEach(function (c) {
      var best = 0;
      Object.keys(c.alts).forEach(function (t) {
        var idf = Math.log(1 + (N - (df[t] || 0) + 0.5) / ((df[t] || 0) + 0.5));
        var cs = 0;
        Object.keys(FIELDS).forEach(function (f) {
          var tf = d._tf[f][t]; if (!tf) return;
          var norm_ = tf * (k1 + 1) / (tf + k1 * (1 - b + b * d._len[f] / avgLen[f]));
          cs += FIELDS[f] * norm_;
        });
        cs *= idf * c.alts[t];
        if (cs > best) best = cs;
      });
      if (best > 0 && !c.syn) matched++;
      s += c.syn ? best * 0.8 : best;
    });
    var plain = concepts.filter(function (c) { return !c.syn; }).length;
    if (plain > 1) s *= 0.5 + 0.5 * (matched / plain);
    if (plain && matched === 0 && !concepts.some(function (c) { return c.syn; })) return 0;
    if (phrase && phrase.length > 4 && d._text.indexOf(phrase) >= 0) s *= 1.6;
    if (d.k === 'p') s *= 1.15;
    if (concepts.pins && concepts.pins.length) { var base = d.u.split('#')[0]; var pi = concepts.pins.indexOf(base); if (pi >= 0) s = s * (pi === 0 ? 2.4 : 1.9) + 1; }
    return s;
  }

  function search(q) {
    var concepts = expand(q);
    if (!concepts.length) return [];
    var phrase = norm(q);
    var res = [];
    docs.forEach(function (d) { var s = score(d, concepts, phrase); if (s > 0) res.push({ d: d, s: s }); });
    res.sort(function (a, b) { return b.s - a.s; });
    // keep at most 3 results per page, best first
    var perPage = {}, out = [];
    for (var i = 0; i < res.length && out.length < 30; i++) {
      var page = res[i].d.u.split('#')[0];
      perPage[page] = (perPage[page] || 0) + 1;
      if (perPage[page] <= 3) out.push(res[i]);
    }
    out.terms = [];
    concepts.forEach(function (c) { Object.keys(c.alts).forEach(function (t) { if (t.length > 2 && out.terms.indexOf(t) < 0) out.terms.push(t); }); });
    return out;
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function snippet(text, terms) {
    var low = text.toLowerCase(), pos = -1;
    for (var i = 0; i < terms.length; i++) { var p = low.indexOf(terms[i]); if (p >= 0 && (pos < 0 || p < pos)) pos = p; }
    var start = Math.max(0, pos - 60);
    var s = (start > 0 ? '…' : '') + text.slice(start, start + 200) + (text.length > start + 200 ? '…' : '');
    var out = esc(s);
    terms.slice(0, 12).sort(function (a, b) { return b.length - a.length; }).forEach(function (t) {
      if (t.length < 3) return;
      out = out.replace(new RegExp('\\b(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[a-z]*)', 'gi'), '<mark>$1</mark>');
    });
    return out;
  }

  /* ---------- UI ---------- */
  var CSS = '.srch-btn{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 12px;border:1px solid var(--line,#dadce0);border-radius:999px;background:var(--bg,#fff);color:var(--muted,#5f6368);font:inherit;font-size:14px;cursor:pointer;margin-right:8px}' +
    '.srch-btn:hover{border-color:var(--blue,#1a73e8);color:var(--ink,#202124)}.srch-btn kbd{font:inherit;font-size:12px;border:1px solid var(--line,#dadce0);border-radius:6px;padding:0 5px;color:var(--faint,#80868b)}' +
    '@media (max-width:720px){.srch-btn .lbl,.srch-btn kbd{display:none}.srch-btn{width:36px;padding:0;justify-content:center}}' +
    '.srch-ov{position:fixed;inset:0;z-index:1000;background:rgba(32,33,36,.45);display:flex;align-items:flex-start;justify-content:center;padding:8vh 16px 16px}' +
    '.srch-box{width:100%;max-width:720px;max-height:80vh;display:flex;flex-direction:column;background:var(--bg,#fff);color:var(--ink,#202124);border-radius:20px;box-shadow:0 12px 40px rgba(0,0,0,.28);overflow:hidden}' +
    '.srch-in{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid var(--line,#dadce0)}' +
    '.srch-in input{flex:1;border:0;outline:0;background:transparent;color:inherit;font:inherit;font-size:18px;padding:6px 0}' +
    '.srch-in button{border:0;background:transparent;color:var(--muted,#5f6368);font:inherit;font-size:13px;cursor:pointer;padding:6px}' +
    '.srch-list{overflow:auto;padding:8px;margin:0;list-style:none}' +
    '.srch-list a{display:block;padding:10px 12px;border-radius:12px;text-decoration:none;color:inherit}' +
    '.srch-list a[aria-selected="true"],.srch-list a:hover{background:var(--blue-soft,#e8f0fe)}' +
    '.srch-list .sp{font-size:12.5px;color:var(--muted,#5f6368);display:block}' +
    '.srch-list .sh{font-weight:600;font-size:15.5px;display:block;margin:2px 0}' +
    '.srch-list .sx{font-size:14px;color:var(--muted,#5f6368);line-height:1.45;display:block}' +
    '.srch-list mark{background:#fde293;color:inherit;border-radius:3px;padding:0 1px}' +
    '.srch-empty{padding:18px;color:var(--muted,#5f6368);font-size:15px;line-height:1.5}.srch-empty button{border:1px solid var(--line,#dadce0);background:transparent;color:var(--blue-ink,#174ea6);border-radius:999px;padding:5px 12px;margin:4px 6px 0 0;font:inherit;font-size:14px;cursor:pointer}' +
    '.srch-foot{border-top:1px solid var(--line,#dadce0);padding:8px 16px;font-size:12.5px;color:var(--faint,#80868b)}' +
    '.srch-hit{background:#fde293;color:inherit;border-radius:3px;transition:background 1.5s}' +
    '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) :is(.srch-list mark,.srch-hit){background:#5c4a00;color:#fff}}:root[data-theme="dark"] :is(.srch-list mark,.srch-hit){background:#5c4a00;color:#fff}';
  var SUGGEST = ['business model', 'how 1Heath compares', 'why it costs less', 'competitors', 'market size', 'safety checks', 'ABHA', 'integrations and devices', 'next six months', 'risks'];

  var ov, input, list, sel = -1, items = [];
  function build() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    ov = document.createElement('div'); ov.className = 'srch-ov'; ov.hidden = true;
    ov.innerHTML = '<div class="srch-box" role="dialog" aria-modal="true" aria-label="Search this site">' +
      '<div class="srch-in"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
      '<input type="search" placeholder="Search this site" aria-label="Search" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="srch-list" aria-autocomplete="list">' +
      '<button type="button" class="srch-x">Esc</button></div>' +
      '<ul class="srch-list" id="srch-list" role="listbox"></ul>' +
      '<div class="srch-foot">↑ ↓ to move · Enter to open · searches every page and section, with related words</div></div>';
    document.body.appendChild(ov);
    input = ov.querySelector('input'); list = ov.querySelector('.srch-list');
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    ov.querySelector('.srch-x').addEventListener('click', close);
    var timer;
    input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(render, 80); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { move(1); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { move(-1); e.preventDefault(); }
      else if (e.key === 'Enter') { var a = items[sel >= 0 ? sel : 0]; if (a) { a.click(); } e.preventDefault(); }
      else if (e.key === 'Escape') { close(); }
      else if (e.key === 'Tab') { e.preventDefault(); }
    });
  }
  function move(k) {
    if (!items.length) return;
    sel = (sel + k + items.length) % items.length;
    items.forEach(function (a, i) { a.setAttribute('aria-selected', i === sel ? 'true' : 'false'); });
    items[sel].scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', items[sel].id);
  }
  function empty(msg) {
    list.innerHTML = '<li class="srch-empty">' + msg + '<div>' + SUGGEST.map(function (s) { return '<button type="button">' + esc(s) + '</button>'; }).join('') + '</div></li>';
    list.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { input.value = b.textContent; render(); input.focus(); }); });
    items = []; sel = -1;
  }
  function render() {
    var q = input.value.trim();
    if (!docs) { empty('Loading the search index…'); return; }
    if (q.length < 2) { empty('Try one of these, or type any word: a price, a law, a disease, a competitor.'); return; }
    var res = search(q);
    if (!res.length) { empty('No match for <b>' + esc(q) + '</b>. Try a shorter or different word.'); return; }
    var terms = res.terms;
    list.innerHTML = res.map(function (r, i) {
      var d = r.d, href = d.u + (d.u.indexOf('#') > 0 ? '' : '') ;
      var sep = href.indexOf('#'), withQ = (sep > 0 ? href.slice(0, sep) : href) + (href.indexOf('?') > 0 ? '&' : '?') + 'q=' + encodeURIComponent(q) + (sep > 0 ? href.slice(sep) : '');
      var path = d.s + ' › ' + d.t;
      return '<li role="presentation"><a role="option" id="srch-o' + i + '" href="' + esc(withQ) + '" aria-selected="false">' +
        '<span class="sp">' + esc(path) + '</span><span class="sh">' + esc(d.h || d.t) + '</span>' +
        '<span class="sx">' + snippet(d.k === 'p' && d.d ? d.d + ' ' + d.x : d.x, terms) + '</span></a></li>';
    }).join('');
    items = Array.prototype.slice.call(list.querySelectorAll('a'));
    sel = -1; move(1);
  }
  function load() {
    if (docs || loading) return loading;
    loading = fetch(INDEX_URL).then(function (r) { return r.json(); }).then(function (raw) { prepare(raw); if (ov && !ov.hidden) render(); })
      .catch(function () { if (list) list.innerHTML = '<li class="srch-empty">Search could not load. Please check your connection and try again.</li>'; loading = null; });
    return loading;
  }
  var lastFocus;
  function open(prefill) {
    if (!ov) build();
    lastFocus = document.activeElement;
    ov.hidden = false; document.documentElement.style.overflow = 'hidden';
    if (typeof prefill === 'string') input.value = prefill;
    input.focus(); input.select();
    load(); render();
  }
  function close() { if (!ov) return; ov.hidden = true; document.documentElement.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); }

  function addButton() {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'srch-btn'; b.setAttribute('aria-label', 'Search this site');
    var mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span class="lbl">Search</span><kbd>' + (mac ? '⌘K' : 'Ctrl K') + '</kbd>';
    b.addEventListener('click', function () { open(); });
    b.addEventListener('mouseenter', load, { once: true });
    var theme = document.getElementById('theme') || document.querySelector('header .theme');
    if (theme && theme.parentNode) theme.parentNode.insertBefore(b, theme);
    else { var h = document.querySelector('header'); if (h) h.appendChild(b); }
    if (!document.getElementById('srch-css-early')) { var st = document.createElement('style'); st.id = 'srch-css-early'; st.textContent = CSS.split('.srch-ov')[0]; document.head.appendChild(st); }
  }

  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) || '';
    var typing = /INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable);
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); open(); }
    else if (e.key === '/' && !typing) { e.preventDefault(); open(); }
  });

  /* On arrival from a search result: highlight the words in the target section. */
  function highlightArrival() {
    var m = location.search.match(/[?&]q=([^&]+)/); if (!m) return;
    var q = decodeURIComponent(m[1].replace(/\+/g, ' '));
    var words = tokens(q).filter(function (w) { return w.length > 2; });
    if (!words.length) return;
    var root = (location.hash && document.getElementById(location.hash.slice(1)));
    root = root ? (root.closest('section') || root.parentElement) : document.querySelector('main');
    if (!root) return;
    var re = new RegExp('\\b(' + words.map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')[a-z]*', 'gi');
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), nodes = [], n, count = 0;
    while ((n = walker.nextNode())) { if (n.parentNode && !/SCRIPT|STYLE|MARK/.test(n.parentNode.nodeName) && re.test(n.nodeValue)) nodes.push(n); re.lastIndex = 0; }
    nodes.slice(0, 40).forEach(function (node) {
      var span = document.createElement('span');
      span.innerHTML = esc(node.nodeValue).replace(re, function (x) { count++; return '<mark class="srch-hit">' + x + '</mark>'; });
      node.parentNode.replaceChild(span, node);
    });
    var st = document.createElement('style'); st.textContent = '.srch-hit{background:#fde293;color:inherit;border-radius:3px}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .srch-hit{background:#5c4a00;color:#fff}}:root[data-theme="dark"] .srch-hit{background:#5c4a00;color:#fff}'; document.head.appendChild(st);
    var first = root.querySelector('mark.srch-hit');
    if (first && !location.hash) first.scrollIntoView({ block: 'center' });
    setTimeout(function () { document.querySelectorAll('mark.srch-hit').forEach(function (mk) { mk.style.background = 'transparent'; }); }, 6000);
  }

  function init() { addButton(); highlightArrival(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.siteSearch = { open: open, _search: function (q) { return search(q); }, _load: load };
})();
