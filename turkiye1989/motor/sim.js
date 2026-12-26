/* Türkiye 1989-2023: oyun hesabı (seçmen, seçim, ekonomi, hükümet, etkiler).
   Dendry sahneleri buradaki T.* fonksiyonlarını çağırır. Tarayıcıda ve node'da çalışır.
   Seçmen gruplarının payları ve bölge dağılımları OYUN MODELİDİR, resmî istatistik değildir. */
(function (root) {
'use strict';
var T = {};
var each = function (a, f) { for (var i = 0; i < a.length; i++) f(a[i], i); };
var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
T.clamp = clamp;

/* ---------- Seçmen grupları ve partiler ---------- */
T.GRUP = {
  kir:   { ad: 'Köylü ve çiftçi', pay: 24 }, isci:  { ad: 'İşçi', pay: 16 },
  gece:  { ad: 'Gecekondu', pay: 14 },       esnaf: { ad: 'Esnaf', pay: 14 },
  memur: { ad: 'Memur', pay: 11 },           kent:  { ad: 'Kentli orta sınıf', pay: 7 },
  alevi: { ad: 'Alevi yurttaşlar', pay: 7 }, kurt:  { ad: 'Kürt yurttaşlar', pay: 7 }
};
T.G = Object.keys(T.GRUP);
T.P = ['shp', 'chp', 'dsp', 'dyp', 'anap', 'rp', 'mhp', 'hep', 'iyi', 'yeni', 'dig'];
T.PARTI = {
  shp: { ad: 'SHP', renk: '#d6212f', uzun: 'Sosyaldemokrat Halkçı Parti' },
  chp: { ad: 'CHP', renk: '#a3121f', uzun: 'Cumhuriyet Halk Partisi' },
  dsp: { ad: 'DSP', renk: '#1f7fc4', uzun: 'Demokratik Sol Parti' },
  dyp: { ad: 'DYP', renk: '#24408e', uzun: 'Doğru Yol Partisi' },
  anap:{ ad: 'ANAP', renk: '#9c6c00', uzun: 'Anavatan Partisi' },
  rp:  { ad: 'RP', renk: '#1c7a4a', uzun: 'Refah Partisi' },
  mhp: { ad: 'MÇP', renk: '#7550ab', uzun: 'Milliyetçi Çalışma Partisi' },
  hep: { ad: 'HEP', renk: '#a83c86', uzun: 'Halkın Emek Partisi' },
  iyi: { ad: 'İYİ', renk: '#0b8a9b', uzun: 'İYİ Parti' }, // yalnızca Ekim 2017'den sonra
  yeni:{ ad: 'Yeni parti', renk: '#c2500a', uzun: 'Yeni parti' }, // oyuncunun oyun içinde kurduğu parti (motor/yeni.js doldurur)
  dig: { ad: 'Diğer', renk: '#7d7d84', uzun: 'Diğer partiler' }
};
/* Tarihsel oy yolu: gerçek seçimler + ara noktalar (ara noktalar oyun varsayımıdır). */
var YIL = [1989.2, 1990.5, 1991.8, 1992.7, 1994.2, 1995.95, 1997.5, 1999.29, 2001.5, 2002.84, 2004.24, 2005.9, 2007.56, 2009.24, 2011.45, 2014.24, 2015.43, 2015.84, 2017.75, 2018.48, 2019.24, 2021.5, 2023.37];
var YOL = {
  shp: [28.7, 24.5, 17.8, 16, 13.5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  chp: [0, 0, 0, 4.5, 4.6, 10.7, 10, 8.7, 10, 19.4, 18.2, 19, 20.9, 23.1, 26.0, 26.3, 25.0, 25.3, 25, 22.7, 27.5, 26, 25.3],
  dsp: [9.0, 9.5, 10.8, 9.5, 8.8, 14.6, 16, 22.2, 9, 1.2, 2.1, 1.5, .6, 2.8, .3, .3, .2, .1, .1, .1, .2, .1, .1],
  dyp: [25.1, 26, 27.0, 25, 21.4, 19.2, 15.5, 12.0, 11, 9.5, 10, 8, 5.4, 3.8, .7, .7, .2, .1, .1, .1, .1, .1, .1],
  anap:[21.8, 21, 24.0, 21.5, 21.1, 19.7, 19, 13.2, 9, 5.1, 2.5, 2.5, 1, .8, .2, .1, .1, .1, .1, .1, .1, .1, .1],
  rp:  [9.8, 11, 12.2, 14.5, 19.1, 21.4, 20.5, 15.4, 21, 34.3, 41.7, 43, 46.6, 38.4, 49.8, 42.9, 40.9, 49.5, 47, 42.6, 42.6, 36.5, 35.6],
  mhp: [4.1, 4.3, 4.7, 5, 8.0, 8.2, 9, 18.0, 12, 8.4, 10.5, 11, 14.3, 16, 13, 17.8, 16.3, 11.9, 8.5, 11.1, 9.5, 8.5, 10.1],
  hep: [0, 1.5, 3.0, 3.6, 3.2, 4.2, 4.4, 4.75, 5.2, 6.2, 5.2, 5.2, 5.2, 5.7, 6.6, 6.3, 13.1, 10.7, 10.5, 11.7, 8, 11, 8.9],
  iyi: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5.5, 10, 8.2, 13, 9.7],
  yeni: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  dig: [1.5, 2.2, 0.5, 0.4, 0.3, 2.0, 5.6, 5.75]
};
for (var i_ = 8; i_ < YIL.length; i_++) { var kal_ = 100, p_; for (p_ in YOL) if (p_ !== 'dig') kal_ -= YOL[p_][i_]; YOL.dig[i_] = Math.max(.5, Math.round(kal_ * 100) / 100); }
/* Grup yatkınlığı (göreli). */
var YATKIN = {
  shp:  { kir: .55, isci: 1.5, gece: 1.1, esnaf: .6, memur: 1.7, kent: 1.3, alevi: 3.4, kurt: 1.5 },
  chp:  { kir: .5, isci: 1.0, gece: .7, esnaf: .6, memur: 1.9, kent: 1.8, alevi: 4.5, kurt: .5 },
  dsp:  { kir: .7, isci: 1.6, gece: 1.1, esnaf: .9, memur: 1.6, kent: 1.2, alevi: .9, kurt: .15 },
  dyp:  { kir: 1.7, isci: .9, gece: .7, esnaf: 1.1, memur: .7, kent: .5, alevi: .3, kurt: .9 },
  anap: { kir: .95, isci: .85, gece: .95, esnaf: 1.35, memur: .8, kent: 1.8, alevi: .3, kurt: .9 },
  rp:   { kir: 1.0, isci: .9, gece: 1.8, esnaf: 1.3, memur: .4, kent: .25, alevi: .03, kurt: 1.6 },
  mhp:  { kir: 1.3, isci: .9, gece: 1.0, esnaf: 1.4, memur: .9, kent: .5, alevi: .1, kurt: .08 },
  hep:  { kir: .15, isci: .3, gece: .8, esnaf: .1, memur: .1, kent: .2, alevi: .4, kurt: 11 },
  iyi:  { kir: 1.0, isci: .8, gece: .6, esnaf: 1.2, memur: 1.4, kent: 1.5, alevi: .3, kurt: .08 },
  yeni: { kir: 1, isci: 1, gece: 1, esnaf: 1, memur: 1, kent: 1, alevi: 1, kurt: 1 },
  dig:  { kir: 1, isci: 1, gece: 1, esnaf: 1, memur: 1, kent: 1.4, alevi: 1, kurt: .8 }
};
/* 2001'den sonra bazı partilerin tabanı değişir: AK Parti merkez sağın, CHP kentlerin partisi olur. */
var YATKIN2 = { rp: { kir: 1.25, isci: 1.1, gece: 1.4, esnaf: 1.2, memur: .7, kent: .5, alevi: .08, kurt: 1.05 }, chp: { kir: .5, isci: .9, gece: .7, esnaf: .7, memur: 1.6, kent: 2.2, alevi: 4.5, kurt: .3 }, hep: { kir: .2, isci: .35, gece: .8, esnaf: .15, memur: .3, kent: .5, alevi: .7, kurt: 11 } };
var ara = function (xs, ys, x) {
  if (x <= xs[0]) return ys[0];
  for (var i = 1; i < xs.length; i++) if (x <= xs[i]) {
    var k = (x - xs[i - 1]) / (xs[i] - xs[i - 1]); return ys[i - 1] + k * (ys[i] - ys[i - 1]);
  }
  return ys[ys.length - 1];
};
T.ara = ara;
T.an = function (Q) { return Q.yil + (Q.ay - 1) / 12; };

/* Oyuncunun geldiği parti: yeni parti kurduysa eski partisi, yoksa kendi partisi. */
T.soy = function (Q) { return Q.eski || Q.p; };
T.yatkinYaz = function (y) { YATKIN.yeni = y; onbellek.k = ''; };
/* Tarihsel taban: rakipler tarihi izler, oyuncunun partisi yalnızca kısmen. */
T.taban = function (Q) {
  var t = T.an(Q), b = {}, p = Q.p;
  each(T.P, function (q) { b[q] = ara(YIL, YOL[q], t); });
  if (t >= 1995.12 && T.soy(Q) !== 'shp') { b.chp = Math.max(b.chp, 10) ; b.shp = 0; }
  if (T.soy(Q) === 'shp') {
    var sol = ara(YIL, YOL.shp, t) + ara(YIL, YOL.chp, t);
    if (t > 1999.29) sol += clamp(1.3 - (t - 1999.29) * .4, 0, 1.3);
    else if (t > 1994.2) sol = ara([1994.2, 1995.95, 1997.5, 1999.29], [18.1, 12, 11, 10], t);
    if (Q.f.birlesti || !Q.f.chp_acik) { b.shp = sol; b.chp = 0; }
    else { b.chp = clamp(sol * .27, 2, 6); b.shp = sol - b.chp; }
  }
  if (t < 1990.45) b.hep = 0; if (t < 2017.75) b.iyi = 0;
  var ilk = Q.taban0, k = [0.62, 0.8, 0.95][Q.zor] ;
  if (p === 'yeni') b[p] = Q.yp.taban;
  else if (Q.devam && Q.taban9) { var fk = b[p] - Q.taban9[1]; b[p] = Math.max(2.5, Q.taban9[0] + fk * (fk < 0 ? [.36, .52, .7] : [.9, .8, .7])[Q.zor]); } // 1999'dan sonra taban, oyuncunun 1999'da vardığı yerden sayılır
  else if (ilk !== undefined) b[p] = ilk + k * (b[p] - ilk);
  var top = 0; each(T.P, function (q) { if (q !== p) top += b[q]; });
  var kal = 100 - b[p];
  each(T.P, function (q) { if (q !== p) b[q] = b[q] / top * kal; });
  return b;
};
/* Yatkınlıkları tabana oturt (IPF). */
var onbellek = { k: '', A: null };
T.dagit = function (b, gec) {
  var A = {}, anahtar = (gec ? 'g' : '') + T.P.map(function (p) { return b[p].toFixed(3); }).join();
  if (onbellek.k === anahtar) return onbellek.A;
  each(T.G, function (g) { A[g] = {}; each(T.P, function (p) { A[g][p] = (gec && YATKIN2[p] || YATKIN[p])[g] * b[p] / 100; }); });
  for (var n = 0; n < 25; n++) {
    each(T.G, function (g) { var s = 0; each(T.P, function (p) { s += A[g][p]; }); each(T.P, function (p) { A[g][p] /= s; }); });
    each(T.P, function (p) {
      var s = 0; each(T.G, function (g) { s += T.GRUP[g].pay * A[g][p]; });
      if (s > 0) each(T.G, function (g) { A[g][p] *= b[p] / s; });
    });
  }
  onbellek = { k: anahtar, A: A };
  return A;
};
/* Grup içi oylar: taban × oyuncunun yarattığı sapma. */
T.grupOy = function (Q) {
  var A = T.dagit(T.taban(Q), T.an(Q) > 2001.6), R = {};
  each(T.G, function (g) {
    var s = 0; R[g] = {};
    each(T.P, function (p) {
      var d = (Q.d[p] && Q.d[p][g]) || 0;
      R[g][p] = A[g][p] * Math.exp(clamp(d, -1.6, 1.3)); s += R[g][p];
    });
    each(T.P, function (p) { R[g][p] /= s; });
  });
  return R;
};
T.oylar = function (Q) {
  var R = T.grupOy(Q), v = {};
  each(T.P, function (p) { v[p] = 0; each(T.G, function (g) { v[p] += T.GRUP[g].pay * R[g][p]; }); });
  return v;
};
T.guncelle = function (Q) {
  Q.oy = T.oylar(Q); Q.g = T.grupOy(Q);
  Q.benim = Math.round(Q.oy[Q.p] * 10) / 10;
};

/* ---------- Bölgeler ve milletvekili dağılımı ---------- */
T.BOLGE = [
  { id: 'ist', ad: 'İstanbul', mv: .125, x: 1, y: 0, k: { kir: .1, isci: 1.5, gece: 2.1, esnaf: 1.1, memur: .9, kent: 2.4, alevi: 1.2, kurt: .8 } },
  { id: 'mar', ad: 'Marmara', mv: .125, x: 0, y: 1, k: { kir: 1, isci: 1.6, gece: .8, esnaf: 1.1, memur: .9, kent: 1, alevi: .5, kurt: .2 } },
  { id: 'ege', ad: 'Ege', mv: .14, x: 0, y: 2, k: { kir: 1.2, isci: 1.2, gece: .8, esnaf: 1.1, memur: 1.1, kent: 1.3, alevi: .8, kurt: .3 } },
  { id: 'bka', ad: 'Batı Karadeniz', mv: .075, x: 2, y: 0, k: { kir: 1.6, isci: 1.2, gece: .5, esnaf: 1, memur: .9, kent: .5, alevi: .8, kurt: .05 } },
  { id: 'ank', ad: 'Ankara', mv: .06, x: 1, y: 1, k: { kir: .3, isci: 1.1, gece: 1.9, esnaf: 1, memur: 2.6, kent: 1.8, alevi: 1.2, kurt: .5 } },
  { id: 'ica', ad: 'İç Anadolu', mv: .13, x: 1, y: 2, k: { kir: 1.4, isci: .8, gece: .9, esnaf: 1.3, memur: 1, kent: .5, alevi: 1.2, kurt: .4 } },
  { id: 'akd', ad: 'Akdeniz', mv: .125, x: 1, y: 3, k: { kir: 1.2, isci: 1, gece: 1.1, esnaf: 1, memur: .9, kent: .9, alevi: 1.2, kurt: .8 } },
  { id: 'dka', ad: 'Doğu Karadeniz', mv: .065, x: 3, y: 0, k: { kir: 1.5, isci: .6, gece: .4, esnaf: 1.3, memur: 1.1, kent: .4, alevi: .3, kurt: .05 } },
  { id: 'dog', ad: 'Doğu Anadolu', mv: .085, x: 3, y: 1, k: { kir: 1.5, isci: .5, gece: .8, esnaf: .9, memur: 1, kent: .3, alevi: 2, kurt: 3 } },
  { id: 'gdo', ad: 'Güneydoğu', mv: .07, x: 2, y: 2, k: { kir: 1.2, isci: .4, gece: 1, esnaf: .7, memur: .7, kent: .2, alevi: .1, kurt: 9 } }
];
var tohum = function (s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
T.tohum = tohum;
T.bolgeOy = function (Q, liste) {
  var R = T.grupOy(Q), out = {};
  each(T.BOLGE, function (b) {
    var w = {}, s = 0, v = {}; each(T.G, function (g) { w[g] = T.GRUP[g].pay * b.k[g]; s += w[g]; });
    each(T.P, function (p) { v[p] = 0; each(T.G, function (g) { v[p] += w[g] / s * R[g][p] * 100; }); });
    out[b.id] = liste ? T.listele(v, liste) : v;
  });
  return out;
};
/* ittifak: {ortak:'ev sahibi'} → ortağın oyu ev sahibine yazılır */
T.listele = function (v, it) {
  var r = {}; each(T.P, function (p) { r[p] = v[p]; });
  for (var o in it) { r[it[o]] += r[o] * .93; r[o] = 0; }
  return r;
};
/* d'Hondt, seçim çevresi çevresi. 1991'de çevre barajı büyük partileri kayırır. */
T.sandalye = function (ulus, bolge, toplam, baraj, cevre, muaf) {
  var gec = T.P.filter(function (p) { return p !== 'dig' && (ulus[p] >= baraj || (muaf && muaf[p] && ulus[p] > .8)); }), S = {}; each(T.P, function (p) { S[p] = 0; });
  var pay = T.BOLGE.map(function (b) { return Math.floor(b.mv * toplam); }), kal = toplam;
  each(pay, function (x) { kal -= x; }); for (var i = 0; kal > 0; i++, kal--) pay[i % pay.length]++;
  var top = {};
  each(T.BOLGE, function (b, bi) {
    var n = Math.max(1, Math.round(pay[bi] / 5.6)), sb = {}; each(T.P, function (p) { sb[p] = 0; });
    for (var c = 0; c < n; c++) {
      var m = Math.floor(pay[bi] / n) + (c < pay[bi] % n ? 1 : 0), vv = {}, tt = 0;
      each(T.P, function (p) { vv[p] = bolge[b.id][p] * Math.exp((tohum(b.id + c + p) - .5) * 1.3); tt += vv[p]; });
      var aday = gec.filter(function (p) { return vv[p] / tt * 100 >= cevre; });
      if (!aday.length) aday = gec.slice().sort(function (a, z) { return vv[z] - vv[a]; }).slice(0, 1);
      if (!aday.length) continue;
      var al = {};
      for (var k = 0; k < m; k++) {
        var en = null, eb = -1; each(aday, function (p) { var q = vv[p] / ((al[p] || 0) + 1); if (q > eb) { eb = q; en = p; } });
        al[en] = (al[en] || 0) + 1; sb[en]++; S[en]++;
      }
    }
    top[b.id] = sb;
  });
  return { S: S, bolge: top };
};
T.TOPLAM = function (Q) { return Q.yil >= 2018 ? 600 : Q.yil >= 1995 ? 550 : 450; };
T.secim = function (Q, tur) {
  var bag = T.bagimsizMi(Q), dy = Q.d.yeni; if (bag) { Q.d.yeni = {}; each(T.G, function (g) { Q.d.yeni[g] = dy[g] - .9; }); } // bağımsız adaylar her yerde yarışamaz
  T.guncelle(Q);
  var it = {};
  if (tur === 'genel' && Q.yil === 1991) {
    if (!Q.f.rp_yalniz) it.mhp = 'rp';
    if (Q.p === 'hep' ? Q.f.hep_ittifak : (Q.p === 'shp' ? Q.f.hep_ittifak : 1)) it.hep = 'shp';
  }
  if (Q.f.ittifak && Q.f.listeYil === Q.yil && tur === 'genel') for (var o in Q.f.ittifak) it[o] = Q.f.ittifak[o];
  var ham = T.oylar(Q), v = T.listele(ham, it), s = 0; each(T.P, function (p) { s += v[p]; }); each(T.P, function (p) { v[p] = v[p] / s * 100; });
  var bo = T.bolgeOy(Q, it), r = { yil: Q.yil, ay: Q.ay, tur: tur, oy: v, it: it, bolge: {}, ad: {} };
  each(T.P, function (p) { r.ad[p] = T.ad(Q, p); });
  each(T.BOLGE, function (b) { var en = 'dig', m = -1; each(T.P, function (p) { if (p !== 'dig' && bo[b.id][p] > m) { m = bo[b.id][p]; en = p; } }); r.bolge[b.id] = { bir: en, oy: Math.round(m * 10) / 10 }; });
  if (tur === 'genel') {
    var top = T.TOPLAM(Q), x = T.sandalye(v, bo, top, r.baraj = T.baraj(Q), Q.yil === 1991 ? 17 : 0, r.muaf = T.muaf(Q, v));
    r.mv = x.S; r.top = top; Q.mv = x.S; Q.mvTop = top;
    var ev = it[Q.p]; if (ev && Q.p !== 'hep' && Q.mv[ev]) { var ly = Math.min(Q.mv[ev] - 1, Math.max(1, Math.round(Q.mv[ev] * ham[Q.p] * .8 / v[ev]))); Q.mv[ev] -= ly; Q.mv[Q.p] = ly; r.listemv = ly; }
    if (bag) { var kac = Math.min(4, Math.round(ham.yeni * 1.1)), bp = T.P.slice().sort(function (a, b) { return (Q.mv[b] || 0) - (Q.mv[a] || 0); })[0]; if (!Q.mv.yeni) { Q.mv[bp] -= kac; Q.mv.yeni = kac; r.bagmv = kac; } }
    if (Q.p === 'hep' && it.hep === 'shp') { r.hepmv = Math.max(8, Math.round(ham.hep * 6)); Q.hepmv = r.hepmv; }
  }
  if (bag) r.bag = 1;
  var ilv = T.ilOy(Q, bo); r.il = T.ozet(Q, ilv); Q.gece = T.geceKur(Q, tur === 'genel' ? ilv : T.yerelOy(Q), r);
  if (tur !== 'genel' || Q.yil === 1999) T.yerelSecim(Q, r);
  r.sira = T.P.filter(function (p) { return p !== 'dig'; }).sort(function (a, b) { return v[b] - v[a]; });
  r.benimSira = r.sira.indexOf(Q.p) + 1;
  Q.secimler.push(r); Q.son = r;
  if (bag) Q.d.yeni = dy; if (bag) T.guncelle(Q);
  Q.sonOy = Math.round(v[Q.p] * 10) / 10; Q.sonMv = r.mv ? r.mv[Q.p] : 0;
  return r;
};
T.GERCEK = {
  '1991g': { oy: { dyp: 27.0, anap: 24.0, shp: 20.8, rp: 16.9, dsp: 10.8 }, mv: { dyp: 178, anap: 115, shp: 88, rp: 62, dsp: 7 } },
  '1994y': { oy: { dyp: 21.4, anap: 21.1, rp: 19.1, shp: 13.5, dsp: 8.8, mhp: 8.0, chp: 4.6 } },
  '1995g': { oy: { rp: 21.4, anap: 19.7, dyp: 19.2, dsp: 14.6, chp: 10.7, mhp: 8.2, hep: 4.2 }, mv: { rp: 158, dyp: 135, anap: 132, dsp: 76, chp: 49 } },
  '2002g': { oy: { rp: 34.3, chp: 19.4, dyp: 9.5, mhp: 8.4, hep: 6.2, anap: 5.1, dsp: 1.2 }, mv: { rp: 363, chp: 178 } },
  '2004y': { oy: { rp: 41.7, chp: 18.2, mhp: 10.5, dyp: 10.0, hep: 5.2, anap: 2.5, dsp: 2.1 } },
  '2007g': { oy: { rp: 46.6, chp: 20.9, mhp: 14.3, dyp: 5.4, hep: 5.2 }, mv: { rp: 341, chp: 112, mhp: 71, hep: 26 } },
  '2009y': { oy: { rp: 38.4, chp: 23.1, mhp: 16.0, hep: 5.7, dyp: 3.8, dsp: 2.9 } },
  '2011g': { oy: { rp: 49.8, chp: 26.0, mhp: 13.0, hep: 6.6, dyp: .7 }, mv: { rp: 327, chp: 135, mhp: 53, hep: 35 } },
  '2014y': { oy: { rp: 42.9, chp: 26.3, mhp: 17.8, hep: 6.3 } },
  '2015g': { oy: { rp: 40.9, chp: 25.0, mhp: 16.3, hep: 13.1 }, mv: { rp: 258, chp: 132, mhp: 80, hep: 80 } },
  '2015g2': { oy: { rp: 49.5, chp: 25.3, mhp: 11.9, hep: 10.7 }, mv: { rp: 317, chp: 134, mhp: 40, hep: 59 } },
  '2018g': { oy: { rp: 42.6, chp: 22.7, hep: 11.7, mhp: 11.1, iyi: 10.0 }, mv: { rp: 295, chp: 146, hep: 67, mhp: 49, iyi: 43 } },
  '2019y': { oy: { rp: 42.6, chp: 29.4, mhp: 7.5, iyi: 7.3, hep: 5.6 } },
  '2023g': { oy: { rp: 35.6, chp: 25.3, mhp: 10.1, iyi: 9.7, hep: 8.9 }, mv: { rp: 268, chp: 169, hep: 61, mhp: 50, iyi: 43 } },
  '1999g': { oy: { dsp: 22.2, mhp: 18.0, rp: 15.4, anap: 13.2, dyp: 12.0, chp: 8.7, hep: 4.8 }, mv: { dsp: 136, mhp: 129, rp: 111, anap: 86, dyp: 85 } }
};

T.gercekSec = function (s) { return T.GERCEK[s.yil + s.tur[0] + (s.yil === 2015 && s.ay > 6 ? '2' : '')]; };

/* ---------- Adlar ve liderler ---------- */
T.ad = function (Q, p) {
  var t = T.an(Q);
  if (p === 'shp') return (T.soy(Q) === 'shp' && Q.f.birlesti) ? 'CHP' : 'SHP';
  if (p === 'mhp') return t >= 1993.05 ? 'MHP' : 'MÇP';
  if (p === 'dyp' && t >= 2007.34) return 'DP';
  if (p === 'rp' && Q.devam) { if (Q.p === 'rp' ? Q.f.akp : t >= 2001.6) return 'AK Parti'; if (Q.f.sp) return 'SP'; }
  if (p === 'hep' && t >= 2002.7) return t >= 2023.24 ? 'YSP' : t >= 2014.47 ? 'HDP' : t >= 2009.95 ? 'BDP' : t >= 2005.85 ? 'DTP' : 'DEHAP';
  if (p === 'rp') return (Q.p === 'rp' || Q.f.kapanmadi ? Q.f.fp : t >= 1998.05) ? 'FP' : 'RP';
  if (p === 'hep') {
    if (Q.p === 'hep') return Q.f.hadep ? 'HADEP' : Q.f.dep ? 'DEP' : 'HEP';
    return t >= 1994.36 ? 'HADEP' : t >= 1993.5 ? 'DEP' : 'HEP';
  }
  return T.PARTI[p].ad;
};
var LID = {
  shp: [[1986, 'Erdal İnönü'], [1993.69, 'Murat Karayalçın'], [1995.08, 'Hikmet Çetin'], [1995.69, 'Deniz Baykal'], [1999.39, 'Altan Öymen'], [2000.75, 'Deniz Baykal'], [2010.39, 'Kemal Kılıçdaroğlu']],
  chp: [[1992.69, 'Deniz Baykal'], [1995.08, 'Hikmet Çetin'], [1995.69, 'Deniz Baykal'], [1999.39, 'Altan Öymen'], [2000.75, 'Deniz Baykal'], [2010.39, 'Kemal Kılıçdaroğlu']],
  dsp: [[1989, 'Bülent Ecevit'], [2004.56, 'Zeki Sezer'], [2009.4, 'Masum Türker'], [2015.9, 'Önder Aksakal']],
  dyp: [[1987, 'Süleyman Demirel'], [1993.45, 'Tansu Çiller'], [2002.95, 'Mehmet Ağar'], [2008.02, 'Süleyman Soylu'], [2009.37, 'Hüsamettin Cindoruk'], [2011.04, 'Namık Kemal Zeybek'], [2012.38, 'Gültekin Uysal']],
  anap: [[1983, 'Turgut Özal'], [1989.87, 'Yıldırım Akbulut'], [1991.45, 'Mesut Yılmaz'], [2002.87, 'Ali Talip Özdemir'], [2003.77, 'Nesrin Nas'], [2005.25, 'Erkan Mumcu'], [2008.8, 'Salih Uzun']],
  rp: [[1987, 'Necmettin Erbakan'], [1998.3, 'Recai Kutan'], [2001.62, 'Recep Tayyip Erdoğan'], [2014.65, 'Ahmet Davutoğlu'], [2016.39, 'Binali Yıldırım'], [2017.38, 'Recep Tayyip Erdoğan']],
  mhp: [[1987, 'Alparslan Türkeş'], [1997.5, 'Devlet Bahçeli']],
  hep: [[1990, 'Fehmi Işıklar'], [1991.95, 'Feridun Yazar'], [1992.7, 'Ahmet Türk'], [1993.5, 'Yaşar Kaya'], [1993.95, 'Hatip Dicle'], [1994.36, 'Murat Bozlak'], [2003.4, 'Tuncer Bakırhan'], [2005.85, 'Ahmet Türk'], [2010.08, 'Selahattin Demirtaş'], [2018.1, 'Pervin Buldan'], [2020.15, 'Mithat Sancar']],
  iyi: [[2017.8, 'Meral Akşener']],
  yeni: [[1980, '']], dig: [[1980, '']]
};
T.lider = function (Q, p) {
  var kalan = p === 'yeni' || T.an(Q) < 2010.4; // doksanların lideri 2010'dan sonra yerini bırakır
  if (p === Q.p && Q.lider && kalan) return Q.lider;
  if (p === 'rp' && Q.p === 'rp' && Q.devam && Q.f.sp) return 'Recai Kutan';
  if (p === Q.eski && Q.eskiL && kalan) return Q.eskiL;
  var t = T.an(Q), r = LID[p][0][1]; each(LID[p], function (x) { if (t >= x[0]) r = x[1]; }); return r;
};

/* ---------- Ekonomi ---------- */
var E_Y = []; for (var y_ = 1989; y_ < 2024; y_++) E_Y.push(y_);
var ENF = [63, 60, 66, 70, 66, 106, 94, 80, 86, 85, 65, 55, 54.2, 45.1, 25.3, 8.6, 8.2, 9.6, 8.8, 10.4, 6.3, 8.6, 6.5, 8.9, 7.5, 8.9, 7.7, 7.8, 11.1, 16.3, 15.2, 12.3, 19.6, 72.3, 53.8],
  BUY = [1.6, 9.4, .3, 6.4, 8.1, -6.1, 8.0, 7.1, 8.3, 3.9, -3.3, 6.9, -5.8, 6.4, 5.8, 9.8, 9.0, 6.9, 5.0, .8, -4.8, 8.4, 11.2, 4.8, 8.5, 4.9, 6.1, 3.3, 7.5, 3.0, .8, 1.9, 11.4, 5.5, 5.1];
T.gercekEnf = function (t) { return ara(E_Y.map(function (e) { return e + .5; }), ENF, t); };
/* Herkesin alıştığı enflasyon: 1990'larda 55 normaldir, 2005'te 12 bile yüksektir. */
T.enfNorm = function (t) { return ara([1999.5, 2002, 2004.5, 2010, 2019, 2021.5, 2023], [55, 46, 15, 11, 13, 17, 30], t); };
T.enfR = function (Q) { return Q.enf / T.enfNorm(T.an(Q)) * 55; }; // 1990'ların ölçüsüyle enflasyon
T.ekonomi = function (Q) {
  var y = Q.yil + (Q.ay - 1) / 12, g = T.gercekEnf(y);
  Q.enf = Math.round(clamp(g + Q.enfd * clamp(g / 60, .3, 1), y > 2000 ? 3 : 8, 190));
  Q.buy = Math.round(clamp(BUY[clamp(Q.yil - 1989, 0, 34)] + Q.buyd + (T.butBuy ? T.butBuy(Q) : 0), -12, 13) * 10) / 10;
};

/* ---------- Hükümetler ---------- */
T.HUK = [
  { t: 1983, ad: 'ANAP hükümeti', pm: 'anap', o: ['anap'], kisi: 'Turgut Özal' },
  { t: 1989.87, ad: 'ANAP hükümeti', pm: 'anap', o: ['anap'], kisi: 'Yıldırım Akbulut' },
  { t: 1991.45, ad: 'ANAP hükümeti', pm: 'anap', o: ['anap'], kisi: 'Mesut Yılmaz' },
  { t: 1991.88, ad: 'DYP-SHP koalisyonu', pm: 'dyp', o: ['dyp', 'shp'], kisi: 'Süleyman Demirel', d: '1991' },
  { t: 1993.48, ad: 'DYP-SHP koalisyonu', pm: 'dyp', o: ['dyp', 'shp'], kisi: 'Tansu Çiller' },
  { t: 1995.12, ad: 'DYP-CHP koalisyonu', pm: 'dyp', o: ['dyp', 'chp'], kisi: 'Tansu Çiller' },
  { t: 1996.17, ad: 'ANAP-DYP azınlık hükümeti (Anayol)', pm: 'anap', o: ['anap', 'dyp'], kisi: 'Mesut Yılmaz', d: '1996a' },
  { t: 1996.49, ad: 'RP-DYP koalisyonu (Refahyol)', pm: 'rp', o: ['rp', 'dyp'], kisi: 'Necmettin Erbakan', d: '1996b' },
  { t: 1997.49, ad: 'ANAP-DSP-DTP hükümeti (Anasol-D)', pm: 'anap', o: ['anap', 'dsp'], kisi: 'Mesut Yılmaz', d: '1997' },
  { t: 1999.03, ad: 'DSP azınlık hükümeti', pm: 'dsp', o: ['dsp'], kisi: 'Bülent Ecevit', d: '1999' },
  { t: 1999.41, ad: 'DSP-MHP-ANAP koalisyonu (57. hükümet)', pm: 'dsp', o: ['dsp', 'mhp', 'anap'], kisi: 'Bülent Ecevit', d: '1999b' },
  { t: 2002.88, ad: 'AK Parti hükümeti', pm: 'rp', o: ['rp'], kisi: 'Abdullah Gül', d: '2002' },
  { t: 2003.2, ad: 'AK Parti hükümeti', pm: 'rp', o: ['rp'], kisi: 'Recep Tayyip Erdoğan' },
  { t: 2007.66, ad: 'AK Parti hükümeti', pm: 'rp', o: ['rp'], kisi: 'Recep Tayyip Erdoğan', d: '2007' },
  { t: 2011.53, ad: 'AK Parti hükümeti', pm: 'rp', o: ['rp'], kisi: 'Recep Tayyip Erdoğan', d: '2011' },
  { t: 2014.66, ad: 'AK Parti hükümeti', pm: 'rp', o: ['rp'], kisi: 'Ahmet Davutoğlu' },
  { t: 2015.45, ad: 'AK Parti hükümeti', pm: 'rp', o: ['rp'], kisi: 'Ahmet Davutoğlu', d: '2015a' },
  { t: 2015.9, ad: 'AK Parti hükümeti', pm: 'rp', o: ['rp'], kisi: 'Ahmet Davutoğlu', d: '2015b' },
  { t: 2016.39, ad: 'AK Parti hükümeti', pm: 'rp', o: ['rp'], kisi: 'Binali Yıldırım' }
];
T.tarihHuk = function (Q, t) {
  var h; each(T.HUK, function (x) { if (t + .001 >= x.t) h = x; });
  var o = h.o.map(function (p) { return T.soy(Q) === 'shp' && p === 'chp' ? 'shp' : p; });
  return { ad: h.ad, pm: h.pm, o: o, kisi: h.kisi, tarih: 1 };
};
T.icinde = function (Q, p) { return Q.huk.o.indexOf(p || Q.p) >= 0; };
T.hukKur = function (Q, h) {
  Q.huk = h; Q.iktidar = T.icinde(Q) ? 1 : 0; Q.basbakan = h.pm === Q.p ? 1 : 0;
  Q.ortak = Q.iktidar ? (h.o.length > 1 ? 60 : 100) : 0; Q.hukBas = T.an(Q);
  if (Q.basbakan) Q.huk.kisi = T.lider(Q, Q.p);
};
var YAKIN = { // partiler arası doğal yakınlık (0-100)
  shp: { chp: 45, dsp: 30, dyp: 52, anap: 32, rp: 8, mhp: 8, hep: 45, iyi: 44 }, dsp: { shp: 30, chp: 32, dyp: 42, anap: 48, rp: 16, mhp: 34, hep: 8, iyi: 42 },
  dyp: { shp: 52, chp: 50, dsp: 42, anap: 30, rp: 34, mhp: 44, hep: 8, iyi: 52 }, anap: { shp: 32, chp: 42, dsp: 48, dyp: 30, rp: 32, mhp: 40, hep: 10, iyi: 50 },
  rp: { shp: 8, chp: 6, dsp: 16, dyp: 34, anap: 32, mhp: 48, hep: 18, iyi: 20 }, hep: { shp: 45, chp: 25, dsp: 8, dyp: 8, anap: 10, rp: 18, mhp: 1, iyi: 6 }
};
T.YAKIN = YAKIN;
T.koalisyonlar = function (Q) {
  var gerek = Math.floor(Q.mvTop / 2) + 1, p = Q.p, L = [], ben = Q.mv[p] || 0;
  var dgr = T.P.filter(function (q) { return q !== p && q !== 'dig' && Q.mv[q] > 0; });
  var th = Q.dugumHuk;
  var ekle = function (o) {
    var s = ben; each(o, function (q) { s += Q.mv[q]; });
    var hepsi = [p].concat(o), th_ = th && th.o.length === hepsi.length && th.o.every(function (q) { return hepsi.indexOf(q) >= 0; });
    if (!ben || (s - ben >= gerek && !th_)) return;
    if (s < gerek && !th_) return;
    if (!th_ && o.some(function (q) { return s - Q.mv[q] >= gerek; })) return;
    var il = 100, top = 0; each(o, function (q) { il = Math.min(il, Q.r[q]); top += Q.mv[q]; });
    if (o.length > 1) each(o, function (a) { each(o, function (b) { if (a !== b && YAKIN[a]) il = Math.min(il, (YAKIN[a][b] || 30) + 12); }); });
    var pm = hepsi.slice().sort(function (a, b) { return Q.mv[b] - Q.mv[a]; })[0]; if (th_) pm = th.pm;
    L.push({ o: hepsi, mv: s, il: Math.round(il - (o.length - 1) * 4), pm: pm, th: !!th_, ad: hepsi.map(function (q) { return T.ad(Q, q); }).join(' + ') });
  };
  if (ben >= gerek) L.push({ o: [p], mv: ben, il: 100, pm: p, th: false, ad: T.ad(Q, p) + ' tek başına' });
  else { each(dgr, function (a, i) { ekle([a]); for (var j = i + 1; j < dgr.length; j++) ekle([a, dgr[j]]); }); }
  L.sort(function (a, b) { return (b.th - a.th) || (b.il - a.il); });
  return L.slice(0, 4);
};
/* Bir hükümet düğümünü hazırla (seçim sonrası ya da hükümet düşünce). */
T.dugum = function (Q, d) {
  var h = null; each(T.HUK, function (x) { if (x.d === d) h = x; });
  if (h && Q.devam) { var hs = 0; each(h.o, function (p) { hs += Q.mv[p] || 0; }); if (hs < Math.floor(Q.mvTop / 2) + 1) h = null; } // 1999'dan sonra tarihteki hükümet ancak sayısı yetiyorsa masaya gelir
  Q.dugumId = d;
  Q.dugumHuk = h ? { ad: h.ad, pm: h.pm, o: h.o.map(function (p) { return T.soy(Q) === 'shp' && p === 'chp' ? 'shp' : p; }), kisi: h.kisi, tarih: 1 } : null;
  Q.ko = T.koalisyonlar(Q);
  Q.koN = Q.ko.length; Q.koTek = Q.ko.length && Q.ko[0].o.length === 1 ? 1 : 0;
  var esik = 34 - (Q.itibar - 50) / 8;
  for (var i = 0; i < 4; i++) {
    var k = Q.ko[i], n = i + 1;
    Q['ko' + n] = k ? k.ad : ''; Q['ko' + n + 'ok'] = k && (k.th || k.il >= esik) ? 1 : 0;
    Q['ko' + n + 'alt'] = k ? (k.mv + ' sandalye. Başbakan: ' + T.lider(Q, k.pm) + (k.th ? '. Tarihte kurulan hükümet' : '')) : '';
    Q['ko' + n + 'th'] = k && k.th ? 1 : 0;
  }
  Q.gerek = Math.floor(Q.mvTop / 2) + 1;
};
T.koSec = function (Q, i) {
  var k = Q.ko[i], h = k.th ? Q.dugumHuk : { ad: k.o.map(function (p) { return T.ad(Q, p); }).join('-') + (k.o.length > 1 ? ' koalisyonu' : ' hükümeti'), pm: k.pm, o: k.o, kisi: T.lider(Q, k.pm), tarih: 0 };
  T.hukKur(Q, h); if (Q.dugumId === '2015a' && h.o.length > 1) Q.f.koal15 = 1;
  T.log(Q, 'Hükümet kuruldu: ' + Q.huk.ad, k.th);
  Q.sonuc = Q.basbakan ? 'Güvenoyu alındı. Başbakanlık koltuğunda ' + T.lider(Q, Q.p) + ' var.' : 'Güvenoyu alındı. Başbakan ' + Q.huk.kisi + ', siz iktidar ortağısınız.';
};
T.muhalefet = function (Q) {
  var h = Q.dugumHuk, gerek = Math.floor(Q.mvTop / 2) + 1, s = 0;
  if (Q.dugumId === '2015a' && !h) { // Haziran 2015: kimse hükümet kuramadı, seçim kasımda yenilendi
    var b1 = T.P.filter(function (p) { return p !== 'dig'; }).sort(function (a, b) { return Q.mv[b] - Q.mv[a]; })[0];
    T.hukKur(Q, { ad: 'Geçici seçim hükümeti', pm: b1, o: [b1], kisi: T.lider(Q, b1), tarih: b1 === 'rp' ? 1 : 0 }); Q.f.tekrar15 = 1; T.log(Q, 'Hükümet kurulamadı, seçim kasımda yenileniyor', 1);
    Q.sonuc = 'Kırk beş gün boyunca heyetler gitti, geldi, çay içti. Hiçbir formül tutmadı. Seçim kasımda yenileniyor, o güne kadar ülkeyi geçici bir hükümet yönetecek.'; return;
  }
  if (h && h.o.indexOf(Q.p) < 0) {
    each(h.o, function (p) { s += Q.mv[p]; });
    if (s >= gerek * .72) { T.hukKur(Q, h); T.log(Q, 'Muhalefette kaldın: ' + h.ad, 1); Q.sonuc = h.ad + ' kuruldu. Başbakan ' + h.kisi + '.'; return; }
  }
  var L = T.P.filter(function (p) { return p !== 'dig' && p !== Q.p && Q.mv[p] > 0; }), en = null, eb = -1;
  each(L, function (a, i) { for (var j = i; j < L.length; j++) for (var k = j; k < L.length; k++) {
    var o = [a]; if (j > i) o.push(L[j]); if (k > j && j > i) o.push(L[k]);
    var m = 0; each(o, function (p) { m += Q.mv[p]; }); var y = 100;
    each(o, function (x) { each(o, function (z) { if (x !== z) y = Math.min(y, (YAKIN[x] || YAKIN.dyp)[z] || 30); }); });
    var puan = y - o.length * 9 + (m >= gerek ? 60 : m / gerek * 30); if (puan > eb) { eb = puan; en = o; }
  } });
  en.sort(function (a, b) { return Q.mv[b] - Q.mv[a]; });
  T.hukKur(Q, { ad: en.map(function (p) { return T.ad(Q, p); }).join('-') + (en.length > 1 ? ' koalisyonu' : ' azınlık hükümeti'), pm: en[0], o: en, kisi: T.lider(Q, en[0]), tarih: 0 });
  T.log(Q, 'Muhalefette kaldın: ' + Q.huk.ad, 0); Q.sonuc = 'Siz dışarıda kalınca başka bir formül bulundu: ' + Q.huk.ad + '. Başbakan ' + Q.huk.kisi + '.';
};

/* ---------- Güç odakları ve dış ilişkiler (0-100) ---------- */
T.ILISKI = { turkis: 'Türk-İş', hakis: 'Hak-İş', disk: 'DİSK', isveren: 'İş dünyası', abd: 'ABD', yunan: 'Yunanistan', rusya: 'Rusya', arap: 'Arap ülkeleri' };
T.iBas = function (p) {
  var B = { shp: [55, 32, 68, 34, 42, 46, 45, 40], dsp: [54, 36, 52, 36, 36, 34, 48, 48], dyp: [52, 44, 22, 52, 52, 32, 44, 44], rp: [36, 64, 14, 26, 18, 24, 34, 70], anap: [38, 42, 18, 66, 66, 38, 46, 46], hep: [34, 28, 58, 18, 32, 44, 36, 34] }[p], r = {};
  each(Object.keys(T.ILISKI), function (k, i) { r[k] = B[i]; }); return r;
};
/* ---------- Etki dili ----------
   "isci+3 birlik-4 ~dyp+10 !dsp-2 k1+8 #bayrak @fonksiyon"
   grup/oy: oyuncunun oyu · ~parti: ilişki · !parti: rakibin oyu · k1..k5: kanat memnuniyeti */
T.GOS = { kasa: 'Kasa', org: 'Örgüt', birlik: 'Birlik', itibar: 'İtibar', dem: 'Demokrasi', ordu: 'Ordu gerginliği', kutup: 'Kutuplaşma', baris: 'Barış umudu', emek: 'Emek hakları', ab: 'Avrupa', enf: 'Enflasyon', buy: 'Büyüme', ortak: 'Koalisyon uyumu' };
T.TERS = { ordu: 1, kutup: 1, enf: 1 };
T.fn = {};
T.e = function (Q, s, sessiz) {
  var gk = !sessiz && T.kisi ? T.kisi(Q) : 0;
  if (!sessiz) { Q.etki = []; Q.gFark = 0; }
  if (!s) return;
  var yaz = function (ad, n, ters) { if (!sessiz && Math.abs(n) > 0) Q.etki.push([ad, n, ters ? 1 : 0]); };
  each(s.trim().split(/\s+/), function (w) {
    var m;
    if (w[0] === '#') { m = w.slice(1).split('='); Q.f[m[0]] = m[1] === undefined ? 1 : +m[1]; return; }
    if (w[0] === '@') { m = w.slice(1).split(':'); if (!T.fn[m[0]]) throw new Error('fonksiyon yok: ' + w); T.fn[m[0]](Q, (m[1] || '').replace(/_/g, ' ')); return; }
    m = /^([~!*]?)([a-z0-9]+)([+-][\d.]+)$/.exec(w);
    if (!m) throw new Error('etki anlaşılmadı: ' + w);
    var n = +m[3], k = m[2];
    if (m[1] === '~') { if (Q.r[k] === undefined) return; Q.r[k] = clamp(Q.r[k] + n, 0, 100); yaz(T.ad(Q, k) + ' ile ilişki', n); return; }
    if (m[1] === '*') { if (!T.ILISKI[k]) throw new Error('ilişki yok: ' + w); if (Q.i) { Q.i[k] = clamp(Q.i[k] + n, 0, 100); yaz(T.ILISKI[k] + ' ile ilişki', n); } return; }
    if (Q.i && !m[1] && !sessiz) { // iç kararlar güç odaklarına da yansır
      if (k === 'isci' || k === 'emek') { Q.i.turkis = clamp(Q.i.turkis + n * .5, 0, 100); Q.i.hakis = clamp(Q.i.hakis + n * .3, 0, 100); Q.i.disk = clamp(Q.i.disk + n * (k === 'emek' ? .9 : .4), 0, 100); if (k === 'emek') Q.i.isveren = clamp(Q.i.isveren - n * .5, 0, 100); }
      if (k === 'buy') Q.i.isveren = clamp(Q.i.isveren + n * 8, 0, 100); if (k === 'enf') Q.i.isveren = clamp(Q.i.isveren - n * .4, 0, 100);
    }
    if (m[1] === '!') { each(T.G, function (g) { Q.d[k][g] += n * .025; }); yaz(T.ad(Q, k) + ' oyu', n, 1); return; }
    if (k === 'oy') { each(T.G, function (g) { Q.d[Q.p][g] += n * .025; }); yaz('Genel destek', n); return; }
    if (T.GRUP[k]) { Q.d[Q.p][k] += n * .03; yaz(T.GRUP[k].ad, n); return; }
    if (/^k\d$/.test(k)) { var x = Q.kanat[+k[1] - 1]; if (!x) return; x.m = clamp(x.m + n, 0, 100); yaz(x.ad, n); return; }
    if (k === 'enf') { Q.enfd += n; if (Q.but) Q.but.kd -= n * .0012; yaz('Enflasyon', n, 1); T.ekonomi(Q); return; }
    if (k === 'buy') { Q.buyd += n; if (Q.but) Q.but.kd += n * .016; yaz('Büyüme', n); T.ekonomi(Q); return; }
    if (k === 'ortak' && !Q.iktidar) return;
    if (Q[k] === undefined) throw new Error('gösterge yok: ' + w);
    var az = k === 'kasa' ? 1 : clamp((n > 0 ? 100 - Q[k] : Q[k]) / 55, .12, 1); // uçlara yaklaştıkça etki azalır
    Q[k] = clamp(Q[k] + n * az, 0, k === 'kasa' ? 12 : 100); yaz(T.GOS[k], n, T.TERS[k]);
  });
  T.guncelle(Q); if (gk) Q.gFark = T.kisi(Q) - gk;
};
T.log = function (Q, ne, th, olay) { Q.kayit.push({ y: Q.yil, a: Q.ay, n: ne, t: th ? 1 : 0, o: olay || '' }); };
/* Olaylar parasızlıktan kilitlenmez: eksik kalan para borç alınır, örgüt ve itibar düşer. */
T.borc = function (Q, bedel) { return Math.max(0, bedel - Q.kasa); };
var iz = function (Q) { return { dem: Q.dem, ordu: Q.ordu, kutup: Q.kutup, baris: Q.baris, emek: Q.emek, ab: Q.ab, itibar: Q.itibar, org: Q.org, enfd: Q.enfd, buyd: Q.buyd * 2 }; };
/* Karar: etkileri uygula, arşive yaz. */
T.karar = function (Q, olay, ne, etki, th) {
  var ek = olay ? T.borc(Q, +(/(?:^| )kasa-([\d.]+)/.exec(etki) || [0, 0])[1]) : 0;
  if (ek > .05) etki += ' org-' + (ek * 2.5).toFixed(1) + ' itibar-' + (ek * 2.5).toFixed(1);
  var on = iz(Q); Q.once = Q.oy[Q.p]; T.e(Q, etki); Q.fark = Q.oy[Q.p] - Q.once;
  T.log(Q, ne, th, olay); var so = iz(Q), z = {}, k, var_ = 0; for (k in so) if (Math.abs(so[k] - on[k]) >= .5) { z[k] = Math.round((so[k] - on[k]) * 10) / 10; var_ = 1; } if (var_) Q.kayit[Q.kayit.length - 1].e = z; // günümüz ekranı hangi kararın neyi değiştirdiğini buradan okur
  var hp = olay && T.META && T.META[olay] && T.META[olay].hp;
  if (olay && Q.p !== 'yeni' && olay.indexOf('rejim_') && (!hp || hp.indexOf(Q.p) >= 0)) { Q.kararN++; if (th) Q.tarihN++; }
};
T.fn.istifa = function (Q) {
  if (!Q.iktidar) return;
  if (Q.sis) { if (Q.basbakan) Q.cbBekle = 1; else Q.huk.o = Q.huk.o.filter(function (p) { return p !== Q.p; }); Q.iktidar = 0; Q.ortak = 0; return; } // başkanlıkta destek verdiğiniz yönetimden çekilirsiniz
  var th = Q.huk.tarih; T.dugum(Q, ''); Q.dugumHuk = null; T.muhalefet(Q); Q.iktidar = 0; Q.basbakan = 0;
};
T.fn.lider = function (Q, a) { Q.lider = a; };
T.fn.birles = function (Q) { Q.f.birlesti = 1; Q.f.chp_acik = 0; var L = T.lider(Q, Q.p); Q.lider = Q.f.lider_kal ? L : ''; if (Q.huk.o.indexOf('chp') < 0 && Q.iktidar) Q.huk.ad = Q.huk.ad.replace('SHP', 'CHP'); };
T.fn.kirgin = function (Q) { var k = Q.kanat.slice().sort(function (a, b) { return a.m - b.m; })[0]; k.m = clamp(k.m + 14, 0, 100); Q.etki.push([k.ad, 14, 0]); };
T.fn.sizdir = function (Q) { var en = null; each(T.P, function (p) { if (p !== Q.p && p !== 'dig' && (!en || Q.oy[p] > Q.oy[en])) en = p; }); each(T.G, function (g) { Q.d[en][g] -= .07; }); Q.r[en] = clamp(Q.r[en] - 8, 0, 100); Q.etki.push([T.ad(Q, en) + ' oyu', -2, 1]); };
T.fn.tekhuk = function (Q) { T.hukKur(Q, { ad: T.ad(Q, Q.p) + ' azınlık hükümeti', pm: Q.p, o: [Q.p], kisi: T.lider(Q, Q.p), tarih: 1 }); };

/* ---------- Başlangıç ---------- */
T.HIK = {}; // hikaye/partiler.js doldurur
T.yeni = function (Q, hid, zor, K) { // K: oyunun başında kurulan partinin bilgileri (motor/kurucu.js)
  var H = T.HIK[hid], P = T.KIM[H.p], b = H.bas.split('-');
  Q.hid = hid; Q.p = H.p; Q.zor = zor || 0; Q.yil = +b[0]; Q.ay = +b[1]; Q.tur = 0; Q.f = {}; Q.basla = 1;
  Q.d = {}; each(T.P, function (p) { Q.d[p] = {}; each(T.G, function (g) { Q.d[p][g] = 0; }); });
  Q.eski = ''; Q.eskiL = ''; Q.yp = null; Q.kur = null; Q.kl = null; Q.kurS = null; Q.hm = null; Q.rk = null; Q.gece = null; Q.rej = Q.rejO = Q.rejS = null; Q.rejSec = ''; Q.sis = Q.gmec = null; Q.refah = 0; Q.devam = 0; Q.taban9 = null; Q.cb = Q.cbS = null; Q.cbBekle = Q.dugBekle = 0; Q.but = null; Q.bugun = null; var kan = H.p === 'yeni' ? T.kurucuYp(Q, K, H) : P.kanat; T.tamam(Q);
  Q.kasa = 4; Q.org = 50; Q.birlik = 55; Q.itibar = 55; Q.dem = 40; Q.ordu = 40; Q.kutup = 35; Q.baris = 30; Q.emek = 30; Q.ab = 35;
  Q.enfd = 0; Q.buyd = 0; Q.r = {}; each(T.P, function (p) { if (p !== H.p && p !== 'dig' && p !== 'yeni') Q.r[p] = YAKIN[H.p][p] || 20; });
  Q.kanat = kan.map(function (k) { return { ad: k[0], g: k[1], m: k[2] }; });
  Q.kt = Math.floor(Math.random() * 1e6); Q.secimler = []; Q.kayit = []; Q.etki = []; Q.kararN = 0; Q.tarihN = 0; Q.anket = []; Q.lider = ''; Q.son = null; Q.kulis = 0; Q.danT = -1; Q.el = null; Q.kadro = null; Q.f.b_kadro = 6; Q.ilk = {}; Q.aday = null; Q.gezi = null; Q.paz = null; Q.bsk = null; Q.i = H.p === 'yeni' ? {} : T.iBas(H.p); Q.bitti = 0; Q.sonuc = ''; Q.bel = H.bel || 0; Q.hepmv = 0;
  Q.mvTop = Q.yil >= 1996 ? 550 : 450; var z = {}; each(T.P, function (p) { z[p] = 0; });
  var m = Q.yil < 1992 && T.an(Q) < 1991.8 ? { anap: 292, shp: 99, dyp: 59 } : T.an(Q) < 1995.98 ? { dyp: 178, anap: 115, shp: 88, rp: 62, dsp: 7 } : { rp: 158, dyp: 135, anap: 132, dsp: 76, chp: 49 };
  for (var k in m) z[k === 'chp' && H.p === 'shp' ? 'shp' : k] = m[k];
  Q.mv = z; Q.f.chp_acik = T.an(Q) >= 1992.7 && T.an(Q) < 1995.08 ? 1 : 0; if (H.p === 'shp' && T.an(Q) >= 1995.08) { Q.f.birlesti = 1; Q.f.g_shp_birlesme = 1; }
  if (K) T.kurucuKur(Q, H);
  T.hukKur(Q, T.tarihHuk(Q, T.an(Q)));
  if (Q.f.birlesti) Q.huk.ad = Q.huk.ad.replace('SHP', 'CHP');
  Q.taban0 = undefined; var tb = T.taban(Q); Q.taban0 = tb[Q.p];
  T.ekonomi(Q); if (H.etki) T.e(Q, H.etki, 1); if (K) { T.e(Q, T.KOK[K.kok].e, 1); T.basamakBak(Q); } T.guncelle(Q); Q.etki = [];
  Q.anket.push([T.an(Q), Q.benim]); Q.eko = [[T.an(Q), Q.enf, Q.buy]]; T.tamam(Q);
  T.adlar(Q);
};
T.AY = ['', 'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
T.adlar = function (Q) { Q.partiad = T.ad(Q, Q.p); Q.lid = T.lider(Q, Q.p); Q.tarih = T.AY[Q.ay] + ' ' + Q.yil; Q.hukad = Q.huk.ad; Q.hukpm = Q.huk.kisi; Q.gunB = 'Bu ' + T.adimYazi(Q) + 'da ne yapacaksınız?'; Q.adimS = Q.devam ? 'Dört ay sonra' : 'İki ay sonra'; };

/* ---------- Tur ilerletme: 1999'a kadar her tur iki ay, sonra dört ay ---------- */
T.adimAy = function (Q) { return Q.devam ? 4 : 2; };
T.adimYazi = function (Q) { return Q.devam ? 'dört ay' : 'iki ay'; };
T.ilerle = function (Q) {
  T.tamam(Q); Q.gece = null;
  var esk = T.an(Q); Q.ay += T.adimAy(Q); if (Q.ay > 12) { Q.ay -= 12; Q.yil++; } Q.tur++;
  if (Q.kulis > 0) Q.kulis--;
  if (Q.eski === 'shp' && !Q.f.birlesti) { // SHP'den ayrıldıysanız sol kendi tarihini yaşar: 1992'de CHP açılır, 1995'te birleşirler
    Q.f.chp_acik = T.an(Q) >= 1992.66 && T.an(Q) < 1995.08 ? 1 : 0; if (T.an(Q) >= 1995.08) { Q.f.birlesti = 1; Q.mv.shp += Q.mv.chp || 0; Q.mv.chp = 0; }
  }
  // Tarihsel hükümet takvimi (düğüm gerektirmeyen devirler)
  if (Q.huk.tarih) { var h = T.tarihHuk(Q, T.an(Q)), x = null; each(T.HUK, function (y) { if (y.t > esk && y.t <= T.an(Q) + .001) x = y; });
    if (x && !x.d) { var og = Q.ortak; if (!(x.t === 1995.12 && Q.p === 'shp')) { T.hukKur(Q, h); if (og && Q.iktidar) Q.ortak = og; } } }
  if (!Q.huk.sis && (!Q.huk.tarih || Q.basbakan)) Q.huk.kisi = T.lider(Q, Q.huk.pm); // parti lideri değişince başbakan da değişir
  T.ekonomi(Q); if (Q.ilk) for (var n_ in Q.ilk) { Q.ilk[n_] *= .82; if (Q.ilk[n_] < .01) delete Q.ilk[n_]; }
  // İktidar yıpranması
  var enN = T.enfNorm(T.an(Q)), ene = clamp((Q.enf - enN) / (enN * .73), -.8, 1.6);
  if (Q.iktidar) { T.e(Q, 'oy' + (-(Q.basbakan ? .32 : .22) * (1 + ene) + (Q.buy > 5 ? .22 : Q.buy < 0 ? -.35 : 0)).toFixed(2).replace(/^(?!-)/, '+'), 1); Q.kasa = clamp(Q.kasa + .5, 0, 12); }
  else T.e(Q, 'oy' + (.05 + (T.enfR(Q) > 80 ? .12 : 0)).toFixed(2).replace(/^(?!-)/, '+'), 1);
  Q.kasa = clamp(Q.kasa + .45 + Q.benim / 60 + (Q.org - 50) / 150, 0, 12);
  // Kadroda temsil edilen kanat memnun olur, edilmeyen hafifçe kırılır
  if (Q.kadro && Q.kadro.length) { var T_ = Q.kadro.map(function (id) { return T.danKanat(Q, id); }); each(Q.kanat, function (k) { var n = T_.filter(function (x) { return x === k; }).length; k.m = clamp(k.m + (n ? .9 * n : -.5), 0, 100); }); }
  // Güç odakları: iyi ilişki küçük ama sürekli destek verir
  if (Q.i) {
    each(Object.keys(Q.i), function (k) { Q.i[k] += (45 - Q.i[k]) * .02; });
    if (Q.i.isveren > 60) Q.kasa = clamp(Q.kasa + .15, 0, 12); if (Q.i.isveren < 25 && Q.iktidar) Q.buyd -= .08;
    if ((Q.i.turkis + Q.i.hakis + Q.i.disk) / 3 > 58) T.e(Q, 'isci+.3', 1);
    if (Q.iktidar && Q.i.abd > 60) Q.buyd += .05;
  }
  // Çok kırılan kanat partiden kopar: güç ve oy kaybı
  each(Q.kanat, function (k) { if (k.m > 6 || k.g < 6) return; k.g = Math.round(k.g / 2); k.m = 40; T.e(Q, 'birlik-7 org-4 oy-1.2', 1); T.log(Q, 'Partiden kopuş: ' + k.ad + ' kanadının yarısı ayrıldı', 0); });
  // Birlik kanatlardan beslenir
  var s = 0, g = 0; each(Q.kanat, function (k) { s += k.g * k.m; g += k.g; k.m += (50 - k.m) * .04; });
  Q.birlik = clamp(Q.birlik + (s / g - Q.birlik) * .07, 0, 100);
  T.e(Q, 'oy' + clamp((Q.birlik - 48) / 80 + (Q.itibar - 50) / 160 + (Q.org - 50) / 200, -.5, .5).toFixed(2).replace(/^(?!-)/, '+'), 1);
  Q.ordu += ((T.an(Q) > 2010 ? 28 : T.an(Q) > 2004 ? 34 : 40) - Q.ordu) * (Q.devam ? .06 : .03); Q.enfd *= .94; Q.buyd *= .85; Q.org += (48 - Q.org) * .02; Q.itibar += (48 - Q.itibar) * .045; Q.dem += (38 - Q.dem) * .015;
  each(T.P, function (p) { each(T.G, function (gr) { Q.d[p][gr] *= p === Q.p ? Q.devam ? .944 : .968 : .955; }); });
  if (Q.iktidar && Q.huk.o.length > 1) Q.ortak = clamp(Q.ortak - .8, 0, 100);
  T.e(Q, 'oy-' + [.2, .36, .5][Q.zor], 1); T.kurucuTur(Q); T.rejTur(Q); T.butTur(Q); T.guncelle(Q); T.rakip(Q); // rakipler de çalışıyor
  T.guncelle(Q); Q.anket.push([T.an(Q), Q.benim]); T.adlar(Q);
  if (Q.eko) Q.eko.push([T.an(Q), Q.enf, Q.buy]);
  if (Q.eko.length > 150) Q.eko.splice(1, 1); if (Q.anket.length > 150) Q.anket.splice(1, 1);
};
/* ---------- Olay sırası, el ve kulis (T.OLAY, T.KART: derleyici üretir) ---------- */
T.OLAY = []; T.KART = []; T.KULIS = [];
T.sonraki = function (Q) {
  var oy = T.oySira && T.oySira(Q); if (oy) return oy; // kararın ardından gelen oylama
  var s = Q.yil * 12 + Q.ay, L = [];
  each(T.OLAY, function (o) {
    if (Q.f['g_' + o.id] || (o.n ? o.n < s || o.n > s + T.adimAy(Q) - 1 : Q.f.aniT === Q.tur || !Q.tur)) return; // tarihi olmayan olay (n: 0) koşulu tutunca, tur başına en çok bir kez gelir
    if (o.p && o.p !== Q.p) return;
    if (o.k && !o.k(Q)) return;
    if (o.v && o.v[Q.p] && !o.v[Q.p](Q)) return;
    L.push(o);
  });
  L.sort(function (a, b) { return a.n - b.n || a.s - b.s; });
  var ilk = L[0], t = T.an(Q);
  // Hükümet düğümleri
  var dg = null; each(T.HUK, function (h) { if (h.d && h.d !== '1991' && !Q.f['dg_' + h.d] && h.t >= t - .001 && h.t < t + .165) dg = h; });
  if (dg && Q.huk.tarih && (!ilk || !ilk.n || ilk.n > Math.round(dg.t * 12) + 1)) {
    Q.f['dg_' + dg.d] = 1;
    if (dg.d === '1999' && Q.p !== 'dsp') { T.hukKur(Q, T.tarihHuk(Q, dg.t)); T.log(Q, 'Ecevit azınlık hükümeti kuruldu', 1); return T.sonraki(Q); }
    T.dugum(Q, dg.d); Q.dgNeden = { '1996a': 'Seçimden sonra pazarlık haftalarca sürdü. Masada şimdi gerçek bir formül var.', '1996b': 'Anayol dağıldı. Meclis aritmetiği herkesi yeniden masaya çağırıyor.', '1997': 'Erbakan istifa etti, hükümet boşluğu doğdu. Cumhurbaşkanı Demirel görevi kime vereceğini tartıyor.', '1999': 'Yılmaz hükümeti düştü. Ülkeyi nisandaki seçime götürecek bir hükümet aranıyor.' }[dg.d]; return 'dugum';
  }
  var ozel = T.devamSira(Q, ilk); if (ozel) return ozel;
  if (ilk) { Q.f['g_' + ilk.id] = 1; if (!ilk.n) Q.f.aniT = Q.tur; Q.olayId = ilk.id; if (T.oyOto) T.oyOto(Q, ilk); return ilk.sahne; }
  if (Q.iktidar && Q.huk.o.length > 1 && Q.ortak <= 10) { T.dugum(Q, ''); Q.dgNeden = 'Koalisyon ortakları birbirine güvenmiyor. Son bakanlar kurulu on dakika sürdü ve hükümet dağıldı.'; return 'dugum'; }
  if (Q.birlik <= 28 && !(Q.f.b_kur > Q.tur)) { T.kurAc(Q, 1); return 'kurultay'; }
  if (Q.ordu >= 76 && Q.dem < 75) return 'son_darbe';
  if (Q.devam ? s >= 2023 * 12 + 4 : s >= 1999 * 12 + 4) return 'bitis';
  if (T.kurZaman(Q)) { T.kurAc(Q, 0); return 'kurultay'; }
  if (Q.hm) { T.hmAc(Q); return 'hamle'; }
  T.el(Q); return 'gundem';
};
/* Kart seçenekleri: her kartın bir havuzu vardır, her gelişte üçü görünür. Daha önce az görünenler öne geçer.
   Sonuç yalnız oyunun tohumuna ve geçmişe bağlıdır, sayfa yenilense de aynı üçü kalır. */
T.HAVUZ = {}; var GOSTER = 3;
T.secenekler = function (Q, id) {
  var H = T.HAVUZ[id] || [], g = Q.f['h_' + id] || '', n = Q.f['n_' + id] || 0, L = [];
  each(H, function (s, i) { if (!s.k || s.k(Q)) L.push({ i: i, v: +(g[i] || 0) + tohum(id + i + '.' + n + '.' + (Q.kt || 0)) * .9 - (s.k ? .25 : 0), b: s.b }); });
  L.sort(function (a, b) { return a.v - b.v; });
  var B = L.slice(0, GOSTER); // kasa boşken de oynanabilsin: en az biri parasız
  if (B.length && B.every(function (s) { return s.b; })) { var u = L.filter(function (s) { return !s.b; })[0]; if (u) B[B.length - 1] = u; }
  return B.map(function (s) { return s.i; });
};
T.goster = function (Q, id, i) { return T.secenekler(Q, id).indexOf(i) >= 0; };
/* h_: seçenek başına görülme sayısı (0-9). Seçilen iki sayılır, sonra hepsi birlikte aşağı çekilir. */
T.gosterildi = function (Q, id, i) {
  var g = (Q.f['h_' + id] || '').split('').map(Number), B = T.secenekler(Q, id), m; each(T.HAVUZ[id], function (s, j) { g[j] = (g[j] || 0) + (j === i ? 2 : B.indexOf(j) >= 0 ? 1 : 0); });
  m = Math.min.apply(null, g.filter(function (x, j) { var k = T.HAVUZ[id][j].k; return !k || k(Q); })); Q.f['h_' + id] = g.map(function (x) { return Math.max(0, Math.min(9, x - m)); }).join(''); Q.f['n_' + id] = (Q.f['n_' + id] || 0) + 1;
};
/* Desteler ve el: el en çok dört kart tutar, her tur iki çekiş hakkı vardır. Oynanan kart bir sonraki seçime (genel ya da yerel) kadar dönmez. */
var uygun = function (Q, k) { return (!k.p || k.p.indexOf(Q.p) >= 0) && (!k.k || k.k(Q)) && !((Q.f['b_' + k.id] || 0) > Q.tur) && Q.f['s_' + k.id] !== Q.secimler.length + 1; };
T.deste = function (Q, tur) { return T.KART.filter(function (k) { return (!tur || k.tur === tur) && uygun(Q, k) && (Q.el || []).indexOf(k.id) < 0; }); };
T.desteAcik = function (Q, tur) { return tur !== 'iktidar' || T.icinde(Q) || Q.bel > 0; };
T.cek = function (Q, tur) {
  var L = T.deste(Q, tur), en = null, m = 9;
  each(L, function (k) { var v = Math.random() / ((k.p ? 2 : 1) * (k.id === Q.atilan ? .1 : 1) * (Q.f['s_' + k.id] ? .35 : 1)); if (v < m) { m = v; en = k; } });
  if (!en) return;
  if (Q.el.length >= 4) Q.atilan = Q.el.shift();
  Q.el.push(en.id); if (tur) Q.cekHak--;
};
T.el = function (Q) {
  var ilk = !Q.el; if (Q.elTur === Q.tur && !ilk) return;
  Q.elTur = Q.tur; Q.cekHak = 2;
  Q.el = (Q.el || []).filter(function (id) { return T.KART.some(function (k) { return k.id === id && uygun(Q, k); }); });
  for (var n = 0; n < 9 && Q.el.length < (ilk ? 4 : 2); n++) T.cek(Q);
};
T.oynandi = function (Q, id) { Q.f['s_' + id] = Q.secimler.length + 1; Q.el = (Q.el || []).filter(function (x) { return x !== id; }); };
/* Danışman kadrosu: üç koltuk, her danışman bir kanada yaslanır. */
var DANK = { iktisat: { shp: 1, dsp: 1, dyp: 2, rp: 4, anap: 1, hep: 3, yeni: 3 }, hukuk: { shp: 4, dsp: 2, dyp: 1, rp: 2, anap: 3, hep: 1, yeni: 1 }, teskilat: { shp: 2, dsp: 1, dyp: 4, rp: 3, anap: 2, hep: 4, yeni: 4 }, kampanya: { shp: 5, dsp: 4, dyp: 2, rp: 2, anap: 4, hep: 3, yeni: 3 },
  shp_sendika: 3, shp_belediye: 5, shp_delege: 2, dsp_koy: 1, dsp_sendikaci: 3, dsp_eskichp: 2, dyp_ciftci: 3, dyp_liberal: 2, dyp_emektar: 1, rp_mahalle: 3, rp_agabey: 1, rp_genc: 2, anap_dunya: 1, anap_muhafazakar: 2, anap_ozal: 4, hep_avukat: 1, hep_genc: 2, hep_bolge: 4, yeni_kurucu: 1, yeni_vekil: 2 };
T.danKanat = function (Q, id) { var x = DANK[id]; return Q.kanat[(typeof x === 'object' ? x[Q.p] : x) - 1]; };
T.kadroda = function (Q, id) { return Q.kadro ? Q.kadro.indexOf(id) >= 0 : T.DAN.some(function (d) { return d.id === id && (!d.p || d.p === Q.p); }); };
T.kadroSec = function (Q, id) { var i = Q.kadro.indexOf(id); if (i >= 0) Q.kadro.splice(i, 1); else if (Q.kadro.length < 3) Q.kadro.push(id); };
T.elde = function (Q, id) { return !!Q.el && Q.el.indexOf(id) >= 0; };
/* Olay penceresi: bu turun iki ayı içinde mi, hikâyenin başlangıcından sonra mı? */
T.v = function (Q, y, a) { var n = y * 12 + a, s = Q.yil * 12 + Q.ay; return n <= s + T.adimAy(Q) - 1 && n >= s; };
T.say = function (x) { return (Math.round(x * 10) / 10).toString().replace('.', ','); };
T.YOL = YOL; T.YILLAR = YIL;
root.T = T; if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
