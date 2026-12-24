/* Devlet bütçesi: gelir, gider, borç, harcama yetkisi ve kişi başına yıllık gelir.
   Kişi başına gelirin gerçek yolu Economy of Turkey sayfasındandır (nominal dolar). Bütçe kalemleri ve borç yolu OYUN MODELİDİR.
   Q.but: { b: borç (milli gelirin yüzdesi), kd: kişi başına gelirdeki sapma (logaritma), k: kalem düzeyleri (-2..3), bas: yılbaşındaki düzeyler, yil, g: geçmiş } */
(function (root) {
'use strict';
var T = root.T || require('./sim.js'), clamp = T.clamp, ara = T.ara;
var KISI = [2708, 3738, 3691, 3819, 4262, 3027, 3881, 4099, 4222, 4385, 4020, 4238, 3083, 3617, 4685, 6016, 7351, 7961, 9641, 10778, 8941, 10534, 11221, 11638, 12489, 12079, 10974, 10891, 10629, 9508, 9133, 8612, 9654, 10621, 13236, 15666], KY = KISI.map(function (x, i) { return 1989.5 + i; });
var yol = function (y, d) { return function (t) { return ara(y, d, t); }; };
var BORC = yol([1989, 1993, 1994.5, 1998, 1999.5, 2001.8, 2002.8, 2005, 2008, 2009.5, 2013, 2015.5, 2018, 2020.5, 2022, 2023.5], [38, 40, 52, 44, 54, 77, 72, 51, 39, 45, 31, 27, 30, 39, 32, 29]),
  FAIZ = yol([1989, 1993, 1996, 1999, 2001.5, 2002.5, 2005, 2010, 2016, 2023], [3.6, 6, 10, 13, 17, 14.5, 7, 4.4, 2, 2.6]), GELIR = yol([1989, 1993, 1996, 1999, 2001.5, 2002.5, 2005, 2010, 2016, 2020, 2023], [15.5, 15.5, 18, 21, 25, 24, 27, 29, 31.5, 30.5, 30]),
  HARCA = yol([1989, 1995, 1999, 2002, 2005, 2010, 2020, 2023], [15, 14.5, 19, 20, 21.5, 28, 31.5, 32]), NUFUS = yol([1989, 2000, 2010, 2020, 2023], [54.2, 64.2, 73.1, 83.4, 85.3]);
/* pay: harcamadaki payı · b: yetkili bakanlık · e: bir basamak artışın anlık etkisi · s: her tur süren küçük etki (yalnızca hükümetteyken oy getirir) */
T.BUTCE = {
  sosyal: { ad: 'Aylıklar ve sosyal yardım', alt: 'Emekli, işçi, yoksul', pay: .34, b: 'calisma', bAd: 'Çalışma', e: { isci: 1.4, gece: 1.2, emek: 2 }, s: { isci: .1, gece: .12, emek: .3 } },
  egitim: { ad: 'Eğitim', alt: 'Okul ve öğretmen. Geliri yavaş ama kalıcı artırır', pay: .15, b: 'egitim', bAd: 'Millî Eğitim', e: { memur: 1.2, kent: .8 }, s: { memur: .1, kent: .06 } },
  saglik: { ad: 'Sağlık', alt: 'Hastane, ilaç, sağlık ocağı', pay: .12, b: 'saglik', bAd: 'Sağlık', e: { gece: 1.2, kir: .6 }, s: { gece: .12, kir: .05 } },
  savunma: { ad: 'Savunma ve güvenlik', alt: 'Kısmak orduyu gerer', pay: .14, b: 'icisleri', bAd: 'İçişleri', e: { ordu: -3, kir: .4 }, s: { ordu: -.35 } },
  yatirim: { ad: 'Yatırım', alt: 'Yol, baraj, konut. Büyümeyi artırır', pay: .11, b: 'bayindirlik', bAd: 'Bayındırlık', e: { esnaf: 1, buy: .25 }, s: { esnaf: .08 } },
  tarim: { ad: 'Tarım desteği', alt: 'Taban fiyat, gübre, mazot', pay: .05, b: 'tarim', bAd: 'Tarım', e: { kir: 1.8 }, s: { kir: .18 } },
  vergi: { ad: 'Vergi oranı', alt: 'Artırmak geliri büyütür, esnafı ve kentliyi kızdırır', pay: 0, b: 'maliye', bAd: 'Maliye', e: { esnaf: -1.4, kent: -1.2, buy: -.2 }, s: { esnaf: -.1, kent: -.08 } }
};
T.BUTSIRA = ['sosyal', 'egitim', 'saglik', 'savunma', 'yatirim', 'tarim'];
T.BUTDUZ = ['Çok kısıldı', 'Kısıldı', 'Olağan', 'Artırıldı', 'Çok artırıldı', 'En yüksek'];
var kopya = function (k) { var r = {}, x; for (x in k) r[x] = k[x]; return r; };
T.butKur = function (Q) { var k = {}; Object.keys(T.BUTCE).forEach(function (x) { k[x] = 0; }); Q.but = { b: BORC(T.an(Q)), kd: 0, k: k, bas: kopya(k), yil: Q.yil, g: [[T.an(Q), T.kisiG(T.an(Q))]] }; };
T.kisiG = function (t) { return Math.round(ara(KY, KISI, t)); };
T.kisi = function (Q) { return Math.round(ara(KY, KISI, T.an(Q)) * Math.exp(Q.but ? Q.but.kd : 0)); };
/* Bütün sayılar milli gelirin yüzdesi. dolar: milli gelir, milyar dolar */
T.butHesap = function (Q) {
  var t = T.an(Q), B = Q.but, H = HARCA(t), r = FAIZ(t) / BORC(t), h = { kalem: {}, faiz: B.b * r, duzen: H * .09, refah: Q.refah * .9 }, top = h.duzen + h.refah;
  T.BUTSIRA.forEach(function (x) { h.kalem[x] = H * T.BUTCE[x].pay * (1 + B.k[x] * .16); top += h.kalem[x]; });
  h.gelir = GELIR(t) + B.k.vergi * 1.2 + Q.buyd * .12; h.gider = top + h.faiz; h.acik = h.gider - h.gelir; h.acik0 = H + FAIZ(t) - GELIR(t); h.dolar = T.kisi(Q) * NUFUS(t) / 1000; h.borc = B.b; h.borc0 = BORC(t); h.faizPay = h.faiz / h.gelir * 100; return h;
};
T.butBuy = function (Q) { if (!Q.but) return 0; var B = Q.but; return B.k.yatirim * .25 + B.k.egitim * .1 - B.k.vergi * .15 - clamp((B.b - BORC(T.an(Q)) - 12) * .03, 0, 2); };
/* Kim neye karar verebilir? */
T.butYetki = function (Q) {
  var y = { tur: 'yok', hak: 0, alan: {} }, x, K;
  if (Q.basbakan) { y.tur = 'tam'; y.hak = 4; for (x in T.BUTCE) y.alan[x] = 1; }
  else if (Q.iktidar) { K = T.kabine(Q); y.tur = 'ortak'; y.hak = 2; for (x in T.BUTCE) if (K[T.BUTCE[x].b] === Q.p) y.alan[x] = 1; }
  else if (Q.gmec && (Q.mv[Q.p] || 0) >= 20) { y.tur = 'meclis'; y.hak = 1; T.BUTSIRA.forEach(function (z) { y.alan[z] = 1; }); }
  return y;
};
T.butKullan = function (Q) { var n = 0, B = Q.but, x; for (x in B.k) n += Math.abs(B.k[x] - B.bas[x]); return n; };
T.butOlur = function (Q, x, yon) {
  var B = Q.but, Y = T.butYetki(Q), y = B.k[x] + yon; if (Q.bitti || !Y.alan[x] || y < -2 || y > 3) return false;
  return Math.abs(y - B.bas[x]) < Math.abs(B.k[x] - B.bas[x]) || T.butKullan(Q) < Y.hak; // geri almak hak harcamaz
};
var metin = function (e, c) { return Object.keys(e).map(function (k) { var n = Math.round(e[k] * c * 100) / 100; return n ? k + (n > 0 ? '+' : '-') + Math.abs(n) : ''; }).filter(Boolean).join(' '); };
T.butDegis = function (Q, x, yon) {
  if (!T.butOlur(Q, x, yon)) return; var B = Q.but; B.k[x] += yon; T.e(Q, metin(T.BUTCE[x].e, yon)); if (Q.basbakan === 0 && Q.iktidar && Q.huk.o.length > 1 && yon > 0 && x !== 'vergi') Q.ortak = clamp(Q.ortak - 1, 0, 100);
  var ad = 'Bütçe ' + Q.yil, L = Q.kayit, s = L[L.length - 1], L2 = Object.keys(B.k).filter(function (k) { return B.k[k] !== B.bas[k]; }).map(function (k) { return T.BUTCE[k].ad.toLocaleLowerCase('tr') + (B.k[k] > B.bas[k] ? ' arttı' : ' kısıldı'); });
  if (s && s.n.indexOf(ad + ': ') === 0) L.pop(); if (L2.length) T.log(Q, ad + ': ' + L2.join(', '), 0); T.ekonomi(Q); Q.etki = []; Q.fark = 0; Q.f.butElle = 1;
};
/* Her tur: açık borca, borç faize, faiz ve yatırım kişi başına gelire yansır. */
T.butTur = function (Q) {
  if (!Q.but) T.butKur(Q); var B = Q.but, ay = T.adimAy(Q), dt = ay / 12, t = T.an(Q), h = T.butHesap(Q), x = h.acik - h.acik0, c = Q.devam ? 1.5 : 1;
  B.b = clamp(B.b + x * dt * .9 + BORC(t) - BORC(t - dt) - (B.b - BORC(t)) * .1 * dt, 6, 160); // enflasyon ve büyüme eski borcu eritir
  B.kd = clamp(B.kd + dt * (B.k.yatirim * .006 + B.k.egitim * .005 + B.k.saglik * .002 + clamp(Q.buyd, -4, 4) * .006 - clamp((B.b - BORC(t) - 10) * .0008, 0, .03) + (Q.dem - 45) * .00012 - B.kd * .02), -.65, .75);
  if (x > .8) Q.enfd += clamp((x - .8) * .45, 0, 2.4) * c; else if (x < -.8) Q.enfd -= clamp((-x - .8) * .3, 0, 1.2) * c;
  if (B.b > BORC(t) + 18 && Q.iktidar) T.e(Q, 'itibar-.5 *isveren-.6 oy-.15', 1);
  if (Q.iktidar) for (var k in B.k) if (B.k[k]) { var s = metin(T.BUTCE[k].s, B.k[k] * c * (Q.basbakan ? 1 : .6)); if (s) T.e(Q, s, 1); }
  if (Q.yil !== B.yil) { // yeni bütçe yılı
    if (!Q.iktidar) for (k in B.k) if (B.k[k] && T.tohum('but' + Q.yil + k) < .55) B.k[k] -= B.k[k] > 0 ? 1 : -1; // yeni hükümet kendi bütçesine döner
    B.yil = Q.yil; B.bas = kopya(B.k); B.yeni = Q.tur;
  }
  B.g.push([t, T.kisi(Q)]); if (B.g.length > 150) B.g.splice(1, 1); T.ekonomi(Q);
};
root.T = T; if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
