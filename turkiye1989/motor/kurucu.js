/* Oyunun başında parti kurma: kurucunun geçmişi, il örgütleri, seçime katılma şartı, kuruluş basamakları.
   Kurucular, parti ve olayları kurmacadır. Seçime katılma şartı gerçektir (2820 sayılı Kanun, madde 36). */
(function (root) {
'use strict';
var T = root.T || require('./sim.js'), clamp = T.clamp;

/* ---------- Kurucunun geçmişi ---------- */
/* e: ilk gün etkileri · mv: yanında gelen vekil · oy: ilk seçmen desteği · ev: memleketteki güç (ilOy katsayısının logaritması) */
T.KOK = {
  bakan: { ad: 'Eski bakan', alt: 'Ankara\'nın kapılarını bilir', arti: 'Üç milletvekiliyle başlar, Meclis\'te sesi olur', eksi: 'Eski hükümetin faturası ona da kesilir, itibarı düşük', kasa: 2.4, org: 17, itibar: 42, mv: 3, oy: 2.3, ev: 1.2, e: 'memur+2 *isveren+8 *abd+5', cum: 'Kürsüde eski bir bakan var, yanında onunla birlikte istifa eden üç milletvekili.' },
  sendikaci: { ad: 'Sendikacı', alt: 'Fabrika kapısından gelir', arti: 'Örgüt kurmayı bilir, işçi ve sendikalar yakındır', eksi: 'İş dünyası mesafeli, kasa zayıf', kasa: 1.2, org: 28, itibar: 55, mv: 0, oy: 2.2, ev: 1.1, e: 'isci+7 gece+2 *turkis+18 *disk+14 *hakis+6 *isveren-22', cum: 'Kürsüde grev meydanlarından tanınan bir ses var. Salonun yarısı iş önlüğüyle gelmiş.' },
  isinsani: { ad: 'İş insanı', alt: 'Fabrikası ve ajandası var', arti: 'Dolu bir kasayla başlar, reklam ve kira dert olmaz', eksi: 'Parti "patronun oyuncağı" diye anılır, sendikalar uzak durur', kasa: 7.5, org: 14, itibar: 45, mv: 0, oy: 1.9, ev: 1, e: 'esnaf+3 kent+3 isci-3 *isveren+24 *turkis-14 *disk-20', cum: 'Kürsüde bir fabrikatör var. Çiçekler bol, mikrofon yeni, salondaki işçi sayısı az.' },
  baskan: { ad: 'Belediye başkanı', alt: 'Bir şehri yönetmiş', arti: 'Memleketinde çok güçlü, çevre illerde örgütü hazır', eksi: 'Şehrinin dışında kimse tanımaz', kasa: 1.8, org: 23, itibar: 56, mv: 0, oy: 1.8, ev: 2.1, e: 'gece+3 esnaf+2', cum: 'Kürsüde şehrine yol, su ve park yapmış bir başkan var. Salon, onun şehrinden kalkan on dört otobüsle doldu.' },
  akademisyen: { ad: 'Akademisyen', alt: 'Kitabı var, kürsüsü var', arti: 'Yüksek itibar, kentli ve memur desteği', eksi: 'Para da örgüt de yok, köyde adını bilen az', kasa: .9, org: 11, itibar: 72, mv: 0, oy: 2.2, ev: .9, e: 'kent+7 memur+5 kir-3 dem+2 ab+3', cum: 'Kürsüde bir profesör var. Konuşma metninin dipnotları da okundu.' }
};
T.KOKSIRA = Object.keys(T.KOK);
var KANAT = [['Kurucu kadro', 38, 72], ['Siyasette denenmişler', 20, 55], ['Siyasete yeni girenler', 24, 62], ['İl örgütleri', 18, 54]];
T.kurBos = function () { var a = T.CIZGI.sosdem.onAd; return { ad: a[0], uzun: a[1], lid: 'Nermin Tuna', renk: T.YRENK[1][0], amb: 'fener', cizgi: 'sosdem', kok: 'bakan', il: 26, oz: 0 }; };

/* ---------- İl örgütleri ---------- */
T.ILBOLGE = [['mar', 'Marmara', ['ist', 'mar']], ['ege', 'Ege', ['ege']], ['ica', 'İç Anadolu', ['ank', 'ica']], ['akd', 'Akdeniz', ['akd']], ['bka', 'Batı Karadeniz', ['bka']], ['dka', 'Doğu Karadeniz', ['dka']], ['dog', 'Doğu Anadolu', ['dog']], ['gdo', 'Güneydoğu', ['gdo']]];
var bolgesi = function (id) { return T.ILBOLGE.filter(function (b) { return b[0] === id; })[0]; };
var varIl = function (Q) { return T.IL.filter(function (i) { return T.ilVar(Q, i.no); }); };
var ilBolge = function (no) { return T.ILBOLGE.filter(function (b) { return b[2].indexOf(T.ILNO[no].b) >= 0; })[0][0]; };
T.orgIl = function (Q, no) { var y = Q.yp; if (!y || !y.il) return true; no = +no; return !!(y.il[no] || (T.ATA[no] && y.il[T.ATA[no]])); }; // yeni kurulan il, ayrıldığı ilin örgütüyle başlar
T.orgSay = function (Q) { var L = varIl(Q), n = L.filter(function (i) { return T.orgIl(Q, i.no); }).length; return { n: n, top: L.length, yari: Math.ceil(L.length / 2) }; };
T.ilKalan = function (Q, b) { return varIl(Q).filter(function (i) { return !T.orgIl(Q, i.no) && (!b || ilBolge(i.no) === b); }); };
T.ilBedel = .5;
T.ilKac = function (Q) { return 5 + Math.floor(Q.org / 22); };
T.ilAc = function (Q, b, n) { // seçilen bölgede büyük illerden başlayarak örgüt açar
  var L = T.ilKalan(Q, b).sort(function (x, y) { return (T.BSB.indexOf(y.no) >= 0) - (T.BSB.indexOf(x.no) >= 0) || T.tohum('org' + x.no) - T.tohum('org' + y.no); }).slice(0, n);
  L.forEach(function (i) { Q.yp.il[i.no] = 1; }); T.hazirBak(Q); return L;
};
T.ilAcOlur = function (Q) { return Q.f.ilT !== Q.tur && Q.kasa >= T.ilBedel; };
T.ilHazirla = function (Q) { var en = null; T.ILBOLGE.forEach(function (b) { var n = T.ilKalan(Q, b[0]).length; if (!en || n > en[1]) en = [b[0], n]; }); if (!Q.yp.bol || !T.ilKalan(Q, Q.yp.bol).length) Q.yp.bol = en[0]; };
T.ilYap = function (Q) {
  var b = Q.yp.bol, L = T.ilAc(Q, b, T.ilKac(Q)), s = T.orgSay(Q); Q.f.ilT = Q.tur; T.e(Q, 'kasa-' + T.ilBedel + ' org+' + Math.max(1, Math.round(L.length / 2)));
  Q.ilM1 = bolgesi(b)[1] + ' yolunda ' + L.length + ' tabela asıldı: ' + L.map(function (i) { return i.ad; }).join(', ') + '. ' + ['Bir ilde tabela ile kapı aynı boydaydı, içeri eğilerek girildi.', 'Kurucular listesinde bir emekli öğretmen, iki kasap ve bir davulcu var.', 'Bir ilde açılışa sizden önce yağmur geldi, kalabalık kahveye sığındı ve orada kaldı.', 'İl başkanlarından biri ilk iş soba kurdurdu, ikinci iş çay ocağı.'][Q.tur % 4];
  Q.ilM2 = 'Artık ' + s.top + ' ilin ' + s.n + ' tanesinde örgütünüz var. ' + (s.n >= s.yari ? 'Kanunun istediği yarı sınırını geçtiniz.' : 'Seçime kendi adınızla girmek için en az ' + s.yari + ' il gerekiyor.');
  T.log(Q, bolgesi(b)[1] + '\'da ' + L.length + ' il örgütü açıldı', 0);
};
T.fn.ilac = function (Q, a) { if (!Q.yp || !Q.yp.il) return; var x = a.split(','), L = []; x.forEach(function (b) { L = L.concat(T.ilAc(Q, b, 4)); }); if (L.length) Q.etki.push([L.length + ' yeni il örgütü', 5, 0]); };

/* ---------- Seçime katılma: illerin yarısında örgüt ve büyük kongre altı ay önce hazır olmalı, ya da Meclis'te grup ---------- */
var simdi = function (Q) { return Q.yil * 12 + Q.ay; };
T.hazirBak = function (Q) { var y = Q.yp, s; if (!y || y.hazir !== undefined || !y.kongre) return; s = T.orgSay(Q); if (s.n >= s.yari) y.hazir = simdi(Q); };
T.girebilir = function (Q, n) {
  if (Q.p !== 'yeni' || !Q.yp) return true; if ((Q.mv.yeni || 0) >= 20) return true;
  if (!n) { var s = T.siradakiSecim(Q); n = simdi(Q) + (s ? s.ay : 0); } return Q.yp.hazir !== undefined && n - Q.yp.hazir >= 6;
};
T.fn.bagimsiz = function (Q) { Q.f.bagYil = Q.yil; T.log(Q, 'Seçime bağımsız adaylarla giriliyor', 0); };
T.bagimsizMi = function (Q) { return Q.p === 'yeni' && !(Q.f.ittifak && Q.f.listeYil === Q.yil) && (Q.f.bagYil === Q.yil || !T.girebilir(Q, simdi(Q))); };
T.fn.odak = function (Q, a) { // yerel seçimde tek ile yüklenme
  if (!Q.yp) return; var y = Q.yp, v = T.yerelOy(Q), en = Object.keys(v).sort(function (p, r) { return v[r].yeni - v[p].yeni; }); y.odak = a === 'ev' && y.ev ? T.ilKim(v, y.ev) : +en.filter(function (n) { return +n !== y.ev; })[0]; y.odakG = .95; Q.etki.push([T.ILNO[y.odak].ad + ' için ağırlık', 8, 0]);
};
/* İl il oyda yeni partinin payı: memleket, örgütlü iller, yüklenilen il */
T.yeniIl = function (Q, no, yerel) {
  var y = Q.yp; if (!y) return 0; return (y.ev === +no ? T.KOK[y.kok].ev : 0) + (y.kok ? (T.orgIl(Q, no) ? .08 : -.45) : 0) + (yerel && y.odak === +no && Q.yil === 1994 ? y.odakG : 0);
};

/* ---------- Oyun başında kuruluş ---------- */
T.kurucuYp = function (Q, K, H) { // T.yeni içinden, oylar hesaplanmadan önce
  var B = T.KOK[K.kok], y = { ad: K.ad.trim(), uzun: K.uzun.trim(), lid: K.lid.trim(), renk: K.renk, amb: K.amb, cizgi: K.cizgi, kok: K.kok, ev: K.il, yil: Q.yil, ay: Q.ay, taban: B.oy * [1.15, 1, .85][Q.zor] * (H.guc || 1), mv0: B.mv, sayi: 0, il: {}, bas: {} };
  y.oy0 = Math.round(y.taban * 10) / 10; y.il[K.il] = 1; Q.yp = y; return KANAT;
};
T.kurucuKur = function (Q, H) { // T.yeni içinden, göstergeler kurulduktan sonra
  var y = Q.yp, B = T.KOK[y.kok], C = T.CIZGI[y.cizgi], b = ilBolge(y.ev);
  Q.kasa = B.kasa; Q.org = B.org + (H.guc ? 8 : 0); Q.itibar = B.itibar; Q.birlik = 66; Q.lider = y.lid; Q.f.kurtur = 0; Q.f.kurT = H.kongre; Q.i = {};
  Object.keys(T.ILISKI).forEach(function (k, i) { Q.i[k] = C.i[i]; });
  T.ilAc(Q, b, y.kok === 'baskan' ? 6 : 3); if (y.kok === 'sendikaci') [41, 67, 35, 16].forEach(function (n) { y.il[n] = 1; });
  (H.iller || []).forEach(function (n) { y.il[n] = 1; });
  if (B.mv) { var p = T.P.filter(function (x) { return Q.mv[x] > 30; }).sort(function (a, c) { return Q.r[c] - Q.r[a]; })[0]; Q.mv[p] -= B.mv; Q.mv.yeni = B.mv; }
};
T.kurucuYazi = function (Q, s) { var y = Q.yp; return y ? s.replace(/\{(\w+)\}/g, function (m, k) { return k === 'kok' ? T.KOK[y.kok].cum : k === 'ev' ? T.ILNO[y.ev].ad : k === 'il' ? T.orgSay(Q).n : k === 'yari' ? T.orgSay(Q).yari : y[k]; }) : s; };
/* Tabanın büyümesi: örgütlü il, örgüt gücü ve itibar partiyi yavaş yavaş ülkeye tanıtır. */
T.kurucuTur = function (Q) {
  var y = Q.yp; if (!y) return; T.hazirBak(Q); if (y.kok) { var s = T.orgSay(Q), tavan = [12, 9, 7][Q.zor] * (Q.devam ? 1.25 + Math.min(.6, (T.an(Q) - 1999) * .04) : 1), h = tavan * clamp(.12 + .42 * s.n / s.top + .36 * Q.org / 70 + .22 * (Q.itibar - 40) / 40, .1, 1); if (h > y.taban) y.taban += (h - y.taban) * .055; else y.taban += (h - y.taban) * .015; }
  T.basamakBak(Q);
};

/* ---------- Kuruluş basamakları ---------- */
var belVar = function (Q) { return T.belSay(Q, 'yeni'); }, genelOy = function (Q) { return Math.max.apply(null, [0].concat(Q.secimler.filter(function (s) { return s.tur === 'genel'; }).map(function (s) { return s.oy.yeni || 0; }))); };
T.BASAMAK = [
  ['onbes', '15 ilde tabela', function (Q) { return [T.orgSay(Q).n, 15]; }, 'org+3 birlik+2'],
  ['yari', 'İllerin yarısında örgüt', function (Q) { var s = T.orgSay(Q); return [s.n, s.yari]; }, 'org+3 itibar+3 oy+.6'],
  ['kongre', 'İlk büyük kongre', function (Q) { return [Q.yp.kongre ? 1 : 0, 1]; }, 'birlik+3 itibar+2 oy+.6'],
  ['vekil', 'İlk milletvekili', function (Q) { return [Q.mv.yeni || 0, 1]; }, 'itibar+2 kasa+.4'],
  ['belediye', 'İlk belediye', function (Q) { return [belVar(Q), 1]; }, 'org+3 itibar+3 oy+.8'],
  ['grup', 'Meclis\'te grup', function (Q) { return [Q.mv.yeni || 0, 20]; }, 'itibar+4 kasa+1 oy+.8'],
  ['baraj', 'Barajı kendi adınla aş', function (Q) { return [Math.floor(genelOy(Q) * 10) / 10, 10]; }, 'itibar+4']
];
T.basamaklar = function (Q) { return T.BASAMAK.map(function (b) { var x = b[2](Q); return { id: b[0], ad: b[1], n: x[0], h: x[1], v: Q.yp.bas && Q.yp.bas[b[0]] !== undefined ? 1 : 0, t: Q.yp.bas ? Q.yp.bas[b[0]] : undefined }; }); };
T.basamakBak = function (Q) {
  if (Q.p !== 'yeni' || !Q.yp || !Q.yp.kok) return;
  T.BASAMAK.forEach(function (b) { var x = b[2](Q); if (Q.yp.bas[b[0]] !== undefined || x[0] < x[1]) return; Q.yp.bas[b[0]] = Q.tur; if (Q.tur > 0) { T.e(Q, b[3], 1); T.log(Q, 'Basamak geçildi: ' + b[1], 0); } });
};
T.yeniTanim(null);
if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
