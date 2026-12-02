/* A Day Online: makes one folder per department (finance/, it/, …) so each has its own link,
   for example https://<account>.github.io/<repository>/finance/ . Run after adding a department file:
   node tools/make-department-pages.js */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const NOT = ['core.js', 'setup.js', 'apply.js', 'custom.js', 'codes.js', 'voice.js'];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let n = 0;
for (const f of fs.readdirSync(path.join(ROOT, 'modules')).filter(f => f.endsWith('.js') && !NOT.includes(f))) {
  const id = f.replace(/\.js$/, ''), src = fs.readFileSync(path.join(ROOT, 'modules', f), 'utf8');
  const m = src.match(/label:\s*(['"`])((?:\\.|(?!\1).)*)\1/); const label = m ? m[2].replace(/\\(.)/g, '$1') : id;
  const target = `../index.html?dept=${id}`;
  fs.mkdirSync(path.join(ROOT, id), { recursive: true });
  fs.writeFileSync(path.join(ROOT, id, 'index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>A Day Online · ${esc(label)}</title>
<meta http-equiv="refresh" content="0; url=${target}">
<link rel="canonical" href="${target}">
</head>
<body style="font-family:system-ui,sans-serif; padding:24px">
<!-- Department link: opens the game for ${esc(label)} only. Made by tools/make-department-pages.js -->
<script>location.replace(${JSON.stringify(target)} + location.hash);</script>
<p>Opening A Day Online · ${esc(label)}… <a href="${target}">Continue</a></p>
</body>
</html>
`);
  n++;
}
console.log(`Made ${n} department pages.`);
