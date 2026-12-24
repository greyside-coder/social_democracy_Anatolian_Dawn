/* Ülkenin gidişini değiştiren üç büyük hamle: başkanlık sistemi, güçlü Meclis, refah paketi.
   Başkanlık ve güçlü Meclis anayasa değişikliğidir: halk desteği, Meclis, halk oylaması. Refah paketi bir yasadır, Meclis yeter.
   Bütün oranlar OYUN MODELİDİR, gerçek anket değildir.
   Q.rej: süren proje · Q.sis: başkanlık sistemi yürürlükte · Q.gmec: güçlü Meclis yürürlükte · Q.refah: çıkan paket sayısı (0-3)
   Q.rejO: son Meclis oylaması · Q.rejS: son halk oylaması */
(function (root) {
'use strict';
var T = root.T || require('./sim.js'), clamp = T.clamp, say = T.say;
/* halk: seçmen gruplarının başlangıç desteği · vekil: partilerin ilk evet payı · uyum: projenin partinin kendi çizgisine uygunluğu (0-100) */
T.REJ = {
  baskanlik: { ad: 'Başkanlık sistemi', kisa: 'başkanlık', renk: '#8a5a00', esik: .6, esikAd: 'beşte üç', gerilim: .5,
    alt: 'Başbakanlık kalkar. Hükümeti, halkın iki turlu seçimle seçtiği cumhurbaşkanı kurar.',
    arti: 'Koalisyon pazarlığı ve güvenoyu biter, bütçe tek elde toplanır', eksi: 'Meclis zayıflar, demokrasi yavaşça geriler. Cumhurbaşkanı seçimini kaybeden her şeyi kaybeder',
    halk: { kir: 36, isci: 31, gece: 38, esnaf: 38, memur: 25, kent: 27, alevi: 13, kurt: 25 },
    vekil: { shp: .03, chp: .02, dsp: .03, dyp: .2, anap: .3, rp: .24, mhp: .12, hep: .05, iyi: .02 },
    uyum: { shp: 12, dsp: 10, dyp: 42, anap: 62, rp: 55, hep: 20 }, cizgi: { emek: 12, sosdem: 10, ozgur: 38, kalkinma: 58, milli: 48, dindar: 52, esit: 16 } },
  meclis: { ad: 'Meclis baskısını artır', kisa: 'güçlü Meclis', renk: '#1b6f8f', esik: .6, esikAd: 'beşte üç', gerilim: .15,
    alt: 'Meclis\'in hükümet üzerindeki denetimi güçlenir: bütçe denetimi, soruşturma, bakanı görevden alma. Başkanlık sistemi varsa kalkar.',
    arti: 'Demokrasi her tur güçlenir, darbe tehlikesi azalır, muhalefet de bütçede söz sahibi olur', eksi: 'Hükümetteyken elinizi bağlar: koalisyon daha çabuk yıpranır',
    halk: { kir: 32, isci: 40, gece: 33, esnaf: 34, memur: 50, kent: 52, alevi: 54, kurt: 46 },
    vekil: { shp: .42, chp: .42, dsp: .4, dyp: .2, anap: .22, rp: .16, mhp: .2, hep: .6, iyi: .5 },
    uyum: { shp: 78, dsp: 70, dyp: 46, anap: 48, rp: 34, hep: 80 }, cizgi: { emek: 66, sosdem: 78, ozgur: 72, kalkinma: 44, milli: 36, dindar: 34, esit: 82 } },
  refah: { ad: 'Refahı artır', kisa: 'refah paketi', renk: '#2f7d4f', esik: .5, esikAd: 'yarıdan bir fazla', gerilim: 0, yasa: 1,
    alt: 'Emekli aylığı, sağlık, kira ve çocuk desteğini kalıcı yasayla büyütür. Halk oylaması gerekmez, en çok üç kez yapılabilir.',
    arti: 'Dar gelirlinin geliri ve emek hakları artar, oyunuz yükselir', eksi: 'Bütçede her yıl kalıcı yer tutar. Gelir artmazsa borç ve enflasyon büyür',
    halk: { kir: 58, isci: 68, gece: 70, esnaf: 42, memur: 62, kent: 40, alevi: 60, kurt: 62 },
    vekil: { shp: .55, chp: .5, dsp: .55, dyp: .3, anap: .2, rp: .42, mhp: .32, hep: .6, iyi: .38 },
    uyum: { shp: 84, dsp: 80, dyp: 52, anap: 34, rp: 64, hep: 78 }, cizgi: { emek: 94, sosdem: 84, ozgur: 34, kalkinma: 48, milli: 50, dindar: 62, esit: 80 } }
};
T.REJSIRA = ['refah', 'meclis', 'baskanlik'];
/* Projede her tur bir hamle: ek = halk desteği, m = Meclis desteği */
T.REJH = {
  meydan: { ad: 'Meydanlarda anlat', alt: 'Halk desteği artar, ülke gerilir', kasa: .6, ek: 6, m: 0, e: 'kasa-.6 kutup+2', s: ['Kürsüden bir saat konuştunuz. En çok alkışı, sorulara cevap verdiğiniz son on dakika aldı.', 'Meydanın yarısı dinlemeye, yarısı itiraz etmeye gelmişti. İkisi de sonuna kadar kaldı.', 'Afişi asan genç, altındaki yazıyı yoldan geçen herkese tek tek açıkladı.'] },
  vekil: { ad: 'Milletvekillerini ikna et', alt: 'Meclis\'teki evet oyları artar', kasa: 0, ek: 0, m: 8, e: 'itibar-.6', s: ['Kuliste üç bardak çay, iki söz, bir de "bakarız" aldınız.', 'Bir milletvekili metni sonuna kadar okumuş. Kenarına on yedi soru yazmıştı.', 'Akşam yemeğine sekiz kişi bekliyordunuz, on dört kişi geldi. İkisi arka kapıdan çıktı.'] },
  asker: { ad: 'Komutanlarla görüş', alt: 'Ordu gerginliği düşer, destekçiler biraz soğur', kasa: 0, ek: -1.5, m: 0, e: 'ordu-9 dem-1', s: ['Komutanlar metni okudu, birkaç cümlenin altını çizdi. Kahveler soğuk içildi.', 'Görüşme iki saat sürdü. Çıkışta kimse gülümsemedi, ama kimse kapıyı da çarpmadı.'] },
  guvence: { ad: 'Karşı çıkanlara güvence ver', alt: 'Yavaş ama yumuşak: kutuplaşma düşer', kasa: 0, ek: 2.5, m: 3, e: 'kutup-3.5 dem+1.5', s: ['Metne "kimse düşüncesinden dolayı suçlanamaz" cümlesi eklendi. Karşı çıkanlar altını kırmızıyla çizdi.', 'Muhalefetin üç itirazından ikisini kabul ettiniz. Üçüncüsü için bir komisyon kuruldu.'] }
};
T.rejUyum = function (Q, k) { return Q.p === 'yeni' ? T.REJ[k].cizgi[Q.yp.cizgi] : T.REJ[k].uyum[Q.p]; };
var eskiTamam = T.tamam;
T.tamam = function (Q) {
  eskiTamam(Q); if (!Q.d) return;
  ['rej', 'rejO', 'rejS', 'sis', 'gmec', 'taban9', 'cb', 'cbS'].forEach(function (x) { if (Q[x] === undefined) Q[x] = null; });
  ['refah', 'devam', 'cbBekle', 'dugBekle', 'gFark'].forEach(function (x) { if (Q[x] === undefined) Q[x] = 0; });
  // Eski sürümde sosyalizm, komünizm ya da monarşi yolunda olan kayıtlar eski anayasaya döner
  if (Q.rejim) { T.log(Q, 'Eski anayasaya dönüldü, ülke yeniden parlamenter düzende', 0); Q.f.rejDondu = Q.yil; Q.dem = clamp(Q.dem + 6, 0, 100); Q.rejO = Q.rejS = null; }
  Q.rejim = Q.rejEski = null; if (Q.rej && !T.REJ[Q.rej.k]) { Q.rej = null; Q.rejO = null; } if (Q.rejO && !T.REJ[Q.rejO.k]) Q.rejO = null; if (Q.rejS && !T.REJ[Q.rejS.k]) Q.rejS = null; if (!T.REJ[Q.rejSec]) Q.rejSec = '';
  // 2017'de kurulan parti eski kayıtlarda yoktur
  if (!Q.d.iyi) { Q.d.iyi = {}; T.G.forEach(function (g) { Q.d.iyi[g] = 0; }); }
  if (Q.oy && Q.oy.iyi === undefined) { Q.oy.iyi = 0; T.G.forEach(function (g) { if (Q.g && Q.g[g]) Q.g[g].iyi = 0; }); }
  if (Q.mv && Q.mv.iyi === undefined) Q.mv.iyi = 0; if (Q.r && Q.r.iyi === undefined) Q.r.iyi = Q.p === 'yeni' ? 30 : (T.YAKIN[Q.p] || {}).iyi || 20; if (Q.rk && !Q.rk.tarz.iyi) Q.rk.tarz.iyi = 'vaat';
  if (!Q.but && Q.huk) T.butKur(Q); if (Q.huk && !Q.gunB) T.adlar(Q);
};
/* Bugün hangi hamleler açık? Başkanlık varken başkanlık, güçlü Meclis varken güçlü Meclis önerilmez. */
T.rejNeden = function (Q, k) { // boş dönerse proje başlatılabilir
  if (k === 'baskanlik' && Q.sis) return 'Başkanlık sistemi zaten yürürlükte.'; if (k === 'meclis' && Q.gmec && !Q.sis) return 'Güçlü Meclis zaten yürürlükte.'; if (k === 'refah' && Q.refah >= 3) return 'Üç paket de çıktı. Bütçe dördüncüyü taşımaz.';
  if (k === 'meclis' ? !Q.iktidar && (Q.mv[Q.p] || 0) < 20 : !Q.iktidar) return k === 'meclis' ? 'Hükümette olmanız ya da Meclis\'te 20 milletvekiliniz bulunması gerekiyor.' : 'Bunun için hükümette olmanız gerekiyor.';
  if (Q.f['b_rej_' + k] > Q.tur || (Q.f.b_rej > Q.tur && k !== 'refah')) return 'Bu konu yeni konuşuldu. Birkaç tur beklemek gerekiyor.'; return '';
};
T.rejAcik = function (Q) { return !!Q.rej || (Q.tur > 0 && T.REJSIRA.some(function (k) { return !T.rejNeden(Q, k); })); };
T.rejAc = function (Q) { T.tamam(Q); if (!Q.rej && (!Q.rejSec || T.rejNeden(Q, Q.rejSec))) Q.rejSec = T.REJSIRA.slice().sort(function (a, b) { return (T.rejNeden(Q, a) ? 200 : 0) - (T.rejNeden(Q, b) ? 200 : 0) + T.rejUyum(Q, b) - T.rejUyum(Q, a); })[0]; Q.rejM = Q.rejM && Q.rej && (Q.rej.hT === Q.tur || Q.rej.t0 === Q.tur) ? Q.rejM : ''; };

/* Halk desteği: grupların başlangıç tutumu + ikna çalışması + partinizin ve itibarınızın etkisi */
T.rejGrup = function (Q, k) {
  var R = T.REJ[k], P = Q.rej && Q.rej.k === k ? Q.rej : null, u = T.rejUyum(Q, k) / 100, r = {}, dis = P && P.dis;
  T.G.forEach(function (g) {
    var d = R.halk[g] + (P ? P.ek : 0) + (dis ? 0 : (Q.g[g][Q.p] || 0) * (8 + 26 * u) + (Q.itibar - 50) * .16) + (k === 'refah' ? (T.enfR(Q) - 60) * .05 - Q.refah * 6 : k === 'meclis' ? (Q.dem - 50) * -.08 + (Q.sis ? 9 : 0) : (50 - Q.kutup) * .06);
    if (dis) d += (Q.g[g].rp + Q.g[g].mhp) * 38 - (Q.g[g].chp + Q.g[g].shp + Q.g[g].hep) * 22; // 2017'deki gibi hükümetin getirdiği oylama partilere göre bölünür
    r[g] = clamp(d, 1, 96);
  });
  return r;
};
T.rejHalk = function (Q, k) { var d = T.rejGrup(Q, k), s = 0, t = 0; T.G.forEach(function (g) { s += T.GRUP[g].pay * d[g]; t += T.GRUP[g].pay; }); return s / t; };
/* Meclis: parti parti evet tahmini */
T.rejMeclis = function (Q, k) {
  var R = T.REJ[k], h = T.rejHalk(Q, k), m = Q.rej && Q.rej.k === k ? Q.rej.m : 0, L = [], evet = 0;
  T.P.forEach(function (p) {
    var n = Q.mv[p] || 0, o; if (!n || p === 'dig') return;
    if (p === Q.p) o = clamp(.34 + Q.birlik / 200 + T.rejUyum(Q, k) / 240 + m / 160 + (h - 40) / 250, .1, .99);
    else o = clamp((R.vekil[p] || 0) + m / 105 + (h - (R.yasa ? 56 : 42)) / 75 + ((Q.r[p] === undefined ? 25 : Q.r[p]) - 40) / 260 + (Q.iktidar && Q.huk.o.indexOf(p) >= 0 ? (R.yasa ? .25 : .08) + Q.ortak / 450 : 0) + (k === 'meclis' && !T.icinde(Q, p) ? .12 : k === 'meclis' ? -.06 : 0), 0, .94);
    L.push({ p: p, n: n, e: Math.round(n * o) }); evet += Math.round(n * o);
  });
  L.sort(function (a, b) { return b.n - a.n; });
  return { L: L, evet: evet, gerek: R.yasa ? Math.floor(Q.mvTop / 2) + 1 : Math.ceil(Q.mvTop * R.esik), top: Q.mvTop };
};
/* Partinize uymayan proje daha pahalıya başlar. */
T.rejBedel = function (Q, k) { var u = T.rejUyum(Q, k); return { birlik: Math.round((100 - u) / (T.REJ[k].yasa ? 14 : 9)), oy: Math.round((60 - u) / 5) / 10 }; };
T.rejBasla = function (Q) {
  var k = Q.rejSec, b = T.rejBedel(Q, k), R = T.REJ[k]; if (T.rejNeden(Q, k)) return; Q.rej = { k: k, ek: 0, m: 0, t0: Q.tur, hT: -1, oyT: -1, gecti: 0, gT: 0 }; Q.rejO = null; Q.rejS = null;
  T.e(Q, 'birlik-' + b.birlik + ' kutup+' + (R.yasa ? 1 : 3) + (R.gerilim > .3 ? ' ordu+3' : '') + ' oy' + (b.oy > 0 ? '-' : '+') + Math.abs(b.oy) + (Q.iktidar && Q.huk.o.length > 1 ? ' ortak-' + (R.yasa ? 3 : 8) : ''));
  Q.rejM = 'Taslak metin bu sabah açıklandı. Öğlene kadar iki baskı yaptı.'; T.log(Q, 'Büyük hamle açıklandı: ' + R.ad, 0); Q.f.rejDene = 1;
};
T.rejHamleOlur = function (Q, m) { return !!Q.rej && Q.rej.hT !== Q.tur && Q.kasa >= T.REJH[m].kasa; };
T.rejHamle = function (Q, m) {
  if (!T.rejHamleOlur(Q, m)) return; var H = T.REJH[m], R = Q.rej, doy = 1 - clamp(R.ek, 0, 40) / 55;
  R.ek = clamp(R.ek + (H.ek > 0 ? H.ek * doy : H.ek), -10, 45); R.m = clamp(R.m + H.m * (1 - R.m / 60), 0, 45); R.hT = Q.tur; T.e(Q, H.e); Q.fark = 0; Q.rejM = H.s[Math.floor(T.tohum('rej' + Q.tur + m) * H.s.length)];
};
T.rejOyOlur = function (Q) { return !!Q.rej && !Q.rej.gecti && Q.tur > Q.rej.t0; };
T.rejHalkOlur = function (Q) { return T.rejOyOlur(Q) && !!Q.basbakan && !T.REJ[Q.rej.k].yasa; };
/* Meclis oylaması */
T.rejOyla = function (Q) {
  var R = Q.rej, S = T.REJ[R.k], M = T.rejMeclis(Q, R.k), t = 0;
  M.L.forEach(function (x) { x.e = clamp(Math.round(x.e + (T.tohum('oy' + Q.tur + x.p + Q.enf) - .5) * x.n * .07), 0, x.n); t += x.e; }); M.evet = t; M.k = R.k; M.v = t >= M.gerek ? 1 : 0; Q.rejO = M;
  if (M.v && S.yasa) T.refahCik(Q);
  else if (M.v) { R.gecti = 1; R.gT = Q.tur; T.e(Q, 'itibar+4 kutup+2 ordu+1'); Q.rejB = 'Meclis kabul etti: ' + t + ' evet'; Q.rejY = 'Sayım iki kez yapıldı. Anayasa değişikliği ' + t + ' oyla geçti. Son sözü ' + T.adimYazi(Q) + ' sonra halk söyleyecek.'; }
  else { R.oyT = Q.tur; R.t0 = Q.tur + 1; R.m *= .6; T.e(Q, 'itibar-5 birlik-3' + (Q.iktidar && Q.huk.o.length > 1 ? ' ortak-8' : '')); Q.rejB = 'Meclis reddetti: ' + t + ' evet'; Q.rejY = 'Metin için ' + M.gerek + ' oy gerekiyordu, ' + (M.gerek - t) + ' eksik kaldı. Proje sürüyor, ama milletvekillerinin bir kısmı artık telefonlarınıza geç dönüyor.'; }
  Q.fark = 0; T.log(Q, 'Meclis oylaması, ' + S.kisa + ': ' + t + ' evet, ' + (M.v ? 'kabul' : 'ret'), 0);
};
/* Refah paketi yasalaşır */
T.refahCik = function (Q) {
  Q.rej = null; Q.refah++; Q.f.b_rej_refah = Q.tur + (Q.devam ? 6 : 8); Q.f['refah' + Q.refah] = 1;
  T.e(Q, 'emek+7 gece+3 isci+2.5 kir+2 memur+1.5 itibar+3 kutup-2 enf+2 *isveren-5 *turkis+6 *hakis+5');
  Q.rejB = 'Refah paketi yasalaştı'; Q.rejY = ['İlk maddeyi kürsüde bir emekli okudu, gözlüğünü evde unutmuştu, gerisini ezberden tamamladı. Emekli aylığı ve çocuk desteği gelecek ay büyüyor.', 'İkinci paket kirayı ve ilacı konuşuyor. Bir eczacı, veresiye defterini camına asıp üstüne "kapandı" yazdı.', 'Üçüncü paketle destekler artık kimsenin lütfu değil, yasal hak. Hesap uzmanları bütçe satırlarını yeniden numaralandırıyor.'][Q.refah - 1] + ' Paket bütçede her yıl kalıcı yer tutacak.';
};
/* Meclis'i aşıp doğrudan halka gitmek: hızlı ama ağır */
T.rejDogrudan = function (Q) {
  var R = Q.rej; R.gecti = 2; R.gT = Q.tur; Q.rejO = null; T.e(Q, 'dem-11 ordu+13 kutup+9 itibar-4' + (Q.huk.o.length > 1 ? ' ortak-22' : '')); Q.fark = 0;
  T.log(Q, 'Meclis aşılarak halk oylaması kararı alındı', 0); Q.rejB = 'Sandık Meclis\'e sorulmadan kuruluyor'; Q.rejY = 'Hükümet halk oylaması kararını gece yarısı Resmî Gazete\'de yayımladı. Muhalefet buna anayasa ihlali diyor ve seçmenini boykota çağırıyor. Orduevlerinin ışıkları yanıyor.';
};
/* Halk oylaması */
T.rejSandik = function (Q) {
  var R = Q.rej, S = T.REJ[R.k], h = T.rejHalk(Q, R.k), g = T.rejGrup(Q, R.k), evet;
  if (R.dis) h = clamp(51.4 + (h - R.h0) * .9 + (Q.oy.rp - 44) * .3, 30, 72);
  evet = clamp(h + (T.tohum('halk' + Q.tur + Q.enf + Math.round(h * 10)) - .5) * (R.dis ? 2 : 4) - (R.gecti === 2 ? 1.5 : 0), 3, 97); evet = Math.round(evet * 10) / 10; if (evet === 50) evet = 50.1;
  Q.rejS = { k: R.k, evet: evet, v: evet > 50 ? 1 : 0, il: T.rejIl(Q, g, evet), yol: R.gecti, dis: R.dis || 0 };
  T.log(Q, 'Halk oylaması, ' + S.kisa + ': yüzde ' + say(evet) + ' evet', R.dis && Q.rejS.v ? 1 : 0);
  if (Q.rejS.v) T.rejKur(Q, R, evet);
  else {
    Q.rej = null; Q.f['b_rej_' + R.k] = Q.tur + 9; Q.f.rejHayir = 1;
    if (R.dis) { T.e(Q, R.dis > .5 ? 'itibar-4 oy-1 kutup-1' : R.dis < 0 ? 'itibar+6 oy+1.5 dem+5 birlik+4' : 'dem+3'); Q.rejB = 'Sandıktan hayır çıktı'; Q.rejY = 'Yüzde ' + say(100 - evet) + ' hayır dedi. Parlamenter sistem sürüyor. ' + (R.dis < 0 ? 'Kampanyanızı en çok, hiç siyaset konuşmayanlar kutladı.' : R.dis > .5 ? 'Genel merkezde afişler bir gecede toplandı.' : 'Sessiz kalmanızın ne anlama geldiğini her iki taraf da farklı yorumluyor.'); }
    else { T.e(Q, 'itibar-9 birlik-7 oy-2.5 kutup+2 ordu-3' + (Q.iktidar && Q.huk.o.length > 1 ? ' ortak-14' : '')); Q.rejB = 'Sandıktan hayır çıktı'; Q.rejY = 'Halk, yüzde ' + say(100 - evet) + ' ile önerinizi geri çevirdi. Sonucu kabul ettiğinizi açıkladınız. Muhalefet istifanızı istiyor, partide herkes birbirine bakıyor.'; }
  }
  Q.fark = 0;
};
T.rejIl = function (Q, g, evet) {
  var B = {}, say_ = {}, d = {}, w = {}, kay = 0, n, no; T.BOLGE.forEach(function (b) { B[b.id] = b; say_[b.id] = 0; });
  var L = T.IL.filter(function (i) { return T.ilVar(Q, i.no); }); L.forEach(function (i) { say_[i.b]++; });
  L.forEach(function (i) { var b = B[i.b], s = 0, t = 0; T.G.forEach(function (x) { var a = T.GRUP[x].pay * b.k[x]; s += a * g[x]; t += a; }); var p = clamp(s / t, 2, 98) / 100; d[i.no] = Math.log(p / (1 - p)) * 1.4 + (T.tohum('ref' + i.no) - .5) * .9; w[i.no] = b.mv / say_[i.b]; });
  for (n = 0; n < 40; n++) { var o = 0, tw = 0; for (no in d) { o += w[no] / (1 + Math.exp(-d[no] - kay)); tw += w[no]; } kay += (evet / 100 - o / tw) * 4; }
  var r = {}; for (no in d) r[no] = Math.round(100 / (1 + Math.exp(-d[no] - kay))); return r;
};
/* Anayasa değişikliği yürürlüğe girer */
T.rejKur = function (Q, R, evet) {
  var g = T.rejGrup(Q, R.k), dis = R.dis; Q.rej = null; Q.f['rej_' + R.k] = 1;
  if (!dis) T.G.forEach(function (x) { Q.d[Q.p][x] += clamp((g[x] - 50) / 220, -.12, .12); });
  var kayit = { yil: Q.yil, ay: Q.ay, tur: Q.tur, evet: evet };
  if (R.k === 'baskanlik') {
    Q.gmec = null;
    if (dis) { Q.f.sis18 = 1; Q.sisE = evet; T.e(Q, dis > .5 ? 'itibar+3 oy+1 dem-6' : dis < 0 ? 'itibar+1 birlik+2 dem-6 kutup+3' : 'dem-6 itibar-2'); Q.rejB = 'Evet kazandı, sistem değişiyor'; Q.rejY = 'Yüzde ' + say(evet) + ' evet çıktı. Başbakanlık kalkacak, hükümeti halkın seçtiği cumhurbaşkanı kuracak, Meclis 600 sandalyeye çıkacak. Yeni sistem Haziran 2018 seçimiyle başlıyor.'; }
    else { Q.sis = kayit; Q.huk.tarih = 0; Q.cbBekle = 1; T.e(Q, 'itibar+6 birlik+4 oy+1.5 dem-6 kutup+4 ordu+2'); Q.rejB = 'Evet kazandı: başkanlık sistemi'; Q.rejY = 'Yüzde ' + say(evet) + ' evet çıktı. Başbakanlığın kapısındaki tabela aynı gece söküldü, bekçi onu evine götürmek istedi. Şimdi asıl yarış başlıyor: Yeni sistemin ilk cumhurbaşkanını halk seçecek.'; }
  } else {
    var once = Q.sis; Q.sis = null; Q.f.sis18 = 0; Q.gmec = kayit; T.e(Q, 'itibar+6 birlik+3 oy+1.5 dem+10 kutup-3 ordu-6 ab+4');
    Q.rejB = 'Evet kazandı: güçlü Meclis'; Q.rejY = 'Yüzde ' + say(evet) + ' evet çıktı. ' + (once ? 'Başkanlık sistemi sona erdi, başbakanlık geri geldi. Meclis yeni hükümeti kuracak. ' : '') + 'Artık her bakan ayda bir kürsüye çıkıp hesap verecek. İlk hafta soru önergeleri için ikinci bir fotokopi makinesi alındı.';
    if (once) { Q.dugBekle = 1; Q.huk.tarih = 0; }
  }
  Q.fark = 0; T.log(Q, R.k === 'baskanlik' ? 'Başkanlık sistemi kabul edildi' : 'Güçlü Meclis anayasaya girdi', dis ? 1 : 0);
};
T.rejBirak = function (Q) { var S = T.REJ[Q.rej.k]; Q.f['b_rej_' + Q.rej.k] = Q.tur + 6; Q.rej = null; T.e(Q, 'ordu-3 kutup-3 itibar-3 birlik-2' + (Q.iktidar && Q.huk.o.length > 1 ? ' ortak+5' : ''), 1); T.log(Q, 'Vazgeçildi: ' + S.ad, 0); };
T.fn.rejhalk = function (Q, n) { if (Q.rej) { Q.rej.ek = clamp(Q.rej.ek + +n, -10, 45); Q.etki.push(['Projeye halk desteği', +n, 0]); } };
T.fn.rejmec = function (Q, n) { if (Q.rej) { Q.rej.m = clamp(Q.rej.m + +n, 0, 45); Q.etki.push(['Meclis\'te evet', +n, 0]); } };
/* 2017'de hükümetin getirdiği halk oylaması: a = kampanyadaki tavrınız (evet 1, hayır -1, serbest 0) */
T.fn.ref17 = function (Q, a) {
  Q.rej = { k: 'baskanlik', ek: 0, m: 0, t0: Q.tur, hT: Q.tur, oyT: -1, gecti: 1, gT: Q.tur, dis: +a || 0 }; Q.rej.h0 = 0; if (!Q.rej.dis) Q.rej.dis = .001; Q.rej.h0 = T.rejHalk(Q, 'baskanlik');
  Q.rej.ek = (+a || 0) * (Q.p === 'rp' ? 2 : 1.5 + Q.oy[Q.p] / 9 + (Q.itibar - 50) / 14);
};
/* Her tur: proje ülkeyi gerer, yürürlükteki sistem göstergeleri kendi yönüne çeker */
T.rejTur = function (Q) {
  var R = Q.rej;
  if (R && !R.gecti && (R.k === 'meclis' ? !Q.iktidar && (Q.mv[Q.p] || 0) < 20 : !Q.iktidar)) { Q.rej = null; Q.f['b_rej_' + R.k] = Q.tur + 3; T.log(Q, 'Proje rafa kalktı: ' + T.REJ[R.k].ad, 0); }
  else if (R && !R.dis) { R.ek *= .95; R.m *= .96; if (!T.REJ[R.k].yasa) T.e(Q, 'ordu+' + (T.REJ[R.k].gerilim + (T.rejHalk(Q, R.k) > 50 ? 0 : .3)).toFixed(2) + ' kutup+.8 oy-.12' + (Q.iktidar && Q.huk.o.length > 1 ? ' ortak-1.5' : ''), 1); }
  if (Q.sis) T.e(Q, 'dem-.7 kutup+.4' + (Q.basbakan ? ' org+.3' : ''), 1);
  if (Q.gmec && !Q.sis) { T.e(Q, 'dem+1.1 ordu-.5 itibar+.2 kutup-.2', 1); if (Q.iktidar && Q.huk.o.length > 1) Q.ortak = clamp(Q.ortak - 1, 0, 100); }
  if (Q.refah) T.e(Q, 'emek+' + (.4 * Q.refah).toFixed(1) + (Q.iktidar ? ' gece+' + (.15 * Q.refah).toFixed(2) + ' isci+' + (.1 * Q.refah).toFixed(2) : ''), 1);
};
T.sistemAd = function (Q) { return Q.sis ? 'Başkanlık sistemi' : Q.gmec ? 'Parlamenter sistem, güçlü Meclis' : 'Parlamenter sistem'; };
T.basAd = function (Q) { return Q.sis && Q.huk.sis ? 'Cumhurbaşkanı' : 'Başbakan'; };
T.rejYasa = '16 Nisan 2017 referandumunda anayasa değişikliği yüzde 51,4 evetle kabul edildi. Başbakanlık kalktı, Meclis 600 sandalyeye çıktı, hükümeti cumhurbaşkanı kurmaya başladı. Yeni sistem 2018 seçimiyle yürürlüğe girdi.';
root.T = T; if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
