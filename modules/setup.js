/* A Day Online: reads the site settings from config.js before the scenarios load.
   CO (company name), DOM (email domain) and SLUG (short name for scam look-alikes) are used inside the scenarios.
   index.html?preview shows the unsaved settings from configure.html in this browser only. */
(function () {
  try {
    var wantDraft = window.ADO_USE_DRAFT || /[?&]preview(\b|=)/.test(location.search);
    if (wantDraft) {
      var d = JSON.parse(localStorage.getItem('adoConfigDraft') || 'null');
      if (d && typeof d === 'object') { window.SITE_CONFIG = d; window.SITE_PREVIEW = !window.ADO_USE_DRAFT; }
    }
  } catch (e) { /* storage blocked: use config.js */ }
})();
const SITE = Object.assign({ company: 'Your Company', emailDomain: 'example.com', modules: null, hiddenScenarios: {} }, window.SITE_CONFIG || {});
SITE.company = String(SITE.company || 'Your Company').slice(0, 80);
const CO = SITE.company.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DOM = String(SITE.emailDomain || '').toLowerCase().replace(/^@/, '').replace(/[^a-z0-9.-]/g, '') || 'example.com';
const SLUG = DOM.split('.')[0].replace(/[^a-z0-9-]/g, '') || 'company';
/* A department page (for example finance/) opens the game for that one department: ?dept=finance */
const LOCKED_DEPT = (function () {
  try { const d = window.ADO_DEPT || new URLSearchParams(location.search).get('dept') || ''; return /^[a-z0-9]{1,40}$/.test(d) ? d : ''; } catch (e) { return ''; }
})();
const MODULE_CATS = { business: 'Core business', office: 'Office & admin', ops: 'Operations', industry: 'Industry', eng: 'Engineering & R&D' };
const MODULE_DEFAULTS = ['finance', 'sales', 'manufacturing', 'it', 'hr', 'rd', 'slt'];
/* Every loaded department, in display order: by group, core business in its usual order, others A–Z. */
function siteCatalog() {
  const cats = Object.keys(MODULE_CATS);
  return Object.keys(DEPTS).sort((a, b) => {
    const A = DEPTS[a], B = DEPTS[b];
    return cats.indexOf(A.category) - cats.indexOf(B.category) ||
      (A.category === 'business' ? MODULE_DEFAULTS.indexOf(a) - MODULE_DEFAULTS.indexOf(b) : A.label.localeCompare(B.label));
  });
}
