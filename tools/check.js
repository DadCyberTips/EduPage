/* Checks the scenarios after you edit them.  Run from the repository folder:  node tools/check.js
   - loads modules/core.js and every department module with stand-in screen helpers
   - checks each module (fields, unique names, every red flag is on the screen, scam/real balance)
   - checks every module file is listed in index.html, configure.html and admin.html
   Needs Node.js 20 or later. Changes nothing. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const ORDER_CATS = ['business', 'office', 'ops', 'industry', 'eng'];
const CAT_LABELS = { business: 'Core business', office: 'Office & admin', ops: 'Operations', industry: 'Industry', eng: 'Engineering & R&D' };
const COLORS = ['--c-adults','--c-teens','--c-kids','--c-young','--c-seniors','--c-hr','--c-rd','--c-thirties'];

// Real helper behaviour that matters for checks: H records its id.
let seen = new Set();
const H = (id, html) => `\u27E6${id}\u27E7${html}`;
const stub = (...a) => a.map(x => typeof x === 'object' ? JSON.stringify(x) : String(x)).join(' ');
const ctx = { H, P: stub, CALL: stub, WIN: stub, MAIL: (app, o) => stub(app, o.banner, o.subj, o.from, o.to, o.body), CHAT: stub, TEAMS: stub, SLACK: stub, EXT_TAG: (l='External') => l, WEB: stub, APP: stub, BOOT: '',
  CO: 'Example Co', DOM: 'example.com', SLUG: 'example', console };
vm.createContext(ctx);
const coreSrc = fs.readFileSync(path.join(ROOT, 'modules/core.js'), 'utf8');
vm.runInContext(coreSrc.replace(/^const /gm, 'var '), ctx);
const NOT_MODULES = ['core.js', 'setup.js', 'apply.js', 'custom.js', 'codes.js', 'voice.js'];
const files = fs.readdirSync(path.join(ROOT, 'modules')).filter(f => f.endsWith('.js') && !NOT_MODULES.includes(f)).sort();
const problems = [];
const p0 = { name: 'Pat', first: 'Pat', last: 'Doe', role: 'Role', email: 'pat.doe@example.com' };
function checkScene(where, s, people) {
  for (const k of ['who', 'v', 'name', 'place', 'screen', 'f', 'do']) if (s[k] === undefined) problems.push(`${where}: missing ${k}`);
  if (!['scam', 'safe'].includes(s.v)) problems.push(`${where}: v must be scam or safe`);
  const p = people ? people[s.who] : p0;
  if (!p) problems.push(`${where}: who '${s.who}' has no person`);
  seen = new Set();
  try { const html = String(s.screen('9:00 AM', p || p0)); for (const m of html.matchAll(/\u27E6(\w+)\u27E7/g)) seen.add(m[1]); if (typeof s.ctx === 'function') s.ctx(p || p0); } catch (e) { problems.push(`${where}: screen error ${e.message}`); }
  const ids = new Set();
  for (const f of s.f || []) {
    if (f.length !== 4) problems.push(`${where}: flag ${f[0]} needs 4 parts`);
    if (ids.has(f[0])) problems.push(`${where}: duplicate flag ${f[0]}`); ids.add(f[0]);
    if (!seen.has(f[0])) problems.push(`${where}: flag ${f[0]} isn't on the screen`);
    if (s.v === 'safe' && f[1] !== 'ok') problems.push(`${where}: real scene flag ${f[0]} should be 'ok'`);
    if (s.v === 'scam' && f[1] === 'ok') problems.push(`${where}: scam scene flag ${f[0]} is 'ok'`);
    if (f[1] !== 'ok' && !ctx.CATS[f[1]]) problems.push(`${where}: unknown category ${f[1]}`);
  }
  if (s.v === 'scam' && [...ids].filter(Boolean).length < 2) problems.push(`${where}: scam needs at least 2 red flags`);
}
ctx.CATS = { urgency:1, sender:1, link:1, payment:1, data:1, contact:1, toogood:1, secrecy:1 };
ctx.GENERAL.forEach((s, i) => checkScene(`general #${i + 1} ${s.name}`, s, null));
const catalog = [], key = {};
const generalNames = new Set(ctx.GENERAL.map(s => s.name));
for (const file of files) {
  const id = file.replace(/\.js$/, '');
  const src = fs.readFileSync(path.join(ROOT, 'modules', file), 'utf8');
  vm.runInContext(src, ctx);
  const d = ctx.DEPTS[id];
  if (!d) { problems.push(`${file}: doesn't set DEPTS['${id}']`); continue; }
  for (const k of ['category', 'label', 'tag', 'color', 'topics', 'headline', 'intro', 'people', 'scenes']) if (d[k] === undefined) problems.push(`${id}: missing ${k}`);
  if (!CAT_LABELS[d.category]) problems.push(`${id}: unknown category ${d.category}`);
  const names = new Set();
  d.scenes.forEach((s, i) => {
    checkScene(`${id} #${i + 1} ${s.name}`, s, d.people);
    if (names.has(s.name) || generalNames.has(s.name)) problems.push(`${id}: duplicate scenario name "${s.name}"`); names.add(s.name);
  });
  const scams = d.scenes.filter(s => s.v === 'scam').length;
  if (d.scenes.length < 8) problems.push(`${id}: needs at least 8 scenes (has ${d.scenes.length})`);
  for (const page of ['index.html', 'configure.html', 'admin.html']) if (!fs.readFileSync(path.join(ROOT, page), 'utf8').includes(`src="modules/${file}"`)) problems.push(`${page}: add <script src="modules/${file}"></script> next to the other modules`);
  if (scams < 3 || d.scenes.length - scams < 3) problems.push(`${id}: needs at least 3 scams and 3 real scenes`);
  catalog.push({ id, label: d.label, tag: d.tag, category: d.category, categoryLabel: CAT_LABELS[d.category], scenes: d.scenes.length, people: [d.people.f, d.people.m].map(p => `${p.first} (${p.role})`) });
  const scenes = {};
  for (const s of [...d.scenes, ...ctx.GENERAL]) scenes[s.name] = { v: s.v, flags: s.f.filter(f => f[1] !== 'ok').map(f => ({ id: f[0], label: f[2] })) };
  key[id] = { label: d.label, scenes };
}
catalog.sort((a, b) => ORDER_CATS.indexOf(a.category) - ORDER_CATS.indexOf(b.category) || (a.category === 'business' ? 0 : a.label.localeCompare(b.label)));
const BUSINESS = ['finance', 'sales', 'manufacturing', 'it', 'hr', 'rd', 'slt'];
catalog.sort((a, b) => ORDER_CATS.indexOf(a.category) - ORDER_CATS.indexOf(b.category) || (a.category === 'business' ? BUSINESS.indexOf(a.id) - BUSINESS.indexOf(b.id) : a.label.localeCompare(b.label)));
if (problems.length) { console.error('PROBLEMS:\n  ' + problems.join('\n  ')); process.exit(1); }
const total = catalog.reduce((a, m) => a + m.scenes, 0);
console.log(`OK: ${catalog.length} modules, ${total} department scenes + ${ctx.GENERAL.length} general.`);
for (const c of ORDER_CATS) { const m = catalog.filter(x => x.category === c); if (m.length) console.log(`  ${CAT_LABELS[c]}: ${m.map(x => `${x.id}(${x.scenes})`).join(', ')}`); }

/* Voice calls: every built-in call must be complete and its marks must line up with its red flags. */
{
  const vctx = { ...ctx, SITE: { voiceCalls: null }, document: undefined, window: undefined };
  vm.createContext(vctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/screens.js'), 'utf8').replace(/^const /gm, 'var '), vctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'modules/voice.js'), 'utf8').replace(/^const /gm, 'var '), vctx);
  const vp = [];
  vctx.VOICE_LIBRARY.forEach(c => {
    vctx.voiceProblems(c).forEach(p => vp.push(`voice call "${c.name}": ${p}`));
    if (vctx.voiceMarks(c).length !== c.flags.length) vp.push(`voice call "${c.name}": ${vctx.voiceMarks(c).length} marks but ${c.flags.length} flag explanations`);
  });
  if (vp.length) { console.error('VOICE PROBLEMS:\n  ' + vp.join('\n  ')); process.exit(1); }
  console.log(`OK: ${vctx.VOICE_LIBRARY.length} voice calls`);
}
