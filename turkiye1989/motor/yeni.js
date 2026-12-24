/* Rakiplerin hamleleri, kurultay yarışı ve partiden kopup yeni parti kurma. */
(function (root) {
'use strict';
var T = root.T || require('./sim.js');
var clamp = T.clamp, rnd = function (n) { return Math.floor(Math.random() * n); }, sec = function (L) { return L[rnd(L.length)]; };
var topla = function (L, f) { var s = 0; L.forEach(function (x) { s += f(x); }); return s; };

/* ================= 1. ÇİZGİLER VE YENİ PARTİ ================= */
/* yat: seçmen gruplarına yatkınlık · yk: diğer partilerle ilk ilişki · i: güç odakları (T.ILISKI sırasıyla)
   uy: eski partinin kadrosu bu çizgiye ne kadar rahat gelir (0-1) */
T.CIZGI = {
  emek: { ad: 'Emekten yana sol', alt: 'Sendika, grev hakkı, ücret', yat: { kir: .7, isci: 2.2, gece: 1.7, esnaf: .4, memur: 1.4, kent: .9, alevi: 2, kurt: 1.3 }, yk: { shp: 42, chp: 32, dsp: 36, dyp: 26, anap: 14, rp: 14, mhp: 6, hep: 42 }, i: [58, 40, 72, 18, 26, 46, 44, 42], uy: { shp: .95, dsp: .85, dyp: .3, anap: .25, rp: .3, hep: .75 }, bk: ['calisma', 'saglik'], onAd: ['OYP', 'Ortak Yarın Partisi'] },
  sosdem: { ad: 'Sosyal demokrat', alt: 'Refah devleti, laiklik, belediyecilik', yat: { kir: .6, isci: 1.4, gece: 1.1, esnaf: .7, memur: 1.8, kent: 1.6, alevi: 2.8, kurt: 1 }, yk: { shp: 44, chp: 42, dsp: 38, dyp: 46, anap: 34, rp: 8, mhp: 10, hep: 32 }, i: [54, 34, 58, 38, 42, 46, 44, 40], uy: { shp: 1, dsp: .9, dyp: .5, anap: .45, rp: .15, hep: .6 }, bk: ['egitim', 'calisma'], onAd: ['HYB', 'Halkın Yeni Birliği'] },
  ozgur: { ad: 'Özgürlükçü reformcu', alt: 'Avrupa, serbest pazar, sivil anayasa', yat: { kir: .4, isci: .6, gece: .7, esnaf: 1.3, memur: 1.3, kent: 4, alevi: 1, kurt: 1.3 }, yk: { shp: 38, chp: 38, dsp: 34, dyp: 42, anap: 48, rp: 22, mhp: 12, hep: 30 }, i: [36, 40, 34, 68, 58, 54, 46, 44], uy: { shp: .6, dsp: .45, dyp: .7, anap: .95, rp: .4, hep: .5 }, bk: ['disisleri', 'maliye'], onAd: ['YUP', 'Yeni Ufuk Partisi'] },
  kalkinma: { ad: 'Merkez sağ, kalkınmacı', alt: 'Yol, baraj, köylü ve girişimci', yat: { kir: 1.7, isci: .9, gece: .9, esnaf: 1.5, memur: .8, kent: .8, alevi: .3, kurt: .9 }, yk: { shp: 34, chp: 36, dsp: 38, dyp: 36, anap: 40, rp: 34, mhp: 42, hep: 8 }, i: [46, 44, 18, 62, 56, 34, 44, 46], uy: { shp: .25, dsp: .35, dyp: 1, anap: .95, rp: .5, hep: .15 }, bk: ['tarim', 'bayindirlik'], onAd: ['BAP', 'Büyüyen Anadolu Partisi'] },
  milli: { ad: 'Milliyetçi muhafazakâr', alt: 'Devlet, bayrak, gelenek', yat: { kir: 1.4, isci: .9, gece: 1.1, esnaf: 1.4, memur: .9, kent: .4, alevi: .1, kurt: .1 }, yk: { shp: 10, chp: 14, dsp: 28, dyp: 40, anap: 38, rp: 44, mhp: 40, hep: 2 }, i: [44, 50, 10, 46, 38, 18, 30, 46], uy: { shp: .15, dsp: .3, dyp: .75, anap: .7, rp: .7, hep: .05 }, bk: ['icisleri', 'egitim'], onAd: ['BZP', 'Bozkır Partisi'] },
  dindar: { ad: 'Dindar, mahalleci', alt: 'Adalet, aile, dayanışma', yat: { kir: 1, isci: 1, gece: 1.9, esnaf: 1.4, memur: .5, kent: .4, alevi: .05, kurt: 1.6 }, yk: { shp: 10, chp: 8, dsp: 18, dyp: 36, anap: 36, rp: 38, mhp: 40, hep: 20 }, i: [36, 64, 14, 38, 28, 28, 36, 66], uy: { shp: .05, dsp: .1, dyp: .6, anap: .6, rp: 1, hep: .3 }, bk: ['egitim', 'bayindirlik'], onAd: ['HHP', 'Hak ve Huzur Partisi'] },
  esit: { ad: 'Eşit yurttaşlık', alt: 'Kürt meselesinde barış, çoğulculuk', yat: { kir: .3, isci: .7, gece: 1, esnaf: .3, memur: .7, kent: 1.8, alevi: 2, kurt: 6 }, yk: { shp: 42, chp: 28, dsp: 12, dyp: 12, anap: 18, rp: 18, mhp: 1, hep: 44 }, i: [40, 34, 62, 26, 36, 50, 38, 36], uy: { shp: .75, dsp: .25, dyp: .15, anap: .25, rp: .25, hep: 1 }, bk: ['icisleri', 'saglik'], onAd: ['EYP', 'Eşit Yurttaş Partisi'] }
};
T.CIZGISIRA = Object.keys(T.CIZGI);
T.YRENK = [['#c2500a', 'Turuncu'], ['#0b7f86', 'Turkuaz'], ['#66700f', 'Zeytin yeşili'], ['#7a4a2a', 'Kahverengi'], ['#4a6078', 'Çelik mavisi'], ['#8a1f5c', 'Vişne moru']];
T.YAMB = ['kopru', 'anahtar', 'fener', 'cinar'];
var KISI = ['Selim Aydoğan', 'Nermin Tuna', 'Kemal Arslanoğlu', 'Leyla Koçak', 'Halil Soysal']; // kurmaca adlar

/* Kaydın içindeki yeni partiyi motorun tablolarına işler. Eski kayıtların eksik alanlarını doldurur. */
T.tamam = function (Q) {
  if (!Q.d) return;
  if (!Q.d.yeni) { Q.d.yeni = {}; T.G.forEach(function (g) { Q.d.yeni[g] = 0; }); }
  if (Q.oy && Q.oy.yeni === undefined) { Q.oy.yeni = 0; T.G.forEach(function (g) { if (Q.g && Q.g[g]) Q.g[g].yeni = 0; }); }
  if (Q.mv && Q.mv.yeni === undefined) Q.mv.yeni = 0;
  if (!Q.rk) { Q.rk = { tarz: {}, son: [], il: {} }; T.P.forEach(function (p) { if (p !== 'dig' && p !== 'yeni') Q.rk.tarz[p] = sec(TARZ); }); }
  if (Q.f.kurT === undefined) Q.f.kurT = Q.tur + (Q.hid === 'shp89' && Q.tur < 8 ? 16 - Q.tur : 8);
  if (Q.yp && !Q.yp.il) { Q.yp.il = {}; T.IL.forEach(function (i) { Q.yp.il[i.no] = 1; }); Q.yp.kongre = 1; Q.yp.hazir = 0; Q.yp.bas = {}; } // il örgütleri eklenmeden önceki kayıtlar
  T.yeniTanim(Q.yp ? Q.yp : null);
};
T.yeniTanim = function (y) {
  var C = T.CIZGI[y ? y.cizgi : 'sosdem'], P = T.PARTI.yeni;
  P.ad = y ? y.ad : 'Yeni parti'; P.uzun = y ? y.uzun : 'Yeni parti'; P.renk = y ? y.renk : '#c2500a';
  T.yatkinYaz(C.yat); T.YAKIN.yeni = C.yk;
  T.KIM.yeni = { ad: P.ad, uzun: P.uzun, renk: P.renk, lid: y ? y.lid : '', zorluk: 'Çok zor', dert: 'Tabelanız yok, paranız az, kimse sizi tanımıyor.', hedef: 'Örgütünü kur, 1991 sandığına yetiş, yüzde 10 barajını aş.' };
  if (y) T.TANIT.yeni = y.uzun + ', ' + T.AY[y.ay] + ' ' + y.yil + '\'da sizin kurduğunuz parti. Çizgisi: ' + C.ad.toLocaleLowerCase('tr') + '. Kurmacadır.';
};

/* ---------- Kopuş: kim gelir, ne kadar oy gelir ---------- */
T.kopusAcik = function (Q) {
  if (Q.p === 'yeni') return false; var s = T.siradakiSecim(Q);
  return (Q.birlik < 46 || Q.kanat.some(function (k) { return k.g >= 6 && k.m < 26; }) || Q.f.kaybetti > 0) && !(s && s.ay <= 2);
};
T.kopusAc = function (Q, don) {
  var en = 'sosdem'; T.CIZGISIRA.forEach(function (c) { if (T.CIZGI[c].uy[Q.p] > T.CIZGI[en].uy[Q.p]) en = c; });
  var a = T.CIZGI[en].onAd; Q.kur = { ad: a[0], uzun: a[1], lid: sec(KISI), renk: sec(T.YRENK)[0], amb: sec(T.YAMB), cizgi: en, don: don || 'oyun.gundem', oz: 0 };
};
T.kurCizgi = function (Q, c) { var K = Q.kur; K.cizgi = c; if (!K.oz) { K.ad = T.CIZGI[c].onAd[0]; K.uzun = T.CIZGI[c].onAd[1]; } };
var temiz = function (s, n) { return String(s || '').replace(/[^0-9A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû .'-]/g, '').replace(/\s+/g, ' ').replace(/^ /, '').slice(0, n); };
T.kurYaz = function (Q, k, v) { var K = Q.kur; if (k === 'ad') { K.ad = temiz(v, 6).replace(/ /g, '').toLocaleUpperCase('tr'); K.oz = 1; } else if (k === 'uzun') { K.uzun = temiz(v, 36); K.oz = 1; } else if (k === 'lid') K.lid = temiz(v, 26); };
/* Kısa ad oyundaki bir partiyle aynı olamaz. */
T.kurHata = function (Q) {
  var K = Q.kur, ad = (K.ad || '').trim(); if (ad.length < 2) return 'Kısa ad en az iki harf olmalı.'; if ((K.uzun || '').trim().length < 4) return 'Partinin uzun adını yazın.'; if ((K.lid || '').trim().length < 3) return 'Genel başkanın adını yazın.';
  if (['SHP', 'CHP', 'DSP', 'DYP', 'ANAP', 'RP', 'FP', 'MHP', 'MÇP', 'HEP', 'DEP', 'HADEP', 'DTP', 'BDP', 'HDP', 'İYİ', 'DP', 'SP', 'AKP', 'DIĞER'].indexOf(ad) >= 0) return ad + ' adı kullanımda. Başka bir kısa ad seçin.'; return '';
};
T.kopusSay = function (Q) {
  var e = Q.p, C = T.CIZGI[Q.kur.cizgi], u = Math.pow(C.uy[e], .8), G = topla(Q.kanat, function (k) { return k.g; }), K = [];
  Q.kanat.forEach(function (k) { K.push({ ad: k.ad, g: k.g, pay: clamp(((k.m - 26) / 95 + (Q.itibar - 50) / 280 + (Q.kur.don !== 'oyun.gundem' ? .05 : 0)) * u, .01, .62) }); });
  var F = topla(K, function (k) { return k.g * k.pay; }) / G, mv = Q.mv[e] || (e === 'hep' ? Q.hepmv || 0 : 0);
  return { F: F, kanat: K, mv: Math.min(mv, Math.round(mv * F * .85)), oy: Math.round(clamp(Q.oy[e] * F * .8 + .9 + Math.max(0, Q.itibar - 50) / 26, .8, Q.oy[e] * .6 + 1) * 10) / 10, org: Math.round(14 + F * 38), kasa: 1.5 };
};
T.partiKur = function (Q) {
  var e = Q.p, K = Q.kur, S = T.kopusSay(Q), once = {}, n, C = T.CIZGI[K.cizgi], eskiAd = T.ad(Q, e);
  T.P.forEach(function (p) { once[p] = Q.oy[p]; });
  Q.eski = e; Q.eskiL = Q.f.kaybetti && Q.kurS ? Q.kurS.ad : '';
  Q.yp = { ad: K.ad.trim(), uzun: K.uzun.trim(), lid: K.lid.trim(), renk: K.renk, amb: K.amb, cizgi: K.cizgi, yil: Q.yil, ay: Q.ay, taban: S.oy * [1, .94, .88][Q.zor], mv0: S.mv, oy0: S.oy, eskiAd: eskiAd, sayi: 0, il: {}, bas: {}, kongre: 1 }; // ayrılanlar kuruluş kongresini hemen yapar, eski örgütün bir kısmı tabela değiştirir
  T.IL.slice().sort(function (a, b) { return T.tohum('kop' + a.no) - T.tohum('kop' + b.no); }).slice(0, Math.round(16 + S.F * 90)).forEach(function (i) { Q.yp.il[i.no] = 1; }); T.hazirBak(Q);
  if (Q.mv[e]) Q.mv[e] -= S.mv; else Q.mv.shp = Math.max(0, Q.mv.shp - S.mv); Q.mv.yeni = S.mv; Q.p = 'yeni'; Q.lider = Q.yp.lid; T.tamam(Q);
  Q.r = {}; T.P.forEach(function (p) { if (p !== 'yeni' && p !== 'dig') Q.r[p] = C.yk[p] || 20; }); Q.r[e] = Math.min(Q.r[e], 20);
  Q.i = {}; Object.keys(T.ILISKI).forEach(function (k, i) { Q.i[k] = C.i[i]; });
  Q.kanat = [{ ad: 'Kurucu kadro', g: 36, m: 70 }, { ad: 'Eski partiden gelenler', g: 26, m: 56 }, { ad: 'Siyasete yeni girenler', g: 20, m: 58 }, { ad: 'İl örgütleri', g: 18, m: 50 }];
  Q.kasa = S.kasa; Q.org = S.org; Q.birlik = 64; Q.itibar = clamp(Q.itibar + 4, 0, 100); Q.hepmv = 0; Q.aday = null; Q.el = null; Q.elTur = -1; Q.kadro = null; Q.bel = 0; Q.gezi = null; Q.hm = null;
  // Anket sürekliliği: yeni oyların çoğu eski partiden gelir, kalanı herkesten
  var hedef = {}, kal = S.oy * .28, dt = 100 - once[e]; T.P.forEach(function (p) { hedef[p] = p === 'yeni' ? S.oy : p === e ? Math.max(.3, once[e] - S.oy * .72) : once[p] * (1 - kal / dt); });
  for (n = 0; n < 6; n++) { var v = T.oylar(Q); T.P.forEach(function (p) { if (v[p] > .01 && hedef[p] > .01) T.G.forEach(function (g) { Q.d[p][g] += Math.log(hedef[p] / v[p]); }); }); }
  T.G.forEach(function (g) { T.P.forEach(function (p) { Q.d[p][g] = clamp(Q.d[p][g], -1.6, 1.3); }); });
  var hb = Q.hukBas; T.hukKur(Q, Q.huk); Q.hukBas = hb; if (Q.huk.pm === e) Q.huk.kisi = T.lider(Q, e);
  T.guncelle(Q); Q.f.kurT = Q.tur + 13; Q.f.kurtur = Q.tur; Q.f.kaybetti = 0; Q.etki = []; Q.fark = 0;
  T.log(Q, 'Yeni parti kuruldu: ' + Q.yp.uzun + ' (' + Q.yp.ad + '), ' + S.mv + ' milletvekiliyle', 0); T.adlar(Q); Q.kur = null;
  Q.kurM1 = Q.yp.uzun + ' tabelası bir apartmanın ikinci katına asıldı. Kürsüde ' + Q.yp.lid + ' var. ' + (S.mv ? S.mv + ' milletvekili istifa edip yanınıza geldi.' : 'Meclis\'te hiç milletvekiliniz yok.') + ' ' + (S.mv >= 20 ? 'Yirmi sandalyeyi geçtiniz, Meclis\'te grubunuz var.' : 'Meclis\'te grup kurmak için yirmi milletvekili gerekiyor, yani kürsüye çıkmak zor olacak.');
  Q.kurM2 = 'İlk ankette yüzde ' + T.say(Q.benim) + ' görünüyorsunuz. Kasada bir afiş baskısına yetecek para, önünüzde yüzde ' + T.baraj(Q) + ' barajı var. ' + eskiAd + ' artık rakibiniz.';
};
T.fn.grup = function (Q, a) { // yeni partiye milletvekili transferi
  var n = +a || 3, L = T.P.filter(function (p) { return p !== Q.p && p !== 'dig' && Q.mv[p] > 12; }).sort(function (x, y) { return (y === Q.eski) - (x === Q.eski) || Q.r[y] - Q.r[x]; }); if (!L.length) return;
  var p = L[0]; n = Math.min(n, Q.mv[p] - 10); Q.mv[p] -= n; Q.mv[Q.p] = (Q.mv[Q.p] || 0) + n; Q.r[p] = clamp(Q.r[p] - 5, 0, 100); Q.etki.push(['Milletvekili', n, 0]);
};
/* Barajdan korunmak için başka partinin listesinden girmek (1991'deki gerçek örnekler gibi). */
T.listeOrtak = function (Q) { var L = T.P.filter(function (p) { return p !== Q.p && p !== 'dig' && Q.r[p] >= 32 && Q.oy[p] >= 11.5 && !(p === 'chp' && Q.oy.chp < 11.5); }).sort(function (a, b) { return Q.r[b] - Q.r[a]; }); return L[0] || ''; };
T.fn.liste = function (Q) { var p = T.listeOrtak(Q); if (!p) return; Q.f.ittifak = {}; Q.f.ittifak[Q.p] = p; Q.f.listeYil = Q.yil; Q.listeAd = T.ad(Q, p); Q.r[p] = clamp(Q.r[p] + 10, 0, 100); T.log(Q, 'Seçime ' + Q.listeAd + ' listesinden giriliyor', 0); };

T.fn.eskidost = function (Q, a) { if (Q.eski && Q.r[Q.eski] !== undefined) { Q.r[Q.eski] = clamp(Q.r[Q.eski] + +a, 0, 100); Q.etki.push([T.ad(Q, Q.eski) + ' ile ilişki', +a, 0]); } };
T.fn.yakinlas = function (Q) { var L = T.P.filter(function (p) { return Q.r[p] !== undefined && Q.oy[p] >= 10; }).sort(function (a, b) { return Q.r[b] - Q.r[a]; }); if (L[0]) { Q.r[L[0]] = clamp(Q.r[L[0]] + 9, 0, 100); Q.etki.push([T.ad(Q, L[0]) + ' ile ilişki', 9, 0]); } };

/* ================= 2. KURULTAY ================= */
var RAK = { // gerçek siyasetçiler, partilerinde bulundukları yıllarla. Yarışın kendisi kurgudur.
  shp: [['Deniz Baykal', 1989, 1992.7], ['Murat Karayalçın', 1992.7, 1999.5], ['Aydın Güven Gürkan', 1989, 1995.1]], dyp: [['Tansu Çiller', 1993.4, 1999.5], ['İsmet Sezgin', 1989, 1997.3], ['Köksal Toptan', 1989, 1997.3]],
  rp: [['Abdullah Gül', 1993, 1999.5], ['Recai Kutan', 1989, 1999.5]], anap: [['Mesut Yılmaz', 1989, 1999.5], ['Hasan Celal Güzel', 1989, 1992.5], ['Yıldırım Akbulut', 1989, 1999.5]],
  hep: [['Ahmet Türk', 1990.5, 1994.3], ['Murat Bozlak', 1994.4, 1999.5], ['Feridun Yazar', 1990.5, 1994.3]]
};
T.KURH = { gorus: { ad: 'Yüz yüze konuş', alt: 'Bedava, etkisi orta', g: .5 }, liste: { ad: 'Listede yer söz ver', alt: 'Çok etkili, diğer kanatlar bozulur', g: .95 }, kaynak: { ad: 'İllerine kaynak gönder', alt: 'Etkili, kasadan 0,8 gider', g: .65, kasa: .8 }, baski: { ad: 'Disiplini hatırlat', alt: 'Hemen işe yarar, sonra kırgınlık bırakır', g: .75 } };
T.kurZaman = function (Q) {
  if (Q.tur < Q.f.kurT) return false; var s = T.siradakiSecim(Q); if (s && s.ay <= 4) { Q.f.kurT = Q.tur + 4; return false; } return true;
};
T.kurAc = function (Q, ol) {
  var i, en = 0, m = 1e9, t = T.an(Q), l = T.lider(Q, Q.p); Q.kanat.forEach(function (k, j) { var v = k.m - k.g * .4 + Math.random() * 8; if (v < m) { m = v; en = j; } });
  var L = (RAK[Q.p] || []).filter(function (r) { return r[0] !== l && t >= r[1] && t < r[2]; }), r = L.length ? L[0][0] : Q.p === 'dsp' ? 'Celal Yurtsever' : Q.p === 'yeni' ? 'Selma Karahan' : 'Nihat Tunalı';
  Q.kl = { ol: ol ? 1 : 0, ad: r === l ? 'Nihat Tunalı' : r, kurgu: L.length ? 0 : 1, kan: en, b: [], r: [], h: [], n: ol ? 4 : 3, tur: 0, sec: 0, say: {} };
  for (i = 0; i < Q.kanat.length; i++) { Q.kl.b.push(0); Q.kl.r.push(0); }
};
T.kurPay = function (Q) { // kanat kanat size oy verecek delegelerin oranı
  var K = Q.kl; return Q.kanat.map(function (k, i) { var x = (k.m - 45) / 13 + K.b[i] - K.r[i] + (Q.itibar - 50) / 60 + (Q.birlik - 50) / 80 - (i === K.kan ? 1 : 0) - .3 - Q.zor * .16 + (Q.yp && Q.yp.kok && !Q.yp.kongre ? .75 : 0); return 1 / (1 + Math.exp(-x)); });
};
T.kurDelege = function (Q) { var G = topla(Q.kanat, function (k) { return k.g; }), kal = 1000, D = Q.kanat.map(function (k) { var n = Math.round(k.g / G * 1000); kal -= n; return n; }); D[0] += kal; return D; };
T.kurTop = function (Q) { var P = T.kurPay(Q), D = T.kurDelege(Q), s = 0; P.forEach(function (p, i) { s += p * D[i]; }); return Math.round(s); };
T.kurHamleOlur = function (Q, m) { return Q.kl.tur < Q.kl.n && (!T.KURH[m].kasa || Q.kasa >= T.KURH[m].kasa); };
T.kurHamle = function (Q, m) {
  var K = Q.kl, H = T.KURH[m], i = K.sec, k = Q.kanat[i]; if (!T.kurHamleOlur(Q, m)) return;
  var kez = K.say[i] || 0; K.say[i] = kez + 1; K.b[i] += H.g / (1 + kez * .8) * (.85 + Math.random() * .3);
  if (H.kasa) Q.kasa -= H.kasa; if (m === 'liste') { K.b.forEach(function (x, j) { if (j !== i) K.b[j] -= .14; }); k.m = clamp(k.m + 6, 0, 100); K.soz = (K.soz || 0) + 1; } if (m === 'baski') { k.m = clamp(k.m - 9, 0, 100); K.b[i] += .7; Q.itibar = clamp(Q.itibar - 2, 0, 100); }
  // rakip de boş durmaz: çoğu zaman en kalabalık kararsız kanada gider
  var P = T.kurPay(Q), D = T.kurDelege(Q), en = 0, eb = -1; P.forEach(function (p, j) { var v = D[j] * p * (1 - p) * (.5 + Math.random()); if (v > eb) { eb = v; en = j; } });
  K.r[en] += .4 + Math.random() * .4 + Q.zor * .06; K.tur++; K.h.push([k.ad, H.ad, Q.kanat[en].ad]);
};
/* Kurultayı atla: kalan görüşmeleri ekip yapar, her seferinde en çok delege kazandıracak kanada gider. */
T.kurOto = function (Q) {
  while (!T.kurOlur(Q)) { var K = Q.kl, P = T.kurPay(Q), D = T.kurDelege(Q), eb = -1; P.forEach(function (p, i) { var v = D[i] * p * (1 - p) / (1 + (K.say[i] || 0) * .8); if (v > eb) { eb = v; K.sec = i; } }); T.kurHamle(Q, K.tur ? 'gorus' : 'liste'); }
};
T.kurOlur = function (Q) { return !!Q.kl && Q.kl.tur >= Q.kl.n; };
T.kurOy = function (Q) {
  var K = Q.kl, x = clamp(T.kurTop(Q) + Math.round((Math.random() + Math.random() - 1) * 42), 12, 988), ka = x > 500, ben = T.lider(Q, Q.p); if (x === 500) x = 499;
  if (Q.yp && !Q.yp.kongre) { Q.yp.kongre = 1; T.hazirBak(Q); }
  Q.kurS = { x: x, ad: K.ad, ka: ka ? 1 : 0, kurgu: K.kurgu }; Q.f.kurT = Q.tur + 13; Q.f.b_kur = Q.tur + 6; Q.once = Q.oy[Q.p]; var g = Q.kanat[K.kan];
  if (ka) {
    T.e(Q, (x > 640 ? 'birlik+5 itibar+2' : 'birlik+1') + ' k' + (K.kan + 1) + (x > 640 ? '-3' : '-6')); if (Q.birlik < 42) Q.birlik = 42; Q.kanat.forEach(function (k) { if (k.m < 24) k.m = 24; });
    Q.kurB = 'Kürsüde yine siz varsınız'; Q.kurM = x + ' delege size, ' + (1000 - x) + ' delege ' + K.ad + ' için oy kullandı. ' + (x > 640 ? 'Salon sonucu daha sayım bitmeden anladı.' : 'Sayım iki kez yapıldı. Kaybedenler salondan birlikte çıktı, bunu not ettiniz.') + (K.soz ? ' Söz verdiğiniz isimler şimdi listede yer bekliyor.' : '');
    Q.f.kurWin = (Q.f.kurWin || 0) + 1;
  } else {
    T.e(Q, 'birlik-3 itibar-3'); Q.f.kaybetti = 1; Q.f.kurKayip = (Q.f.kurKayip || 0) + 1;
    Q.kurB = 'Salon başka bir isim okudu'; Q.kurM = K.ad + ' ' + (1000 - x) + ' delegeyle genel başkan seçildi. Size ' + x + ' delege oy verdi. ' + (x > 430 ? 'Aradaki fark, bir otobüs dolusu delege kadardı.' : 'Sonuç, son iki yılın bütün kırgınlıklarının toplamıydı.') + ' Koridorda size bakan yüzlerin bir kısmı hâlâ sizden bir işaret bekliyor.';
  }
  Q.fark = Q.oy[Q.p] - Q.once; T.log(Q, (K.ol ? 'Olağanüstü kurultay: ' : 'Kurultay: ') + ben + ' ' + x + ', ' + K.ad + ' ' + (1000 - x) + ' delege', 0); Q.kl = null; T.guncelle(Q);
};
T.kurKal = function (Q) { // kaybettikten sonra partide kal
  Q.lider = Q.kurS.ad; Q.f.kaybetti = 0; Q.birlik = Math.max(Q.birlik, 44); Q.kanat.forEach(function (k) { k.m = clamp(k.m + (50 - k.m) * .45, 0, 100); }); Q.once = Q.oy[Q.p]; T.e(Q, 'oy-1.5 itibar-3 org-3'); Q.fark = Q.oy[Q.p] - Q.once; T.log(Q, 'Yeni genel başkanla devam: ' + Q.lider, 0); if (Q.basbakan && !Q.huk.sis) Q.huk.kisi = Q.lider; T.adlar(Q);
};

/* ================= 3. RAKİPLERİN HAMLELERİ ================= */
var TARZ = ['meydan', 'transfer', 'saldiri', 'vaat', 'masa'];
T.TARZ = { meydan: 'Meydanlarda. Sizin kalelerinize miting koyuyor.', transfer: 'Transfer peşinde. Milletvekili ve il başkanı topluyor.', saldiri: 'Sert dilli. Zayıf yanınızı kürsüden vuruyor.', vaat: 'Vaat yarışında. Seçmen gruplarına bol söz veriyor.', masa: 'Pazarlıkçı. Önerge, gensoru ve anlaşma peşinde.' };
var konu = function (Q) { return Q.iktidar && T.enfR(Q) >= 70 ? 'enf' : Q.itibar < 48 ? 'itibar' : Q.birlik < 48 ? 'birlik' : Q.p === 'yeni' ? 'yeni' : Q.iktidar ? 'hukumet' : 'program'; };
var KONU = { enf: 'enflasyonu ve pazardaki fiyatları', itibar: 'partinizdeki yolsuzluk söylentilerini', birlik: 'parti içi kavganızı', yeni: 'partinizin tabelası dışında bir şeyi olmadığını', hukumet: 'hükümetin tutmadığı sözleri', program: 'programınızın parasının nereden geleceğini' };
var oyE = function (Q, p, n) { T.G.forEach(function (g) { Q.d[p][g] += n * .025; }); };
var haber = function (Q, p, ne, tur) { Q.rk.son.push({ t: Q.tur, p: p, ne: ne, tur: tur }); if (Q.rk.son.length > 18) Q.rk.son.shift(); };
var kaleler = function (Q) { var v = T.ilOy(Q); return Object.keys(v).sort(function (a, b) { return v[b][Q.p] - v[a][Q.p]; }).slice(0, 14).map(Number); };
var mitingIl = function (Q, p, il, g) { var R = Q.rk.il; R[p] = R[p] || {}; il.forEach(function (n) { R[p][n] = clamp((R[p][n] || 0) + g, 0, .4); }); };
var iller = function (L) { return L.map(function (n) { return T.ILNO[n].ad; }).join(', '); };
T.rakip = function (Q) {
  var R = Q.rk, x, n; for (x in R.il) for (n in R.il[x]) { R.il[x][n] *= .8; if (R.il[x][n] < .015) delete R.il[x][n]; }
  Q.hm = null; if (Q.tur < 2) return;
  var L = T.P.filter(function (p) { return p !== Q.p && p !== 'dig' && Q.oy[p] >= 3.5; }), kez = 1 + (Math.random() < .4 ? 1 : 0) + (Q.zor === 2 && Math.random() < .4 ? 1 : 0), et = Math.random() < .5 && !(Q.f.b_hm > Q.tur), oldu = {};
  while (kez-- > 0 && L.length) {
    var W = L.map(function (p) { return oldu[p] ? 0 : Math.sqrt(Q.oy[p]) * (1.4 - Q.r[p] / 100) * (p === Q.eski ? 1.7 : 1); }), t = Math.random() * topla(W, function (w) { return w; }), i = 0; while (t > W[i] && i < L.length - 1) t -= W[i++];
    var p = L[i]; if (oldu[p]) continue; oldu[p] = 1; var ne = Math.random() < .6 ? R.tarz[p] || sec(TARZ) : sec(TARZ);
    if (ne === 'transfer' && (Q.mv[Q.p] || 0) < 8) ne = Math.random() < .5 ? 'meydan' : 'saldiri';
    if (et) { et = false; T.hamleKur(Q, p, ne); if (Q.hm) { Q.f.b_hm = Q.tur + 2; continue; } }
    T.sessizHamle(Q, p, ne);
  }
};
T.sessizHamle = function (Q, p, ne) {
  var ad = T.ad(Q, p), il, g, n;
  if (ne === 'meydan') { il = kaleler(Q).sort(function () { return Math.random() - .5; }).slice(0, 3); mitingIl(Q, p, il, .15); oyE(Q, p, .7); haber(Q, p, ad + ', güçlü olduğunuz illerde miting yaptı: ' + iller(il) + '.', ne); }
  else if (ne === 'transfer') {
    var K = T.P.filter(function (x) { return x !== p && x !== 'dig' && x !== Q.p && Q.mv[x] > 25; }); if (!K.length || !Q.mv[p]) { oyE(Q, p, .5); haber(Q, p, ad + ', komşu ilçelerde yeni il binaları açtı.', ne); return; }
    var k = sec(K); n = 1 + rnd(3); Q.mv[k] -= n; Q.mv[p] += n; haber(Q, p, ad + ', ' + T.ad(Q, k) + ' sıralarından ' + n + ' milletvekili aldı.', ne);
  } else if (ne === 'saldiri') { oyE(Q, Q.p, -.5); haber(Q, p, ad + ', kürsüde ' + KONU[konu(Q)] + ' anlattı.', ne); }
  else if (ne === 'vaat') { g = enGrup(Q); Q.d[p][g] += .055; haber(Q, p, ad + ', ' + T.GRUP[g].ad.toLocaleLowerCase('tr') + ' için yeni vaatler açıkladı.', ne); }
  else { var B = T.P.filter(function (x) { return x !== p && x !== Q.p && x !== 'dig' && Q.mv[x] > 0; }); oyE(Q, p, .4); haber(Q, p, ad + (B.length ? ', ' + T.ad(Q, sec(B)) + ' ile ortak önerge için masaya oturdu.' : ', Meclis\'te yeni önergeler verdi.'), ne); }
};
var enGrup = function (Q) { return sec(T.G.slice().sort(function (a, b) { return Q.g[b][Q.p] * T.GRUP[b].pay - Q.g[a][Q.p] * T.GRUP[a].pay; }).slice(0, 4)); };
T.hamleKur = function (Q, p, ne) {
  var h = { p: p, t: ne };
  if (ne === 'meydan') h.il = kaleler(Q).sort(function () { return Math.random() - .5; }).slice(0, 3);
  else if (ne === 'transfer') h.n = clamp(1 + rnd(3) + (Q.birlik < 45 ? 2 : 0), 1, Math.max(1, Math.floor(Q.mv[Q.p] / 6)));
  else if (ne === 'saldiri') h.k = konu(Q);
  else if (ne === 'vaat') h.g = enGrup(Q);
  else { h.t = T.icinde(Q) && !T.icinde(Q, p) && !Q.sis ? 'gensoru' : Q.r[p] >= 34 ? 'teklif' : 'kiskirt'; if (h.t === 'kiskirt') { var m = 1e9; Q.kanat.forEach(function (k, i) { if (k.m < m) { m = k.m; h.k = i; } }); } }
  Q.hm = h;
};
/* Her hamlenin metni ve üç cevabı. s: [başlık, alt yazı, sonuç(Q) → [etkiler, metin], koşul] */
var tut = function (x) { return Math.random() < clamp(x, .1, .92); };
var HM = {
  meydan: function (Q, h, ad) { return { bas: ad + ' sizin kalenize girdi', m: 'Üç ilde peş peşe miting var: ' + iller(h.il) + '. Buralar en çok oy aldığınız yerler. İl başkanlarınız arıyor, hepsi aynı şeyi soruyor: Karşılık verecek miyiz?', s: [
    ['Ertesi gün aynı meydanda ol', 'Kasa 1,2. O illerde öne geçersiniz', function () { mitingIl(Q, h.p, h.il, .05); h.il.forEach(function (n) { Q.ilk[n] = (Q.ilk[n] || 0) + .14; }); return ['kasa-1.2 org+2 kutup+1 oy+.6', 'Bayraklar aynı direklere asıldı. Akşam iki partinin gençleri aynı çorbacıda karşılaştı ve kimin meydanının daha dolu olduğunu tartıştı.']; }, 1.2],
    ['Kapı kapı dolaş', 'Örgüt güçlüyse zararı siler', function () { var o = tut(Q.org / 75); mitingIl(Q, h.p, h.il, o ? .04 : .14); return o ? ['org+1 birlik+1', 'Mitingin sesi iki sokak öteye gitti, örgütünüzün çayı her eve girdi.'] : ['org-3 oy-.4', 'Örgüt yetişemedi. Üçüncü mahallede listeler bitti, dördüncüde sabır.']; }],
    ['Aldırma, işine bak', 'Para ve güç harcama', function () { mitingIl(Q, h.p, h.il, .2); return ['oy-.6', 'Meydan onlara kaldı. Yerel gazeteler ertesi gün tek fotoğraf bastı.']; }]] }; },
  transfer: function (Q, h, ad) { var n = h.n, e = h.p === Q.eski, al = function (m) { m = Math.min(m, Q.mv[Q.p] || 0); Q.mv[Q.p] -= m; Q.mv[h.p] += m; if (m) Q.etki2 = m; return m; }; return { bas: e ? ad + ' gidenleri geri çağırıyor' : ad + ' milletvekillerinizin kapısında', m: (e ? 'Eski partiniz ayrılanlara haber göndermiş: Dönen, kaldığı sıradan devam edecek. ' : 'Meclis lokantasında uzun yemekler yeniyor, hesabı hep aynı parti ödüyor. ') + n + ' milletvekiliniz telefonlara çıkmıyor.', s: [
    ['Tek tek konuş, söz ver', 'Kasa 0,6. Birlik yüksekse kalırlar', function () { var o = tut(.35 + Q.birlik / 130), k = al(o ? 0 : Math.ceil(n / 2)); return o ? ['kasa-.6 birlik+3', 'Dört ev ziyareti, iki eski kırgınlık, bir de yol sözü. Hepsi kaldı.'] : ['kasa-.6 birlik-1', k + ' milletvekili yine de gitti. Giderken teşekkür ettiler, bu daha kötüydü.']; }, .6],
    ['Sen de onlardan al', 'İtibar düşer, sıralar artabilir', function () { var k = al(Math.ceil(n / 2)), o = tut(.3 + Q.itibar / 160), a = o && Q.mv[h.p] > 15 ? n + 1 : 0; Q.mv[h.p] -= a; Q.mv[Q.p] += a; if (a) Q.etki2 = k - a; return a ? ['itibar-4 ~' + h.p + '-9 dem-1', k + ' kişi gitti, ' + a + ' kişi geldi. Meclis kâtibi yaka kartlarını yetiştiremedi.'] : ['itibar-4 ~' + h.p + '-7', k + ' kişi gitti, kimse gelmedi. Gazeteler pazarlığın yalnızca sizin tarafınızı yazdı.']; }],
    ['Giden gitsin', 'Vekil kaybedersiniz, itibar artar', function () { al(n); return ['itibar+4 birlik-2 dem+1', 'Kürsüden "Siyaset fikirle yapılır" dediniz. ' + n + ' koltuk boşaldı, salonun geri kalanı ayağa kalktı.']; }]] }; },
  saldiri: function (Q, h, ad) { return { bas: ad + ' sizi hedef aldı', m: 'Grup toplantısı canlı yayında. ' + ad + ' kürsüsü yirmi dakika boyunca ' + KONU[h.k] + ' anlattı. Gazeteciler şimdi sizin kapınızda.', s: [
    ['Rakamlarla cevap ver', 'İtibarınız yüksekse işe yarar', function () { return tut(.15 + Q.itibar / 90) ? ['itibar+4 oy+.6 !' + h.p + '-1', 'Üç sayfalık cevabınızı kimse okumadı, ama herkes üç sayfa olduğunu yazdı. Karşı taraf konuyu değiştirdi.'] : ['itibar-3 oy-.6', 'Rakamlardan biri yanlış çıktı. O günden sonra yalnızca o rakam konuşuldu.']; }],
    ['Aynı sertlikte vur', 'Onların da oyu düşer, ülke gerilir', function () { return ['!' + h.p + '-2.5 kutup+4 ~' + h.p + '-9 oy+.3 itibar-1', 'Salon ayağa kalktı. Ertesi sabah iki partinin sözcüleri aynı kelimeyi birbirine söylüyordu.']; }],
    ['Sus, zamanla unutulur', 'Küçük oy kaybı', function () { return ['oy-.7 kutup-1', 'Bir hafta konuşuldu. Sonra benzine zam geldi, herkes onu konuştu.']; }]] }; },
  vaat: function (Q, h, ad) { var g = T.GRUP[h.g].ad.toLocaleLowerCase('tr'); return { bas: ad + ' seçmeninize göz dikti', m: ad + ' yeni bir paket açıkladı. Paketin adresi belli: ' + g + '. Bu, sizin en çok oy aldığınız kesimlerden biri.', s: [
    ['Daha fazlasını söz ver', 'Oy getirir, itibar götürür', function () { return [h.g + '+3 itibar-4 enf+1', 'İki fazlasını söylediniz. Kalabalık alkışladı, iktisat danışmanınız pencereyi açtı.']; }],
    ['"Parası nereden?" diye sor', 'İtibarınız yüksekse işe yarar', function () { if (tut(.1 + Q.itibar / 85)) return ['itibar+3 !' + h.p + '-1.5', 'Televizyonda aynı soru üç kez soruldu, üç ayrı cevap geldi.']; Q.d[h.p][h.g] += .07; return [h.g + '-2', 'Soru doğruydu, zamanı yanlıştı. Borcu olan insan bütçe dersi dinlemiyor.']; }],
    ['Kendi projeni anlat', 'Kasa 0,8. Kalıcı ama küçük kazanç', function () { Q.d[h.p][h.g] += .03; return [h.g + '+2 itibar+2 kasa-.8', 'Kitapçık sekiz sayfa. İlk sayfasını herkes, son sayfasını bir öğretmen okudu.']; }, .8]] }; },
  gensoru: function (Q, h, ad) { return { bas: ad + ' gensoru verdi', m: 'Önerge gece yarısı Meclis başkanlığına ulaştı. Hükümetinizden bir bakanın düşmesi isteniyor. Oylama perşembe, koridorda herkes parmak sayıyor.', s: [
    ['Ortak sıraları tek tek dolaş', 'Koalisyon toparlanır', function () { return ['ortak+6 birlik+2 kasa-.4', 'Oylama gece ikide bitti. Hükümet ayakta, bakan ayakta uyuyor.']; }],
    ['Bakanı değiştir', 'İtibar artar, parti homurdanır', function () { return ['itibar+5 dem+2 birlik-3 ortak-2', 'Bakan "sağlık nedeniyle" ayrıldı. Ertesi gün tenis oynarken görüldü.']; }],
    ['Meydan oku', 'Riskli. Birliğiniz yüksekse kazanırsınız', function () { return tut(.15 + Q.birlik / 95) ? ['oy+1 ordu-1 kutup+2 ~' + h.p + '-5', 'Önerge reddedildi. Kürsüden inerken kendi sıralarınız kadar karşı sıralar da size baktı.'] : ['oy-1 ortak-6 itibar-3', 'Üç kendi milletvekiliniz oylamaya gelmedi. Hükümet kurtuldu, güven yara aldı.']; }]] }; },
  teklif: function (Q, h, ad) { return { bas: ad + ' el uzatıyor', m: 'Kapalı zarfta tek sayfa: ortak bir önerge, ortak bir basın toplantısı. ' + ad + ' ile yan yana görünmenin getirisi de var, faturası da.', s: [
    ['Kabul et', 'İlişkiniz güçlenir', function () { return ['~' + h.p + '+12 birlik-2 itibar+1', 'İki parti aynı masada fotoğraf verdi. Fotoğrafçı "biraz yaklaşın" demek zorunda kaldı.']; }],
    ['Demokrasi paketi şartı koş', 'Kabul ederlerse iki tarafa da yarar', function () { return tut(.2 + Q.r[h.p] / 90) ? ['~' + h.p + '+8 dem+5 itibar+3', 'Şartınızı kabul ettiler. Önergeye üç madde eklendi, biri gerçekten yasalaştı.'] : ['~' + h.p + '-4 itibar+2', 'Zarf geri geldi. İçinde yalnızca kendi şartınızın fotokopisi vardı.']; }],
    ['Reddet', 'Kendi yolunda yürü', function () { return ['~' + h.p + '-8 birlik+3', 'Grubunuz rahatladı. Karşı grupta ise isminizin yanına küçük bir işaret kondu.']; }]] }; },
  kiskirt: function (Q, h, ad) { var k = Q.kanat[h.k] || Q.kanat[0], kn = 'k' + (h.k + 1); return { bas: ad + ' içinizden birileriyle konuşuyor', m: k.ad + ' kanadı uzun süredir kırgın. Şimdi ' + ad + ' onlara "Sizin değeriniz bilinmiyor" diyor. Bu cümle her partide işe yarar.', s: [
    ['Kanadı dinle, bir istek kabul et', 'Kanat yatışır', function () { return [kn + '+12 birlik+2 itibar-1', 'İki saat dinlediniz. Üçüncü saatte anlaşıldı ki istedikleri, birinin iki saat dinlemesiymiş.']; }],
    ['Görüşenleri disipline ver', 'Otorite kurar, kırgınlık büyür', function () { return [kn + '-9 birlik-2 itibar+2 !' + h.p + '-1', 'Kapıya "Disiplin Kurulu" tabelası asıldı. Tabela üç gün sonra kayboldu.']; }],
    ['Görmezden gel', 'Belki geçer', function () { return tut(.35) ? ['birlik-1', 'Söylenti söylenti olarak kaldı.'] : [kn + '-7 birlik-3 oy-.4', 'Söylenti büyüdü, iki ilçe başkanı karşı tarafın yemeğinde görüldü.']; }]] }; }
};
T.hmAc = function (Q) { var h = Q.hm, X = HM[h.t](Q, h, T.ad(Q, h.p)); Q.hmB = X.bas; Q.hmM = X.m; X.s.forEach(function (s, i) { Q['hm' + (i + 1)] = s[0]; Q['hm' + (i + 1) + 'a'] = s[1]; Q['hm' + (i + 1) + 'k'] = s[3] || 0; }); };
T.hmSec = function (Q, i) {
  var h = Q.hm, X = HM[h.t](Q, h, T.ad(Q, h.p)), ad = X.s[i][0]; Q.etki2 = 0; Q.once = Q.oy[Q.p]; var r = X.s[i][2](Q); T.e(Q, r[0]); if (Q.etki2) Q.etki.push(['Milletvekili', -Q.etki2, 0]);
  Q.fark = Q.oy[Q.p] - Q.once; Q.hmS = r[1]; Q.hmA = ad; T.log(Q, X.bas + ': ' + ad, 0); Q.rk.cevap = (Q.rk.cevap || 0) + 1; Q.hm = null;
};
if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
