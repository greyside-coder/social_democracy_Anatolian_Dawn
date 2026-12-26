/* Ekran denemesi: node test/ekran.js [klasör] [parti:hikâye] [light|dark] [telefon|genis] [yazı boyu 0-2] [kopus|rejim|erken]. Playwright gerekir. */
const { chromium, devices } = require('playwright'), path = require('path');
(async () => {
  const [, , out = '/tmp/sh', hik = 'shp:0', tema = 'light', boyut = 'telefon', boy = '0', kop = ''] = process.argv; let koptu = 0; require('fs').mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), x = await b.newContext({ ...(boyut === 'genis' ? { viewport: { width: 1440, height: 900 } } : devices['iPhone 13']), deviceScaleFactor: 1, colorScheme: tema }), p = await x.newPage(), hata = [];
  p.on('pageerror', e => hata.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && hata.push(m.text()));
  await p.addInitScript(b => { if (b !== '0' && !localStorage['turkiye1989-ayar']) localStorage['turkiye1989-ayar'] = JSON.stringify({ tema: 'oto', boy: +b, ses: 1 }); }, boy);
  // file:// adresinde Chromium yenilemede kaydı kaybedebiliyor, bu yüzden küçük bir sunucu açılır.
  const sunucu = require('http').createServer((q, r) => r.setHeader('content-type', 'text/html; charset=utf-8').end(require('fs').readFileSync(path.join(__dirname, '../cikti/index.html')))).listen(0);
  await p.goto('http://localhost:' + sunucu.address().port);
  const cek = async (ad, tam) => {
    await p.waitForTimeout(tam ? 700 : 200);
    const s = await p.evaluate(() => { const L = []; if (document.documentElement.scrollWidth > innerWidth) L.push('yatay taşma ' + (document.documentElement.scrollWidth - innerWidth)); document.querySelectorAll('button,select,summary').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.height < 43.5 && !e.classList.contains('pl')) L.push('küçük düğme ' + e.textContent.slice(0, 20) + ' ' + r.height); if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth && e.tagName === 'BUTTON') L.push('düğme taşması ' + e.textContent.slice(0, 25)); }); if (/undefined|NaN|\[object/.test(document.body.innerText)) L.push('boş değer'); return L; });
    s.forEach(z => hata.push(ad + ' ' + z)); await p.screenshot({ path: `${out}/${ad}.png`, fullPage: !!tam });
  };
  await cek('01-pusula', 1); const [parti, sira] = hik.split(':');
  await p.click(`[data-parti=${parti}]`); await p.click('[data-is=hikayeler]'); await p.locator('[data-hik]').nth(+sira).click(); await cek('03-hikaye', 1);
  if (parti === 'yeni') { await p.fill('[data-yaz=ad]', 'dyp'); if (await p.locator('[data-is=basla]').isEnabled()) hata.push('ad çakışması başta yakalanmadı'); await p.fill('[data-yaz=ad]', 'çınar'); await p.fill('[data-yaz=uzun]', 'Büyük Çınar <i>Hareketi ve Dayanışma'); await p.locator('[data-kok]').nth(Math.floor(Math.random() * 5)).click(); await p.locator('[data-cizgi]').nth(Math.floor(Math.random() * 7)).click(); await p.click('[data-amb=cinar]'); await p.locator('path[data-il="72"]').first().dispatchEvent('click'); if (await p.locator('[data-mem]').inputValue() !== '56') hata.push('memleket haritadan seçilmedi'); await p.selectOption('[data-mem]', '60'); await cek('03b-kurucu', 1); }
  await p.click('[data-is=basla]'); await cek('04-acilis');
  const cekildi = {}, tik = async s => { const l = p.locator(s), n = await l.count(); if (n) await l.nth(Math.floor(Math.random() * n)).click(); return n; };
  for (let i = 0; i < 4000; i++) {
    const t = await p.evaluate(() => { const m = document.querySelector('main'), h = m.textContent; return document.querySelector('.bugun') ? 'bugun' : m.querySelector('[data-rej]') ? 'rejsec' : m.querySelector('[data-rejh]') ? 'rejproje' : m.querySelector('[data-yasa]') ? 'yasa' : m.querySelector('.oyt') ? 'oyolay' : /Oy dağılımı ve eşikler|teklif ve oylama kurgudur/.test(h) ? 'oylama' : m.querySelector('.kunye')?.textContent.includes('Halk oylaması') ? 'rejgun' : m.querySelector('.cbl') ? 'cbtur' : m.querySelector('.kunye')?.textContent.includes('Cumhurbaşkanı seçimi') ? 'cbaday' : /Doksanlar bitti, siyaset/.test(h) ? 'bitis' : /Burada bırakıyor/.test(h) ? 'bitir' : document.querySelector('.gecebas') ? 'gece' : m.querySelector('[data-bol]') ? 'ilorgut' : m.querySelector('[data-kan]') ? 'kurultay' : m.querySelector('[data-cizgi]') ? 'kur' : m.querySelector('.sayim') ? 'sayim' : m.querySelector('.ambbuyuk') ? 'kuruldu' : m.querySelector('.kunye')?.textContent.includes('Rakip hamlesi') ? 'hamle' : m.querySelector('[data-mesaj]') ? 'gezi' : m.querySelector('[data-aday]') ? 'aday' : m.querySelector('[data-bak]') ? 'bakanlik' : /koltuk var\. Her/.test(h) ? 'kadro' : m.querySelector('[data-hm],.tr') ? 'secim' : /Hükümeti kim/.test(h) ? 'dugum' : m.querySelector('.desteler') ? 'gundem' : m.querySelector('.manset.sakin') ? 'sonuc' : 'olay'; });
    if (t === 'gece') {
      const k = cekildi.gece = (cekildi.gece || 0) + 1; if (k < 3) { await p.waitForTimeout(4000); await cek('gece' + k + 'a', 1); await p.click('[data-is=gecehiz]'); await p.waitForTimeout(1800); await cek('gece' + k + 'b'); if (k === 1) await p.waitForSelector('[data-is=gecebit]', { timeout: 20000 }); }
      if (await p.locator('[data-is=gecegec]').count()) await p.click('[data-is=gecegec]'); if (k < 3) await cek('gece' + k + 'c', 1);
      if (k === 2) { await p.reload(); await p.click('[data-is=devam]'); await p.click('[data-is=gecegec]'); } await p.click('[data-is=gecebit]'); continue;
    }
    if (t === 'rejsec') { for (const k of ['refah', 'meclis', 'baskanlik']) { await p.click(`main [data-rej=${k}]`); if (!cekildi.rejsec) await cek('rejsec-' + k, 1); } if (kop === 'rejim') { const L = ['baskanlik', 'meclis', 'refah']; await p.click(`main [data-rej=${L[+(process.env.REJ || 0)]}]`); const b_ = p.locator('main button:not([disabled])', { hasText: 'Projeyi açıkla' }); if (await b_.count()) { await b_.click(); await cek('rejaciklandi', 1); } else await p.locator('main button', { hasText: 'Gündeme dön' }).click(); continue; } }
    if (t === 'rejproje' && await p.locator('main [data-rejh]:not([disabled])').count()) { if (!cekildi.rejproje) await p.locator('main .ac summary').first().click(); await tik('main [data-rejh]:not([disabled])'); await p.waitForTimeout(80); }
    if (kop === 'rejim' && t === 'rejproje') { const o = p.locator('main button:not([disabled])', { hasText: 'Meclis\'te oyla' }); if (await o.count()) { await cek('rejproje-dolu', 1); await o.click(); await cek('rejmeclis', 1); } await p.locator('main button', { hasText: 'Gündeme dön' }).click(); continue; }
    if (t === 'bitis') { await cek('bitis', 1); await p.locator('main button', { hasText: 'Devam et' }).click(); continue; }
    if (t === 'bitir') { if (!cekildi.bitir) { cekildi.bitir = 1; await cek('bitir', 1); } await p.locator('main button', { hasText: kop === 'erken' ? 'Bitir' : 'Devam et' }).click(); continue; }
    if (t === 'gundem' && await p.locator('main [data-git]').count() && (cekildi.butce || 0) < 6 && Math.random() < .08) { cekildi.butce = (cekildi.butce || 0) + 1; await p.click('main [data-git=butce]'); for (let j = 0; j < 3; j++) if (await p.locator('[data-but]:not([disabled])').count()) await tik('[data-but]:not([disabled])'); await cek('butce' + cekildi.butce, 1); if (boyut !== 'genis') await p.click('[data-sekme=oyun]'); }
    if (t === 'ilorgut') await tik('[data-bol]');
    if (t === 'kurultay' && cekildi.kurultay) { await p.locator('main button', { hasText: 'Kurultayı atla' }).click(); continue; }
    if (t === 'kurultay') { if (!cekildi.kurultay) await cek('kurultay0', 1); while (await p.locator('[data-hamle]:not([disabled])').count()) { await tik('[data-kan]'); await tik('[data-hamle]:not([disabled])'); } }
    if (t === 'kur') { await tik('[data-cizgi]'); await tik('[data-renk]'); await tik('[data-amb]'); await p.fill('[data-yaz=ad]', 'shp'); if (!await p.locator('.hata').textContent() || await p.locator('main .secenek [data-sec="0"]').isEnabled()) hata.push('ad çakışması yakalanmadı'); await p.fill('[data-yaz=ad]', 'ışık'); await p.fill('[data-yaz=uzun]', 'Uzun <b>Adlı & Sınırda Bir Parti Adı Dene'); await p.fill('[data-yaz=lid]', 'Ayşe Yılmazoğlu Karaca'); }
    if (t === 'gezi') { for (const no of [34, 21, 6]) await p.locator(`main path[data-il="${no}"]`).first().dispatchEvent("click"); await tik('main [data-mesaj]'); }
    if (t === 'aday') for (let j = 0; j < 4; j++) await tik('main [data-aday]');
    if (t === 'bakanlik') { await p.click('main [data-bak=tarim]'); await p.click('main [data-bak=calisma]'); if (!await p.locator('main [data-sec]:not([disabled])').count()) await p.click('main [data-bak=tarim]'); }
    if (t === 'kadro') for (let j = 0; j < 9 && await p.locator('main [data-sec][aria-pressed=true]').count() < 3; j++) await tik('main [data-sec][aria-pressed=false]:not([disabled])');
    const kez = cekildi[t] || 0, geç = await p.evaluate(() => +document.querySelector('.bant .t')?.textContent.slice(-4) || 0);
    if (!kez || (t === 'secim' && kez < 4) || (/hamle|sayim|rej|cb|oy|yasa/.test(t) && kez < 4) || (t === 'gundem' && (kez === 1 && geç >= 1994 || kez === 2 && geç >= 2018))) {
      cekildi[t] = kez + 1; await cek(t + (kez + 1), t !== 'olay');
      if (t === 'secim' && await p.locator('[data-hm]').count()) { await p.locator('[data-hm]').last().click(); await p.locator('path[data-il="6"]').first().dispatchEvent("click"); await cek('secim' + (kez + 1) + '-gercek', 1); }
      if (t === 'gundem') {
        if (boyut === 'genis') for (const y of ['sol', 'sag']) for (const a of await p.locator(`[data-alt^="${y}:"]`).evaluateAll(L => L.map(z => z.dataset.alt))) { await p.click(`[data-alt="${a}"]`); await cek('g' + kez + '-' + a.replace(':', '-')); }
        else {
          for (const s of ['harita', 'ulke', 'parti', 'gazete']) { await p.click(`[data-sekme=${s}]`); const A = await p.locator('[data-alt]').evaluateAll(L => L.map(z => z.dataset.alt)); if (!A.length) await cek('p' + kez + '-' + s, 1); for (const a of A) { await p.click(`[data-alt="${a}"]`); await cek('p' + kez + '-' + a.replace(':', '-'), 1); } }
          await p.click('[data-sekme=harita]'); for (const k of await p.locator('[data-hm]').evaluateAll(L => L.map(z => z.dataset.hm))) { await p.click(`[data-hm="${k}"]`); await p.locator('path[data-il="25"]').first().dispatchEvent("click"); await cek('h' + kez + '-' + k, 1); }
          await p.click('[data-is=buyut]'); await cek('h' + kez + '-buyuk'); await p.click('[data-is=buyut]');
        }
        await p.locator('[data-pt]').first().click().catch(() => {}); await cek('yaprak-parti'); await p.keyboard.press('Escape'); await p.click('[data-is=ayar]'); await cek('yaprak-ayar'); await p.click('[data-is=basarim]'); await cek('yaprak-basarim'); await p.click('.kapat');
        await p.reload(); await p.click('[data-is=devam]'); if (boyut !== 'genis') await p.click('[data-sekme=oyun]');
      }
    }
    if (t === 'bugun') break;
    if (kop === 'rejim' && t === 'gundem' && koptu < 4 && cekildi.gundem) { // hükümetteyken projeyi aç, ikna edilmiş say, oylamaya götür
      const r = p.locator('main button:not([disabled])', { hasText: /Büyük hamle|Projeyi aç/ });
      if (await r.count()) {
        koptu++; await p.evaluate(() => { const k = 'turkiye1989-kayit-1', x = JSON.parse(localStorage[k]), q = x.s.qualities; q.ordu = 40; if (q.rej) { q.rej.ek = 45; q.rej.m = 45; for (const y in q.r) q.r[y] = 90; } localStorage[k] = JSON.stringify(x); }); await p.reload(); await p.click('[data-is=devam]'); await cek('rejgundem' + koptu, 1); await r.first().click(); continue;
      }
    }
    if (kop === 'kopus' && t === 'gundem' && !koptu && ++koptu) { await p.evaluate(() => { const k = 'turkiye1989-kayit-1', x = JSON.parse(localStorage[k]); x.s.qualities.birlik = 40; localStorage[k] = JSON.stringify(x); }); await p.reload(); await p.click('[data-is=devam]'); await p.locator('main button', { hasText: 'Partiden ayrıl' }).click(); continue; }
    const S = p.locator('main [data-sec]:not([disabled]):not([aria-pressed])').filter({ hasNotText: t === 'kur' ? 'Vazgeç' : /Partiden ayrıl|Siyaseti bırak/ }), n = await S.count(); if (!n) { hata.push('çıkmaz ' + t); break; }
    await S.nth(Math.floor(Math.random() * n)).click();
  }
  console.log(hik, tema, boyut, Object.keys(cekildi).join(' '), hata.length ? '\nHATALAR: ' + [...new Set(hata)].slice(0, 25).join('\n') : 'hata yok'); await b.close(); sunucu.close();
})();
