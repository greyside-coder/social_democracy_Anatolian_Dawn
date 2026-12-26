/* Cumhurbaşkanı seçimi: aday belirleme, birinci tur, ikinci tur, yönetimin kurulması.
   Parlamenter sistemde kazanan yalnızca Çankaya'ya çıkar, başkanlık sisteminde hükümeti de kurar. Oranlar OYUN MODELİDİR.
   Q.cbS: süren seçim · Q.cb: son seçilen { ad, p, yil } */
(function (root) {
'use strict';
var T = root.T || require('./sim.js'), clamp = T.clamp, say = T.say;
/* Gerçek yarışlar: hangi parti kimi aday gösterdi, kim kimi destekledi. kat: adayın partisinin oyunu ne kadar aştığı (gerçek sonuçlara göre ayarlandı) */
var YARIS = {
  2014: { ad: { rp: 'Recep Tayyip Erdoğan', chp: 'Ekmeleddin İhsanoğlu', hep: 'Selahattin Demirtaş' }, des: { mhp: 'chp', dsp: 'chp', dyp: 'chp', anap: 'chp', iyi: 'chp' }, kat: { rp: 1.36, chp: .98, hep: 1.62 } },
  2018: { ad: { rp: 'Recep Tayyip Erdoğan', chp: 'Muharrem İnce', iyi: 'Meral Akşener', hep: 'Selahattin Demirtaş' }, des: { mhp: 'rp', dsp: 'chp', dyp: 'iyi', anap: 'rp' }, kat: { rp: .98, chp: 1.36, iyi: .73, hep: .72 } },
  2023: { ad: { rp: 'Recep Tayyip Erdoğan', chp: 'Kemal Kılıçdaroğlu', dig: 'Sinan Oğan' }, des: { mhp: 'rp', iyi: 'chp', hep: 'chp', dyp: 'chp', dsp: 'rp', anap: 'chp' }, kat: { rp: 1.06, chp: .97, dig: .55 } }
};
T.CBGERCEK = { 2014: 'Ağustos 2014\'te ilk turda Recep Tayyip Erdoğan yüzde 51,8, Ekmeleddin İhsanoğlu yüzde 38,4, Selahattin Demirtaş yüzde 9,8 aldı.', 2018: 'Haziran 2018\'de ilk turda Recep Tayyip Erdoğan yüzde 52,6, Muharrem İnce yüzde 30,6, Selahattin Demirtaş yüzde 8,4, Meral Akşener yüzde 7,3 aldı.', 2023: 'Mayıs 2023\'te ilk turda Erdoğan yüzde 49,5, Kılıçdaroğlu yüzde 44,9, Sinan Oğan yüzde 5,2 aldı. İki hafta sonraki ikinci turu Erdoğan yüzde 52,2 ile kazandı.' };
T.CBKAYNAK = { 2014: 'https://en.wikipedia.org/wiki/2014_Turkish_presidential_election', 2018: 'https://en.wikipedia.org/wiki/2018_Turkish_general_election', 2023: 'https://en.wikipedia.org/wiki/2023_Turkish_presidential_election' };
var sol = function (Q, p) { return p === 'chp' && T.soy(Q) === 'shp' && !(Q.oy.chp > .3) ? 'shp' : p; }; // SHP hikâyesinde CHP'nin yeri oyuncunun partisidir
var yakin = function (a, b) { if (a === b) return 100; var Y = T.YAKIN, x = Y[a] && Y[a][b], y = Y[b] && Y[b][a]; return x === undefined ? y === undefined ? 28 : y : x; };
/* Oyuncunun önündeki seçenekler */
T.cbAc = function (Q, birlikte) {
  var Y = YARIS[Q.yil] && Q.devam ? YARIS[Q.yil] : null, R = [], x, ad;
  if (Y) for (x in Y.ad) { var p = sol(Q, x); if (p === Q.p || (p !== 'dig' && Q.oy[p] < 3)) continue; R.push({ p: p, ad: Y.ad[x], kat: Y.kat[x] }); }
  else T.P.filter(function (z) { return z !== Q.p && z !== 'dig' && Q.oy[z] >= 7; }).sort(function (a, b) { return Q.oy[b] - Q.oy[a]; }).slice(0, 4).forEach(function (z) { R.push({ p: z, ad: T.lider(Q, z), kat: 1.04 }); });
  if (R.length < 1) { ad = T.P.filter(function (z) { return z !== Q.p && z !== 'dig'; }).sort(function (a, b) { return Q.oy[b] - Q.oy[a]; })[0]; R.push({ p: ad, ad: T.lider(Q, ad), kat: 1.1 }); }
  Q.cbT = Q.tur; Q.cbS = { yil: Q.yil, tarihi: Y ? 1 : 0, sis: Q.sis ? 1 : 0, bir: birlikte, R: R, tur: 0 };
  var L = R.slice().sort(function (a, b) { return (Q.r[b.p] || 0) - (Q.r[a.p] || 0); }).slice(0, 3); // destek verilebilecek adaylar
  for (var i = 0; i < 3; i++) { Q['cbd' + (i + 1)] = L[i] ? L[i].ad + ' için destek açıkla' : ''; Q['cbd' + (i + 1) + 'a'] = L[i] ? (L[i].p === 'dig' ? 'Bağımsız çevrelerin adayı' : T.ad(Q, L[i].p) + ' adayı. Aranız: ' + ['düşman', 'soğuk', 'mesafeli', 'yakın', 'çok yakın'][Math.min(4, Math.floor((Q.r[L[i].p] || 0) / 20))]) + (Q.sis && L[i].p !== 'dig' ? '. Kazanırsa yönetimde yer alırsınız' : '') : ''; Q['cbd' + (i + 1) + 'o'] = L[i] && ((Q.r[L[i].p] || 25) >= 24 || L[i].p === 'dig') ? 1 : 0; }
  Q.cbS.D = L.map(function (l) { return l.p; }); Q.cbLid = T.lider(Q, Q.p);
  Q.cbA1 = Q.sis ? 'Bu sistemde hükümeti cumhurbaşkanı kuruyor. Kazanan her şeyi alır, kaybeden bir sonraki sandığa kadar bekler.' : (Q.f.cbHalkN ? 'Cumhurbaşkanı için yeniden sandık kuruluyor.' : 'Cumhurbaşkanını ilk kez halk seçiyor.') + ' Kazanan Çankaya\'ya çıkar, hükümet yine Meclis\'ten çıkar.';
};
/* Adayı belirle: tur 'lider' | 'uzlasi' | destek sırası (0-2) */
T.cbSec = function (Q, k) {
  var C = Q.cbS; if (k === 'lider' || k === 'uzlasi') {
    C.ben = k; C.R.push({ p: Q.p, ad: k === 'lider' ? T.lider(Q, Q.p) : 'Nihal Erdemli', kurgu: k === 'uzlasi' ? 1 : 0, kat: clamp(.86 + (Q.itibar - 40) / 170 + (Q.birlik - 50) / 400 + (k === 'uzlasi' ? -.06 : .04) + [.06, 0, -.05][Q.zor], .6, 1.35) });
    T.e(Q, k === 'lider' ? 'kasa-.8 birlik+2' : 'kasa-.6 itibar+2 birlik-3 kutup-2', 1); T.log(Q, 'Cumhurbaşkanı adayı: ' + C.R[C.R.length - 1].ad, 0);
  } else { C.ben = 'destek'; C.kime = C.D[k]; var a = C.R.filter(function (r) { return r.p === C.kime; })[0]; if (Q.r[C.kime] !== undefined) Q.r[C.kime] = clamp(Q.r[C.kime] + 10, 0, 100); T.e(Q, yakin(Q.p, C.kime) < 34 ? 'birlik-5 itibar-2' : 'birlik-1', 1); T.log(Q, 'Cumhurbaşkanı seçiminde destek: ' + a.ad, 0); }
};
/* Parti oylarının adaylara dağılımı: M[parti][aday] */
var dagilim = function (Q, R, son) {
  var M = {}, C = Q.cbS, Y = C.tarihi ? YARIS[C.yil] : null; T.P.forEach(function (p) {
    M[p] = R.map(function (r) {
      if (r.p === p) return 6 * r.kat; var hedef = p === Q.p && C.ben === 'destek' && !son ? C.kime : p === Q.p && son && C.des2 !== undefined ? C.des2 : Y && Y.des[p] && p !== Q.p ? sol(Q, Y.des[p]) : null;
      var w = Math.exp((p === 'dig' ? 30 : yakin(p, r.p)) / 21) * .1 * r.kat; if (hedef === r.p) w += 3.4 * r.kat; if (p === Q.p && r.p !== Q.p && Q.r[r.p] !== undefined) w *= .6 + Q.r[r.p] / 90; if (r.kurgu) w *= 1.9; if (r.p === Q.p && Q.r[p] !== undefined) w *= .55 + Q.r[p] / 75; return w;
    }); var s = 0; M[p].forEach(function (x) { s += x; }); if (!son && s < 6) s = 5.4 + s * .1; /* adayı olmayan partinin seçmeninin bir kısmı sandığa gitmez */ M[p] = M[p].map(function (x) { return x / s; });
  }); return M;
};
var hesap = function (Q, R, son, gur) {
  var M = dagilim(Q, R, son), v = R.map(function (r, i) { var s = 0; T.P.forEach(function (p) { s += (Q.oy[p] || 0) * M[p][i]; }); return s * Math.exp((T.tohum('cb' + Q.tur + r.p + (son ? 2 : 1)) - .5) * gur) * (son ? r.ek || 1 : 1); }), t = 0, il = {}, o = T.ilOy(Q), no;
  v.forEach(function (x) { t += x; }); v = v.map(function (x) { return Math.round(x / t * 1000) / 10; });
  for (no in o) { var a = R.map(function (r, i) { var s = 0; T.P.forEach(function (p) { s += o[no][p] * M[p][i]; }); return s * (son ? r.ek || 1 : 1); }), top = 0, b = 0; a.forEach(function (x, i) { top += x; if (x > a[b]) b = i; }); var ik = 0; a.forEach(function (x, i) { if (i !== b && x > ik) ik = x; }); il[no] = [R[b].p, Math.round(a[b] / top * 100), Math.round(ik / top * 100)]; }
  return { v: v, il: il };
};
/* Birinci tur */
T.cbTur1 = function (Q) {
  var C = Q.cbS; T.guncelle(Q); var H = hesap(Q, C.R, 0, .09); C.R.forEach(function (r, i) { r.oy = H.v[i]; }); C.R.sort(function (a, b) { return b.oy - a.oy; }); C.il = H.il; C.tur = 1; if (C.R[0].oy === 50) C.R[0].oy = 50.1;
  T.log(Q, 'Cumhurbaşkanı seçimi, ilk tur: ' + C.R[0].ad + ' yüzde ' + say(C.R[0].oy) + (C.R[1] ? ', ' + C.R[1].ad + ' yüzde ' + say(C.R[1].oy) : ''), 0);
  if (C.R[0].oy > 50) { T.cbKazan(Q, C.R[0]); C.bitti = 1; Q.cbB = C.R[0].ad + ' ilk turda kazandı'; Q.cbY = 'Sayım geceyarısını bulmadan sonuç belli oldu. ' + C.R[0].ad + ' yüzde ' + say(C.R[0].oy) + ' aldı, ikinci tura gerek kalmadı.'; }
  else { C.bitti = 0; C.finB = C.R.slice(0, 2).some(function (r) { return r.p === Q.p; }) ? 1 : 0; Q.cbB = 'İkinci tura kaldı'; Q.cbY = 'Kimse yüzde 50\'yi geçemedi. İki hafta sonra sandık yeniden kurulacak. Pusulada iki ad var: ' + C.R[0].ad + ' ve ' + C.R[1].ad + '.'; }
  var a = C.R[0], b = C.R[1] || a;
  if (C.finB) { Q.cbh1 = 'Kararsızlar için meydan turu'; Q.cbh1a = 'Kasa 1. Kendi tabanınız sandığa eksiksiz gider'; Q.cbh2 = 'Elenen adaylarla masaya otur'; Q.cbh2a = 'Yakın partilerin oyu size döner, partiniz biraz homurdanır'; Q.cbh3 = 'Rakibin seçmenine seslen'; Q.cbh3a = 'İtibarınız yüksekse işe yarar, ülke yumuşar'; }
  else { Q.cbh1 = a.ad + ' için oy iste'; Q.cbh1a = a.p === 'dig' ? 'Birinci turun birincisi' : T.ad(Q, a.p) + ' adayı'; Q.cbh2 = b.ad + ' için oy iste'; Q.cbh2a = b.p === 'dig' ? 'Birinci turun ikincisi' : T.ad(Q, b.p) + ' adayı'; Q.cbh3 = 'Seçmenini serbest bırak'; Q.cbh3a = 'Kimseyi kırmazsınız, kimseyi de kazanmazsınız'; }
};
/* İkinci tur */
T.cbTur2 = function (Q, i) {
  var C = Q.cbS, R = C.R.slice(0, 2), ben = R.filter(function (r) { return r.p === Q.p; })[0]; Q.once = Q.oy[Q.p]; R.forEach(function (r) { r.ek = 1; });
  if (ben) {
    if (i === 0) { ben.ek = 1.035 + Q.org / 1600; T.e(Q, 'kasa-1 org+2 kutup+1'); }
    else if (i === 1) { ben.ek = 1.02; T.P.forEach(function (p) { if (Q.r[p] !== undefined && Q.r[p] >= 30) ben.ek += .0009 * (Q.oy[p] || 0); }); T.e(Q, 'birlik-3 kutup-2 dem+1'); }
    else { ben.ek = clamp(1 + (Q.itibar - 48) / 260, .95, 1.13); T.e(Q, 'kutup-4 itibar+2'); }
  } else { C.des2 = i === 2 ? undefined : R[i].p; if (i < 2) { if (Q.r[R[i].p] !== undefined) Q.r[R[i].p] = clamp(Q.r[R[i].p] + 14, 0, 100); if (Q.r[R[1 - i].p] !== undefined) Q.r[R[1 - i].p] = clamp(Q.r[R[1 - i].p] - 8, 0, 100); T.e(Q, yakin(Q.p, R[i].p) < 34 ? 'birlik-4' : 'birlik+1'); } else T.e(Q, 'birlik+2 itibar-1'); }
  var H = hesap(Q, R, 1, .05), k; if (H.v[0] === 50) { H.v[0] = 50.1; } H.v[1] = Math.round((100 - H.v[0]) * 10) / 10; k = H.v[0] > 50 ? R[0] : R[1];
  C.son = [{ p: R[0].p, ad: R[0].ad, oy: H.v[0] }, { p: R[1].p, ad: R[1].ad, oy: H.v[1] }]; C.il = H.il; C.tur = 2; C.bitti = 1; Q.fark = 0;
  var kz = C.son[H.v[0] > 50 ? 0 : 1]; T.log(Q, 'Cumhurbaşkanı seçimi, ikinci tur: ' + kz.ad + ' yüzde ' + say(kz.oy), 0); T.cbKazan(Q, k);
  Q.cbB = kz.ad + ' cumhurbaşkanı seçildi'; Q.cbY = 'İkinci turda ' + kz.ad + ' yüzde ' + say(kz.oy) + ' aldı. ' + (kz.oy < 51.5 ? 'Aradaki fark, orta boy bir şehrin nüfusu kadardı.' : 'Rakibi gece yarısı arayıp kutladı.');
};
/* Kazanan göreve başlar */
T.cbKazan = function (Q, r) {
  var C = Q.cbS, et = Q.etki; Q.cb = { ad: r.ad, p: r.p, yil: Q.yil }; C.kaz = r.p; Q.f.cbHalkN = (Q.f.cbHalkN || 0) + 1;
  if (r.p === Q.p) { T.e(Q, 'itibar+7 birlik+6 oy+2', 1); Q.f.cbKaz = (Q.f.cbKaz || 0) + 1; } else if (C.ben !== 'destek') T.e(Q, 'birlik-4 itibar-2', 1); Q.etki = et;
  if (!Q.sis) { Q.cbZ = r.p === Q.p ? 'Çankaya artık sizde. Hükümeti yine Meclis kuruyor, ama her yasa önce sizin adayınızın masasına gelecek.' : 'Yeni cumhurbaşkanı yemin etti. Hükümet yerinde duruyor.'; return; }
  var ort = r.p !== Q.p && C.ben === 'destek' && C.kime === r.p && r.p !== 'dig' && (Q.mv[Q.p] || 0) > 0 || (r.p !== Q.p && C.des2 === r.p && r.p !== 'dig' && (Q.mv[Q.p] || 0) >= 20), o = [r.p === 'dig' ? T.P.filter(function (p) { return p !== Q.p && p !== 'dig'; }).sort(function (a, b) { return Q.mv[b] - Q.mv[a]; })[0] : r.p];
  if (ort) o.push(Q.p); T.hukKur(Q, { ad: 'Cumhurbaşkanı ' + r.ad + ' yönetimi', pm: o[0], o: o, kisi: r.ad, tarih: 0, sis: 1 }); Q.huk.kisi = r.ad; Q.hukBas = T.an(Q);
  Q.cbZ = r.p === Q.p ? 'Yeni sistemde hükümeti siz kuruyorsunuz. Güvenoyu yok, ortak yok. Bütçenin bütün kalemleri de sizin masanızda.' : ort ? 'Desteğinizin karşılığında yönetimde yer aldınız. Bütçede kendi bakanlıklarınızın kalemlerine karar verebilirsiniz.' : 'Hükümeti yeni cumhurbaşkanı kuruyor. Siz muhalefettesiniz, sıradaki sandığa kadar sözünüz kürsüde.';
};
root.T = T; if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
