/* Telefon ekranı denemesi: node test/ekran.js [klasör]. Playwright gerekir. */
const { chromium, devices } = require('playwright'), path = require('path');
(async () => {
  const out = process.argv[2] || '/tmp/sh', hik = process.argv[3] || 'shp:0'; require('fs').mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), x = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1, colorScheme: process.argv[4] || 'light' }), p = await x.newPage(), hata = [];
  p.on('pageerror', e => hata.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && hata.push(m.text()));
  await p.goto('file://' + path.join(__dirname, '../cikti/index.html')); let n = 0;
  const cek = async (ad, tam) => { await p.waitForTimeout(tam ? 750 : 250); const w = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (w > 0) hata.push(ad + ' yatay taşma ' + w); await p.screenshot({ path: `${out}/${ad}.png`, fullPage: !!tam }); };
  await cek('01-pusula', 1); const [parti, sira] = hik.split(':');
  await p.click(`[data-parti=${parti}]`); await cek('02-secildi'); await p.click('[data-is=hikayeler]'); await p.locator('[data-hik]').nth(+sira).click(); await cek('03-hikaye', 1);
  await p.click('[data-is=basla]'); await cek('04-acilis');
  const cekildi = {};
  for (let i = 0; i < 900; i++) {
    const t = await p.evaluate(() => { const m = document.querySelector('main'); return m.querySelector('.harita') ? 'secim' : document.querySelector('.bugun') ? 'bugun' : /Hükümeti kim/.test(m.textContent) ? 'dugum' : /Bu iki ayda/.test(m.textContent) ? 'gundem' : m.querySelector('.manset.sakin') ? 'sonuc' : 'olay'; });
    if (!cekildi[t] || (t === 'secim' && cekildi[t] < 2)) { cekildi[t] = (cekildi[t] || 0) + 1; if (t === 'gundem') { await cek('gundem'); for (const s of ['ulke', 'parti', 'arsiv']) { await p.click(`[data-sekme=${s}]`); await cek('sekme-' + s, 1); } await p.reload(); await cek('devam'); await p.click('[data-is=devam]'); } else await cek(t + cekildi[t], t !== 'olay'); }
    if (t === 'bugun') break;
    const k = p.locator('main [data-sec]:not([disabled])'); await k.nth(Math.floor(Math.random() * await k.count())).click();
  }
  console.log(Object.keys(cekildi).join(' '), hata.length ? 'HATALAR: ' + [...new Set(hata)].join('\n') : 'hata yok'); await b.close();
})();
