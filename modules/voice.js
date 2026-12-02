/* A Day Online: voice calls (an optional pack, separate from the other scenarios).
   The browser reads each call aloud with its built-in voices while the words appear as live captions;
   players tap suspicious phrases as they're said and choose what to say at one or two points in the call.
   Switch calls on, rename people (CEO, bank, help desk…) and edit or write calls on the Configure page;
   they're saved in config.js as voiceCalls. With no voices available, calls play as captions only. */

/* Names used inside the calls. Change them on the Configure page (Voice calls tab). */
const VOICE_NAMES = {
  ceo:      { label: 'CEO name', value: 'Mark Ellison' },
  cfo:      { label: 'CFO name', value: 'Dana Brooks' },
  helpdesk: { label: 'Help desk phone number or extension', value: 'extension 4400' },
  bank:     { label: "Your company's bank", value: 'First Harbor Bank' },
  vendor:   { label: 'A regular supplier', value: 'Brightline Packaging' },
};
const VOICE_PLACEHOLDERS = ['company', 'domain', 'slug', 'first', 'name', 'email', 'role', ...Object.keys(VOICE_NAMES)];
const VOICE_MAX = { decisions: 2, options: 3, marks: 12 };

/* Built-in calls. Text format: one line per sentence group; "You:" starts a line the player says;
   [[double brackets]] mark a red flag (or, in a real call, a good sign). Each option: say (the player's words,
   blank for hanging up), good (a safe response?), why (feedback), reply (what the caller says next), end (call ends). */
const VOICE_LIBRARY = [
  { id: 'v-helpdesk-code', v: 'scam', who: 'm', name: 'Help desk call asking for your code', place: 'Desk phone · call', callerVoice: 'm',
    caller: 'IT Help Desk', number: '[[+1 (555) 010-7731]]',
    ctx: '{first} gets a call that says it\'s from the IT help desk.',
    opening: 'Hi {first}, this is Chris from the {company} help desk.\n[[We\'ve spotted someone trying to get into your account from overseas.]]\n[[I\'ve just sent a code to your phone. Can you read it back to me]] so I can lock them out?',
    decisions: [
      { prompt: 'What do you say?', options: [
        { say: 'Sure, it\'s 4 8 2 9 1 7.', good: false, why: 'That code was the last thing they needed to sign in as you.', reply: 'Perfect, thanks. [[Don\'t mention this to anyone, we\'re keeping it quiet while we investigate.]]', end: true },
        { say: 'Which ticket is this? I\'ll call the help desk back on {helpdesk}.', good: true, why: 'Calling back on a number you already know is the safest move.', reply: '[[There\'s no time for that. Your account locks in five minutes!]]', end: false },
        { say: '', good: true, why: 'Hanging up on an unexpected call is always allowed.', reply: '', end: true } ] },
      { prompt: 'The caller is pushing. Now what?', options: [
        { say: 'Okay, okay. The code is 4 8 2 9 1 7.', good: false, why: 'Pressure is the trick. A real help desk never needs your code.', reply: 'Great, you\'re all set.', end: true },
        { say: 'Then it locks. I\'m hanging up and calling {helpdesk}.', good: true, why: 'Right. A locked account can be fixed; a stolen one is much worse.', reply: 'Fine.', end: true } ] } ],
    flags: [
      { cat: 'sender', label: 'An outside number', why: 'Your help desk calls from an internal number, and the caller ID can be faked anyway.' },
      { cat: 'urgency', label: 'A scary story', why: 'An "attack in progress" is meant to make you act before you think.' },
      { cat: 'data', label: 'Asks for your code', why: 'Sign-in codes are only for you to type. Nobody at IT ever needs one read to them.' },
      { cat: 'secrecy', label: 'Keep it quiet', why: 'Real IT has no reason to keep a security problem secret from you.' },
      { cat: 'urgency', label: 'Locks in five minutes', why: 'A countdown to stop you calling the real help desk.' } ],
    do: 'Hang up and call the help desk yourself on {helpdesk}. Never read out a sign-in code, and report the call.' },

  { id: 'v-ceo-giftcards', v: 'scam', who: 'f', name: '"CEO" call asking for gift cards', place: 'Mobile phone · call', callerVoice: 'm',
    caller: '{ceo}', number: '[[Unknown number]]',
    ctx: '{first} gets a call from someone who says he\'s {ceo}, the CEO.',
    opening: 'Hi {first}, it\'s {ceo}. [[I\'m calling from my personal phone]], I\'m between meetings.\nI need a quick favor. [[Can you pick up six 200-dollar gift cards for a client thank-you?]] I\'ll pay you back today.\n[[Please keep this between us. It\'s a surprise.]]',
    decisions: [
      { prompt: 'What do you say?', options: [
        { say: 'Of course, I\'ll go to the store now.', good: false, why: 'Gift cards are untraceable cash. No CEO asks staff to buy them on a phone call.', reply: 'Great. [[Scratch off the backs and text me photos of the codes.]]', end: true },
        { say: 'I\'ll check with you on Teams before I buy anything.', good: true, why: 'Checking through a channel you already trust stops this scam.', reply: '[[I can\'t get on Teams right now. Just do it, please.]]', end: false } ] },
      { prompt: 'What now?', options: [
        { say: 'Okay, I\'ll buy them.', good: false, why: 'The pushback was the giveaway. Follow your purchasing process every time.', reply: 'Thank you. Send the codes as soon as you have them.', end: true },
        { say: 'Sorry, I have to follow the process. I\'ll message you on Teams.', good: true, why: 'Exactly. A real CEO would understand.', reply: 'Fine.', end: true } ] } ],
    flags: [
      { cat: 'sender', label: 'Unknown number', why: 'Anyone can say they\'re the CEO. The number doesn\'t prove it.' },
      { cat: 'sender', label: 'A personal phone', why: '"My personal phone" explains away the strange number.' },
      { cat: 'payment', label: 'Gift cards', why: 'Gift cards are how scammers get paid: fast, and impossible to get back.' },
      { cat: 'secrecy', label: 'Keep it between us', why: 'Secrecy stops you from checking with anyone.' },
      { cat: 'data', label: 'Photos of the codes', why: 'Once they have the codes, the money is gone.' },
      { cat: 'contact', label: 'Won\'t use Teams', why: 'Refusing your normal channels is a sign it isn\'t them.' } ],
    do: 'Don\'t buy anything. Contact {ceo} through Teams or their office, and report the call.' },

  { id: 'v-bank-fraud', v: 'scam', who: 'm', name: '"Bank fraud team" call', place: 'Desk phone · call', callerVoice: 'f',
    caller: '{bank} Fraud Team', number: '+1 (800) 555-0142',
    ctx: '{first} gets a call that says it\'s from {bank}, the company\'s bank.',
    opening: 'Hello, this is the fraud team at {bank}. [[We\'ve stopped a 48,000 dollar wire from {company}\'s account]] and we need to act fast.\nTo cancel it, [[please confirm your online banking login and the code we just texted you.]]',
    decisions: [
      { prompt: 'What do you say?', options: [
        { say: 'Okay. My login is my email, and the code is 7 1 9 3 0 2.', good: false, why: 'A real bank never asks for your login or a code on a call it started.', reply: 'Thank you. [[Don\'t log in for the next hour while we fix this.]]', end: true },
        { say: 'I\'ll call you back on the number on our bank statement.', good: true, why: 'Calling the bank on a number you find yourself is exactly right.', reply: '[[If you hang up now, the wire will go through.]]', end: true },
        { say: '', good: true, why: 'Hanging up and calling the bank yourself is always safe.', reply: '', end: true } ] } ],
    flags: [
      { cat: 'urgency', label: 'A big scary number', why: 'A large "blocked" payment is meant to panic you.' },
      { cat: 'data', label: 'Login and code', why: 'Your bank already knows who you are. It never needs your login or a code read out.' },
      { cat: 'secrecy', label: 'Don\'t log in', why: 'They want time to move the money before you notice.' },
      { cat: 'urgency', label: 'Hang up and lose it', why: 'A real bank will be there when you call back.' } ],
    do: 'Hang up. Call the bank on the number on your statement or card, and tell finance. Report the call.' },

  { id: 'v-real-it-ticket', v: 'safe', who: 'f', name: 'Real help desk call about your ticket', place: 'Desk phone · call', callerVoice: 'm',
    caller: 'IT Help Desk', number: '[[Internal · {helpdesk}]]',
    ctx: '{first} opened a help desk ticket this morning because her laptop is slow.',
    opening: 'Hi {first}, it\'s Sam from the {company} help desk, calling about [[the ticket you opened this morning, number 4471.]]\n[[I can see your laptop in our system, so I won\'t need your password or any codes.]]\nIs now a good time to restart it remotely?',
    decisions: [
      { prompt: 'What do you say?', options: [
        { say: 'Yes, go ahead.', good: true, why: 'Fine: you asked for help, the details match, and nothing sensitive was requested.', reply: 'Thanks! [[You\'ll see a notice from our usual remote tool.]] It takes about five minutes.', end: true },
        { say: 'Can you tell me your name again so I can check the ticket?', good: true, why: 'Checking is never wrong, even when the call is real.', reply: 'Of course. It\'s Sam Ortiz, and [[you can see my note on ticket 4471 in the IT portal.]]', end: true },
        { say: 'Want my password to speed things up?', good: false, why: 'Never offer your password, even to real IT staff. They don\'t need it.', reply: 'No thanks, [[please never give your password to anyone, including us.]]', end: true } ] } ],
    flags: [
      { cat: 'ok', label: 'Internal number', why: 'The call comes from your help desk\'s own line.' },
      { cat: 'ok', label: 'Matches your ticket', why: 'You opened ticket 4471 this morning.' },
      { cat: 'ok', label: 'No password or codes', why: 'Real IT says up front that it doesn\'t need them.' },
      { cat: 'ok', label: 'The usual tool', why: 'It uses the remote tool you already know.' },
      { cat: 'ok', label: 'Checkable', why: 'You can confirm the note in the IT portal yourself.' },
      { cat: 'ok', label: 'Refuses your password', why: 'Exactly what real IT should say.' } ],
    do: 'Real. You asked for this help and nothing sensitive was asked for. If in doubt, check the ticket in the IT portal.' },

  { id: 'v-real-delivery', v: 'safe', who: 'm', name: 'Real call from a delivery driver', place: 'Mobile phone · call', callerVoice: 'f',
    caller: '{vendor} Delivery', number: '[[+1 (555) 010-2231]]',
    ctx: '{first} ordered supplies from {vendor} last week. Their confirmation email gave the driver\'s number, ending 2231.',
    opening: 'Hi, is this {first}? I\'m the driver from {vendor}.\nI\'m at your loading dock with [[purchase order 2231, the one on your confirmation email.]]\n[[Could someone come and sign for it?]]',
    decisions: [
      { prompt: 'What do you say?', options: [
        { say: 'Thanks, I\'ll send someone down now.', good: true, why: 'The order, number and request all match what you expected.', reply: 'Great, see you in a minute.', end: true },
        { say: 'Can you read the order number again? I\'ll check it.', good: true, why: 'Checking is always fine.', reply: 'Sure, [[order 2231, from your email last Tuesday.]]', end: true } ] } ],
    flags: [
      { cat: 'ok', label: 'The number you were given', why: 'It matches the driver\'s number in the confirmation email.' },
      { cat: 'ok', label: 'Matches your order', why: 'The purchase order is one you placed.' },
      { cat: 'ok', label: 'A normal request', why: 'A signature at the dock, not money or passwords.' },
      { cat: 'ok', label: 'Same details', why: 'The details stay consistent when you check.' } ],
    do: 'Real. Sign for the delivery at the dock as usual.' },
];

/* ---------- Settings (config.js voiceCalls) ---------- */
const vStr = (v, n) => String(v == null ? '' : v).slice(0, n);
function cleanVoiceCall(c, keepId) {
  if (!c || typeof c !== 'object') return null;
  const o = {
    id: vStr(c.id || keepId || ('v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)), 40).replace(/[^\w-]/g, '') || 'v' + Date.now().toString(36),
    v: c.v === 'safe' ? 'safe' : 'scam', who: c.who === 'm' ? 'm' : 'f', callerVoice: c.callerVoice === 'f' ? 'f' : 'm',
    name: vStr(c.name, 80), place: vStr(c.place || 'Phone · call', 80), caller: vStr(c.caller, 120), number: vStr(c.number, 120),
    ctx: vStr(c.ctx, 400), opening: vStr(c.opening, 3000), do: vStr(c.do, 600),
  };
  o.decisions = (Array.isArray(c.decisions) ? c.decisions : []).slice(0, VOICE_MAX.decisions).map(d => ({
    prompt: vStr(d && d.prompt, 120) || 'What do you say?',
    options: (Array.isArray(d && d.options) ? d.options : []).slice(0, VOICE_MAX.options).map(x => ({
      say: vStr(x && x.say, 300), good: !!(x && x.good), why: vStr(x && x.why, 300), reply: vStr(x && x.reply, 1500), end: !!(x && x.end) })),
  })).filter(d => d.options.length);
  o.flags = (Array.isArray(c.flags) ? c.flags : []).slice(0, VOICE_MAX.marks).map(f => ({ cat: (f && (f.cat === 'ok' || CATS[f.cat])) ? f.cat : 'sender', label: vStr(f && f.label, 120), why: vStr(f && f.why, 400) }));
  return o;
}
function cleanVoiceConfig(v) {
  v = v && typeof v === 'object' ? v : {};
  const names = {};
  Object.keys(VOICE_NAMES).forEach(k => { const x = vStr(v.names && v.names[k], 80).trim(); if (x) names[k] = x; });
  const custom = (Array.isArray(v.custom) ? v.custom : []).slice(0, 50).map(c => cleanVoiceCall(c)).filter(Boolean);
  const edits = {};
  VOICE_LIBRARY.forEach(b => { if (v.edits && v.edits[b.id]) { const e = cleanVoiceCall(v.edits[b.id], b.id); if (e) { e.id = b.id; edits[b.id] = e; } } });
  const known = new Set([...VOICE_LIBRARY.map(b => b.id), ...custom.map(c => c.id)]);
  return { on: [...new Set((Array.isArray(v.on) ? v.on : []).map(String))].filter(id => known.has(id)), perDay: [1, 2].includes(+v.perDay) ? +v.perDay : 1, names, edits, custom };
}
/* Every call: built-in ones (your edited version if you made one) and yours. */
function voiceAll(cfg) {
  return [...VOICE_LIBRARY.map(b => cfg.edits[b.id] ? { ...cfg.edits[b.id], id: b.id, builtin: true, edited: true } : { ...b, builtin: true }),
          ...cfg.custom.map(c => ({ ...c, builtin: false }))];
}
function voiceNames(cfg) { const o = {}; Object.keys(VOICE_NAMES).forEach(k => { o[k] = (cfg.names && cfg.names[k]) || VOICE_NAMES[k].value; }); return o; }

/* ---------- Turning a call into lines, marks and a scenario ---------- */
const vEsc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const vUnesc = s => String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
function vFill(text, p, names) {
  return String(text || '').replace(/\{(\w+)\}/g, (all, k) => {
    if (k === 'company') return vUnesc(CO); if (k === 'domain') return DOM; if (k === 'slug') return SLUG;
    if (p && ['first', 'name', 'email', 'role'].includes(k)) return p[k] || '';
    if (names && names[k] != null) return names[k];
    return all;
  });
}
const vLines = t => String(t || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
/* Marks in the order they're numbered: caller name, number, opening, then each option's reply. */
function voiceMarks(c) {
  const texts = [c.caller, c.number, c.opening, ...(c.decisions || []).flatMap(d => d.options.map(o => o.reply))];
  const out = []; texts.forEach(t => { for (const m of String(t || '').matchAll(/\[\[([\s\S]+?)\]\]/g)) out.push({ text: m[1] }); });
  return out;
}
/* One spoken line: HTML with each word in its own span (so captions can follow the voice) and the text to speak. */
function vLine(raw, p, names, n) {
  let me = false, txt = raw;
  const m = raw.match(/^(You|Me|Caller|Them)\s*:\s*(.*)$/i);
  if (m) { me = /^(you|me)$/i.test(m[1]); txt = m[2]; }
  let speak = '', html = '';
  const words = (seg) => { let h = ''; for (const w of seg.split(/(\s+)/)) { if (!w) continue; if (/^\s+$/.test(w)) { h += ' '; if (speak && !/\s$/.test(speak)) speak += ' '; continue; } h += `<span class="w" data-s="${speak.length}">${vEsc(w)}</span>`; speak += w; } return h; };
  const parts = txt.split(/(\[\[[\s\S]+?\]\])/);
  for (const part of parts) {
    const mk = part.match(/^\[\[([\s\S]+?)\]\]$/);
    if (mk) html += H(`f${++n.n}`, words(vFill(mk[1], p, names)));
    else html += words(vFill(part, p, names));
  }
  return { me, html, speak: speak.trim() };
}
function vStatic(text, p, names, n) {
  return String(text || '').split(/(\[\[[\s\S]+?\]\])/).map(part => { const mk = part.match(/^\[\[([\s\S]+?)\]\]$/); return mk ? H(`f${++n.n}`, vEsc(vFill(mk[1], p, names))) : vEsc(vFill(part, p, names)); }).join('');
}
/* Calls speak to the real player when the game knows their name (Windows sign-in on IIS, or the name entered
   or sent in a personal link on GitHub); otherwise to the department's sample employee. */
function vWho(p) {
  try {
    const full = (typeof playerName !== 'undefined' && playerName) ? String(playerName) : '';
    const first = (typeof playerFirst !== 'undefined' && playerFirst) ? String(playerFirst) : (full.includes(',') ? full.split(',')[1] : full).trim().split(/\s+/)[0] || '';
    return first && p ? { ...p, first, name: full || first } : p;
  } catch (e) { return p; }
}
/* Everything needed to play a call for one person. Mark numbers follow voiceMarks(). */
function voiceCompile(c, p, names) {
  p = vWho(p);
  const n = { n: 0 };
  const caller = vStatic(c.caller || 'Caller', p, names, n), number = vStatic(c.number, p, names, n);
  const opening = vLines(c.opening).map(l => vLine(l, p, names, n));
  const decisions = (c.decisions || []).map(d => ({ prompt: vEsc(vFill(d.prompt, p, names)), options: d.options.map(o => ({
    say: o.say ? vLine('You: ' + String(o.say).replace(/\[\[|\]\]/g, ''), p, names, n) : null, label: o.say ? vEsc(vFill(String(o.say).replace(/\[\[|\]\]/g, ''), p, names)) : 'Hang up',
    good: !!o.good, why: vEsc(vFill(o.why, p, names)), end: !!o.end, reply: vLines(o.reply).map(l => vLine(l, p, names, n)) })) }));
  return { caller, callerPlain: vFill(String(c.caller || 'Caller').replace(/\[\[|\]\]/g, ''), p, names), number, opening, decisions };
}
function voiceProblems(c, takenNames) {
  const out = [], marks = voiceMarks(c);
  if (!String(c.name || '').trim()) out.push('Give it a name.');
  else if (takenNames && takenNames.has(String(c.name).trim())) out.push('Another voice call already has that name.');
  if (!vLines(c.opening).length) out.push('Write what the caller says first.');
  if (!(c.decisions || []).length || c.decisions.some(d => !d.options.length)) out.push('Add at least one choice with two or more answers.');
  if ((c.decisions || []).some(d => d.options.length < 2)) out.push('Each choice needs at least two answers.');
  if ((c.decisions || []).some(d => d.options.some(o => !String(o.why || '').trim()))) out.push('Explain why each answer is safe or risky.');
  if (c.v === 'scam' && marks.length < 2) out.push('Mark at least 2 red flags with [[double brackets]].');
  if (c.v === 'safe' && marks.length < 1) out.push('Mark at least 1 good sign with [[double brackets]].');
  if (marks.length > VOICE_MAX.marks) out.push(`Use at most ${VOICE_MAX.marks} marks.`);
  if (c.v === 'scam') marks.forEach((m, i) => { if (!String(((c.flags || [])[i] || {}).why || '').trim()) out.push(`Red flag ${i + 1} ("${m.text.slice(0, 30)}") needs an explanation.`); });
  if (!String(c.do || '').trim()) out.push('Add "What to do".');
  return out;
}
/* A call as a scenario the game understands. names: the CEO/bank/… values to use. */
function voiceScene(c, names) {
  const marks = voiceMarks(c), ok = c.v === 'safe';
  const f = marks.map((m, i) => { const fl = (c.flags || [])[i] || {}; return [`f${i + 1}`, ok ? 'ok' : (CATS[fl.cat] ? fl.cat : 'sender'), vEsc(vFill(fl.label || m.text, null, names)).slice(0, 160), vEsc(vFill(fl.why || '', null, names))]; });
  const sc = { voice: true, vid: c.id, call: c, names, who: c.who === 'm' ? 'm' : 'f', v: ok ? 'safe' : 'scam', name: String(c.name).slice(0, 80),
    place: vEsc(c.place || 'Phone · call'), f, ctx: p => vEsc(vFill(c.ctx, vWho(p), names)) };
  sc.do = vEsc(vFill(c.do, null, names));
  sc.screen = (t, p) => voiceScreen(sc, p, null, t);
  return sc;
}

/* ---------- The phone screen ---------- */
/* played: lines already heard (shown in full). null draws the whole script, for previews. */
function voiceScreen(s, p, played, tm) {
  const k = voiceCompile(s.call, p, s.names);
  const all = played || [...k.opening, ...k.decisions.flatMap(d => d.options.flatMap(o => [o.say, ...o.reply].filter(Boolean)))].map(l => vBubble(l, k));
  return `<div class="phone vcall">${bar(tm || '9:00 AM')}
    <div class="call-head"><div class="avatar">☎</div><div class="sms-name">${k.caller}</div><div class="sms-sub">${k.number || 'Incoming call'}</div><div class="vc-state"><span class="vc-dot"></span><span class="vc-st">${played ? (played.length ? 'Call ended' : 'Incoming call…') : 'Script'}</span> <span class="vc-clock"></span></div></div>
    <div class="sms-body vc-lines ${played && !played.length ? '' : 'static'}" aria-live="polite">${all.join('')}</div>
    <div class="call-btns" aria-hidden="true"><i></i><i></i></div></div>`;
}
const vBubble = (l, k) => `<div class="bubble ${l.me ? 'me' : ''}"><span class="spk">${l.me ? 'You' : vEsc(k.callerPlain)}</span><span class="vl">${l.html}</span></div>`;

/* ---------- Speech ---------- */
const VOICE = { muted: false, voices: [], gen: 0, paused: false, bad: new Set(), status: '' };
const vSynth = () => (typeof window !== 'undefined' && window.speechSynthesis && window.SpeechSynthesisUtterance) ? window.speechSynthesis : null;
function vLoadVoices() { const s = vSynth(); if (!s) return; const v = s.getVoices().filter(x => /^en(-|_|$)/i.test(x.lang)); VOICE.voices = v.length ? v : s.getVoices(); }
if (vSynth()) { vLoadVoices(); try { vSynth().addEventListener('voiceschanged', vLoadVoices); } catch (e) {} }
/* The browser has one speech queue shared by all its tabs, so a call paused or playing in another tab (the Configure
   preview, say) would silence this one. Clear it before each line, and put this call on hold when the tab is hidden. */
if (typeof document !== 'undefined' && vSynth()) {
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden || !VOICE.active) return;
    VOICE.paused = true; const s = vSynth(); try { s.cancel(); s.resume(); } catch (e) {}
    const b = document.querySelector('[data-vc="pause"]'); if (b) b.textContent = '▶ Resume';
    const st = document.querySelector('.vc-st'); if (st) st.textContent = 'On hold';
  });
  window.addEventListener('pagehide', () => { const s = vSynth(); try { s.cancel(); s.resume(); } catch (e) {} });
}
const V_FEMALE = /female|zira|aria|jenny|samantha|susan|hazel|libby|sonia|michelle|emma|ava|allison|karen|moira|tessa|fiona|victoria|serena|natasha|clara|catherine|joanna|salli|kendra/i;
const V_MALE = /\bmale|david|guy|mark|george|ryan|daniel|alex|fred|christopher|eric|roger|tom|aaron|arthur|oliver|james|brian|matthew|justin|thomas|william/i;
function vPick(g, avoid) {
  const v = VOICE.voices.filter(x => !VOICE.bad.has(x.name)); if (!v.length) return null;
  const want = v.filter(x => g === 'f' ? V_FEMALE.test(x.name) : (V_MALE.test(x.name) && !V_FEMALE.test(x.name)));
  const pool = (want.length ? want : v).filter(x => x !== avoid);
  const natural = pool.filter(x => /natural|neural|online/i.test(x.name));
  return (natural[0] || pool[0] || v[0]);
}
const vWait = (ms, gen) => new Promise(res => { const t0 = Date.now(); let left = ms; const tick = () => { if (gen !== VOICE.gen) return res(false); if (VOICE.paused) { setTimeout(tick, 120); return; } if ((left -= 50) <= 0) return res(true); setTimeout(tick, 50); }; setTimeout(tick, 50); });
function vReveal(el, upto) { el.querySelectorAll('.w:not(.on)').forEach(w => { if (+w.dataset.s <= upto) w.classList.add('on'); }); }
/* Speak one line, revealing its words as they're spoken (or on a timer with captions only). */
/* A voice that failed (often an online voice blocked by a proxy) is skipped from then on; the line is retried with a voice installed on the computer. */
function vAlt(voice) { const v = VOICE.voices.filter(x => !VOICE.bad.has(x.name) && x !== voice); return v.find(x => x.localService) || v[0] || null; }
async function vSay(line, el, voice, gen) {
  const words = [...el.querySelectorAll('.w')];
  const timed = async () => { for (const w of words) { if (!w.classList.contains('on')) { w.classList.add('on'); if (!await vWait(Math.max(170, 60 + w.textContent.length * 45), gen)) return; } } await vWait(400, gen); };
  const s = vSynth();
  if (VOICE.muted || !s || !voice || !line.speak) return timed();
  return new Promise(resolve => {
    let done = false, boundary = false, fallback = null, started = false;
    const finish = () => { if (done) return; done = true; clearTimeout(fallback); vReveal(el, 1e9); setTimeout(resolve, 250); };
    const u = new SpeechSynthesisUtterance(line.speak);
    u.voice = voice; u.lang = voice.lang; u.rate = 1; u.pitch = 1;
    u.onboundary = e => { if (e.name && e.name !== 'word') return; boundary = true; vReveal(el, e.charIndex); };
    u.onstart = () => { started = true; VOICE.status = voice.name; fallback = setTimeout(() => { if (!boundary) { const ms = 60000 / 165; words.forEach((w, i) => setTimeout(() => { if (gen === VOICE.gen) w.classList.add('on'); }, i * ms)); } }, 700); };
    u.onend = finish;
    const retry = why => { if (done) return; done = true; clearTimeout(fallback); VOICE.bad.add(voice.name); VOICE.status = '';
      try { s.cancel(); } catch (e) {} console.warn('Voice call: "' + voice.name + '" failed (' + why + '), trying another voice.');
      const alt = gen === VOICE.gen ? vAlt(voice) : null; (alt ? vSay(line, el, alt, gen) : timed()).then(resolve); };
    u.onerror = e => { const er = e && e.error || ''; if (/interrupted|canceled/.test(er) || started) finish(); else retry(er || 'error'); };
    try { if (s.paused) s.resume(); if (s.speaking || s.pending) s.cancel(); s.speak(u); } catch (e) { retry(e.message); }
    /* Online voices can take a few seconds to start on a slow network; give up on this one only if nothing has started after 8 seconds. */
    setTimeout(() => { if (!done && !started && !VOICE.paused) retry('no sound after 8 seconds'); }, 8000);
    const guard = setInterval(() => { if (gen !== VOICE.gen) { clearInterval(guard); finish(); } else if (done) clearInterval(guard); }, 200);
  });
}
function voiceStop() { VOICE.gen++; VOICE.paused = false; VOICE.active = false; const s = vSynth(); if (s) try { s.cancel(); } catch (e) {} }

/* ---------- Playing a call ----------
   ui: { lines: transcript element, panel: element for answer/choice buttons, state: status text element, clock: element,
         onEnd(record) }. record = { played: [bubble html…], choices: [{prompt, say, good, why}] }. */
function voicePlay(s, p, ui) {
  voiceStop();
  const gen = VOICE.gen, k = voiceCompile(s.call, p, s.names);
  const rec = { played: [], choices: [] };
  const callerVoice = vPick(s.call.callerVoice === 'f' ? 'f' : 'm'), myVoice = vPick(s.who === 'm' ? 'm' : 'f', callerVoice);
  const st = t => { if (ui.state) ui.state.textContent = t; };
  let seconds = 0, clock = null;
  const add = async line => {
    const html = vBubble(line, k), wrap = document.createElement('div'); wrap.innerHTML = html; const node = wrap.firstChild;
    ui.lines.appendChild(node); node.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    while (VOICE.paused && gen === VOICE.gen) await new Promise(r => setTimeout(r, 150));   /* on hold: wait before the next line */
    const sayWith = line.me ? myVoice : callerVoice;
    await vSay(line, node, sayWith && VOICE.bad.has(sayWith.name) ? vAlt(sayWith) : sayWith, gen);
    if (gen !== VOICE.gen) return false;
    node.querySelectorAll('.w').forEach(w => w.classList.add('on'));
    const copy = node.cloneNode(true); copy.querySelectorAll('.marked').forEach(x => { x.classList.remove('marked'); x.setAttribute('aria-pressed', 'false'); });
    rec.played.push(copy.outerHTML);
    return true;
  };
  const controls = () => `<div class="vc-controls"><button class="btn ghost" type="button" data-vc="pause">${VOICE.paused ? '▶ Resume' : '❚❚ Pause'}</button>
    <label class="vc-mute"><input type="checkbox" data-vc="mute" ${VOICE.muted ? 'checked' : ''}> Captions only (no sound)</label>
    <span class="vc-voice">${VOICE.muted ? '' : !vSynth() ? 'This browser can\'t speak, so the call plays as captions.' : !VOICE.voices.length ? 'No voices found on this computer, so the call plays as captions.' : `🔊 ${vEsc((callerVoice || {}).name || '')}`}</span></div>`;
  const choose = d => new Promise(resolve => {
    ui.panel.innerHTML = `<div class="vc-choices"><p class="vc-q">${d.prompt}</p>${d.options.map((o, i) => `<button class="btn vc-opt" type="button" data-vc="opt" data-i="${i}">${o.say ? `“${o.label}”` : '📵 Hang up'}</button>`).join('')}</div>`;
    VOICE.onOpt = i => { VOICE.onOpt = null; resolve({ ...d.options[i], i }); };
  });
  VOICE.onControl = b => {
    if (b.dataset.vc === 'pause') { VOICE.paused = !VOICE.paused; const sy = vSynth(); if (sy) try { if (VOICE.paused) sy.pause(); else { sy.resume(); if (!sy.speaking) sy.cancel(); } } catch (e) {} b.textContent = VOICE.paused ? '▶ Resume' : '❚❚ Pause'; st(VOICE.paused ? 'On hold' : 'Connected'); }
  };
  (async () => {
    VOICE.active = true; st('Connected'); ui.panel.innerHTML = controls();
    clock = setInterval(() => { if (gen !== VOICE.gen) return clearInterval(clock); if (!VOICE.paused) { seconds++; if (ui.clock) ui.clock.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`; } }, 1000);
    for (const l of k.opening) if (!await add(l)) return;
    for (const d of k.decisions) {
      const o = await choose(d); if (gen !== VOICE.gen) return;
      rec.choices.push({ prompt: d.prompt, say: o.label, good: o.good, why: o.why, i: o.i });
      ui.panel.innerHTML = controls();
      if (o.say && !await add(o.say)) return;
      if (!o.say) { const n = document.createElement('div'); n.className = 'vc-hangup'; n.textContent = 'You hung up.'; ui.lines.appendChild(n); rec.played.push(n.outerHTML); }
      for (const l of o.reply) if (!await add(l)) return;
      if (o.end) break;
    }
    clearInterval(clock); VOICE.active = false; st('Call ended');
    if (gen === VOICE.gen) ui.onEnd(rec);
  })();
}
if (typeof document !== 'undefined') document.addEventListener('click', e => {
  const b = e.target.closest('[data-vc]'); if (!b || b.tagName === 'INPUT') return;
  if (b.dataset.vc === 'opt' && VOICE.onOpt) VOICE.onOpt(+b.dataset.i);
  else if (VOICE.onControl) VOICE.onControl(b);
});
if (typeof document !== 'undefined') document.addEventListener('change', e => { const m = e.target.closest('input[data-vc="mute"]'); if (m) { VOICE.muted = m.checked; if (m.checked) { const s = vSynth(); if (s) try { s.cancel(); } catch (err) {} } } });

/* ---------- The calls switched on for this site ---------- */
const VOICE_CFG = cleanVoiceConfig(typeof SITE !== 'undefined' ? SITE.voiceCalls : null);
const VOICE_POOL = (function () {
  const names = voiceNames(VOICE_CFG);
  return voiceAll(VOICE_CFG).filter(c => VOICE_CFG.on.includes(c.id) && !voiceProblems(c).length).map(c => voiceScene(c, names));
})();
