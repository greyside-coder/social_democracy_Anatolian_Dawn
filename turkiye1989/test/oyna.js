/* Otomatik oynayıcı: node test/oyna.js [oyun sayısı]
   Kopuş denemesi: node test/oyna.js 10 shp,dyp kopus
   Büyük hamle denemesi: node test/oyna.js 10 shp,dyp rejim
   1999'da biten oyunlar: node test/oyna.js 10 shp,dyp kisa
   Her hikâyeyi rastgele ve "tarihe sadık" oynar, çökme ve çıkmaz arar, seçim sonuçlarını özetler. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const w = { console, Math, JSON }; w.window = w; vm.createContext(w);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../cikti/oyun.js'), 'utf8'), w);
const T = w.T, N = +process.argv[2] || 30, KOP = process.argv[4] === 'kopus', REJ = process.argv[4] === 'rejim', KISA = process.argv[4] === 'kisa', RS = {}, CB = {}, OL = {}, KS = {}, OY = {}, VOT = {}, AB = { oyun: 0, muz: 0, fasil: 0, uye: 0 }, D = w.Dendry; let BUT = 0;
/* Büyük hamlede ne yapacağını seçer: rejim denemesinde akıllı, öteki denemelerde rastgele */
function rejimHamle(Q, S) {
  const bul = r => S.find(x => r.test(x.c.id)), don = bul(/gundem$/), R = Q.rej, yaz = k => { const x = RS[Q.rejSec || R.k] ||= {}; x[k] = (x[k] || 0) + 1; };
  if (!R) { const b = bul(/_basla$/); if (!b || (!REJ && Math.random() < .3)) return don; yaz('başlama'); return b; }
  const h = T.rejHalk(Q, R.k), M = T.rejMeclis(Q, R.k), yasa = T.REJ[R.k].yasa, z = RS[R.k] ||= {}; z['en yüksek destek'] = Math.max(z['en yüksek destek'] || 0, Math.round(h));
  if (R.hT !== Q.tur) T.rejHamle(Q, !REJ ? Object.keys(T.REJH)[Math.floor(Math.random() * 4)] : Q.ordu > 62 ? 'asker' : !yasa && h < 54 ? Q.kasa >= .6 ? 'meydan' : 'guvence' : M.evet < M.gerek + 6 && !R.gecti ? 'vekil' : 'guvence');
  const o = bul(/_oyla$/), d = bul(/_dogrudan$/); if (REJ ? o && M.evet >= M.gerek + 4 && (yasa || h > 51) : o && Math.random() < .2) return o;
  if (REJ ? d && h > 54 && Q.ordu < 54 && Q.tur > R.t0 + 5 : d && Math.random() < .1) { yaz('doğrudan'); return d; } return !REJ && Math.random() < .1 && bul(/_birak$/) || don;
}
function oyna(hid, tarihci, zor) {
  let ch = [], metin = 0, adim = 0; const gor = new Set(), oyn = new Set(), son = {};
  const UI = function () {}; D.UserInterface.makeParentOf(UI);
  UI.prototype.displayChoices = c => { ch = c; }; UI.prototype.displayContent = p => { metin += JSON.stringify(p).length; const s = JSON.stringify(p); if (/undefined|NaN/.test(s)) throw new Error('metinde boş değer: ' + s); };
  UI.prototype.displayGameOver = () => { throw new Error('beklenmeyen oyun sonu'); };
  const e = new D.DendryEngine(new UI(), w.OYUN); e.beginGame([1, 2, 3, 4]);
  const Q = e.state.qualities; const KR = L => L[Math.floor(Math.random() * L.length)], K = T.HIK[hid].p === 'yeni' ? Object.assign(T.kurBos(), { kok: KR(T.KOKSIRA), cizgi: KR(T.CIZGISIRA), il: 1 + Math.floor(Math.random() * 67) }) : undefined;
  T.yeni(Q, hid, zor, K); T.acilis && T.acilis(Q); e.goToScene('oyun.acilis');
  while (e.state.sceneId !== 'oyun.gunumuz') {
    if (++adim > 4000) throw new Error('sonsuz döngü ' + e.state.sceneId);
    gor.add(e.state.sceneId); let S = ch.map((c, i) => ({ c, i })).filter(x => x.c.canChoose !== false);
    if (S.some(x => x.c.id === 'root')) throw new Error('kilit: ' + e.state.sceneId);
    if (e.state.sceneId.includes('kampanya') && !/_\d$/.test(e.state.sceneId) && Math.random() < .5) { Q.kasa = 0; ch = e.choiceCache = e._compileChoices(e.getCurrentScene()); S = ch.map((c, i) => ({ c, i })).filter(x => x.c.canChoose !== false); if (!S.length) throw new Error('parasız kilit: ' + e.state.sceneId); }
    if (!S.length && !/kuruldu|kurultay$/.test(e.state.sceneId)) throw new Error('çıkmaz: ' + e.state.sceneId);
    if (e.state.sceneId.startsWith('oyun.gundem')) S = S.filter(x => !/ilerle|cek_/.test(x.c.id) || Math.random() < .1 || S.length < 3);
    if (/kadro$/.test(e.state.sceneId) && Q.kadro.length === 3) S = S.filter(x => /tamam/.test(x.c.id));
    if (e.state.sceneId === 'oyun.gezi' && Q.gezi) { for (let i = 0; i < 3; i++) T.geziSec(Q, +Object.keys(T.ilOy(Q))[Math.floor(Math.random() * 60)]); Q.gezi.m = Object.keys(T.MESAJ)[Math.floor(Math.random() * 5)]; }
    if (e.state.sceneId === 'oyun.adaylar') T.adayIl(Q).forEach(n => T.adaySec(Q, n, Object.keys(T.ADAY)[Math.floor(Math.random() * 5)]));
    if (e.state.sceneId === 'oyun.kuruldu') { T.BAKANLIK.map(b => b[0]).sort(() => Math.random() - .5).forEach(b => { T.pazSec(Q, b); if (!T.pazOlur(Q)) T.pazSec(Q, b); }); if (!T.pazOlur(Q)) throw new Error('bakanlık seçilemiyor'); }
    if (e.state.sceneId === 'oyun.kurultay' && Math.random() < .5) { let n = 0; while (!T.kurOlur(Q) && n++ < 40) { Q.kl.sec = Math.floor(Math.random() * Q.kanat.length); T.kurHamle(Q, ['gorus', 'liste', 'kaynak', 'baski'][Math.floor(Math.random() * 4)]); } }
    if (e.state.sceneId === 'oyun.ilorgut') { const L = T.ILBOLGE.map(b => b[0]).filter(b => T.ilKalan(Q, b).length); Q.yp.bol = L[Math.floor(Math.random() * L.length)]; }
    if (e.state.sceneId === 'oyun.kur') { T.kurCizgi(Q, T.CIZGISIRA[Math.floor(Math.random() * T.CIZGISIRA.length)]); T.kurYaz(Q, 'ad', 'deneme'); if (T.kurHata(Q)) throw new Error('parti kurulamıyor: ' + T.kurHata(Q)); }
    if (/gezi$|adaylar|kuruldu|kurultay$|kur$/.test(e.state.sceneId)) { ch = e.choiceCache = e._compileChoices(e.getCurrentScene()); S = ch.map((c, i) => ({ c, i })).filter(x => x.c.canChoose !== false); }
    if (/kuruldu|kurultay$/.test(e.state.sceneId) && !S.length) throw new Error('çıkmaz: ' + e.state.sceneId);
    if (e.state.sceneId === 'oyun.bitis' && !Q.devam) { const d = S.find(x => /devam_et/.test(x.c.id)); if (!d) throw new Error('devam seçeneği yok'); S = KISA || (tarihci !== 1 && Math.random() < .1) ? S.filter(x => x !== d) : [d]; }
    if (e.state.sceneId === 'oyun.bitir') S = S.filter(x => /gundem/.test(x.c.id) || Math.random() < .3);
    if (e.state.sceneId.startsWith('oyun.gundem')) { S = S.filter(x => x.c.id !== 'oyun.bitir' || Math.random() < .003); if (Math.random() < .3) { const L = Object.keys(T.BUTCE).flatMap(x => [[x, 1], [x, -1]]).filter(z => T.butOlur(Q, z[0], z[1])); if (L.length) { const z = L[Math.floor(Math.random() * L.length)]; T.butDegis(Q, z[0], z[1]); BUT++; } } }
    if (!KOP) S = S.filter(x => !/ayril|birak/.test(x.c.id)); else { const a = S.find(x => /ayril|kur_tamam/.test(x.c.id)); if (a) S = [a]; }
    if (e.state.sceneId.startsWith('oyun.gundem') || e.state.sceneId === 'oyun.rejim_birak') S = S.filter(x => !/^oyun\.(rejim|yasa)$/.test(x.c.id) || Math.random() < .2);
    let k = S[Math.floor(Math.random() * S.length)];
    if (tarihci === 2 && Math.random() < .85 && !/kadro$/.test(e.state.sceneId)) { const kod = x => String((w.OYUN.scenes[x.c.id].onArrival || [])[0]), pu = x => (kod(x).match(/(birlik-|k\d-|ordu\+|kutup\+)([\d.]+)/g) || []).reduce((a, m) => a + parseFloat(m.split(/[-+]/)[1]) * (/birlik/.test(m) ? 2 : /ordu/.test(m) ? 3 : 1), 0); k = S.slice().sort((a, b) => pu(b) - pu(a))[0]; }
    if (tarihci === 1) { const h = S.find(x => (y => /, 1\);/.test(y) || (z => z && JSON.parse(z[1].replace(/'/g, `"`)).includes(Q.p))(/, (\[[^\]]*\])\.indexOf\(Q\.p\)/.exec(y)))(String((w.OYUN.scenes[x.c.id].onArrival || [])[0]))); if (h) k = h; else if (/dugum/.test(e.state.sceneId)) k = Q.ko1th && S.find(x => /ko1$/.test(x.c.id)) || S.find(x => /muhalefet/.test(x.c.id)) || k; }
    if (REJ && k.c.id.startsWith('kart') && !/_\d$/.test(k.c.id) && Q.rejTest !== Q.tur) { const r = ch.findIndex(c => c.id === 'oyun.rejim' && c.canChoose !== false); if (r >= 0) { Q.rejTest = Q.tur; if (!Q.rej) Q.rejSec = T.REJSIRA[Math.floor(Math.random() * 3)]; k = { i: r, c: ch[r] }; } }
    if (e.state.sceneId === 'oyun.rejim') { if (!Q.rej && !REJ) Q.rejSec = T.REJSIRA[Math.floor(Math.random() * 3)]; ch = e.choiceCache = e._compileChoices(e.getCurrentScene()); k = rejimHamle(Q, ch.map((c, i) => ({ c, i })).filter(x => x.c.canChoose !== false)); ch = e.choiceCache = e._compileChoices(e.getCurrentScene()); k.i = ch.findIndex(c => c.id === k.c.id); }
    if (e.state.sceneId === 'oyun.gundem') { const d = KS[Q.devam ? 'sonra' : 'once'] ||= { tur: 0, enAz: 99, bosEl: 0, az: 0 }, n = T.deste(Q).length + Q.el.length; d.tur++; d.enAz = Math.min(d.enAz, n); d.bosEl += !Q.el.length; d.az += n < 4; }
    const kid = /^kartlar\.((?!aday_|dan_|ku_).+)_\d+$/.exec(k.c.id); // kart iki seçim arasında ikinci kez oynanamaz; açılan kartta üç seçenek olur
    if (kid) { const a = kid[1] + '/' + Q.secimler.length; if (oyn.has(a)) throw new Error('kart tekrarı ' + a); oyn.add(a); const g = ch.filter(c => c.id.startsWith('kartlar.' + kid[1] + '_')).map(c => c.id).join(); if (g.split(',').length !== 3) throw new Error('seçenek sayısı ' + g); const E = OY[kid[1]] ||= { n: 0, ayni: 0 }; if (son[kid[1]]) { E.n++; E.ayni += son[kid[1]] === g; } son[kid[1]] = g; }
    e.choose(k.i); if (e.state.sceneId === 'oyun.rejim_gun') { const s = Q.rejS, n = RS[s.k] ||= {}, a = (s.yol === 2 ? 'doğrudan ' : '') + (s.v ? 'EVET' : 'hayır'); n[a] = (n[a] || 0) + 1; if (Object.values(s.il).some(v => !isFinite(v))) throw new Error('il oyu boş'); }
    if (e.state.sceneId === 'oyun.oylama') { // oylama: sayılar tutmalı, sonuç eşikle uyuşmalı
      const S = Q.oyS, a = (S.yasa ? 'y_' : '') + S.ad.replace(/^.* için oylar$/, 'Çankaya'), z = (VOT[tarihci] ||= {})[Q.yil + ' ' + a] ||= { n: 0, evet: 0, oy: 0, degis: 0 };
      if (S.tip === 'meclis' && (S.L.some(x => x.e < 0 || x.e > x.n) || S.L.reduce((t, x) => t + x.e, 0) !== S.evet && S.evet !== S.gerek || !isFinite(S.evet))) throw new Error('oylama sayısı ' + S.ad);
      if (S.tip === 'halk' && (!isFinite(S.evet) || Object.values(S.il).some(v => !isFinite(v)))) throw new Error('sandık boş ' + S.ad); if (Q.oyla) throw new Error('oylama tekrarı');
      z.n++; z.evet += S.v; z.oy += S.tip === 'kibris' ? S.bar[1][1] : S.evet; z.degis += S.deg; }
    if (e.state.sceneId === 'oyun.yasa') { const L = T.yasaListe(Q); T.yasaSec(Q, L[Math.floor(Math.random() * L.length)]); if (Math.random() < .5) T.yasaKulis(Q); ch = e.choiceCache = e._compileChoices(e.getCurrentScene()); }
    if (e.state.sceneId === 'oyun.son_darbe' && Q.rej) { const n = RS[Q.rej.k] ||= {}; n['projede darbe'] = (n['projede darbe'] || 0) + 1; }
    if (/cb_tur[12]$/.test(e.state.sceneId)) { const C = Q.cbS, L = C.tur === 2 ? C.son : C.R, t = L.reduce((a, r) => a + r.oy, 0); if (Math.abs(t - 100) > .4 || L.some(r => !isFinite(r.oy))) throw new Error('cumhurbaşkanı oyları ' + t); if (C.tarihi && tarihci === 1) { const k = C.yil + '.' + C.tur; (CB[k] ||= []).push(Object.fromEntries(L.map(r => [r.p, r.oy]))); } }
    if (Q.mv) { const t = T.P.reduce((a, p) => a + (Q.mv[p] || 0), 0); if (Q.secimler.length && t !== Q.mvTop) throw new Error('sandalye toplamı ' + t + '/' + Q.mvTop + ' ' + e.state.sceneId); if (T.P.some(p => Q.mv[p] < 0)) throw new Error('eksi sandalye'); }
    if (Q.but && !(isFinite(Q.but.b) && isFinite(Q.but.kd) && isFinite(Q.enf))) throw new Error('bütçe boş');
    if (/^devam\./.test(e.state.sceneId)) OL[e.state.sceneId.replace(/_\d$/, '')] = 1;
    if (e.state.sceneId === 'oyun.secim' && !T.gercekSec(Q.son)) throw new Error('gerçek sonuç yok: ' + Q.son.yil + Q.son.tur);
    if (Q.gece) { const a = T.geceAn(Q.gece, 1), s = Q.son; for (const n in a.il) if (a.il[n].p !== (s.tur === 'genel' ? s.il : s.yer)[n][0]) throw new Error('seçim gecesi il ' + n + ' sonuçla uyuşmuyor'); if (T.P.some(p => Math.abs(T.geceAn(Q.gece, .9999).oy[p] - s.oy[p]) > .3)) throw new Error('seçim gecesi toplamı uyuşmuyor'); }
    for (const g of T.G) for (const p of T.P) if (!isFinite(Q.d[p][g])) throw new Error('NaN sapma ' + e.state.sceneId);
  }
  if (Q.devam) { AB.oyun++; AB.muz += Q.f.g_devam_muzakere || Q.f.g_devam_muzakeregec ? 1 : 0; AB.fasil += Q.f.abF || 0; AB.ab = (AB.ab || 0) + Q.ab; AB.dem = (AB.dem || 0) + Q.dem; if (Q.f.abUye) (AB.yil ||= []).push(Q.f.abUye); AB.uye += Q.f.abUye ? 1 : 0; }
  return { Q, adim, gor, metin };
}
const tum = new Set(), hata = {};
for (const p of process.argv[3] ? process.argv[3].split(',') : T.ACIK.concat('yeni')) for (const hid of T.HIKSIRA[p]) for (const th of [1, 0, 2]) {
  const R = []; for (let i = 0; i < N; i++) try { R.push(oyna(hid, th, i % 3)); } catch (e) { hata[hid + ' ' + e.message] = (hata[hid + ' ' + e.message] || 0) + 1; }
  R.forEach(r => r.gor.forEach(x => tum.add(x))); if (!R.length) continue;
  const ort = f => { const L = R.map(f).filter(x => x !== undefined); return L.length ? (L.reduce((a, b) => a + b, 0) / L.length).toFixed(1) : '-'; }, sec = y => ort(r => { const s = r.Q.secimler.find(s => s.yil === y); return s && (KOP ? r.Q.p === 'yeni' ? s.oy.yeni : undefined : s.oy[r.Q.p]); });
  const son = {}; R.forEach(r => { const k = r.Q.sonTur[0] + ':' + r.Q.sonK; son[k] = (son[k] || 0) + 1; });
  console.log(hid, ['rastgele', 'tarihci ', 'yikici  '][th], [1991, 1994, 1995, 1999, 2002, 2007, 2011, 2015, 2018, 2023].map(y => (y % 100 + ':').padStart(3, '0') + sec(y)).join(' '), `| adım ${ort(r => r.adim)} yıl ${ort(r => r.Q.yil)} birlik ${ort(r => r.Q.birlik)} ordu ${ort(r => r.Q.ordu)} dem ${ort(r => r.Q.dem)} itb ${ort(r => r.Q.itibar)} yakın ${ort(r => r.Q.yakin)} puan ${ort(r => r.Q.bugun.puan)} darbe ${ort(r => r.Q.f.darbeN || 0)} borç ${ort(r => r.Q.but.b)} kd ${ort(r => r.Q.but.kd * 100)} enf ${ort(r => r.Q.enf)}`, p === 'yeni' ? `il ${ort(r => T.orgSay(r.Q).n)}` : '', JSON.stringify(son));
}
const gorulmeyen = Object.keys(w.OYUN.scenes).filter(s => !tum.has(s) && s.includes('.') && !/yeniden|gunumuz/.test(s) && !w.OYUN.scenes[s].goTo && !w.OYUN.scenes[s].goToRef);
console.log('Kart havuzu', JSON.stringify(KS), 'aynı üçlüyle dönen kart', Object.values(OY).reduce((a, x) => a + x.ayni, 0) + '/' + Object.values(OY).reduce((a, x) => a + x.n, 0));
for (const t in VOT) { console.log('Oylamalar,', ['rastgele', 'tarihe sadık', 'yıkıcı'][t]); for (const k of Object.keys(VOT[t]).filter(k => !/ y_/.test(k)).sort()) { const z = VOT[t][k]; console.log('  ', k, z.n + ' kez, ortalama evet ' + (z.oy / z.n).toFixed(1) + ', kabul ' + Math.round(z.evet / z.n * 100) + '%, tarih değişti ' + Math.round(z.degis / z.n * 100) + '%'); } const Y = Object.keys(VOT[t]).filter(k => / y_/.test(k)).map(k => VOT[t][k]); console.log('   yasa teklifi', Y.reduce((a, x) => a + x.n, 0), 'kabul', Y.reduce((a, x) => a + x.evet, 0)); const y = {}; for (const k of Object.keys(VOT[t]).filter(k => / y_/.test(k))) { const a = y[k.slice(7)] ||= [0, 0]; a[0] += VOT[t][k].evet; a[1] += VOT[t][k].n; } console.log('     ', Object.keys(y).map(k => k + ' ' + y[k].join('/')).join(', ')); }
console.log('Avrupa yolu', JSON.stringify(AB));
console.log('Büyük hamleler', JSON.stringify(RS), 'bütçe değişikliği', BUT);
for (const k of Object.keys(CB).sort()) { const o = {}; CB[k].forEach(x => { for (const p in x) (o[p] ||= []).push(x[p]); }); console.log('Cumhurbaşkanı', k, CB[k].length + ' yarış', Object.keys(o).map(p => p + ' ' + (o[p].reduce((a, b) => a + b, 0) / o[p].length).toFixed(1)).join(', ')); }
if (!KISA) console.log('Görülmeyen 2000\'ler olayı:', T.OLAY.filter(o => /^devam/.test(o.id) && !OL[o.sahne]).map(o => o.id).join(' ') || 'yok');
console.log('Hiç görülmeyen sahne:', gorulmeyen.join(' ') || 'yok');
if (Object.keys(hata).length) { console.log('HATALAR', hata); process.exitCode = 1; }
