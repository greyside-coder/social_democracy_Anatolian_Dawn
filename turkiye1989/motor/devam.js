/* 1999'dan 2023'e: bitir ya da devam et, seçim takvimi, baraj ve ittifaklar, darbeden sonra dönüş. */
(function (root) {
'use strict';
var T = root.T || require('./sim.js'), clamp = T.clamp;
/* [kimlik, ad, yıl, ay, genel mi, hükümet düğümü] */
T.SEC = [['secim91', '1991 genel seçimi', 1991, 10, 1, '1991'], ['secim94', '1994 yerel seçimi', 1994, 3, 0], ['secim95', '1995 genel seçimi', 1995, 12, 1, '1996a'], ['secim99', '1999 seçimi', 1999, 4, 1, '1999b'], ['secim02', '2002 genel seçimi', 2002, 11, 1, '2002'], ['secim04', '2004 yerel seçimi', 2004, 3, 0], ['secim07', '2007 genel seçimi', 2007, 7, 1, '2007'], ['secim09', '2009 yerel seçimi', 2009, 3, 0], ['secim11', '2011 genel seçimi', 2011, 6, 1, '2011'], ['secim14', '2014 yerel seçimi', 2014, 3, 0], ['secim15', 'Haziran 2015 genel seçimi', 2015, 6, 1, '2015a'], ['secim15k', 'Kasım 2015 genel seçimi', 2015, 11, 1, '2015b'], ['secim18', '2018 genel seçimi', 2018, 6, 1, '2018'], ['secim19', '2019 yerel seçimi', 2019, 3, 0], ['secim23', '2023 genel seçimi', 2023, 5, 1, '2023']];
T.secBul = function (id) { return T.SEC.filter(function (x) { return x[0] === id; })[0]; };
T.siradakiSecim = function (Q) {
  var s = Q.yil * 12 + Q.ay, r = null;
  T.SEC.forEach(function (x) { var n = x[2] * 12 + x[3]; if (r || n < s || Q.f['g_' + x[0]] || (n > 1999 * 12 + 4 && !Q.devam) || (x[0] === 'secim15k' && !Q.f.tekrar15)) return; r = { id: x[0], ad: x[1], ay: n - s, genel: x[4] }; });
  return r;
};
T.baraj = function (Q) { return Q.f.baraj5 ? 5 : T.an(Q) >= 2022.2 ? 7 : 10; };
/* 2018'den sonra ittifak içindeki partiye baraj işlemez. 2007 ve 2011'de Kürt siyaseti bağımsız adaylarla girdi. */
T.BLOK = { cumhur: { ad: 'Cumhur İttifakı', o: ['rp', 'mhp'] }, millet: { ad: 'Millet İttifakı', o: ['chp', 'shp', 'iyi', 'dyp'] } };
T.blokTam = function (Q, k) { // oyuncunun seçimi tarihteki yerinin önüne geçer
  var o = T.BLOK[k].o.filter(function (p) { return p !== Q.p; }); if (Q.f.blok ? Q.f.blok === k : T.BLOK[k].o.indexOf(Q.p) >= 0) o.push(Q.p); return o;
};
T.muaf = function (Q, v) {
  var m = {}; if (!Q.devam) return m;
  if ((Q.yil === 2007 || Q.yil === 2011) && !(Q.p === 'hep' && Q.f.partiyle === Q.yil)) m.hep = 1;
  if (Q.yil >= 2018) Object.keys(T.BLOK).forEach(function (k) { var o = T.blokTam(Q, k), t = 0; o.forEach(function (p) { t += v[p] || 0; }); if (t >= T.baraj(Q)) o.forEach(function (p) { m[p] = 1; }); });
  return m;
};
T.fn.blok = function (Q, a) { Q.f.blok = a; T.log(Q, a === 'yok' ? 'Seçime ittifaksız giriliyor' : T.BLOK[a].ad + ' ile seçime giriliyor', 0); };
T.fn.partiyle = function (Q) { Q.f.partiyle = Q.yil; };
T.fn.baraj5 = function (Q) { Q.f.baraj5 = 1; Q.etki.push(['Seçim barajı yüzde 5', -5, 1]); };
/* 2007'de DSP'nin CHP listesinden girmesi gibi: başka partinin listesine girmek */
T.fn.listeye = function (Q, p) { if (p === 'chp' && T.soy(Q) === 'shp') p = 'shp'; Q.f.ittifak = {}; Q.f.ittifak[Q.p] = p; Q.f.listeYil = Q.yil; T.log(Q, 'Seçime ' + T.ad(Q, p) + ' listesinden giriliyor', 0); };
/* Rakip partiden kopan milletvekilleri, partiye katılma ya da ayrılma */
T.fn.vekil = function (Q, a) { var x = a.split(','), n = +x[0], p = x[1]; if (p && !Q.mv[p]) return; n = n < 0 ? -Math.min(-n, Math.max(0, (Q.mv[Q.p] || 0) - 1)) : p ? Math.min(n, Q.mv[p]) : n; Q.mv[Q.p] = (Q.mv[Q.p] || 0) + n; if (p) Q.mv[p] -= n; else { var b = T.P.filter(function (z) { return z !== Q.p && z !== 'dig'; }).sort(function (c, d) { return Q.mv[d] - Q.mv[c]; })[0]; Q.mv[b] -= n; } if (n) Q.etki.push(['Milletvekili', n, 0]); };
T.fn.taban = function (Q, n) { if (Q.taban9) Q.taban9[0] = Math.max(3, Q.taban9[0] + +n); else if (Q.yp) Q.yp.taban = Math.max(1, Q.yp.taban + +n); Q.etki.push(['Kalıcı oy tabanı', +n * 2, 0]); };

/* Seçim günü */
T.secimYap = function (Q) {
  var x = T.secBul(Q.olayId); T.secim(Q, x[4] ? 'genel' : 'yerel'); Q.son.yil = x[2]; Q.son.ay = x[3]; Q.gece.yil = x[2]; /* turun değil sandığın tarihi */ T.adlar(Q); Q.secimTur = x[0]; Q.secimGenel = x[4]; Q.son.tur_ = Q.tur;
  T.log(Q, (x[4] ? 'Genel seçim: ' : 'Yerel seçim: ') + 'yüzde ' + T.say(Q.sonOy) + ', ' + Q.son.benimSira + '. sıra', 0); if (x[5]) Q.f['dg_' + x[5]] = 1;
};
T.secimDugum = function (Q) {
  var x = T.secBul(Q.secimTur), g = Math.floor(Q.mvTop / 2) + 1, tek = T.P.filter(function (p) { return p !== Q.p && p !== 'dig' && Q.mv[p] >= g; })[0]; T.dugum(Q, x[5]);
  Q.dgNeden = 'Hiçbir parti tek başına çoğunlukta değil. Cumhurbaşkanı görevi vermek için bekliyor, telefonlar çalıyor.';
  if (Q.koTek) Q.dgNeden = 'Meclis çoğunluğu sizde. İsterseniz kimseyle pazarlık etmeden hükümet kurabilirsiniz.';
  else if (tek) Q.dgNeden = T.ad(Q, tek) + ' tek başına çoğunluğu aldı. Bu kez pazarlık masası kurulmuyor, muhalefet sıraları kuruluyor.';
  else if (!Q.mv[Q.p]) Q.dgNeden = 'Meclis\'te grubunuz yok. Hükümet pazarlığını televizyondan izleyeceksiniz.';
  else if (x[0] === 'secim15') Q.dgNeden = 'Hiçbir parti tek başına çoğunlukta değil. Kırk beş gün içinde hükümet kurulamazsa seçim yenilenecek.';
};

/* ---------- Bitir ya da devam et ---------- */
T.devamEt = function (Q) {
  T.tamam(Q); var t = T.taban(Q)[Q.p], h = Q.p === 'yeni' ? 0 : Q.p === 'shp' ? 10 : T.ara(T.YILLAR, T.YOL[Q.p], 1999.29);
  if (Q.p !== 'yeni') Q.taban9 = [t + ((Q.sonOy || t) - t) * .5, h]; else Q.yp.taban += Math.max(0, (Q.sonOy || 0) - Q.yp.taban) * .4;
  Q.devam = 1; Q.bitti = 0; Q.sonTur = ''; Q.bugun = null; T.HUK.forEach(function (x) { if (x.d && x.t > 1999.3) Q.f['dg_' + x.d] = 1; });
  T.log(Q, 'Yola devam: 2000\'li yıllar başlıyor', 0); T.adlar(Q);
  if (Q.sis || Q.secimTur !== 'secim99') { Q.siradaki = 'oyun.tur'; return; }
  T.dugum(Q, '1999b'); Q.dgNeden = Q.koTek ? 'Meclis çoğunluğu sizde. İsterseniz kimseyle pazarlık etmeden hükümet kurabilirsiniz.' : Q.mv[Q.p] ? 'Hiçbir parti tek başına çoğunlukta değil. Yeni bin yıla girecek hükümet bu masada kurulacak.' : 'Meclis\'te grubunuz yok. Hükümet pazarlığını televizyondan izleyeceksiniz.'; Q.siradaki = 'oyun.dugum';
};
/* Darbeden sonra: bir yıl siyaset yasağı, sonra yeniden sandık yolu */
T.darbeDevam = function (Q) {
  var gec = 0, s; while (gec < 12) { s = T.siradakiSecim(Q); if (s && s.ay < T.adimAy(Q)) break; Q.ay += T.adimAy(Q); if (Q.ay > 12) { Q.ay -= 12; Q.yil++; } Q.tur++; gec += T.adimAy(Q); if (!Q.devam && T.an(Q) >= 1999.24) break; }
  Q.bitti = 0; Q.sonTur = ''; Q.bugun = null; Q.f.darbeN = (Q.f.darbeN || 0) + 1; Q.f.darbeT = Q.tur; Q.rej = null; Q.cbBekle = Q.dugBekle = 0; Q.ordu = 44; Q.dem = clamp(Q.dem, 20, 34); Q.org = clamp(Q.org - 14, 8, 100); Q.kasa = Math.min(Q.kasa, 2); Q.birlik = Math.max(Q.birlik, 50); Q.baris *= .7; Q.ab *= .8; Q.kanat.forEach(function (k) { k.m = Math.max(k.m, 32); });
  Q.dugumId = ''; Q.dugumHuk = null; var sis = Q.sis; T.muhalefet(Q); if (sis) { Q.huk.o = [Q.huk.pm]; Q.huk.sis = 1; Q.huk.ad = 'Cumhurbaşkanı ' + Q.huk.kisi + ' yönetimi'; }
  T.ekonomi(Q); T.guncelle(Q); Q.anket.push([T.an(Q), Q.benim]); Q.eko.push([T.an(Q), Q.enf, Q.buy]); T.log(Q, 'Darbeden sonra siyasete dönüş', 0); T.adlar(Q);
};

/* ---------- Sıradaki olaydan önce gelen sahneler ---------- */
T.devamSira = function (Q, ilk) {
  var s = Q.yil * 12 + Q.ay, x;
  if (Q.f.sis18 && s >= 2018 * 12 + 4) { Q.f.sis18 = 0; Q.sis = { yil: 2018, ay: 6, tur: Q.tur, evet: Q.sisE, tarih: 1 }; Q.gmec = null; T.log(Q, 'Cumhurbaşkanlığı hükümet sistemi yürürlükte', 1); }
  if (Q.sis && Q.iktidar && Q.huk.o.length > 1 && Q.ortak <= 10) { // başkanlıkta ortak giderse yönetim düşmez, yalnız kalır
    if (Q.basbakan) { T.log(Q, 'Ortaklarınız yönetimden çekildi', 0); Q.huk.o = [Q.p]; Q.ortak = 100; T.e(Q, 'oy-1.5 itibar-2', 1); } else { T.log(Q, 'Yönetime verdiğiniz destek bitti', 0); Q.huk.o = Q.huk.o.filter(function (p) { return p !== Q.p; }); Q.iktidar = 0; Q.ortak = 0; }
  }
  if (Q.dugBekle) { Q.dugBekle = 0; T.dugum(Q, ''); Q.dugumHuk = null; Q.dgNeden = 'Başbakanlık geri geldi. Meclis\'in güveneceği yeni bir hükümet kurulacak.'; return 'dugum'; }
  x = ilk && T.secBul(ilk.id);
  if (Q.sis && (Q.cbBekle || (x && x[4])) && Q.cbT !== Q.tur) { Q.cbBekle = 0; T.cbAc(Q, x && x[4] ? 1 : 0); return 'cb_aday'; }
  if (ilk && /^cb\d\d$/.test(ilk.id)) { Q.f['g_' + ilk.id] = 1; T.cbAc(Q, 0); return 'cb_aday'; }
  if (!ilk && Q.rej && Q.rej.gecti && (Q.tur > Q.rej.gT || Q.rej.dis) && Q.ordu < 76) return 'rejim_gun';
  return '';
};
root.T = T; if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
