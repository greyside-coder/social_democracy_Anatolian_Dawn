/* Otomatik oynayıcı: node test/oyna.js [oyun sayısı]
   Kopuş denemesi: node test/oyna.js 10 shp,dyp kopus
   Sistem değiştirme denemesi: node test/oyna.js 10 shp,dyp rejim
   Her hikâyeyi rastgele ve "tarihe sadık" oynar, çökme ve çıkmaz arar, seçim sonuçlarını özetler. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const w = { console, Math, JSON }; w.window = w; vm.createContext(w);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../cikti/oyun.js'), 'utf8'), w);
const T = w.T, N = +process.argv[2] || 30, KOP = process.argv[4] === 'kopus', REJ = process.argv[4] === 'rejim', RS = {}, D = w.Dendry;
/* Sistem projesinde ne yapacağını seçer: rejim denemesinde akıllı, öteki denemelerde rastgele */
function rejimHamle(Q, S) {
  const bul = r => S.find(x => r.test(x.c.id)), don = bul(/gundem$/), R = Q.rej, yaz = k => { const x = RS[Q.rejSec || (R && R.k) || Q.rejim.k] ||= {}; x[k] = (x[k] || 0) + 1; };
  if (!R) { if (Q.rejim) return !REJ && Math.random() < .1 && bul(/_don$/) || don; const b = bul(/_basla$/); if (!b || (!REJ && Math.random() < .3)) return don; yaz('başlama'); return b; }
  const h = T.rejHalk(Q, R.k), M = T.rejMeclis(Q, R.k);
  const z = RS[R.k]; z['en yüksek destek'] = Math.max(z['en yüksek destek'] || 0, Math.round(h));
  if (R.hT !== Q.tur) T.rejHamle(Q, !REJ ? Object.keys(T.REJH)[Math.floor(Math.random() * 4)] : Q.ordu > 62 ? 'asker' : h < 54 ? Q.kasa >= .6 ? 'meydan' : 'guvence' : M.evet < M.gerek + 6 && !R.gecti ? 'vekil' : 'guvence');
  const o = bul(/_oyla$/), d = bul(/_dogrudan$/); if (REJ ? o && M.evet >= M.gerek + 4 && h > 51 : o && Math.random() < .2) return o;
  if (REJ ? d && h > 54 && Q.ordu < 54 && Q.tur > R.t0 + 5 : d && Math.random() < .1) { yaz('doğrudan'); return d; } return !REJ && Math.random() < .1 && bul(/_birak$/) || don;
}
function oyna(hid, tarihci, zor) {
  let ch = [], metin = 0, adim = 0; const gor = new Set(), izle = [];
  const UI = function () {}; D.UserInterface.makeParentOf(UI);
  UI.prototype.displayChoices = c => { ch = c; }; UI.prototype.displayContent = p => { metin += JSON.stringify(p).length; const s = JSON.stringify(p); if (/undefined|NaN/.test(s)) throw new Error('metinde boş değer: ' + s); };
  UI.prototype.displayGameOver = () => { throw new Error('beklenmeyen oyun sonu'); };
  const e = new D.DendryEngine(new UI(), w.OYUN); e.beginGame([1, 2, 3, 4]);
  const Q = e.state.qualities; const KR = L => L[Math.floor(Math.random() * L.length)], K = T.HIK[hid].p === 'yeni' ? Object.assign(T.kurBos(), { kok: KR(T.KOKSIRA), cizgi: KR(T.CIZGISIRA), il: 1 + Math.floor(Math.random() * 67) }) : undefined;
  T.yeni(Q, hid, zor, K); T.acilis && T.acilis(Q); e.goToScene('oyun.acilis');
  while (e.state.sceneId !== 'oyun.gunumuz') {
    if (++adim > 1500) throw new Error('sonsuz döngü ' + e.state.sceneId);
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
    if (!KOP) S = S.filter(x => !/ayril|birak/.test(x.c.id)); else { const a = S.find(x => /ayril|kur_tamam/.test(x.c.id)); if (a) S = [a]; }
    if (e.state.sceneId.startsWith('oyun.gundem') || e.state.sceneId === 'oyun.rejim_birak') S = S.filter(x => x.c.id !== 'oyun.rejim' || Math.random() < .2);
    let k = S[Math.floor(Math.random() * S.length)];
    if (tarihci === 2 && Math.random() < .85 && !/kadro$/.test(e.state.sceneId)) { const kod = x => String((w.OYUN.scenes[x.c.id].onArrival || [])[0]), pu = x => (kod(x).match(/(birlik-|k\d-|ordu\+|kutup\+)([\d.]+)/g) || []).reduce((a, m) => a + parseFloat(m.split(/[-+]/)[1]) * (/birlik/.test(m) ? 2 : /ordu/.test(m) ? 3 : 1), 0); k = S.slice().sort((a, b) => pu(b) - pu(a))[0]; }
    if (tarihci === 1) { const h = S.find(x => /, 1\);/.test(String((w.OYUN.scenes[x.c.id].onArrival || [])[0]))); if (h) k = h; else if (/dugum/.test(e.state.sceneId)) k = Q.ko1th && S.find(x => /ko1$/.test(x.c.id)) || S.find(x => /muhalefet/.test(x.c.id)) || k; }
    if (REJ && k.c.id.startsWith('kart') && !/_\d$/.test(k.c.id) && Q.rejTest !== Q.tur) { const r = ch.findIndex(c => c.id === 'oyun.rejim' && c.canChoose !== false); if (r >= 0) { Q.rejTest = Q.tur; if (!Q.rej) Q.rejSec = T.REJSIRA[Math.floor(Math.random() * 3)]; k = { i: r, c: ch[r] }; } }
    if (e.state.sceneId === 'oyun.rejim') { if (!Q.rej && !REJ) Q.rejSec = T.REJSIRA[Math.floor(Math.random() * 3)]; k = rejimHamle(Q, S); ch = e.choiceCache = e._compileChoices(e.getCurrentScene()); k.i = ch.findIndex(c => c.id === k.c.id); }
    e.choose(k.i); if (e.state.sceneId === 'oyun.rejim_gun') { const s = Q.rejS, n = RS[s.k] ||= {}, a = (s.yol === 2 ? 'doğrudan ' : '') + (s.v ? 'EVET' : 'hayır'); n[a] = (n[a] || 0) + 1; if (Object.values(s.il).some(v => !isFinite(v))) throw new Error('il oyu boş'); }
    if (e.state.sceneId === 'oyun.son_darbe' && (Q.rej || Q.rejim)) { const n = RS[(Q.rej || Q.rejim).k] ||= {}, a = Q.rej ? 'projede darbe' : 'sonra darbe'; n[a] = (n[a] || 0) + 1; }
    if (e.state.sceneId === 'oyun.gunumuz' && Q.bugun.rejim) { const n = RS[Q.bugun.rejim.k]; n['bugüne ulaşan'] = (n['bugüne ulaşan'] || 0) + 1; }
    if (Q.gece) { const a = T.geceAn(Q.gece, 1), s = Q.son; for (const n in a.il) if (a.il[n].p !== (s.tur === 'genel' ? s.il : s.yer)[n][0]) throw new Error('seçim gecesi il ' + n + ' sonuçla uyuşmuyor'); if (T.P.some(p => Math.abs(T.geceAn(Q.gece, .9999).oy[p] - s.oy[p]) > .3)) throw new Error('seçim gecesi toplamı uyuşmuyor'); }
    for (const g of T.G) for (const p of T.P) if (!isFinite(Q.d[p][g])) throw new Error('NaN sapma ' + e.state.sceneId);
  }
  return { Q, adim, gor, metin };
}
const tum = new Set(), hata = {};
for (const p of process.argv[3] ? process.argv[3].split(',') : T.ACIK.concat('yeni')) for (const hid of T.HIKSIRA[p]) for (const th of [1, 0, 2]) {
  const R = []; for (let i = 0; i < N; i++) try { R.push(oyna(hid, th, i % 3)); } catch (e) { hata[hid + ' ' + e.message] = (hata[hid + ' ' + e.message] || 0) + 1; }
  R.forEach(r => r.gor.forEach(x => tum.add(x))); if (!R.length) continue;
  const ort = f => { const L = R.map(f).filter(x => x !== undefined); return L.length ? (L.reduce((a, b) => a + b, 0) / L.length).toFixed(1) : '-'; }, sec = (y, t) => ort(r => { const s = r.Q.secimler.find(s => s.yil === y); return s && (KOP ? r.Q.p === 'yeni' ? s.oy.yeni : undefined : s.oy[r.Q.p]); });
  const son = {}; R.forEach(r => { const k = r.Q.sonTur[0] + ':' + r.Q.sonK; son[k] = (son[k] || 0) + 1; });
  console.log(hid, ['rastgele', 'tarihci ', 'yikici  '][th], `91:${sec(1991)} 94:${sec(1994)} 95:${sec(1995)} 99:${sec(1999)} | min-max99 ${Math.min(...R.map(r => r.Q.son ? r.Q.son.oy[r.Q.p] : 0)).toFixed(0)}-${Math.max(...R.map(r => r.Q.son ? r.Q.son.oy[r.Q.p] : 0)).toFixed(0)} adım ${ort(r => r.adim)} birlik ${ort(r => r.Q.birlik)} ordu ${ort(r => r.Q.ordu)} dem ${ort(r => r.Q.dem)} itb ${ort(r => r.Q.itibar)} yakın ${ort(r => r.Q.yakin)} puan ${ort(r => r.Q.bugun.puan)} kurultay +${ort(r => r.Q.f.kurWin || 0)} -${ort(r => r.Q.f.kurKayip || 0)} cevap ${ort(r => r.Q.rk.cevap || 0)} yeni ${R.filter(r => r.Q.p === 'yeni').length} vekil ${ort(r => r.Q.yp ? r.Q.yp.mv0 : undefined)} ilk oy ${ort(r => r.Q.yp ? r.Q.yp.oy0 : undefined)}`, p === 'yeni' ? `il ${ort(r => T.orgSay(r.Q).n)} basamak ${ort(r => Object.keys(r.Q.yp.bas).length)} bağımsız ${ort(r => r.Q.secimler.filter(s => s.bag).length)}` : '', JSON.stringify(son));
}
const gorulmeyen = Object.keys(w.OYUN.scenes).filter(s => !tum.has(s) && s.includes('.') && !/yeniden|gunumuz/.test(s) && !w.OYUN.scenes[s].goTo && !w.OYUN.scenes[s].goToRef);
console.log('Sistem projeleri', JSON.stringify(RS));
console.log('Hiç görülmeyen sahne:', gorulmeyen.join(' ') || 'yok');
if (Object.keys(hata).length) { console.log('HATALAR', hata); process.exitCode = 1; }
