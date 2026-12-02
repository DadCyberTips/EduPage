/* A Day Online: applies config.js. Keeps only the chosen departments and drops hidden scenarios. */
const MODULE_ORDER = (function () {
  const hidden = SITE.hiddenScenarios || {};
  const keep = (list, key) => { const h = new Set(Array.isArray(hidden[key]) ? hidden[key] : []); return list.filter(s => !h.has(s.name)); };
  const general = keep(GENERAL, 'general');
  GENERAL.splice(0, GENERAL.length, ...general);
  const wanted = Array.isArray(SITE.modules) ? SITE.modules : MODULE_DEFAULTS;
  const order = siteCatalog().filter(id => wanted.includes(id));
  /* A department link works even when that department isn't shown on the start page. */
  const build = LOCKED_DEPT && DEPTS[LOCKED_DEPT] && !order.includes(LOCKED_DEPT) ? [...order, LOCKED_DEPT] : order;
  build.forEach(id => {
    const d = DEPTS[id];
    GROUPS[id] = { ...d, scenes: keep(d.scenes, id), times: WORKDAY, ages: d.tag, general: GENERAL, labels: ['Scam or risky', 'Looks real'] };
  });
  return order;
})();
