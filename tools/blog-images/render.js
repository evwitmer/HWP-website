// Renders a 1200x630 featured image for a blog post in the HWP house style.
// Usage (from this folder, needs Node + Playwright: npm i -D playwright && npx playwright install chromium):
//   node render.js <slug> "<eyebrow>" "<title, wrap a phrase in <em>…</em> for green>" "<subtitle>" <photo path from repo root> "<stamp>" [title font size px]
// Writes ../../assets/img/blog/<slug>.webp/.jpg/-sm.webp via sharp if installed, else a PNG next to this script.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [slug, EYEBROW, TITLE, SUB, IMG, STAMP, FS = '80'] = process.argv.slice(2);
if (!STAMP) { console.error('See usage at the top of render.js'); process.exit(1); }
const vars = { EYEBROW, TITLE, SUB, IMG: '../../' + IMG, STAMP, FS: FS + 'px', POS: 'center' };
let html = fs.readFileSync(path.join(__dirname, 'template.html'), 'utf8');
for (const k in vars) html = html.split('{{' + k + '}}').join(vars[k]);
const tmp = path.join(__dirname, '_render.html'); fs.writeFileSync(tmp, html);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  const png = path.join(__dirname, slug + '.png'); await p.screenshot({ path: png }); await b.close(); fs.unlinkSync(tmp);
  try {
    const sharp = require('sharp'); const out = path.join(__dirname, '../../assets/img/blog/' + slug);
    await sharp(png).webp({ quality: 84 }).toFile(out + '.webp');
    await sharp(png).jpeg({ quality: 86, progressive: true }).toFile(out + '.jpg');
    await sharp(png).resize(600, 315).webp({ quality: 82 }).toFile(out + '-sm.webp');
    fs.unlinkSync(png); console.log('Wrote assets/img/blog/' + slug + '.{webp,jpg} and -sm.webp');
  } catch (e) { console.log('Wrote ' + png + ' (install sharp to export webp/jpg automatically)'); }
})();
