/* "Günümüz Türkiye" ekranı: oyundaki göstergelerden ve tek tek kararlardan bugünün ülkesini hesaplar.
   "g" alanları gerçek bilgidir, kaynakları T.BUGUN_KAYNAK listesindedir (son kontrol: Aralık 2026). */
(function (root) {
'use strict';
var T = root.T || require('./sim.js');
var c = T.clamp, sec = function (x, a) { return a[x < 38 ? 0 : x < 62 ? 1 : 2]; };
T.BUGUN_KAYNAK = [
  ['Enflasyon, Kasım 2026 (TÜFE)', 'https://www.alomaliye.com/2026/12/03/enflasyon-rakamlari-tufe-kasim-2026/'], ['Sendikalaşma, Temmuz 2026', 'https://bianet.org/haber/17-6-milyon-isciden-15-2-milyonunun-sendika-uyeligi-yok-321962'],
  ['Basın özgürlüğü endeksi 2026', 'https://bianet.org/haber/turkey-falls-to-163rd-in-rsf-press-freedom-index-319223'], ['Kadın istatistikleri 2025', 'https://www.ekonomist.com.tr/gundem/tuik-acikladi-2025-te-kadinlarin-istihdama-katilim-orani-ne-kadar-oldu--71960'],
  ['Gençlik istatistikleri 2025', 'https://www.dunya.com/ekonomik-veriler/genc-nufusta-dusus-egilimi-genclerin-yuzde-233u-ne-egitimde-ne-istihdamda-haberi-825105'], ['Ağustos 2026 yasası', 'https://yetkinreport.com/2026/08/11/meclis-terorsuz-turkiye-yol-haritasi-yasasini-acik-fakla-kabul-etti/'],
  ['Avrupa Komisyonu 2026 raporu', 'https://tr.euronews.com/2026/11/04/ab-komisyonundan-turkiye-raporu-dogu-akdenizden-demokrasiye-one-cikan-basliklar'], ['2024 yerel seçimi', 'https://bianet.org/haber/secim-2024-chp-15-ilde-yuzde-50-yi-asti-akp-195-belediyeyi-kaybetti-293721']
];
/* Kararların bıraktığı izler: [konu, koşul(bayraklar, soy, Q), cümle, iyi mi] */
var IZ = [
  ['baris', function (f, s) { return s === 'shp' && f.rapor; }, 'Kürt raporunuz, yıllar sonra Meclis\'te kurulan bir komisyonun ilk kaynağı oldu.', 1],
  ['baris', function (f, s) { return s === 'shp' && f.ihrac; }, 'Paris\'e gidenleri ihraç ettiğiniz günün fotoğrafı, her tartışmada hâlâ önünüze konuyor.', 0],
  ['baris', function (f) { return f.hep_ittifak && f.protokol; }, 'Ortak liste için imzalanan protokol, üniversitelerde uzlaşma örneği olarak okutuluyor.', 1],
  ['baris', function (f, s) { return s === 'hep' && f.sivil; }, 'Şiddetin her türüne karşı çıktığınız çağrı, sonraki bütün görüşmelerin başlangıç cümlesi oldu.', 1],
  ['baris', function (f) { return f.baris; }, 'Özal\'ın ölümünden sonra barış umuduna sahip çıkmanız, dosyanın rafa kalkmasını önledi.', 1],
  ['dem', function (f) { return f.derin; }, 'Devletin içindeki çeteleri soran imzanız, bugünkü denetim yasasının gerekçesinde anılıyor.', 1],
  ['dem', function (f) { return f.kapanmadi; }, 'Refah davasının ret kararı, parti kapatmayı zorlaştıran içtihadın ilk sayfası.', 1],
  ['dem', function (f) { return f.kapatma || f.savunma; }, 'Parti kapatmaya karşı sözünüz, kapatma davalarını zorlaştıran değişikliğe örnek oldu.', 1],
  ['dem', function (f, s) { return s === 'dyp' && f.indirme && !f.konusan; }, 'Çankaya\'yı kavga alanına çeviren dil, sonraki kuşaklara miras kaldı.', 0],
  ['basin', function (f) { return f.konusan; }, '"Konuşan Türkiye" sözünün arkasında durmanız, basın yasasının sert maddelerini eskitti.', 1],
  ['basin', function (f) { return f.temiz || f.temiz98; }, 'Kendi dosyanızı açmanız, araştırmacı gazeteciliğin en çok anlattığı örneklerden biri.', 1],
  ['eko', function (f) { return f.kriz_buyuk; }, '1994\'te faizle inatlaşmanın faturası, iktisat kitaplarında sizin döneminizle anılıyor.', 0],
  ['eko', function (f) { return f.kriz_kucuk; }, '1993\'te acı ilacı zamanında içmeniz, 1994 krizinin adını kitaplardan küçülttü.', 1],
  ['eko', function (f) { return f.banka; }, 'Banka denetimini erken istemeniz, 2001\'de batan banka sayısını azalttı.', 1],
  ['eko', function (f) { return f.fazlasi; }, '"Beş fazlası" sözü hâlâ her seçimde başka bir partinin ağzında.', 0],
  ['emek', function (f) { return f.sendika; }, 'Bağımsız sendikalarla kurduğunuz köprü bugün üç konfederasyonun ortak masası.', 1],
  ['emek', function (f, s) { return s === 'hep' && f.blok; }, 'Sendikalarla kurduğunuz demokrasi bloku, bugünkü geniş ittifakların atası sayılıyor.', 1],
  ['kadin', function (f) { return f.kadin; }, 'Kadınlara yalnızca kapıda değil yönetimde yer açmanız, diğer partileri de kotaya zorladı.', 1],
  ['egitim', function (f) { return f.okul; }, 'Kürsüde gösterdiğiniz damsız okul bugün bir eğitim müzesi.', 1],
  ['egitim', function (f) { return f.genclik; }, 'O seçimde listeye giren gençlerden ikisi bugün bakan.', 1],
  ['bir', function (f, s) { return s === 'rp' && f.ilimli; }, '"Kimsenin hayatına karışmayız" sözünüz, iki mahalle arasındaki duvarı alçalttı.', 1],
  ['bir', function (f) { return f.durdur; }, '"Bizi onlardan kurtarın" diliyle kazanılan oylar, bugünkü kutuplaşmanın ilk taksitiydi.', 0],
  ['sehir', function (f, s) { return s === 'hep' && f.belediye; }, 'Boykot yerine sandığa gitmeniz, bölgede bir belediyecilik geleneği başlattı.', 1],
  ['sehir', function (f, s) { return s === 'shp' && f.temiz; }, 'Belediye hesaplarını noterle açma fikri, bugün bütün büyükşehirlerde kural.', 1],
  ['sehir', function (f) { return f.ortak_aday || f.istanbul_ortak; }, 'Ortak aday çıkarmak için fedakârlık yapmanız, 1994\'ten beri örnek gösteriliyor.', 1],
  ['ab', function (f) { return f.odev; }, 'Avrupa ödevini 1997\'de yapmaya başlamanız, müzakerelerde iki yıl kazandırdı.', 1],
  ['ab', function (f) { return f.aihm; }, 'Strazburg\'a taşıdığınız dosya, iç hukukta kişisel başvuru yolunun önünü açtı.', 1],
  ['ab', function (f) { return f.yenilikci; }, 'Yenilikçileri öne çıkarmanız, muhafazakâr seçmenin Avrupa\'ya bakışını değiştirdi.', 1]
];
/* Olayın gerçek tarihi, yoksa kararın verildiği tur. */
T.olayTarih = function (k) { var M = k.o && T.META && T.META[k.o], x = M && M.t && M.t !== '+' ? M.t.split('-') : [k.y, k.a]; return T.AY[+x[1]] + ' ' + x[0]; };
/* Bir kararın her konuya katkısı, kararın değiştirdiği göstergelerden hesaplanır. */
var KATKI = { dem: { dem: 1, ordu: -.4 }, basin: { dem: .6, itibar: .3 }, eko: { enfd: -1, buyd: 3, itibar: .1 }, emek: { emek: 1 }, baris: { baris: 1 }, bir: { kutup: -1 }, ab: { ab: 1 }, sehir: { org: .25 }, kadin: {}, egitim: {} };
var ADLI = { kadin: /kadın|kreş|kız çocuk/i, egitim: /okul|genç|eğitim|burs|öğretmen/i, sehir: /belediye|büyükşehir|konut/i };
T.izler = function (Q, konu) {
  var L = [], s = T.soy(Q); IZ.forEach(function (z) { if (z[0] === konu && z[1](Q.f, s, Q)) L.push({ m: z[2], i: z[3], g: 50 }); });
  var K = KATKI[konu], R = [];
  Q.kayit.forEach(function (k) {
    if (!k.e || /^(Genel|Yerel) seçim|^Hükümet|^Kurultay/.test(k.n)) return; var p = 0; for (var x in K) p += K[x] * (k.e[x] || 0);
    if (ADLI[konu] && ADLI[konu].test(k.n)) p += /karşı çık|ertele|engelle/i.test(k.n) ? -4 : 5; if (Math.abs(p) >= 2.5) R.push({ n: k.n.replace(/^(Büyükşehir adayları): .*/, konu === 'kadin' ? '$1: Kadın aday göster' : '$1'), y: T.olayTarih(k).split(' ')[1], p: p });
  });
  R.sort(function (a, b) { return Math.abs(b.p) - Math.abs(a.p); });
  var gor = {}; R = R.filter(function (r) { if (gor[r.n]) return false; gor[r.n] = 1; return true; });
  return { soz: L.slice(0, 2), karar: R.slice(0, 3).map(function (r) { return { n: r.n, y: r.y, i: r.p > 0 ? 1 : 0 }; }) };
};
var YON = { shp: { emek: 14, ab: 8, dem: 8, kutup: -4 }, dsp: { emek: 8, dem: 4, ab: 2 }, dyp: { emek: -4 }, rp: { kutup: 6, ab: -4, emek: 2 }, anap: { ab: 8, emek: -8 }, hep: { baris: 14, dem: 6 } };
var CYON = { emek: { emek: 14, dem: 4 }, sosdem: YON.shp, ozgur: { ab: 12, dem: 8, emek: -4 }, kalkinma: { emek: -3 }, milli: { kutup: 5, baris: -6 }, dindar: { kutup: 3, emek: 2 }, esit: { baris: 14, dem: 6 } };
var BUGUN = { shp: 'Sosyal demokratlar', chp: 'Cumhuriyetçiler', dsp: 'Demokratik sol', dyp: 'Kır merkezi', anap: 'Liberaller', rp: 'Muhafazakârlar', mhp: 'Milliyetçiler', hep: 'Kürt siyaseti ve müttefikleri', dig: 'Yeni partiler' };
var PB = { // partinizin bugünü
  shp: { iktidar: 'Partiniz bugün Avrupa\'daki kardeş partilerin genel merkezine eğitim verdiği köklü bir iktidar partisi. Belediyelerden yetişen üçüncü kuşak yönetiyor.', ortak: 'Partiniz son yirmi yılın yarısında hükümette yer aldı. Büyük şehirler sizin, küçük kasabalar hâlâ sizi tanımaya çalışıyor.', mec: 'Tabela iki kez değişti, salon aynı kaldı. Seçmeninizin yaş ortalaması yükseldi, gençler belediyelerinizde çalışıyor.', dis: 'Partiniz 2000\'lerde yeniden kuruldu ve geri döndü. O yılların barajı, bugünkü yöneticilerin en çok anlattığı ders.' },
  dsp: { iktidar: 'Güvercin hâlâ rozetlerde. Lider sonrası dönemi atlatan parti, bugün dürüst yönetim denince akla gelen ilk ad.', ortak: 'Küçülmediniz, büyümediniz. Hükümet kurulurken aranan ilk telefon hâlâ sizin.', mec: 'Bir grup odanız ve büyük bir arşiviniz var. Araştırmacılar en çok 1974 dolabını açıyor.', dis: 'Daktilo bir müzede. Yanındaki etikette partinin değil, liderin adı yazıyor.' },
  dyp: { iktidar: 'Kırat bugün de seçim pusulasında. Merkez sağın tek adresi olarak kaldınız, köylerin çoğu artık şehir.', ortak: 'Koalisyonların değişmez ortağısınız. Başbakan değişir, sizin bakanlıklar değişmez.', mec: 'Eski seçmeninizin çocukları başka partilere gitti. Bayramlarda ortak dil hâlâ Demirel fıkraları.', dis: 'Seçmeniniz tek bir partide toplandı ve o parti siz değilsiniz. Tabela bir vakfın kapısında duruyor.' },
  rp: { iktidar: 'Mahalle örgütünüz bugün devletin kendisi kadar büyük. İçinizdeki tartışma artık iktidara gelmek değil, iktidarda nasıl kalınacağı.', ortak: 'Muhafazakâr siyaset bugün iki partiye bölünmüş durumda. İkisi de sizi kendi başlangıcı sayıyor.', mec: 'Yenilikçiler gitti, ağabeyler kaldı. Seçimlerde az, cenazelerde çok kalabalıksınız.', dis: 'Partiniz kapandı, öğrencileriniz ülkeyi yönetti. Kimi size teşekkür ediyor, kimi sizden söz etmiyor.' },
  anap: { iktidar: 'Arı bugün girişimci kuşağın rozetinde. Liberal ve muhafazakârı bir arada tutan formül, başka ülkelerde de deneniyor.', ortak: 'Her hükümette bir ekonomi bakanınız oldu. Seçmeniniz az, eski bakanınız çok.', mec: 'Genel merkez bir apartman katına taşındı. Duvarda 1983 gecesinin fotoğrafı var.', dis: 'Parti kapandı, kadroları bütün partilere dağıldı. Bugün her kabinede bir eski Anavatanlı bulunuyor.' },
  hep: { iktidar: 'Partiniz bugün yalnızca bölgenin değil, büyük şehirlerin de partisi. Meclis\'teki grubu üçüncü büyük grup.', ortak: 'Meclis\'te kalıcı bir grubunuz var. Kapatma davası sözü artık tarih dersinde geçiyor.', mec: 'Meclis\'te kalıcı bir grubunuz var. Kapatma davası sözü artık tarih dersinde geçiyor.', dis: 'Beş tabela, beş mühür, aynı salon. Belediyelerde yetişen kadrolar bugün Meclis\'te oturuyor.' },
  yeni: { iktidar: 'Bir apartman katında kurduğunuz parti bugün ülkenin en büyük partisi. O daire hâlâ kirada, ev sahibi zam istemiyor.', ortak: 'Partiniz kalıcı oldu. Siyaset derslerinde "doksanlarda kurulup yaşayan parti" diye bir başlık varsa, sebebi sizsiniz.', mec: 'Küçük ama inatçı bir partisiniz. Her seçimde "bu kez olmaz" deniyor, her seçimde bir grup odanız oluyor.', dis: 'Partiniz barajı aşamadı, ama programının yarısını sonraki hükümetler uyguladı. Kimse kaynak göstermedi.' }
};
var INSAN = [
  ['Diyarbakır\'da 21 yaşında bir öğrenci', 'baris', ['Sabah kimlik kontrolünden geçti, akşam yurda dönerken yine geçecek. Annesi hâlâ akşam ezanından önce arıyor.', 'Kürtçe seçmeli ders almış, sınıf açılması için on kişi bulmuşlar. Büyükbabasının köyüne yazın gidip geliyor.', 'İki dilde tez yazıyor. Doksanları dedesinin anlattığı uzun bir film sanıyor.']],
  ['Kocaeli\'nde 38 yaşında bir kaynakçı', 'emek', ['Asgari ücretin biraz üstünde kazanıyor, iki işte çalışıyor. Sendikaya üye olan arkadaşı geçen ay çıkarıldı.', 'Fabrikada sendika var, sözleşme iki yılda bir kavgayla imzalanıyor. Pazar günleri kendine kalıyor.', 'Haftada kırk saat çalışıyor, kızının kreşi fabrikanın yanında. Grev hakkını hiç kullanmadı, ama biliyor.']],
  ['İzmir\'de 67 yaşında emekli bir öğretmen', 'eko', ['Maaş ayın on beşinde bitiyor. Kahvaltılık fiyatlarını bir deftere yazıyor, sayfalar yetişmiyor.', 'Geçiniyor, birikim yapamıyor. Her krizde aynı cümleyi kuruyor: Bunu 94\'te de görmüştük.', 'Yılda bir kez trenle Avrupa\'ya gidiyor. Torununa bir zamanlar üç sıfırlı enflasyon olduğunu anlatamıyor.']],
  ['Konya\'da 29 yaşında bir mühendis', 'kadin', ['İş görüşmesinde evlenip evlenmeyeceği soruldu. Diplomasını duvardan indirdi.', 'Şantiyede tek kadın mühendis, ama artık kimse şaşırmıyor. Maaşının farkını öğrenince o şaşırdı.', 'Belediye meclisinde yarı yarıya temsil var, o da üye. Başörtüsü kimsenin haberi değil.']],
  ['İstanbul\'da 45 yaşında bir gazeteci', 'basin', ['Haberini yazmadan önce avukatını arıyor. Masasında davalara ait kalın bir dosya duruyor.', 'Haber yayımlanıyor, sonra telefon geliyor. İşini seviyor, telefonu sevmiyor.', 'Geçen ay bir bakanı istifa ettiren haberi yazdı. Aynı bakan ödül töreninde elini sıktı.']]
];
T.gunumuz = function (Q) {
  T.tamam(Q);
  var soy = T.soy(Q), darbe = Q.sonTur === 'darbe', guc = { iktidar: 1, ortak: .6, mec: .3, dis: 0 }[Q.sonK], yon = Q.p === 'yeni' ? CYON[Q.yp.cizgi] : YON[Q.p], f = Q.f;
  var g = function (k) { return c(Q[k] + (yon[k] || 0) * guc, 0, 100); }, say = function (konu) { var z = T.izler(Q, konu), t = 0; z.soz.forEach(function (x) { t += x.i ? 6 : -6; }); z.karar.forEach(function (x) { t += x.i ? 3 : -3; }); return c(t, -14, 14); };
  var dem = c(g('dem') * 1.05 - Math.max(0, Q.ordu - 50) * .35 - Math.max(0, g('kutup') - 55) * .3 + (Q.itibar - 50) * .12, 0, 100);
  var eko = c(48 - Q.enfd * 1.1 + Q.buyd * 6 + (Q.itibar - 50) * .35 + (dem - 45) * .3 + (f.kriz_buyuk ? -5 : 0) + (f.banka || f.kriz_kucuk ? 4 : 0), 0, 100);
  var emek = c(g('emek') * .85 + (dem - 40) * .25, 0, 100), baris = c(g('baris') * .9 + (dem - 40) * .4, 0, 100);
  var bir = c(100 - g('kutup') * 1.1 + (dem - 40) * .3, 0, 100), ab = c(g('ab') * .75 + (dem - 40) * .5 + (eko - 45) * .2, 0, 100);
  var basin = c(dem * .8 + bir * .12 + say('basin') * .7, 0, 100), kadin = c(dem * .4 + emek * .25 + bir * .12 + 5 + say('kadin'), 0, 100);
  var egitim = c(eko * .3 + dem * .22 + emek * .2 + 9 + say('egitim'), 0, 100), sehir = c(dem * .35 + (Q.itibar - 50) * .4 + 24 + Math.min(12, T.belSay(Q, Q.p) * .6) + say('sehir') * .7, 0, 100);
  var G = [
    { k: 'dem', ad: 'Demokrasi ve yargı', p: dem, m: sec(dem, ['Kararlar az kişinin olduğu odalarda alınıyor. Mahkemeler iktidara bakıyor, partiler kapatma davalarıyla yaşıyor.', 'Seçimler gerçek, kurumlar yorgun. Mahkemeler bazen şaşırtıyor, iktidarlar her seferinde kızıyor.', 'Parti kapatmak zorlaştı, baraj yüzde beşe indi. İktidar değişince hâkimler değişmiyor.']), r: '2017 referandumuyla cumhurbaşkanlığı hükümet sistemine geçildi. Seçim barajı 2022\'de yüzde 7\'ye indi. Avrupa Komisyonu 2026 raporunda yargı bağımsızlığının zayıflamayı sürdürdüğünü yazdı.' },
    { k: 'basin', ad: 'Basın ve ifade', p: basin, m: sec(basin, ['Kanallar çok, haberler aynı. Gazeteciler yazdıklarından çok yazmadıklarını konuşuyor.', 'Eleştirel gazeteler var, avukatları da çok. Bir tweet bazen bir davaya dönüşüyor.', 'Bakanlar canlı yayında zor sorulara cevap veriyor. Hapiste gazeteci kalmadığı yıl bayram gibi kutlanmıştı.']), r: 'Sınır Tanımayan Gazeteciler\'in 2026 endeksinde Türkiye 180 ülke içinde 163. sırada.' },
    { k: 'eko', ad: 'Ekonomi', p: eko, m: sec(eko, ['Enflasyon ailenin bir ferdi gibi. Gençler maaşlarını aldıkları gün döviz bürosuna uğruyor.', 'Büyüme var, güven eksik. On yılda bir gelen kriz, takvime yazılmış gibi.', 'Doksanların enflasyonu ders kitabında kaldı. Sanayi ihracatı ve üniversiteler birlikte büyüyor.']), r: 'TÜİK\'e göre yıllık enflasyon Kasım 2026\'da yüzde 30,08. 2005\'te liradan altı sıfır atılmıştı.' },
    { k: 'emek', ad: 'Emek ve sosyal devlet', p: emek, m: sec(emek, ['Sendika tabelası çok, sözleşme az. Asgari ücret, ortalama ücretin adı oldu.', 'Kreş bulmak zor, hastane bulmak kolay. Sendikalar büyük şehirlerde yeniden güçleniyor.', 'Her üç çalışandan biri sendikalı. Mahalle kreşi, doksanlarda bir düğün salonunun altında başlayan bir fikirdi.']), r: 'Temmuz 2026 resmî verisine göre işçilerin yüzde 13,8\'i sendikalı.' },
    { k: 'kadin', ad: 'Kadınlar', p: kadin, m: sec(kadin, ['Meclis\'te kadın milletvekilleri tek bir sıraya sığıyor. Sığınma evlerinin kapısında bekleme listesi var.', 'Her partinin bir kadın kotası var, her partinin bir de bahanesi. Yine de iş yerlerinde denge değişiyor.', 'Meclis\'in neredeyse yarısı kadın. Kürsüde çay servisi yapan erkek vekilin fotoğrafı artık haber değil.']), r: '2025 sonunda Meclis\'in yüzde 19,9\'u kadındı. 2024\'te kadınların istihdam oranı yüzde 32,5. Türkiye 2021\'de İstanbul Sözleşmesi\'nden çekildi.' },
    { k: 'egitim', ad: 'Okul ve gençler', p: egitim, m: sec(egitim, ['Diploma çok, iş az. Gençler en çok pasaport kuyruğunda tanışıyor.', 'Her ilde bir üniversite var, her üniversitede iş bulma ofisi yok. Meslek liseleri yeniden değer kazanıyor.', 'Köy okulları yeniden açıldı. Gitmek isteyen gidiyor, çoğu birkaç yıl sonra dönüyor.']), r: 'TÜİK\'e göre 2025\'te 15-24 yaş arası gençlerin yüzde 23,3\'ü ne okulda ne işteydi. Zorunlu eğitim 2012\'de 12 yıla çıktı.' },
    { k: 'baris', ad: 'Kürt meselesi', p: baris, m: sec(baris, ['Çatışma biçim değiştirdi, bitmedi. Belediye başkanları seçiliyor, yerlerine başkaları atanıyor.', 'Silahlar uzun süredir seyrek. Dil dersleri seçmeli, yaralar zorunlu.', 'Barış, iki kuşak önce imzalanmış bir metin gibi anlatılıyor. Diyarbakır\'da tabelalar iki dilli, kimse dönüp bakmıyor.']), r: '2013-2015 çözüm süreci çöktü. PKK Mayıs 2025\'te kendini feshetme kararını açıkladı. Meclis 10 Ağustos 2026\'da silah bırakanlarla ilgili çerçeve yasayı 467 oyla kabul etti.' },
    { k: 'bir', ad: 'Bir arada yaşamak', p: bir, m: sec(bir, ['İki ayrı ülke aynı apartmanda oturuyor. Asansörde selamlaşmıyorlar.', 'Başörtüsü ve kısa etek aynı amfide. Kavga televizyonda, hayat sokakta.', 'Cemevi, cami ve meyhane aynı sokağın üç adresi. Sivas\'taki otel yıllardır bir utanç müzesi.']), r: 'Üniversitelerdeki başörtüsü yasağı 2010\'larda kalktı. Madımak binası 2011\'de Bilim ve Kültür Merkezi oldu, aileler utanç müzesi istiyor.' },
    { k: 'sehir', ad: 'Şehirler ve belediyeler', p: sehir, m: sec(sehir, ['Her boş arsa bir proje, her proje bir dava. Belediye başkanı seçmek, onu görevde tutmaya yetmiyor.', 'Metro uzadı, kira daha hızlı uzadı. Belediyelerin bütçesi Ankara\'nın keyfine bağlı.', 'Mahalle meclisleri bütçeyi oyluyor. Deprem yönetmeliği herkesin bildiği tek yönetmelik.']), r: '6 Şubat 2023 depremlerinde 53 binden fazla insan öldü. 2024 yerel seçiminde CHP yüzde 37,7 ile birinci oldu.' },
    { k: 'ab', ad: 'Avrupa ve dünya', p: ab, m: sec(ab, ['Müzakere dosyası tozlu bir rafta. Vize kuyruğu her yıl biraz daha uzun.', 'Üyelik yok, ama bağ güçlü. Gümrük Birliği yenilendi, öğrenciler gidip geliyor.', 'Üyelik oylaması iki başkentte zor geçti, ama geçti. İstanbul artık birliğin en kalabalık şehri.']), r: 'Adaylık 1999\'da tanındı, müzakereler 3 Ekim 2005\'te başladı. Komisyon\'un 2026 raporuna göre müzakereler 2018\'den beri fiilen durmuş durumda.' }
  ];
  var pu = {}, toplam = 0; G.forEach(function (x) { x.iz = T.izler(Q, x.k); toplam += x.p * (x.k === 'dem' ? 1.4 : 1); pu[x.k] = x.p; x.p = Math.round(x.p); }); toplam /= 10.4;
  var bas = darbe ? ['Dördüncü darbenin ülkesi', 'Doksanlarda kesilen siyaset bir daha aynı yerden başlayamadı.'] : toplam >= 62 ? ['Başka bir Türkiye mümkünmüş', 'Doksanlarda verilen birkaç zor karar, bugün kimsenin hatırlamadığı bir rahatlığa dönüştü.'] : toplam >= 51 ? ['Daha sakin bir ülke', 'Mucize yok. Ama doksanların yaraları kapanmış, kavgalar masada bitiyor.'] : toplam >= 41 ? ['Tanıdık bir ülke', 'Bazı köşeler başka, bazı manşetler aynı. Tarih sizi dinlemiş, ama her dediğinizi yapmamış.'] : ['Doksanlar hiç bitmedi', 'Aynı krizler, aynı korkular, yeni isimler. Bugünün manşetleri otuz yıl öncesinin arşivinden çıkmış gibi.'];
  var ad = T.ad(Q, Q.p), Y = [], y = function (yil, m, r) { Y.push([yil, m, r]); };
  y('1999', sehir >= 55 ? 'Ağustos depremi Marmara\'yı yıktı. Yardım ekipleri ilk gün oradaydı, yeni yapı denetimi yıl bitmeden yasalaştı.' : 'Ağustos depremi Marmara\'yı yıktı. İnsanlar enkazı elleriyle kaldırdı, devlet üçüncü gün geldi.', '17 Ağustos 1999 depreminde resmî sayıya göre 17 binden fazla insan öldü.');
  y('2001', eko < 45 ? 'Bankalar battı. Doksanlarda ertelenen fatura bir şubat sabahı geldi.' : 'Dünya sarsıldı, Türkiye tökezledi ama düşmedi. Bankacılık reformu zamanında yapılmıştı.', 'Şubat 2001 krizinde lira dalgalanmaya bırakıldı, ekonomi küçüldü, çok sayıda banka devlete geçti.');
  y('2002', guc >= .6 ? ad + ' seçimden güçlü çıktı. ' + (Q.p === 'rp' ? 'Yenilikçi kuşak yönetimi devraldı.' : 'Meclis\'e beş parti girdi, koalisyon kültürü yerleşti.') : soy === 'rp' ? 'Yenilikçiler kendi partilerini kurdu ve iktidara yürüdü.' : 'Eski partilerin çoğu barajın altında kaldı. Seçmen doksanları toptan cezalandırdı.', 'AK Parti yüzde 34,3 oyla tek başına iktidar oldu. Meclis\'e yalnızca iki parti girdi.');
  y('2005', ab >= 62 ? 'Avrupa Birliği ile müzakereler başladı. Bu kez iki taraf da ciddiydi.' : ab >= 38 ? 'Müzakereler başladı. Her fasıl bir pazarlığa dönüştü.' : 'Brüksel kapıyı kibarca kapattı.', 'Müzakereler 3 Ekim 2005\'te başladı.');
  y('2007', Q.ordu >= 58 ? 'Genelkurmay gece yarısı internet sitesine bir bildiri koydu. Hükümet ertesi gün cevap verdi.' : 'Cumhurbaşkanı seçimi gergin geçti, ama kışlalardan ses çıkmadı.', 'Genelkurmay 27 Nisan gecesi bir bildiri yayımladı. Erken seçime gidildi, Abdullah Gül cumhurbaşkanı seçildi.');
  y('2013', baris >= 62 ? 'Silah bırakma anlaşması Meclis\'te onaylandı.' : dem >= 55 ? 'Büyük bir park eylemi, belediyenin projesini geri çekmesiyle bitti.' : 'Bir park için başlayan eylemler bütün ülkeye yayıldı.', 'Çözüm süreci başladı. Haziranda Gezi Parkı eylemleri bütün ülkeye yayıldı.');
  y('2016', dem >= 58 && Q.ordu < 55 ? 'Yaz sakin geçti. Ordu üzerindeki sivil denetim çoktan yerleşmişti.' : 'Bir temmuz gecesi tanklar köprüye çıktı. Darbe girişimi sabaha karşı bastırıldı, olağanüstü hâl uzun sürdü.', '15 Temmuz darbe girişiminde 250\'den fazla insan öldürüldü. Olağanüstü hâl iki yıl sürdü.');
  y('2017', dem >= 58 ? 'Meclis yeni, sivil bir anayasayı geniş bir uzlaşmayla kabul etti.' : bir < 40 ? 'Yönetim sistemi, ülkeyi tam ortadan bölen bir referandumla değişti.' : 'Sistem tartışması referanduma gitti. Sonuç birkaç puanla belli oldu.', 'Cumhurbaşkanlığı sistemi referandumda yüzde 51,4 evet oyuyla kabul edildi.');
  y('2023', (sehir >= 55 ? 'Şubat depremleri büyük acı getirdi, ama yönetmeliğe uygun binalar ayakta kaldı. ' : 'Şubat depremleri on bir ili yıktı. Eski imar afları yeniden tartışıldı. ') + (dem >= 62 ? 'Cumhuriyet yüzüncü yaşını tek bir meydanda kutladı.' : 'Cumhuriyetin yüzüncü yılında kutlamalar da ikiye bölündü.'), '6 Şubat depremlerinde 53 binden fazla insan öldü. Cumhuriyet 29 Ekim\'de yüz yaşına girdi.');
  y('Bugün', guc >= .6 ? ad + ' hâlâ siyasetin merkezinde. Sizin on yılınız ders kitabında üç sayfa.' : 'Sizin on yılınız ders kitabında bir dipnot. Dipnotu okuyan öğrenciler en çok soru soranlar oluyor.', '');
  var alt = {}, top = 0; T.P.forEach(function (p) { alt[p] = p === Q.p ? Q.oy[p] * (1 + guc * .35) + guc * 4 : (Q.oy[p] || 0) * .82; });
  if (Q.p !== 'rp') alt.rp *= 1.5 - bir / 160; alt.dig += 6; T.P.forEach(function (p) { top += alt[p]; });
  var baraj = dem >= 62 ? 5 : dem >= 38 ? 7 : 10, oy = T.P.map(function (p) { return { p: p, ad: p === 'yeni' ? ad : BUGUN[p], v: Math.round(alt[p] / top * 100) }; }).filter(function (x) { return x.v >= 2; }).sort(function (a, b) { return b.v - a.v; });
  var gir = oy.filter(function (o) { return o.p !== 'dig' && o.v >= baraj; }), gt = 0, kal = 600, mv = {}; gir.forEach(function (o) { gt += o.v; }); gir.forEach(function (o) { mv[o.p] = Math.round(o.v / gt * 600); kal -= mv[o.p]; }); if (gir[0]) mv[gir[0].p] += kal;
  var v = T.ilOy(Q), il = {}, no; for (no in v) { var m = -1; T.P.forEach(function (p) { var w = v[no][p] * (alt[p] / Math.max(.4, Q.oy[p])); if (p !== 'dig' && w > m) { m = w; il[no] = p; } }); }
  var say1 = function (x) { return 'yüzde ' + T.say(Math.round(x * 10) / 10); };
  var R = [['Yıllık enflasyon', say1(90 * Math.exp(-eko / 28)), 'yüzde 30,1', 'Kasım 2026'], ['Sendikalı işçi', say1(5 + emek * .4), 'yüzde 13,8', 'Temmuz 2026'], ['Meclis\'te kadın', say1(8 + kadin * .45), 'yüzde 19,9', '2025 sonu'], ['Basın özgürlüğü sırası', Math.round(c(181 - basin * 1.65, 8, 178)) + '. sıra', '163. sıra', '2026'], ['Ne okulda ne işte olan genç', say1(36 - egitim * .32), 'yüzde 23,3', '2025'], ['Seçim barajı', 'yüzde ' + baraj, 'yüzde 7', '2022\'den beri']];
  var insan = INSAN.map(function (x) { return [x[0], sec(pu[x[1]], x[2])]; });
  return { s: 2, ad: bas[0], alt: bas[1], g: G, yol: Y, oy: oy, mv: mv, baraj: baraj, il: il, rakam: R, insan: insan, parti: PB[Q.p][Q.sonK], puan: Math.round(toplam), yakin: Q.yakin, sonAd: Q.sonAd };
};
if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
