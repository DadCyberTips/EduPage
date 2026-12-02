/* A Day Online: your own scenarios, written on the Configure page and saved in config.js (customScenarios).
   They are plain text: [[double brackets]] mark a red flag (or, in a real message, a good sign), and
   {company} {domain} {slug} {first} {name} {email} {role} are filled in automatically.
   Each entry becomes a normal scenario in its department (or in the shared "general" pool). */
const CUSTOM_TYPES = {
  email: { label: 'Email', fields: ['fromName', 'fromAddress', 'subject', 'body'] },
  text:  { label: 'Text message (SMS)', fields: ['sender', 'lines'] },
  call:  { label: 'Phone call', fields: ['sender', 'lines'] },
  teams: { label: 'Microsoft Teams chat', fields: ['sender', 'senderDetail', 'lines'] },
  slack: { label: 'Slack message', fields: ['channel', 'sender', 'lines'] },
  chat:  { label: 'Other work chat', fields: ['sender', 'lines'] },
  web:   { label: 'Web page', fields: ['url', 'title', 'body'] },
};
const CUSTOM_PLACEHOLDERS = ['company', 'domain', 'slug', 'first', 'name', 'email', 'role'];

/* Count the [[marks]] in a scenario, in the order they appear on screen. */
function customMarks(c) {
  const t = CUSTOM_TYPES[c.type]; if (!t) return [];
  const out = [];
  t.fields.forEach(f => { for (const m of String(c[f] || '').matchAll(/\[\[([\s\S]+?)\]\]/g)) out.push({ field: f, text: m[1] }); });
  return out;
}

/* Turn one saved entry into a scenario object the game understands. */
function customScene(c) {
  const t = CUSTOM_TYPES[c.type];
  if (!t) throw new Error('unknown screen type');
  const marks = customMarks(c);
  const ok = c.v === 'safe';
  const flags = marks.map((m, i) => {
    const fl = (c.flags || [])[i] || {};
    return [`f${i + 1}`, ok ? 'ok' : (CATS[fl.cat] ? fl.cat : 'sender'), String(fl.label || m.text).slice(0, 120), String(fl.why || '').slice(0, 400)];
  });
  const e = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  /* Fill placeholders, escape, then turn [[marks]] into tappable parts. */
  function fmt(text, p, counter, cls) {
    let s = e(text).replace(/\{(\w+)\}/g, (all, k) => {
      if (k === 'company') return CO; if (k === 'domain') return DOM; if (k === 'slug') return SLUG;
      if (k === 'first') return e(p.first); if (k === 'name') return e(p.name); if (k === 'email') return e(p.email); if (k === 'role') return e(p.role);
      return all;
    });
    return s.replace(/\[\[([\s\S]+?)\]\]/g, (all, inner) => H(`f${++counter.n}`, inner, cls || ''));
  }
  const lines = (text, p, counter) => String(text || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const initials = s => String(s || '?').replace(/\[\[|\]\]|\{\w+\}/g, '').replace(/[^A-Za-z0-9 ]/g, '').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '#';
  const screen = (tm, p) => {
    const n = { n: 0 };
    if (c.type === 'email') {
      const fromName = fmt(c.fromName, p, n), fromAddr = fmt(c.fromAddress, p, n, '');
      const subj = fmt(c.subject, p, n), body = fmt(c.body, p, n).replace(/\r?\n/g, '<br>');
      return MAIL(`Inbox · ${e(p.email)}`, { banner: c.external ? H('n0', `[EXTERNAL] This message came from outside ${CO}. Be careful with links.`, 'banner') : '',
        subj, from: `${fromName}${fromAddr ? ` &lt;${fromAddr}&gt;` : ''}`, to: e(p.email), body });
    }
    if (c.type === 'web') {
      const url = fmt(c.url, p, n, 'url'), title = fmt(c.title, p, n), body = fmt(c.body, p, n).replace(/\r?\n/g, '<br>');
      return WEB(url, `${title ? `<h3>${title}</h3>` : ''}<p>${body}</p>`);
    }
    if (c.type === 'teams') {
      const name = fmt(c.sender, p, n), detail = fmt(c.senderDetail, p, n);
      const who = e(String(c.sender || 'Sender').replace(/\[\[|\]\]/g, '').replace(/\{\w+\}/g, ''));
      const msgs = lines(c.lines).map(l => { const m = l.match(/^(You|Me)\s*:\s*(.*)$/i); return [m ? 'You' : who, fmt(m ? m[2] : l, p, n), initials(c.sender)]; });
      return TEAMS(`<b>${name}</b>${c.external ? H('n0', EXT_TAG()) : ''}`, detail, msgs,
        c.external ? `${who} is outside your organization. <u>Accept</u> · <u>Block</u>` : '');
    }
    if (c.type === 'slack') {
      const chan = String(c.channel || '').trim().replace(/^#\s*/, '');
      const where = chan ? `# ${fmt(chan, p, n)}` : '';
      const from = fmt(c.sender, p, n), plainWho = e(String(c.sender || 'Sender').replace(/\[\[|\]\]/g, '').replace(/\{\w+\}/g, ''));
      const tag = c.external ? H('n0', EXT_TAG()) : '';
      let first = true;
      const msgs = lines(c.lines).map(l => {
        const m = l.match(/^(You|Me)\s*:\s*(.*)$/i), text = fmt(m ? m[2] : l, p, n);
        if (m) return ['You', text];
        const w = first ? `${from}${tag}` : plainWho; first = false; return [w, text, initials(c.sender)];
      });
      return SLACK(CO, where || `Direct message · <b>${first ? from : plainWho}</b>`, msgs, c.external ? 'This conversation includes people from an outside organization.' : '');
    }
    const sender = fmt(c.sender, p, n);
    const ls = lines(c.lines).map(l => {
      const m = l.match(/^(You|Me|Caller|Them)\s*:\s*(.*)$/i);
      return { me: !!m && /^(you|me)$/i.test(m[1]), text: fmt(m ? m[2] : l, p, n) };
    });
    if (c.type === 'text') return P(tm, initials(c.sender), sender, 'Text message', ls.map(l => l.text));
    if (c.type === 'call') return CALL(tm, sender, 'Incoming call', ls.map(l => [l.me ? 'You' : 'Caller', l.text]));
    const who = e(String(c.sender || 'Sender').replace(/\[\[|\]\]/g, '').replace(/\{\w+\}/g, ''));
    return CHAT('Work chat', `<b>${sender}</b>`, initials(c.sender), ls.map(l => [l.me ? 'You' : who, l.text]));
  };
  return {
    who: c.who === 'm' ? 'm' : 'f', v: ok ? 'safe' : 'scam', name: String(c.name).slice(0, 80),
    place: String(c.place || CUSTOM_TYPES[c.type].label).slice(0, 80),
    ctx: p => fmtPlain(c.ctx, p), screen, f: flags,
    do: e(c.do || (ok ? 'Real.' : 'Report it.')), custom: true, cid: c.id,
  };
  function fmtPlain(text, p) { return fmt(String(text || '').replace(/\[\[|\]\]/g, ''), p, { n: 0 }); }
}

/* Problems that would stop a scenario from working; shown in the editor. */
function customProblems(c, takenNames) {
  const out = [];
  if (!c.name || !String(c.name).trim()) out.push('Give it a name.');
  else if (takenNames && takenNames.has(String(c.name).trim())) out.push('Another scenario in this department already has that name.');
  if (c.target !== 'general' && !DEPTS[c.target]) out.push('Pick a department.');
  if (!CUSTOM_TYPES[c.type]) out.push('Pick a screen type.');
  const marks = customMarks(c);
  if (c.v === 'scam' && marks.length < 2) out.push('Mark at least 2 red flags with [[double brackets]].');
  if (c.v === 'safe' && marks.length < 1) out.push('Mark at least 1 good sign with [[double brackets]].');
  if (marks.length > 9) out.push('Use at most 9 marks.');
  if (c.v === 'scam') marks.forEach((m, i) => { const f = (c.flags || [])[i] || {}; if (!String(f.why || '').trim()) out.push(`Red flag ${i + 1} ("${m.text.slice(0, 30)}") needs an explanation.`); });
  if (!String(c.do || '').trim()) out.push('Add "What to do".');
  return out;
}

/* Add (or re-add) the saved scenarios to their departments. Safe to call again after editing. */
function applyCustomScenarios(list) {
  const strip = arr => { for (let i = arr.length - 1; i >= 0; i--) if (arr[i].custom) arr.splice(i, 1); };
  strip(GENERAL); Object.values(DEPTS).forEach(d => strip(d.scenes));
  (Array.isArray(list) ? list : []).forEach(c => {
    try {
      const target = c.target === 'general' ? GENERAL : (DEPTS[c.target] || {}).scenes;
      if (!target || customProblems(c).length) return;
      if (target.some(s => s.name === String(c.name).slice(0, 80)) || (c.target !== 'general' && GENERAL.some(s => s.name === c.name))) return;
      target.push(customScene(c));
    } catch (err) { console.warn('Skipped a custom scenario:', c && c.name, err); }
  });
}
applyCustomScenarios(SITE.customScenarios);
