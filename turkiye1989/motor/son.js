/* Partinin sonu ve "Günümüz Türkiye" ekranının hesabı. */
(function (root) {
var T = root.T || require('./sim.js');
var c = T.clamp;
T.SONLAR = {
  shp: { iktidar: ['Birleşik sol iktidarda', 'On yıl önce belediye kazanan parti, on yıl sonra ülkeyi yönetiyor. Yolda yarım kalan çok söz var, ama bölünme kaderiniz olmadı.'],
    ortak: ['Hükümette, ama tek başına değil', 'Barajı rahat geçtiniz ve yeni dönemin kilit partilerinden birisiniz. Solun bütünü değil, ama vazgeçilmez parçası oldunuz.'],
    mec: ['Meclis\'tesiniz', 'Tarihin size yazdığı son bu değildi. Küçüldünüz ama silinmediniz. Yeni bir kuşak bu sıralarda yetişecek.'],
    dis: ['Barajın altında', 'Cumhuriyeti kuran partinin mirası ilk kez Meclis dışında. Genel Merkez\'in ışıkları o gece erken söndü.'] },
  dsp: { iktidar: ['Güvercin Başbakanlık\'ta', 'Bir apartman katından başbakanlığa on yılda yürüdünüz. Şimdi herkes aynı soruyu soruyor: Lider yorulunca parti ne olacak?'],
    ortak: ['Kilit parti', 'Kimse sizsiz hükümet kuramıyor. Temiz kalmanın yavaş ama gerçek bir getirisi oldu.'],
    mec: ['Küçük, temiz, inatçı', 'Meclis\'te bir grubunuz var. Daktilo hâlâ çalışıyor.'], dis: ['Güvercin konacak dal bulamadı', 'Efsane bir isim, barajı tek başına aşmaya yetmedi.'] },
  dyp: { iktidar: ['Kırat koşuyor', 'Krizden, kasetlerden ve Çankaya\'ya giden liderden sonra hâlâ iktidardasınız. Merkez sağın sahibi sizsiniz.'],
    ortak: ['Pazarlığın ustası', 'Birinci değilsiniz, ama her hükümetin kapısında sizin gölgeniz var.'], mec: ['Eriyen merkez', 'Köy kahvelerinde resminiz hâlâ asılı. Yanına başka resimler de asıldı.'], dis: ['Yolun sonu', 'Demirkırat\'ın torunları Meclis dışında kaldı.'] },
  rp: { iktidar: ['Mahalleden Ankara\'ya, kalıcı olarak', 'Kapatma davalarına ve brifinglere rağmen sandıktan birinci çıktınız. Bundan sonra soru nasıl geldiğiniz değil, nasıl yöneteceğiniz.'],
    ortak: ['Sistemin içinde bir yer', 'Kimse sizi yok sayamıyor. Siz de kimseyi yok saymamayı öğrendiniz.'], mec: ['Bekleyen parti', 'Grubunuz duruyor, gençleriniz sabırsız. Yakında yeni bir parti konuşulacak.'], dis: ['Kapatılan kapı', 'Örgüt duruyor, parti durmuyor.'] },
  anap: { iktidar: ['Arı kovanı doldu', 'Özal\'dan sonra da iktidar olabileceğinizi gösterdiniz.'],
    ortak: ['Merkezin menteşesi', 'Hükümetler sizin üzerinizden dönüyor. Menteşeler gıcırdar, ama kapıyı da onlar taşır.'], mec: ['Eski iktidar partisi', 'Bir zamanlar ülkeyi değiştiren parti, şimdi komisyonlarda.'], dis: ['Seksenlerin sonu', 'Bir dönemi açan parti, o dönemle birlikte kapandı.'] },
  hep: { iktidar: ['Meclis\'te kendi adıyla', 'Barajı aştınız. Kürt siyaseti ilk kez kendi tabelasıyla, kendi grubuyla kürsüde.'],
    ortak: ['Meclis\'te kendi adıyla', 'Barajı aştınız. Kürt siyaseti ilk kez kendi tabelasıyla, kendi grubuyla kürsüde.'], mec: ['Meclis\'te kendi adıyla', 'Barajı aştınız. Kürt siyaseti ilk kez kendi tabelasıyla, kendi grubuyla kürsüde.'],
    dis: ['Barajın öbür yanında, belediyede', 'Meclis kapısı kapalı, ama bölgede belediyeler sizin. Parti kapatıldıkça yenisi kuruldu, siyaset sürdü.'] }
};
T.acilis = function (Q) { var H = T.HIK[Q.hid]; Q.acilis_ad = H.ad; Q.acilis_1 = H.acilis[0]; Q.acilis_2 = H.acilis[1]; Q.acilis_3 = H.acilis[2]; };
T.bitis = function (Q, tur) {
  Q.bitti = 1; Q.sonTur = tur || 'secim';
  var s = Q.son, mv = s && s.mv ? s.mv[Q.p] : 0, S = T.SONLAR[Q.p], k = !mv ? 'dis' : s.benimSira === 1 ? 'iktidar' : (mv >= 75 && s.benimSira <= 4) ? 'ortak' : 'mec';
  if (tur === 'kurultay') { Q.sonAd = 'Koltuğu kaybettin'; Q.sonMetin = 'Kanatlar birleşti, ama size karşı. Olağanüstü kurultayda alkışlar başka birine gitti. Parti yoluna sizsiz devam ediyor.'; k = 'dis'; }
  else if (tur === 'darbe') { Q.sonAd = 'Radyoda marş çalıyor'; Q.sonMetin = 'Sabahın dördünde kapı çalındı. Partiler kapatıldı, Meclis dağıtıldı. Cumhuriyet dördüncü kez aynı sabaha uyandı.'; k = 'dis'; Q.dem = Math.min(Q.dem, 10); }
  else { Q.sonAd = S[k][0]; Q.sonMetin = S[k][1]; }
  Q.sonK = k; Q.yakin = Q.kararN ? Math.round(Q.tarihN / Q.kararN * 100) : 0;
};
var sec = function (x, a) { return a[x < 38 ? 0 : x < 62 ? 1 : 2]; };
T.gunumuz = function (Q) {
  var darbe = Q.sonTur === 'darbe', guc = { iktidar: 1, ortak: .6, mec: .3, dis: 0 }[Q.sonK];
  var yon = { shp: { emek: 14, ab: 8, dem: 8, kutup: -4 }, dsp: { emek: 8, dem: 4, ab: 2 }, dyp: { emek: -4, kir: 6 }, rp: { kutup: 6, ab: -4, emek: 2 }, anap: { ab: 8, emek: -8 }, hep: { baris: 14, dem: 6 } }[Q.p];
  var g = function (k) { return c(Q[k] + (yon[k] || 0) * guc, 0, 100); };
  var dem = c(g('dem') * 1.05 - Math.max(0, Q.ordu - 50) * .35 - Math.max(0, g('kutup') - 55) * .3 + (Q.itibar - 50) * .12, 0, 100);
  var eko = c(48 - Q.enfd * 1.1 + Q.buyd * 6 + (Q.itibar - 50) * .35 + (dem - 45) * .3, 0, 100);
  var emek = c(g('emek') * .85 + (dem - 40) * .25, 0, 100), baris = c(g('baris') * .9 + (dem - 40) * .4, 0, 100);
  var bir = c(100 - g('kutup') * 1.1 + (dem - 40) * .3, 0, 100), ab = c(g('ab') * .75 + (dem - 40) * .5 + (eko - 45) * .2, 0, 100);
  var toplam = (dem * 1.4 + eko + emek + baris + bir + ab) / 6.4, ad = T.ad(Q, Q.p);
  var G = [
    { ad: 'Demokrasi ve yargı', p: dem, m: sec(dem, ['Kararlar az kişinin olduğu odalarda alınıyor. Mahkemeler iktidara bakıyor, partiler kapatma davalarıyla yaşıyor.', 'Seçimler gerçek, kurumlar yorgun. Mahkemeler bazen şaşırtıyor, iktidarlar her seferinde kızıyor.', 'Parti kapatmak zorlaştı, baraj yüzde beşe indi. İktidar değişince hâkimler değişmiyor.']),
      r: '2017 referandumuyla cumhurbaşkanlığı hükümet sistemine geçildi. Seçim barajı 2022\'de yüzde 7\'ye indi.' },
    { ad: 'Ekonomi', p: eko, m: sec(eko, ['Enflasyon ailenin bir ferdi gibi. Gençler maaşlarını aldıkları gün döviz bürosuna uğruyor.', 'Büyüme var, güven eksik. On yılda bir gelen kriz, takvime yazılmış gibi.', 'Doksanların enflasyonu ders kitabında kaldı. Sanayi ihracatı ve üniversiteler birlikte büyüyor.']),
      r: 'Yıllık ortalama enflasyon 2022\'de yüzde 72, 2024\'te yüzde 60 dolayındaydı.' },
    { ad: 'Emek ve sosyal devlet', p: emek, m: sec(emek, ['Sendika tabelası çok, sözleşme az. Asgari ücret, ortalama ücretin adı oldu.', 'Kreş bulmak zor, hastane bulmak kolay. Sendikalar büyük şehirlerde yeniden güçleniyor.', 'Her üç çalışandan biri sendikalı. Mahalle kreşi, doksanlarda bir düğün salonunun altında başlayan bir fikirdi.']),
      r: 'Resmî sendikalaşma oranı son yıllarda yüzde 15 dolayında. Toplu sözleşmeden yararlananların payı daha düşük.' },
    { ad: 'Kürt meselesi', p: baris, m: sec(baris, ['Çatışma biçim değiştirdi, bitmedi. Belediye başkanları seçiliyor, yerlerine başkaları atanıyor.', 'Silahlar uzun süredir seyrek. Dil dersleri seçmeli, yaralar zorunlu.', 'Barış, iki kuşak önce imzalanmış bir metin gibi anlatılıyor. Diyarbakır\'da tabelalar iki dilli, kimse dönüp bakmıyor.']),
      r: '2013-2015 çözüm süreci çöktü. PKK 12 Mayıs 2025\'te kendini feshetme kararını açıkladı.' },
    { ad: 'Bir arada yaşamak', p: bir, m: sec(bir, ['İki ayrı ülke aynı apartmanda oturuyor. Asansörde selamlaşmıyorlar.', 'Başörtüsü ve kısa etek aynı amfide. Kavga televizyonda, hayat sokakta.', 'Cemevi, cami ve meyhane aynı sokağın üç adresi. Sivas\'taki otel yıllardır bir utanç müzesi.']),
      r: 'Araştırmalar Türkiye\'yi siyasal kutuplaşmanın en yüksek olduğu ülkeler arasında gösteriyor. Madımak binası 2011\'de Bilim ve Kültür Merkezi oldu.' },
    { ad: 'Avrupa', p: ab, m: sec(ab, ['Müzakere dosyası tozlu bir rafta. Vize kuyruğu her yıl biraz daha uzun.', 'Üyelik yok, ama bağ güçlü. Gümrük Birliği yenilendi, öğrenciler gidip geliyor.', 'Üyelik oylaması iki başkentte zor geçti, ama geçti. İstanbul artık birliğin en kalabalık şehri.']),
      r: 'Adaylık 1999\'da tanındı, müzakereler 3 Ekim 2005\'te başladı. Görüşmeler 2018\'den beri fiilen durmuş durumda.' }
  ];
  G.forEach(function (x) { x.p = Math.round(x.p); });
  var bas = darbe ? ['Dördüncü darbenin ülkesi', 'Doksanlarda kesilen siyaset bir daha aynı yerden başlayamadı.']
    : toplam >= 62 ? ['Başka bir Türkiye mümkünmüş', 'Doksanlarda verilen birkaç zor karar, bugün kimsenin hatırlamadığı bir rahatlığa dönüştü.']
    : toplam >= 51 ? ['Daha sakin bir ülke', 'Mucize yok. Ama doksanların yaraları kapanmış, kavgalar masada bitiyor.']
    : toplam >= 41 ? ['Tanıdık bir ülke', 'Bazı köşeler başka, bazı manşetler aynı. Tarih sizi dinlemiş, ama her dediğinizi yapmamış.']
    : ['Doksanlar hiç bitmedi', 'Aynı krizler, aynı korkular, yeni isimler. Bugünün manşetleri otuz yıl öncesinin arşivinden çıkmış gibi.'];
  var Y = [];
  Y.push(['2001', eko < 45 ? 'Bankalar battı. Doksanlarda ertelenen fatura bir şubat sabahı geldi.' : 'Dünya sarsıldı, Türkiye tökezledi ama düşmedi. Bankacılık reformu zamanında yapılmıştı.']);
  Y.push(['2002', guc >= .6 ? ad + ' erken seçimden güçlü çıktı. ' + (Q.p === 'rp' ? 'Yenilikçi kuşak yönetimi devraldı.' : 'Meclis\'e beş parti girdi, koalisyon kültürü yerleşti.') : Q.p === 'rp' ? 'Yenilikçiler ayrılıp kendi partilerini kurdu ve iktidara yürüdü.' : 'Eski partilerin çoğu barajın altında kaldı. Seçmen doksanları toptan cezalandırdı.']);
  Y.push(['2005', ab >= 62 ? 'Avrupa Birliği ile müzakereler başladı. Bu kez iki taraf da ciddiydi.' : ab >= 38 ? 'Müzakereler başladı. Her fasıl bir pazarlığa dönüştü.' : 'Brüksel kapıyı kibarca kapattı.']);
  Y.push(['2013', baris >= 62 ? 'Silah bırakma anlaşması Meclis\'te onaylandı.' : dem >= 55 ? 'Büyük bir park eylemi, belediyenin projesini geri çekmesiyle bitti.' : 'Bir park için başlayan eylemler bütün ülkeye yayıldı.']);
  Y.push(['2023', dem >= 62 ? 'Cumhuriyet yüz yaşında. Meclis yeni, sivil ve herkesin imzaladığı bir anayasayla kutladı.' : 'Cumhuriyet yüz yaşında. Kutlamalar da ikiye bölündü.']);
  var alt = {}; T.P.forEach(function (p) { alt[p] = p === Q.p ? Q.oy[p] * (1 + guc * .35) + guc * 4 : Q.oy[p] * .82; });
  if (Q.p !== 'rp') alt.rp *= 1.5 - bir / 160; alt.dig += 6;
  var top = 0; T.P.forEach(function (p) { top += alt[p]; }); var oy = T.P.map(function (p) { return { p: p, ad: p === 'dig' ? 'Yeni partiler' : BUGUN[p] || T.ad(Q, p), v: Math.round(alt[p] / top * 100) }; }).filter(function (x) { return x.v >= 2; }).sort(function (a, b) { return b.v - a.v; });
  return { ad: bas[0], alt: bas[1], g: G, yol: Y, oy: oy, puan: Math.round(toplam), yakin: Q.yakin, sonAd: Q.sonAd };
};
var BUGUN = { shp: 'Sosyal demokratlar', chp: 'Cumhuriyetçiler', dsp: 'Demokratik sol', dyp: 'Kır merkezi', anap: 'Liberaller', rp: 'Muhafazakârlar', mhp: 'Milliyetçiler', hep: 'Kürt siyaseti ve müttefikleri' };
if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
