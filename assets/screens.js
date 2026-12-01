/* A Day Online: mock-screen helpers (mail, chat, phone, web) and red-flag categories. Shared by both pages. */
/* ---------- Mock-screen helpers ---------- */
const H = (id, html, cls='') => `<span class="hot ${cls}" data-f="${id}" tabindex="0" role="button" aria-pressed="false">${html}</span>`;
const bar = tm => `<div class="phone-bar"><span>${tm.replace(/ (AM|PM)/,'')}</span><span>5G ▮▮▮</span></div>`;
const P = (tm, av, name, sub, msgs) => `<div class="phone">${bar(tm)}
  <div class="sms-head"><div class="avatar">${av}</div><div class="sms-name">${name}</div><div class="sms-sub">${sub}</div></div>
  <div class="sms-body">${msgs.map(m=>`<div class="bubble">${m}</div>`).join('')}</div></div>`;
const CALL = (tm, name, sub, lines) => `<div class="phone">${bar(tm)}
  <div class="call-head"><div class="avatar">☎</div><div class="sms-name">${name}</div><div class="sms-sub">${sub}</div></div>
  <div class="sms-body">${lines.map(([w,x])=>`<div class="bubble ${w==='You'?'me':''}"><span class="spk">${w}</span>${x}</div>`).join('')}</div>
  <div class="call-btns" aria-hidden="true"><i></i><i></i></div></div>`;
const WIN = (barHtml, inner) => `<div class="win"><div class="win-bar"><div class="lights"><i></i><i></i><i></i></div>${barHtml}</div>${inner}</div>`;
const MAIL = (app, {banner='', subj, from, to, body}) => WIN(`<span>${app}</span>`, `${banner}<div class="mail-head"><div class="subj">${subj}</div>
  <div><span class="lbl">From</span>${from}</div><div><span class="lbl">To</span>${to}</div></div><div class="mail-body">${body}</div>`);
const CHAT = (app, head, av, msgs) => WIN(`<span>${app}</span>`, `<div class="chat-head"><div class="avatar">${av}</div><div>${head}</div></div>
  <div class="chat-body">${msgs.map(([w,x])=>`<div class="msg ${w==='You'?'me':''}"><div class="avatar">${w==='You'?'Me':av}</div><div><div class="whoname">${w}</div>${x}</div></div>`).join('')}</div>`);
/* Microsoft Teams and Slack windows: drawn in each app's colours, no logos.
   msgs: [who, html] or [who, html, initials]; who 'You' is the player. note: a banner under the header. */
const initialsOf = s => String(s).replace(/<[^>]+>/g,' ').replace(/&[#\w]+;/g,' ').split(/\s+/).filter(w=>/^[A-Za-z]/.test(w)).slice(0,2).map(w=>w[0].toUpperCase()).join('') || '?';
const chatMsgs = msgs => msgs.map(([w,x,av])=>`<div class="msg ${w==='You'?'me':''}"><div class="avatar">${w==='You'?'Me':(av||initialsOf(w))}</div><div><div class="whoname">${w}</div>${x}</div></div>`).join('');
const TEAMS = (name, sub, msgs, note='') => WIN(`<span class="app-dot teams-dot"></span><span>Microsoft Teams · Chat</span>`,
  `<div class="teams"><div class="chat-head"><div class="avatar">${initialsOf(name)}</div><div>${name}${sub?`<div class="chat-sub">${sub}</div>`:''}</div></div>${note?`<div class="chat-note">${note}</div>`:''}<div class="chat-body">${chatMsgs(msgs)}</div></div>`);
const SLACK = (workspace, where, msgs, note='') => WIN(`<span class="app-dot slack-dot"></span><span>Slack · ${workspace}</span>`,
  `<div class="slack"><div class="chat-head"><div>${where}</div></div>${note?`<div class="chat-note">${note}</div>`:''}<div class="chat-body">${chatMsgs(msgs)}</div></div>`);
const EXT_TAG = (label='External') => `<span class="ext-tag">${label}</span>`;
const WEB = (url, page) => WIN(`<div class="addr">${url}</div>`, `<div class="page">${page}</div>`);
const APP = (app, inner) => WIN(`<span>${app}</span>`, `<div class="page">${inner}</div>`);
const BOOT = `<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M30 10h34l4 40 34 14c8 4 10 10 10 18v6H18l-2-10 8-6z" fill="#8a5a32"/><path d="M16 88h96v8H16z" fill="#2b2b2b"/><path d="M34 22h28M34 32h30M34 42h32" stroke="#e7c9a2" stroke-width="3"/></svg>`;

const CATS = {
  urgency: ['Pressure to act fast', 'Real organizations give you time. A countdown, threat or alarm is your cue to slow down.'],
  sender:  ["Sender doesn't check out", 'Look at the real address, number or profile, not the display name. Strangers and lookalikes are warning signs.'],
  link:    ["Web address doesn't match", 'Read the domain just before the first single slash. Lookalikes add words or misspell the real name.'],
  payment: ['Strange way to pay', 'Gift cards, Zelle, Cash App, crypto, cash couriers or a tiny "fee" are how scammers get paid.'],
  data:    ['Asks for codes, ID, photos or personal details', 'Never share sign-in codes, passwords, ID, photos or account numbers with someone who contacted you.'],
  contact: ['Wants you to call or message them', 'Contact companies using details you find yourself: the back of your card, the official website or app.'],
  toogood: ['Too good to be true', 'Huge discounts, easy money, surprise prizes and instant romance are bait.'],
  secrecy: ['Secrecy or switching apps', '"Keep this between us" or "message me on another app" means they want to avoid anyone checking.'],
};
const KID_CATS = {
  urgency: ['Hurry-up tricks', 'If something says "hurry!", stop and ask a grown-up.'],
  sender:  ['Strangers and pretenders', 'People online can pretend to be anyone, even a kid or the game.'],
  link:    ['Weird links and websites', 'Only get games and updates from the app store, with a grown-up.'],
  data:    ['Asking for passwords, photos or where you live', 'Your password, photos, school and address are private. Keep them that way.'],
  toogood: ['Free stuff that seems too good', 'Free coins, skins and prizes from strangers are tricks.'],
  secrecy: ['Secrets from your grown-ups', 'A safe friend never asks you to keep secrets. Always tell.'],
  payment: ['Asking for money', 'Only grown-ups decide about buying things.'],
  contact: ['Asking you to call', 'Ask a grown-up before contacting anyone.'],
};

