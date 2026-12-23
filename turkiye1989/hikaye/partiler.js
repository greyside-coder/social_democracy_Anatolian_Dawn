/* Oynanabilir partiler ve tarihsel hikâyeleri. */
(function (root) {
var T = root.T || require('../motor/sim.js');
T.KIM = {
  shp: { ad: 'SHP / CHP', uzun: 'Sosyaldemokrat Halkçı Parti', lid: 'Erdal İnönü', oy: '28,7', zorluk: 'Orta', renk: '#d6212f',
    dert: 'Birinci partisiniz ama üç parçaya bölünmek üzeresiniz.', hedef: 'Solu bir arada tut, barajın altına düşme.',
    kanat: [['İnönücüler', 30, 60], ['Baykalcılar', 27, 38], ['Sol kanat', 18, 48], ['Kürt milletvekilleri', 10, 45], ['Belediyeciler', 15, 62]] },
  dsp: { ad: 'DSP', uzun: 'Demokratik Sol Parti', lid: 'Bülent Ecevit', oy: '9,0', zorluk: 'Zor', renk: '#1f7fc4',
    dert: 'Efsane bir lideriniz var, partiniz yok gibi.', hedef: 'Barajdan iktidara yürü.',
    kanat: [['Ecevit çevresi', 45, 72], ['Eski CHP\'liler', 20, 42], ['Sendikacılar', 17, 50], ['Genç örgüt', 18, 45]] },
  dyp: { ad: 'DYP', uzun: 'Doğru Yol Partisi', lid: 'Süleyman Demirel', oy: '25,1', zorluk: 'Orta', renk: '#24408e',
    dert: 'Altı kere giden Baba yedinciye hazırlanıyor.', hedef: 'İktidara gel, krizde ayakta kal.',
    kanat: [['Demirelciler', 38, 66], ['Liberaller', 18, 45], ['Çiftçi tabanı', 26, 55], ['Yerel ağır toplar', 18, 50]] },
  rp: { ad: 'RP', uzun: 'Refah Partisi', lid: 'Necmettin Erbakan', oy: '9,8', zorluk: 'Zor', renk: '#1c7a4a',
    dert: 'Mahallede güçlüsünüz, Ankara sizden korkuyor.', hedef: 'Belediyeden hükümete çık, kapatılmadan kal.',
    kanat: [['Millî Görüş ağabeyleri', 38, 66], ['Yenilikçi gençler', 22, 46], ['Mahalle örgütü', 25, 62], ['Anadolu sermayesi', 15, 52]] },
  anap: { ad: 'ANAP', uzun: 'Anavatan Partisi', lid: 'Turgut Özal', oy: '21,8', zorluk: 'Orta', renk: '#9c6c00',
    dert: 'İktidardasınız ama sandık size sırtını döndü.', hedef: 'Özal\'sız da merkez sağın partisi kal.',
    kanat: [['Liberaller', 30, 52], ['Muhafazakârlar', 28, 48], ['Milliyetçiler', 17, 46], ['Özal çevresi', 25, 62]] },
  hep: { ad: 'HEP / DEP / HADEP', uzun: 'Halkın Emek Partisi', lid: 'Fehmi Işıklar', oy: 'yeni', zorluk: 'Çok zor', renk: '#a83c86',
    dert: 'Partiniz her an kapatılabilir.', hedef: 'Yasal siyasette kal, sesi Meclis\'e taşı.',
    kanat: [['Yasal siyaset savunucuları', 32, 58], ['Radikal gençler', 26, 42], ['Sosyalistler', 20, 50], ['Bölge ileri gelenleri', 22, 48]] }
};
T.SIRA = ['shp', 'dsp', 'dyp', 'rp', 'anap', 'hep'];
T.HIK = {
  shp89: { p: 'shp', bas: '1989-4', ad: 'Birinci parti', yil: '1989', alt: 'Yerel seçimi kazandınız. Asıl sınav şimdi.', bel: 6, etki: 'org+8 itibar+8',
    acilis: ['26 Mart 1989 gecesi İstanbul, Ankara ve İzmir\'in ışıkları size yandı. SHP yüzde 28,7 ile birinci parti, 39 il belediyesi sizde. Erdal İnönü\'nün odasında telefonlar susmuyor.', 'Ama Genel Merkez\'in koridorlarında başka bir hesap var. Genel Sekreter Deniz Baykal örgütü avucunda tutuyor. Kürt milletvekilleri partiden cesaret bekliyor. Bülent Ecevit ise karşı kaldırımda, elinde güvercinle duruyor.', 'Zaferin faturası gelmeden önce karar vermeniz gereken çok şey var.'] },
  shp92: { p: 'shp', bas: '1992-8', ad: 'CHP yeniden açılıyor', yil: '1992', alt: 'İktidar ortağısınız ve kendi partinizden bir parti doğuyor.', bel: 6, etki: 'birlik-10 oy-2 itibar-4 k2-15 kurt-4 ~dyp+6',
    acilis: ['On aydır iktidardasınız. İnönü başbakan yardımcısı, Demirel başbakan. Şeffaf karakol sözü verdiniz, karakollar hâlâ karanlık.', 'Kapatılmış partilerin açılmasına izin çıktı. Baykal ve arkadaşları 9 Eylül için salon tuttu. CHP adı onların elinde mi kalacak, sizin mi olacak?', 'Üç kurultay kazandınız. Dördüncü rakibiniz artık başka bir partinin genel başkanı olacak.'] },
  shp95: { p: 'shp', bas: '1995-2', ad: 'Birleşmeden sonra', yil: '1995', alt: 'Tabelada CHP yazıyor. Baraj kapıda.', bel: 2, etki: 'birlik-4 kasa-1',
    acilis: ['18 Şubat 1995. SHP tarihe karıştı, iki parti CHP çatısı altında birleşti. Kürsüde geçici genel başkan Hikmet Çetin var, salonda birbirine selam vermeyen iki örgüt.', 'Hükümettesiniz. Kriz faturasının altında sizin de imzanız var. Büyükşehirler gitti, yolsuzluk dosyaları kaldı.', 'Bu kez kazanmak değil, silinmemek için oynuyorsunuz.'] },
  dsp89: { p: 'dsp', bas: '1989-4', ad: 'Ecevit geri dönüyor', yil: '1989', alt: 'Yüzde dokuz, bir daktilo ve bir efsane.', etki: 'org-22 kasa-2 itibar+14',
    acilis: ['Bülent Ecevit ocak ayında yeniden genel başkan oldu. Partinin genel merkezi bir apartman katı, daktilonun başında Rahşan Ecevit var.', 'Yerel seçimde yüzde 9 aldınız. Barajın bir puan altındasınız. SHP\'liler sizi solu bölmekle suçluyor. Siz, onların CHP\'nin hatalarını miras aldığını düşünüyorsunuz.', 'Kimse sizi ciddiye almıyor. Bu, işinize gelebilir.'] },
  dsp95: { p: 'dsp', bas: '1995-6', ad: 'Solun büyüğü', yil: '1995', alt: 'SHP bitti, CHP sallanıyor. Sıra sizde.', etki: 'org-12 itibar+16 oy+1',
    acilis: ['SHP ile CHP birleşti ama iki yarım bir bütün etmedi. Anketlerde ilk kez soldaki en büyük parti sizsiniz.', 'Ecevit yolsuzluk dosyalarının hiçbirinde yok. Temiz kalmanın bedeli yalnızlıktı, şimdi ödülü olabilir.', 'Hükümet çatırdıyor, erken seçim konuşuluyor. Örgütünüz hâlâ bir avuç insandan ibaret.'] },
  dsp97: { p: 'dsp', bas: '1997-4', ad: 'Koalisyon ortağı', yil: '1997', alt: 'Refahyol sallanıyor. Telefon size gelecek.', etki: 'org-6 itibar+18',
    acilis: ['28 Şubat\'ın üzerinden iki ay geçti. Başbakan Erbakan kararları imzaladı ama kimse hükümetin yaza çıkacağına inanmıyor.', '76 milletvekiliniz var. Kurulacak her formülün içinde adınız geçiyor.', 'Ecevit on sekiz yıldır hükümette değil. Bu kez oraya nasıl gireceğiniz, nasıl çıkacağınızı belirleyecek.'] },
  dyp89: { p: 'dyp', bas: '1989-4', ad: 'Baba muhalefette', yil: '1989', alt: 'Yasaklı yıllar bitti. Demirel iktidar istiyor.', etki: 'org+10',
    acilis: ['Süleyman Demirel iki darbeyle gitti, yasağı halk oyuyla kalktı, şimdi kapı kapı dolaşıyor. Yerel seçimde yüzde 25 ile ikinci oldunuz.', 'ANAP çöküyor. Ama onun seçmeni size mi gelecek, evde mi kalacak, yoksa Refah\'a mı kayacak?', 'Köylü taban fiyat, emekli aylık, memur zam istiyor. Hepsine evet demek kolay. Sonra ödemek gerekecek.'] },
  dyp91: { p: 'dyp', bas: '1991-12', ad: 'SHP ile iktidar', yil: '1991', alt: 'Birinci partisiniz. Beş yüz günde ne değişecek?', etki: 'org+8 kasa+2 itibar+4 ~shp+10',
    acilis: ['Kasımda hükümeti kurdunuz: DYP ile SHP, sağ ile sol, yıllar sonra aynı masada. Demirel yedinci kez başbakan.', 'İlk 500 gün için uzun bir liste verdiniz. Demokrasi, iki anahtar, şeffaf karakol, düşen enflasyon.', 'Çankaya\'da ise Turgut Özal oturuyor ve imzalamamayı seviyor.'] },
  dyp93: { p: 'dyp', bas: '1993-6', ad: 'Baba Çankaya\'da', yil: '1993', alt: 'Demirel gitti. Koltuk boş, kriz yolda.', etki: 'birlik-8 kasa+1',
    acilis: ['Demirel cumhurbaşkanı oldu. Partinin tabelası duruyor, içindeki adam gitti.', 'Kongrede üç aday var ve Türkiye ilk kez bir kadın başbakan ihtimalini konuşuyor.', 'Bütçe açığı büyüyor, güneydoğuda ateşkes bitti, ortağınız SHP kendi derdinde. Yeni genel başkanı seçerken bunların hepsini de seçmiş olacaksınız.'] },
  rp89: { p: 'rp', bas: '1989-4', ad: 'Mahalle örgütü', yil: '1989', alt: 'Kapı kapı, çay çay iktidara.', etki: 'org+22 kasa-1 ordu+4',
    acilis: ['Yüzde 9,8. Barajın hemen altı. Ankara\'da gazeteler sizi son sayfada veriyor.', 'Ama Konya sizde, Şanlıurfa sizde ve İstanbul\'un gecekondularında her sokağın bir sorumlusu var. Kadınlar ev ev dolaşıyor, düğüne de cenazeye de geliyorlar.', 'Erbakan "ağır sanayi" anlatıyor, gençler "kanalizasyon" diyor. İkisi de haklı olabilir.'] },
  rp94: { p: 'rp', bas: '1994-4', ad: 'İstanbul ve Ankara sizde', yil: '1994', alt: 'Belediyeleri aldınız. Şimdi herkes bakıyor.', bel: 6, etki: 'org+26 kasa+2 ordu+8 gece+3',
    acilis: ['27 Mart gecesi sonuçlar geldikçe stüdyolarda yüzler değişti. İstanbul\'da Recep Tayyip Erdoğan, Ankara\'da Melih Gökçek. İki büyük şehir Refah\'ta.', 'Çöp, su, hava kirliliği. İdeoloji bekler, bunlar beklemez. İlk yıl nasıl geçerse genel seçim de öyle geçecek.', 'Ve bir hafta sonra ekonomi çöktü. İktidarda siz yoktunuz.'] },
  rp96: { p: 'rp', bas: '1996-6', ad: 'Başbakan Erbakan', yil: '1996', alt: 'Birinci partisiniz. Kapıda başbakanlık, arkasında tanklar.', bel: 6, etki: 'org+24 kasa+2 ordu+14 kutup+8',
    acilis: ['Anayol üç ay dayandı. Meclis\'in birinci partisi sizsiniz ve kimse sizsiz hükümet kuramıyor.', 'Tansu Çiller seçimde sizi durdurmak için oy istemişti. Şimdi hakkındaki soruşturma önergeleri için masaya oturmaya hazır.', 'Cumhuriyet tarihinde ilk kez Millî Görüş\'ten bir başbakan çıkabilir. Genelkurmay da bunu not ediyor.'] },
  anap89: { p: 'anap', bas: '1989-4', ad: 'Sandıkta yenilgi', yil: '1989', alt: 'İktidar sizde, halk değil.', etki: 'org+4 kasa+3 itibar-10',
    acilis: ['1987\'de 292 milletvekili çıkardınız. Mart 1989\'da üçüncü parti oldunuz. İstanbul\'da Dalan bile kazanamadı.', 'Turgut Özal\'ın gözü Çankaya\'da. Oraya çıkarsa parti kime kalacak? Hanedan tartışması, hayalî ihracat dosyaları, yüzde altmış üç enflasyon.', 'Arka sıralarda genç bir bakan, Mesut Yılmaz, defterine isim yazıyor.'] },
  anap91: { p: 'anap', bas: '1991-12', ad: 'Muhalefete düşüş', yil: '1991', alt: 'Sekiz yıl sonra ilk kez iktidarda değilsiniz.', etki: 'org+2 birlik-6 itibar-2',
    acilis: ['Mesut Yılmaz partiyi çöküşten aldı, yüzde 24 ile ikinci yaptı. Ama hükümet Demirel\'in.', 'Çankaya\'da Özal kurduğu partiye uzaktan bakıyor ve gördüğünü beğenmiyor. Yeni bir parti kuracağı konuşuluyor.', 'Merkez sağda iki parti fazla. Hangisi eriyecek?'] },
  anap97: { p: 'anap', bas: '1997-6', ad: 'Yılmaz hükümeti', yil: '1997', alt: 'Refahyol düşüyor, görev size gelebilir.', etki: 'org+2 itibar-3 ~dsp+14 ~chp+6',
    acilis: ['Haziran 1997. Erbakan istifa etti, sırayı Çiller\'e devredeceğini sanıyor. Demirel\'in aklında başka bir isim var: Mesut Yılmaz.', 'Asker kışlada ama brifingler sürüyor. Bu koşullarda gelen iktidarın üzerinde hep bir gölge olacak.', 'Susurluk\'u aydınlatma, çeteleri temizleme ve enflasyonu düşürme sözü verdiniz. Önünüzde en çok iki yıl var.'] },
  hep90: { p: 'hep', bas: '1990-6', ad: 'HEP kuruluyor', yil: '1990', alt: 'İhraç edildiniz. Kendi partinizi kurdunuz.', etki: 'org-14 kasa-2 dem-4',
    acilis: ['Paris\'te bir Kürt konferansına gittikleri için SHP\'den atılan yedi milletvekili, onlarla dayanışmak için ayrılanlarla buluştu. 7 Haziran 1990\'da Halkın Emek Partisi kuruldu.', 'Adında emek var, salonda Kürtçe türküler. Kimine göre sol bir Türkiye partisi, kimine göre Kürtlerin ilk yasal evi.', 'Dağda savaş sürüyor, bölgede olağanüstü hal var. Siz Meclis\'te söz istiyorsunuz.'] },
  hep93: { p: 'hep', bas: '1993-4', ad: 'Ateşkes baharı', yil: '1993', alt: 'Silahlar sustu. Parti kapatılmak üzere.', etki: 'org-4 kasa-1 baris+16',
    acilis: ['Mart ayında ilan edilen ateşkes sürüyor. Ahmet Türk ve arkadaşları uzatılması için Lübnan\'a gitti. Kürt siyaseti ilk kez bir kapının aralandığını hissediyor.', 'Anayasa Mahkemesi\'nde ise HEP\'in dosyası bekliyor. Yedek bir parti hazır: Demokrasi Partisi, DEP.', 'Birkaç hafta içinde ya barış konuşulacak ya da tabutlar.'] },
  hep94: { p: 'hep', bas: '1994-6', ad: 'HADEP', yil: '1994', alt: 'Milletvekilleriniz hapiste. Yeniden başlayın.', etki: 'org-10 kasa-2 baris-12 dem-8 #dep #hadep #kapandi', 
    acilis: ['Vekillerinizi Meclis\'ten polis aldı. DEP kapatıldı. Yerel seçime girmediniz, bölgede belediyeleri Refah kazandı.', '11 Mayıs\'ta avukat Murat Bozlak ve arkadaşları Halkın Demokrasi Partisi\'ni, HADEP\'i kurdu.', 'Köyler boşaltılıyor. Diyarbakır\'a, Mersin\'e, İstanbul\'a gelen on binlerin oyu var ama adresi yok.'] },
  // {ad}, {uzun}, {lid}: oyuncunun yazdığı adlar · {kok}: kurucunun geçmişine göre cümle · {ev}: memleket · {il}: açık il örgütü · {yari}: gereken il
  yeni89: { p: 'yeni', bas: '1989-4', ad: 'Üçüncü katta bir parti', yil: '1989', alt: 'İktidar yoruldu, sahne boş. 1991\'e yetişmek için otuz ayınız var.', kongre: 6,
    acilis: ['{uzun} bu sabah kuruldu. Genel merkez Ankara\'da bir apartmanın üçüncü katı, altında düğün salonu var. {kok}', 'Yerel seçimde iktidar partisi üçüncülüğe düştü. Seçmen eskilerden sıkılmış görünüyor, ama yeniye de güvenmiyor. {ev} başta olmak üzere {il} ilde tabelanız var, gerisi harita.', 'Kanun açık: Seçime kendi adınızla girmek için altı ay öncesinden illerin yarısında örgüt kurmuş ve büyük kongrenizi yapmış olmanız gerekiyor. Sandık 1991\'de. Sonra da yüzde 10 barajı var.'] },
  yeni92: { p: 'yeni', bas: '1992-2', ad: 'Koalisyonun gölgesinde', yil: '1992', alt: 'Seçim geçti, sağ ile sol hükümette. Muhalefette yer var.', kongre: 6,
    acilis: ['Seçimin üzerinden dört ay geçti. DYP ile SHP aynı kabinede oturuyor, ikisine de kızan seçmen adres arıyor. {uzun} bu boşluğa kuruldu. {kok}', 'İlk sınavınız Mart 1994\'teki yerel seçim. Tek bir belediye bile "yönetebiliyorlar" dedirtir. {ev} bunun için iyi bir yer olabilir.', '{il} ilde örgütünüz var, seçime katılmak için illerin yarısı gerekiyor. {lid} minibüsün ön koltuğunda, haritanın yarısı kucağında.'] },
  yeni94: { p: 'yeni', bas: '1994-12', ad: 'Krizden doğan parti', yil: '1994', alt: 'Bir yılınız var. Herkes yeni bir şey istiyor, kimse ne olduğunu bilmiyor.', kongre: 2, guc: 1.5, iller: [34, 6, 35, 1, 16, 27, 42, 38, 7, 21, 41, 33, 55, 20, 26, 45, 48, 10, 31, 59, 61],
    acilis: ['Nisan\'daki kriz cüzdanları boşalttı, belediyeler el değiştirdi. Gazeteler her hafta yeni bir parti haberi veriyor. {uzun} da bu ay kuruldu. {kok}', 'Gerçekte de bu ay bir yeni parti kuruldu: Cem Boyner\'in Yeni Demokrasi Hareketi. Çok konuşuldu, bir yıl sonra yüzde 0,5 oy aldı. Konuşulmak ile oy almak arasındaki yol uzun.', 'Hızlı başladınız, {il} ilde tabelanız var. Ama erken seçim söylentisi de hızlı. İllerin yarısı ve büyük kongre için birkaç ayınız olabilir.'] }
};
T.HIKSIRA = {}; T.SIRA.forEach(function (p) { T.HIKSIRA[p] = Object.keys(T.HIK).filter(function (h) { return T.HIK[h].p === p; }); }); T.HIKSIRA.yeni = ['yeni89', 'yeni92', 'yeni94'];
if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
