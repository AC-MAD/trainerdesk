// Ausführen: node tests/site.check.js – prüft noindex, Rechtsseiten, Links, heikle Aussagen
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const pages = fs.readdirSync(root).filter(f => f.endsWith('.html'));
for (const f of ['impressum.html', 'datenschutz.html']) assert.ok(pages.includes(f), f + ' fehlt');
const banned = [/Beliebt/, /DSGVO-(freundlich|konform)/i, /monatlich kündbar/i, /in Sekunden/i, /Abrechnung fertig/];
for (const p of pages) {
  const s = fs.readFileSync(path.join(root, p), 'utf8');
  assert.ok(/<meta name="robots" content="noindex,nofollow">/.test(s), p + ': noindex fehlt');
  assert.ok(s.includes('href="impressum.html"') && s.includes('href="datenschutz.html"'), p + ': Rechtslinks fehlen');
  for (const b of banned) assert.ok(!b.test(s), p + ': ' + b);
  for (const m of s.matchAll(/(?:href|src)="([^"#?:]+)/g)) if (!m[1].startsWith('data')) assert.ok(fs.existsSync(path.join(root, m[1])), p + ': Link ' + m[1]);
  console.log('✓', p);
}
