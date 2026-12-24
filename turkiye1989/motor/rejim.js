/* Yönetim sistemini değiştirme: sosyalizm, komünizm, monarşi.
   Bir proje üç kapıdan geçer: halk desteği, Meclis, halk oylaması. Bütün oranlar OYUN MODELİDİR, gerçek anket değildir.
   Q.rej: süren proje · Q.rejim: kurulmuş yeni düzen · Q.rejO: son Meclis oylaması · Q.rejS: son halk oylaması */
(function (root) {
'use strict';
var T = root.T || require('./sim.js'), clamp = T.clamp, say = T.say;
/* halk: seçmen gruplarının başlangıç desteği · vekil: partilerin ilk evet payı · uyum: projenin partinin kendi çizgisine uygunluğu (0-100) */
T.REJ = {
  sosyalizm: { ad: 'Sosyalizm', ulke: 'Türkiye Sosyalist Cumhuriyeti', renk: '#c2410c', esik: .6, esikAd: 'beşte üç', gerilim: 1.1,
    alt: 'Büyük bankalar ve fabrikalar kamunun, yönetimi çalışanlarla birlikte. Çok partili seçimler sürer.',
    arti: 'Ücretler, sendikalar ve sosyal haklar güçlenir', eksi: 'Sermaye kaçar, enflasyon ve ABD ile gerginlik artar',
    halk: { kir: 23, isci: 43, gece: 38, esnaf: 16, memur: 32, kent: 24, alevi: 46, kurt: 40 },
    vekil: { shp: .34, chp: .24, dsp: .26, dyp: .05, anap: .02, rp: .1, mhp: .02, hep: .6 },
    uyum: { shp: 62, dsp: 48, dyp: 16, anap: 8, rp: 24, hep: 72 }, cizgi: { emek: 85, sosdem: 60, ozgur: 14, kalkinma: 14, milli: 12, dindar: 24, esit: 66 } },
  komunizm: { ad: 'Komünizm', ulke: 'Türkiye Halk Cumhuriyeti', renk: '#8f1220', esik: 2 / 3, esikAd: 'üçte iki', gerilim: 1.7,
    alt: 'Üretim araçlarının tümü devletin, ekonomi beş yıllık planla yürür. Ülkeyi tek parti yönetir.',
    arti: 'İşsizlik ve kira baskısı azalır, eğitim ve sağlık parasız olur', eksi: 'Öteki partiler susturulur, demokrasi hızla düşer, darbe tehlikesi büyür',
    halk: { kir: 14, isci: 33, gece: 28, esnaf: 9, memur: 20, kent: 15, alevi: 33, kurt: 33 },
    vekil: { shp: .06, chp: .04, dsp: .04, dyp: 0, anap: 0, rp: 0, mhp: 0, hep: .32 },
    uyum: { shp: 24, dsp: 14, dyp: 3, anap: 2, rp: 3, hep: 42 }, cizgi: { emek: 52, sosdem: 20, ozgur: 3, kalkinma: 3, milli: 2, dindar: 3, esit: 36 } },
  monarsi: { ad: 'Monarşi', ulke: 'Türkiye Krallığı', renk: '#6b4a9e', esik: 2 / 3, esikAd: 'üçte iki', gerilim: 1.5,
    alt: 'Devletin başında partiler üstü bir hükümdar, hükümetin başında seçilmiş başbakan. Meclis kalır.',
    arti: 'Çankaya kavgası biter, gelenekten yana seçmen yakınlaşır', eksi: 'Cumhuriyetçiler sokağa iner, kutuplaşma ve ordu gerginliği artar',
    halk: { kir: 31, isci: 20, gece: 30, esnaf: 31, memur: 13, kent: 17, alevi: 5, kurt: 20 },
    vekil: { shp: 0, chp: 0, dsp: .02, dyp: .14, anap: .16, rp: .2, mhp: .16, hep: .02 },
    uyum: { shp: 2, dsp: 5, dyp: 30, anap: 30, rp: 36, hep: 4 }, cizgi: { emek: 2, sosdem: 2, ozgur: 14, kalkinma: 32, milli: 38, dindar: 38, esit: 3 } }
};
T.REJSIRA = ['sosyalizm', 'komunizm', 'monarsi'];
/* Projede her tur bir hamle: ek = halk desteği, m = Meclis desteği */
T.REJH = {
  meydan: { ad: 'Meydanlarda anlat', alt: 'Halk desteği artar, ülke gerilir', kasa: .6, ek: 6, m: 0, e: 'kasa-.6 kutup+2.5', s: ['Kürsüden bir saat konuştunuz. En çok alkışı, sorulara cevap verdiğiniz son on dakika aldı.', 'Meydanın yarısı dinlemeye, yarısı itiraz etmeye gelmişti. İkisi de sonuna kadar kaldı.', 'Afişi asan genç, altındaki yazıyı yoldan geçen herkese tek tek açıkladı.'] },
  vekil: { ad: 'Milletvekillerini ikna et', alt: 'Meclis\'teki evet oyları artar', kasa: 0, ek: 0, m: 8, e: 'itibar-.6', s: ['Kuliste üç bardak çay, iki söz, bir de "bakarız" aldınız.', 'Bir milletvekili metni sonuna kadar okumuş. Kenarına on yedi soru yazmıştı.', 'Akşam yemeğine sekiz kişi bekliyordunuz, on dört kişi geldi. İkisi arka kapıdan çıktı.'] },
  asker: { ad: 'Komutanlarla görüş', alt: 'Ordu gerginliği düşer, destekçiler biraz soğur', kasa: 0, ek: -1.5, m: 0, e: 'ordu-9 dem-1', s: ['Komutanlar metni okudu, birkaç cümlenin altını çizdi. Kahveler soğuk içildi.', 'Görüşme iki saat sürdü. Çıkışta kimse gülümsemedi, ama kimse kapıyı da çarpmadı.'] },
  guvence: { ad: 'Karşı çıkanlara güvence ver', alt: 'Yavaş ama yumuşak: kutuplaşma düşer', kasa: 0, ek: 2.5, m: 3, e: 'kutup-3.5 dem+1.5', s: ['Metne "kimse düşüncesinden dolayı suçlanamaz" cümlesi eklendi. Karşı çıkanlar altını kırmızıyla çizdi.', 'Muhalefetin üç itirazından ikisini kabul ettiniz. Üçüncüsü için bir komisyon kuruldu.'] }
};
var kisi = function (Q) { return Q.p === 'yeni' ? null : Q.p; };
T.rejUyum = function (Q, k) { return kisi(Q) ? T.REJ[k].uyum[Q.p] : T.REJ[k].cizgi[Q.yp.cizgi]; };
var eskiTamam = T.tamam;
T.tamam = function (Q) { eskiTamam(Q); ['rej', 'rejim', 'rejO', 'rejS'].forEach(function (x) { if (Q[x] === undefined) Q[x] = null; }); };

/* Halk desteği: grupların başlangıç tutumu + ikna çalışması + partinizin ve itibarınızın etkisi */
T.rejGrup = function (Q, k) {
  var R = T.REJ[k], u = T.rejUyum(Q, k) / 100, ek = Q.rej && Q.rej.k === k ? Q.rej.ek : Q.rejim && Q.rejim.k === k ? Q.rejim.ek : 0, r = {};
  T.G.forEach(function (g) {
    var d = R.halk[g] + ek + (Q.g[g][Q.p] || 0) * (8 + 26 * u) + (Q.itibar - 50) * .16 + (k === 'sosyalizm' ? (Q.enf - 70) * .05 : k === 'monarsi' ? (Q.kutup - 45) * -.08 : 0);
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
    if (p === Q.p) o = clamp(.3 + Q.birlik / 200 + T.rejUyum(Q, k) / 250 + m / 160 + (h - 40) / 250, .1, .99);
    else o = clamp((R.vekil[p] || 0) + m / 105 + (h - 42) / 75 + ((Q.r[p] === undefined ? 25 : Q.r[p]) - 40) / 260 + (Q.iktidar && Q.huk.o.indexOf(p) >= 0 ? .06 + Q.ortak / 500 : 0), 0, .92);
    L.push({ p: p, n: n, e: Math.round(n * o) }); evet += Math.round(n * o);
  });
  L.sort(function (a, b) { return b.n - a.n; });
  return { L: L, evet: evet, gerek: Math.ceil(Q.mvTop * R.esik), top: Q.mvTop };
};
T.rejVar = function (Q) { return !!(Q.rej || Q.rejim); };
T.rejAcik = function (Q) { return !!(Q.rej || (Q.iktidar && (Q.rejim || (!(Q.f.b_rej > Q.tur) && Q.tur > 0)))); };
T.rejAc = function (Q) { T.tamam(Q); if (!Q.rej && !Q.rejSec) Q.rejSec = T.REJSIRA.slice().sort(function (a, b) { return T.rejUyum(Q, b) - T.rejUyum(Q, a); })[0]; Q.rejM = Q.rejM && Q.rej && (Q.rej.hT === Q.tur || Q.rej.t0 === Q.tur) ? Q.rejM : ''; };
/* Partinize uymayan proje daha pahalıya başlar. */
T.rejBedel = function (Q, k) { var u = T.rejUyum(Q, k); return { birlik: Math.round(2 + (100 - u) / 9), oy: Math.round((60 - u) / 5) / 10 }; };
T.rejBasla = function (Q) {
  var k = Q.rejSec, b = T.rejBedel(Q, k); Q.rej = { k: k, ek: 0, m: 0, t0: Q.tur, hT: -1, oyT: -1, gecti: 0, gT: 0 }; Q.rejO = null; Q.rejS = null; Q.rejM = 'Taslak metin bu sabah açıklandı. Öğlene kadar iki baskı yaptı.';
  T.e(Q, 'birlik-' + b.birlik + ' kutup+5 ordu+4 oy' + (b.oy > 0 ? '-' : '+') + Math.abs(b.oy) + (Q.iktidar && Q.huk.o.length > 1 ? ' ortak-' + (k === 'komunizm' ? 16 : 9) : ''));
  T.log(Q, 'Sistem projesi açıklandı: ' + T.REJ[k].ad, 0); Q.f.rejDene = 1;
};
T.rejHamleOlur = function (Q, m) { return !!Q.rej && Q.rej.hT !== Q.tur && Q.kasa >= T.REJH[m].kasa; };
T.rejHamle = function (Q, m) {
  if (!T.rejHamleOlur(Q, m)) return; var H = T.REJH[m], R = Q.rej, doy = 1 - clamp(R.ek, 0, 40) / 55;
  R.ek = clamp(R.ek + (H.ek > 0 ? H.ek * doy : H.ek), -10, 45); R.m = clamp(R.m + H.m * (1 - R.m / 60), 0, 45); R.hT = Q.tur; T.e(Q, H.e); Q.fark = 0; Q.rejM = H.s[Math.floor(T.tohum('rej' + Q.tur + m) * H.s.length)];
};
T.rejOyOlur = function (Q) { return !!Q.rej && !Q.rej.gecti && Q.tur > Q.rej.t0; };
T.rejHalkOlur = function (Q) { return T.rejOyOlur(Q) && !!Q.basbakan; };
/* Meclis oylaması */
T.rejOyla = function (Q) {
  var R = Q.rej, S = T.REJ[R.k], M = T.rejMeclis(Q, R.k), t = 0;
  M.L.forEach(function (x) { x.e = clamp(Math.round(x.e + (T.tohum('oy' + Q.tur + x.p + Q.enf) - .5) * x.n * .07), 0, x.n); t += x.e; }); M.evet = t; M.k = R.k; M.v = t >= M.gerek ? 1 : 0; Q.rejO = M;
  if (M.v) { R.gecti = 1; R.gT = Q.tur; T.e(Q, 'itibar+4 kutup+3 ordu+3'); Q.rejB = 'Meclis kabul etti: ' + t + ' evet'; Q.rejY = 'Sayım iki kez yapıldı. Yeni anayasa metni ' + t + ' oyla geçti. Son sözü iki ay sonra halk söyleyecek.'; }
  else { R.oyT = Q.tur; R.t0 = Q.tur + 1; R.m *= .6; T.e(Q, 'itibar-5 birlik-3' + (Q.iktidar && Q.huk.o.length > 1 ? ' ortak-8' : '')); Q.rejB = 'Meclis reddetti: ' + t + ' evet'; Q.rejY = 'Metin için ' + M.gerek + ' oy gerekiyordu, ' + (M.gerek - t) + ' eksik kaldı. Proje sürüyor, ama milletvekillerinin bir kısmı artık telefonlarınıza geç dönüyor.'; }
  Q.fark = 0; T.log(Q, 'Meclis oylaması, ' + S.ad.toLocaleLowerCase('tr') + ': ' + t + ' evet, ' + (M.v ? 'kabul' : 'ret'), 0);
};
/* Meclis'i aşıp doğrudan halka gitmek: hızlı ama ağır */
T.rejDogrudan = function (Q) {
  var R = Q.rej; R.gecti = 2; R.gT = Q.tur; Q.rejO = null; T.e(Q, 'dem-11 ordu+13 kutup+9 itibar-4' + (Q.huk.o.length > 1 ? ' ortak-22' : '')); Q.fark = 0;
  T.log(Q, 'Meclis aşılarak halk oylaması kararı alındı', 0); Q.rejB = 'Sandık Meclis\'e sorulmadan kuruluyor'; Q.rejY = 'Hükümet halk oylaması kararını gece yarısı Resmî Gazete\'de yayımladı. Muhalefet buna anayasa ihlali diyor ve seçmenini boykota çağırıyor. Orduevlerinin ışıkları yanıyor.';
};
/* Halk oylaması */
T.rejSandik = function (Q) {
  var R = Q.rej, S = T.REJ[R.k], h = T.rejHalk(Q, R.k), evet = clamp(h + (T.tohum('halk' + Q.tur + Q.enf + Math.round(h * 10)) - .5) * 4 - (R.gecti === 2 ? 1.5 : 0), 3, 97), g = T.rejGrup(Q, R.k);
  evet = Math.round(evet * 10) / 10; if (evet === 50) evet = 50.1;
  Q.rejS = { k: R.k, evet: evet, v: evet > 50 ? 1 : 0, il: T.rejIl(Q, g, evet), yol: R.gecti };
  T.log(Q, 'Halk oylaması, ' + S.ad.toLocaleLowerCase('tr') + ': yüzde ' + say(evet) + ' evet', 0);
  if (Q.rejS.v) T.rejKur(Q, R, evet);
  else { Q.rej = null; Q.f.b_rej = Q.tur + 9; Q.f.rejHayir = 1; T.e(Q, 'itibar-9 birlik-7 oy-2.5 kutup+2 ordu-5' + (Q.iktidar && Q.huk.o.length > 1 ? ' ortak-14' : '')); Q.rejB = 'Sandıktan hayır çıktı'; Q.rejY = 'Halk, yüzde ' + say(100 - evet) + ' ile eski düzende kalmayı seçti. Sonucu kabul ettiğinizi açıkladınız. Muhalefet istifanızı istiyor, partide herkes birbirine bakıyor.'; }
  Q.fark = 0;
};
T.rejIl = function (Q, g, evet) {
  var B = {}, say_ = {}, d = {}, w = {}, kay = 0, n, no; T.BOLGE.forEach(function (b) { B[b.id] = b; say_[b.id] = 0; });
  var L = T.IL.filter(function (i) { return T.ilVar(Q, i.no); }); L.forEach(function (i) { say_[i.b]++; });
  L.forEach(function (i) { var b = B[i.b], s = 0, t = 0; T.G.forEach(function (x) { var a = T.GRUP[x].pay * b.k[x]; s += a * g[x]; t += a; }); var p = clamp(s / t, 2, 98) / 100; d[i.no] = Math.log(p / (1 - p)) + (T.tohum('ref' + i.no) - .5) * .7; w[i.no] = b.mv / say_[i.b]; });
  for (n = 0; n < 40; n++) { var o = 0, tw = 0; for (no in d) { o += w[no] / (1 + Math.exp(-d[no] - kay)); tw += w[no]; } kay += (evet / 100 - o / tw) * 4; }
  var r = {}; for (no in d) r[no] = Math.round(100 / (1 + Math.exp(-d[no] - kay))); return r;
};
/* Yeni düzen kurulur */
T.rejKur = function (Q, R, evet) {
  var S = T.REJ[R.k], g = T.rejGrup(Q, R.k); Q.rej = null; Q.rejim = { k: R.k, yil: Q.yil, ay: Q.ay, tur: Q.tur, evet: evet, ek: R.ek, dis: 0 }; Q.huk.tarih = 0; Q.f['rej_' + R.k] = 1;
  T.G.forEach(function (x) { Q.d[Q.p][x] += clamp((g[x] - 50) / 220, -.12, .12); });
  T.e(Q, 'itibar+6 birlik+4 oy+1.5 ' + { sosyalizm: 'emek+18 isci+4 *isveren-22 *abd-14 *rusya+6 enf+7 buy-1.5 ordu+4 ab-6', komunizm: 'emek+20 dem-18 kutup+8 *isveren-40 *abd-30 *rusya+16 enf+5 buy-2.5 ordu+7 ab-22', monarsi: 'kutup+6 dem-3 *arap+10 *abd+3 ordu+5 memur-3 alevi-4 kir+3 esnaf+2' }[R.k]); Q.fark = 0;
  T.log(Q, 'Yeni düzen kuruldu: ' + S.ulke, 0);
  Q.rejB = 'Evet: ' + S.ulke; Q.rejY = { sosyalizm: 'Sonuç gece yarısından sonra belli oldu. Fabrika düdükleri aynı anda çaldı, borsa o gün açılmadı. Yeni anayasa bankaları, madenleri ve büyük sanayiyi kamuya devrediyor. Seçimler ve öteki partiler yerinde duruyor.', komunizm: 'Kırmızı bayraklar sabaha kadar sallandı, bazı evlerin perdeleri hiç açılmadı. Yeni anayasa ekonomiyi plana, ülkeyi tek partiye bağlıyor. Seçimler sürecek, ama artık yalnızca izin verilen adaylar arasında.', monarsi: 'Top atışları İstanbul\'da da Ankara\'da da duyuldu. Bir şehir kutladı, öteki sustu. Yeni anayasaya göre hükümdar temsil eder, hükümeti yine sandık belirler. Taç için bütün partilerin uzlaştığı, siyasete hiç karışmamış biri seçildi.' }[R.k];
};
T.rejBirak = function (Q) { var S = T.REJ[Q.rej.k]; Q.rej = null; Q.f.b_rej = Q.tur + 6; T.e(Q, 'ordu-5 kutup-4 itibar-4 birlik-2' + (Q.iktidar && Q.huk.o.length > 1 ? ' ortak+5' : ''), 1); T.log(Q, 'Sistem projesinden vazgeçildi: ' + S.ad, 0); };
/* Eski düzene kendi isteğinizle dönmek */
T.rejDon = function (Q, zorla) {
  var S = T.REJ[Q.rejim.k]; T.log(Q, 'Eski anayasaya dönüldü, ' + S.ulke + ' sona erdi', 0); Q.f.rejDondu = Q.yil; Q.rejEski = { k: Q.rejim.k, yil: Q.rejim.yil, son: Q.yil }; Q.rejim = null; Q.f.b_rej = Q.tur + 12;
  T.e(Q, zorla ? 'itibar-4 oy-1 kutup-4 dem+8 ordu-6' : 'itibar-7 birlik-6 kutup-6 dem+12 ordu-8 oy-1'); Q.fark = 0;
  Q.rejB = 'Eski anayasa geri geldi'; Q.rejY = 'Tabelalar bir gecede söküldü, mühürler depodan çıkarıldı. Destekçileriniz kırgın, karşı çıkanlar şaşkın. Devlet dairelerinde iki düzenin formları bir süre yan yana duracak.';
};
T.fn.rejdon = function (Q) { if (Q.rejim) { var E = Q.etki; T.rejDon(Q, 1); Q.etki = (E || []).concat(Q.etki); } };
T.fn.rejhalk = function (Q, n) { if (Q.rej) Q.rej.ek = clamp(Q.rej.ek + +n, -10, 45); else if (Q.rejim) Q.rejim.ek = clamp(Q.rejim.ek + +n, -20, 45); Q.etki.push(['Sisteme halk desteği', +n, 0]); };
T.fn.rejmec = function (Q, n) { if (Q.rej) { Q.rej.m = clamp(Q.rej.m + +n, 0, 45); Q.etki.push(['Meclis\'te evet', +n, 0]); } };
/* Her tur: proje ülkeyi gerer, yeni düzen göstergeleri kendi yönüne çeker */
T.rejTur = function (Q) {
  var R = Q.rej, k; if (!R && !Q.rejim) return;
  if (R) {
    if (!Q.iktidar && !R.gecti) { Q.rej = null; Q.f.b_rej = Q.tur + 3; T.log(Q, 'Hükümetten çıkınca sistem projesi rafa kalktı', 0); return; }
    R.ek *= .95; R.m *= .96; T.e(Q, 'ordu+' + (T.REJ[R.k].gerilim + (T.rejHalk(Q, R.k) > 50 ? 0 : .5)).toFixed(1) + ' kutup+1.2 oy-.15' + (Q.iktidar && Q.huk.o.length > 1 ? ' ortak-' + (R.k === 'komunizm' ? 3.5 : 2) : ''), 1); return;
  }
  R = Q.rejim; k = R.k; var yas = Q.tur - R.tur, ilk = yas < 7; R.ek *= .985; R.dis = Q.iktidar ? 0 : R.dis + 1;
  T.e(Q, { sosyalizm: 'emek+1.4 *isveren-1.2 *abd-.6 enf+.9 buy-.12 isci+.35 esnaf-.2' + (ilk ? ' ordu+1' : ''), komunizm: 'emek+1.4 dem-2.4 *isveren-2 *abd-1.4 *rusya+.6 kutup+.8 enf+.4 buy-.25 ordu+' + (ilk ? 1.9 : .9) + ' itibar-.5', monarsi: 'kutup+.7 dem-.4 *arap+.5 memur-.2 kir+.2 itibar+.3' + (ilk ? ' ordu+.8' : '') }[k], 1);
};
/* Komünizmde rakipler yalnızca izin verilen listelerle yarışır. */
T.rejBaski = function (Q) { return Q.rejim && Q.rejim.k === 'komunizm' && Q.iktidar ? 1.25 : 0; };
T.devletBas = function (Q) { return !Q.rejim || Q.rejim.k === 'sosyalizm' ? 'Cumhurbaşkanı' : Q.rejim.k === 'monarsi' ? 'Hükümdar' : 'Devlet Konseyi'; };
T.ulkeAd = function (Q) { return Q.rejim ? T.REJ[Q.rejim.k].ulke : 'Türkiye Cumhuriyeti'; };
/* Çankaya'yı bir kişi olarak anlatan gerçek olaylar, o makam kalmadıysa gelmez. */
T.rejEngel = function (Q, id) { return !!Q.rejim && Q.rejim.k !== 'sosyalizm' && (/^(cumhur89|ozalolum)$/.test(id) || (Q.rejim.k === 'komunizm' && id === 'gumruk')); };

/* ---------- Günümüz ekranı ---------- */
T.rejKalir = function (Q) { // kurduğunuz düzen bugüne ulaştı mı?
  if (!Q.rejim || Q.sonTur === 'darbe') return false; var h = T.rejHalk(Q, Q.rejim.k);
  return Q.rejim.k === 'komunizm' ? h >= 34 && Q.ordu < 68 && Q.iktidar === 1 : h >= 45 - (Q.iktidar ? 3 : 0);
};
T.REJBUGUN = {
  sosyalizm: { g: { emek: 16, eko: -5, egitim: 8, sehir: 6, ab: -8, kadin: 6 }, bas: ['Sosyalist Türkiye', 'Büyük fabrikaların kapısında devletin değil, çalışanların seçtiği kurulların adı yazıyor.'], m: 'Bankalar kamunun, bakkal bakkalın. Hükümetler sandıkla değişiyor, ama hiçbiri fabrika kurullarını kaldırmaya cesaret edemiyor. Vitrinler sade, kreşler dolu, sermaye hâlâ temkinli.' },
  komunizm: { g: { emek: 12, eko: -12, egitim: 12, kadin: 8, dem: -26, basin: -30, ab: -28, bir: -6 }, bas: ['Halk Cumhuriyeti\'nin otuz yılı', 'Herkesin işi ve evi var. Herkesin söyleyemediği bir cümlesi de var.'], m: 'Kira pusulada üç satır, işsizlik istatistiklerde yok. Gazetelerin hepsi aynı manşetle çıkıyor. Sınır kapılarında uzun, dükkânlarda ondan da uzun kuyruklar var.' },
  monarsi: { g: { bir: -7, dem: -5, eko: 3, ab: 3, kadin: -4 }, bas: ['Taçlı bir demokrasi', 'Başbakanı halk seçiyor, tören alayını herkes izliyor. Cumhuriyetçiler her ekimde yürüyor.'], m: 'Hükümdar yılda iki kez konuşuyor ve iki konuşmada da yeni bir şey söylemiyor. Hükümetler bundan memnun. Cumhuriyet isteyenler otuz yıldır yarıya çok yakın, ama hiç aynı partide birleşmediler.' }
};
T.rejYasa = 'Türkiye bir cumhuriyet. 1982 Anayasası\'nın 4. maddesine göre bu hüküm değiştirilemez, değiştirilmesi teklif bile edilemez. Yönetim sistemi 2017 referandumuyla parlamenter düzenden cumhurbaşkanlığı sistemine geçti.';
root.T = T; if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
