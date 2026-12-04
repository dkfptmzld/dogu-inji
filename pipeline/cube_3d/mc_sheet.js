// 확인용: node mc_sheet.js <out.png> [full|half|export 폴더]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.setContent('<canvas id=c></canvas><script>' + fs.readFileSync(path.join(__dirname, 'src/mirror_cards.js'), 'utf8') + '</script>');
  const mode = process.argv[3] || 'sheet';
  if (mode === 'export') { const dir = process.argv[2]; fs.mkdirSync(dir, { recursive: true });
    for (let i = 0; i < 10; i++) { const d = await p.evaluate(i => { const c = document.getElementById('c'); c.width = 1200; c.height = 840; const g = c.getContext('2d'); mcDraw(g, i, 0, 0, 2, false); return c.toDataURL().split(',')[1]; }, i);
      fs.writeFileSync(path.join(dir, `full${i + 1}.png`), Buffer.from(d, 'base64')); } }
  else { const d = await p.evaluate(() => { const c = document.getElementById('c'); c.width = 5 * 640 + 20; c.height = 4 * 440 + 20; const g = c.getContext('2d'); g.fillStyle = '#ccc'; g.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < 10; i++) { const x = 20 + (i % 5) * 640, y = 20 + Math.floor(i / 5) * 880; mcDraw(g, i, x, y, 1, false); mcDraw(g, i, x + 150, y + 440, 1, true); } return c.toDataURL().split(',')[1]; });
    fs.writeFileSync(process.argv[2], Buffer.from(d, 'base64')); }
  await b.close(); })();
