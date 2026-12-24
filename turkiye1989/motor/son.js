/* Partinin sonu. "Günümüz Türkiye" hesabı bugun.js içindedir. */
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
    dis: ['Barajın öbür yanında, belediyede', 'Meclis kapısı kapalı, ama bölgede belediyeler sizin. Parti kapatıldıkça yenisi kuruldu, siyaset sürdü.'] },
  yeni: { iktidar: ['Tabela ülkeyi yönetiyor', 'Bir apartman katında başlayan yol sandığın birinci sırasında bitti. Türkiye\'de yeni partilerin çoğu bir seçim yaşar, sizinki kalıcı oldu.'],
    ortak: ['Siz olmadan hükümet yok', 'Bir minibüsle başladınız, şimdi hükümet pazarlığının ortasındasınız. Eskiden sizi bekleten partiler telefonlarınıza hemen çıkıyor.'], mec: ['Kapıdan girdiniz', 'Küçük bir ekip, büyük bir salon. Yeni bir partinin Meclis\'e girmesi bile o yıllarda haberdi.'], dis: ['Güzel bir deneme', 'Baraj, yeni partilerin en eski rakibi. Tabela indi, ama rozetleri hâlâ çekmecelerde duruyor.'] }
};
/* 1999'dan sonra biten oyunlar: cb = cumhurbaşkanlığı sizde */
T.SONLAR2 = {
  cb: ['Cumhurbaşkanı sizin partinizden', 'Tek sandık, tek koltuk, bütün hesap. {P} ülkeyi yönetiyor. Sabah ilk iş, masadaki bütçe dosyasını açıyorsunuz.'],
  iktidar: ['{P} iktidarda', 'Kasetli telefonlardan akıllı telefonlara kadar geldiniz ve ülkeyi siz yönetiyorsunuz. Yıllar önce verilen sözlerin listesi hâlâ çekmecede, üstü çizilenler çoğunlukta.'],
  ortak: ['Hesaba katılan parti', '{P} hükümeti tek başına kurmuyor, ama onsuz kurulan cümleler de yarım kalıyor. Salondaki gençlerin çoğu, siz başladığınızda doğmamıştı.'],
  mec: ['Sıralarda bir yer', 'Dönem değişti, sistem tartışıldı, komşu partilerin tabelası indi. {P} hâlâ Meclis\'te. Küçük bir grup, uzun bir hafıza.'],
  dis: ['Kapının dışında, yolun içinde', '{P} bugün Meclis\'te değil. Genel merkezde eski afişler rulo hâlinde duruyor. Biri mutlaka çıkıp "bir daha deneyelim" diyecek.']
};
T.acilis = function (Q) { var H = T.HIK[Q.hid]; Q.acilis_ad = H.ad; for (var i = 0; i < 3; i++) Q['acilis_' + (i + 1)] = T.kurucuYazi(Q, H.acilis[i]); };
T.bitis = function (Q, tur) {
  Q.bitti = 1; Q.sonTur = tur || 'secim';
  var s = Q.son, mv = s && s.mv ? s.mv[Q.p] : 0, S = T.SONLAR[Q.p], k = !mv ? 'dis' : s.benimSira === 1 ? 'iktidar' : (mv >= 75 && s.benimSira <= 4) ? 'ortak' : 'mec';
  if (tur === 'kurultay') { Q.sonAd = 'Koltuk başkasının'; Q.sonMetin = 'Kurultayda alkışlar başka birine gitti, siz de siyaseti bıraktınız. Parti yoluna sizsiz devam ediyor.'; k = 'dis'; }
  else if (tur === 'darbe') { Q.sonAd = 'Radyoda marş çalıyor'; Q.sonMetin = 'Sabahın dördünde kapı çalındı. Partiler kapatıldı, Meclis dağıtıldı. Cumhuriyet dördüncü kez aynı sabaha uyandı.'; k = 'dis'; Q.dem = Math.min(Q.dem, 10); }
  else {
    if (Q.devam || tur === 'erken') k = Q.basbakan ? 'iktidar' : Q.iktidar || (Q.mv[Q.p] || 0) >= Q.mvTop * .14 ? 'ortak' : (Q.mv[Q.p] || 0) > 0 ? 'mec' : 'dis'; // son seçime değil bugünkü konuma bakılır
    if (Q.devam) { var x = T.SONLAR2[Q.basbakan && Q.sis ? 'cb' : k]; Q.sonAd = x[0].replace('{P}', T.ad(Q, Q.p)); Q.sonMetin = x[1].replace('{P}', T.ad(Q, Q.p)); }
    else if (tur === 'erken') { Q.sonAd = 'Burada bıraktınız'; Q.sonMetin = T.AY[Q.ay] + ' ' + Q.yil + '. Çantanızı alıp genel merkezden çıktınız. ' + { iktidar: 'Arkanızda yönettiğiniz bir ülke, önünüzde boş bir takvim var.', ortak: 'Partiniz ' + (Q.iktidar ? 'hükümette' : 'Meclis\'te güçlü bir grupla duruyor') + ', yolun gerisini başkaları yürüyecek.', mec: 'Partinizin Meclis\'te birkaç sırası var, yolun gerisini başkaları yürüyecek.', dis: 'Partiniz Meclis\'te değil, ama tabelası yerinde.' }[k]; }
    else { Q.sonAd = S[k][0]; Q.sonMetin = S[k][1]; }
  }
  Q.sonK = k; Q.yakin = Q.kararN ? Math.round(Q.tarihN / Q.kararN * 100) : 0;
};
if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
