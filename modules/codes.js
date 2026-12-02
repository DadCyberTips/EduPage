/* A Day Online: completion codes (GitHub edition, which has no server).
   At the end of a day the player enters their email and gets a code such as ADO-7Q2KD-M4XRA.
   The code holds the date, department and both scores; its check digits are tied to the email and to
   this site's codeSalt (config.js), so a code can't simply be reused under someone else's email.
   This deters casual copying; it is not tamper-proof (anyone can read this page's source). */
const ADO_CODE_EPOCH = Date.UTC(2026, 0, 1);
const ADO_B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const adoDeptIds = () => Object.keys(DEPTS).sort();

async function adoCheck(salt, email, payload) {
  const data = new TextEncoder().encode(`${salt}|${String(email).trim().toLowerCase()}|${payload}`);
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  return (h[0] << 8) | h[1];
}
async function adoMakeCode({ salt, email, dept, callsPct, flagsPct, when = new Date() }) {
  const day = Math.max(0, Math.min(16383, Math.floor((when.getTime() - ADO_CODE_EPOCH) / 864e5)));
  const di = Math.max(0, adoDeptIds().indexOf(dept));
  const payload = (BigInt(day) << 20n) | (BigInt(di & 63) << 14n) | (BigInt(Math.round(callsPct) & 127) << 7n) | BigInt(Math.round(flagsPct) & 127);
  let n = (payload << 16n) | BigInt(await adoCheck(salt, email, payload.toString()));
  let s = ''; for (let i = 0; i < 10; i++) { s = ADO_B32[Number(n & 31n)] + s; n >>= 5n; }
  return `ADO-${s.slice(0, 5)}-${s.slice(5)}`;
}
/* Returns {ok, date, dept, callsPct, flagsPct} or {ok:false, reason}. */
async function adoReadCode({ salt, email, code }) {
  /* Forgive common typos in the 10 code characters (O for 0, I or L for 1), but not in the ADO prefix. */
  const raw = String(code || '').toUpperCase().match(/AD[O0]-?([0-9A-Z]{5})-?([0-9A-Z]{5})/);
  const fix = t => t.replace(/[IL]/g, '1').replace(/O/g, '0');
  const m = raw && [raw[0], fix(raw[1]), fix(raw[2])];
  if (!m) return { ok: false, reason: 'not a code' };
  let n = 0n; for (const ch of m[1] + m[2]) { const v = ADO_B32.indexOf(ch); if (v < 0) return { ok: false, reason: 'not a code' }; n = (n << 5n) | BigInt(v); }
  const check = Number(n & 0xFFFFn), payload = n >> 16n;
  if (check !== await adoCheck(salt, email, payload.toString())) return { ok: false, reason: 'code does not match this email' };
  const day = Number(payload >> 20n), di = Number((payload >> 14n) & 63n), calls = Number((payload >> 7n) & 127n), flags = Number(payload & 127n);
  return { ok: true, code: `ADO-${m[1]}-${m[2]}`, date: new Date(ADO_CODE_EPOCH + day * 864e5), dept: adoDeptIds()[di] || '', callsPct: calls, flagsPct: flags };
}
