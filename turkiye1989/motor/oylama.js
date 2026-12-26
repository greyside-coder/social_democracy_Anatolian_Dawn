/* Tarihi değiştirebilen oylamalar: Meclis oylaması, Meclis'te cumhurbaşkanı seçimi, halk oylaması, Avrupa yolu, yasa teklifi.
   Sonucu milletvekili sayısı, partilerin tutumu, ilişkiler ve koalisyon uyumu belirler. Eşikler ve tahminler OYUN KURALIDIR.
   Hikâyede:  @oyla:anahtar,tavır   @sandik:anahtar,tavır   @kibris:puan   @fasil:sayı
   Q.oyla: bekleyen oylama · Q.oyS: son oylamanın sonucu · Q.f.abF: kapanan fasıl (0-35) · Q.f.abUye: üyelik yılı */
(function (root) {
'use strict';
var T = root.T || require('./sim.js'), clamp = T.clamp, say = T.say;
var kok = function (p) { return p === 'shp' ? 'chp' : p; }, yon = function (t) { return t === 'evet' ? 1 : t === 'hayir' ? -1 : 0; };

/* ---------- Meclis oylamaları ----------
   b: partilerin evet payı · es: gereken oy, sandalyeye oranı · tarih: gerçekte kabul edildi mi · e/h: kabul ve ret etkileri
   ev/hy: haber metni · le/lh: arşive düşen satır · r: gerçekte olan · k: oylama ancak bu koşulda yapılır */
T.OY = {
  dep: { ad: 'Dokunulmazlıkların kaldırılması', es: .5, tarih: 1, b: { dyp: .95, anap: .86, rp: .14, chp: .4, dsp: .5, mhp: 1, hep: 0 },
    ev: 'Dokunulmazlıklar kalktı. Milletvekilleri Meclis kapısında gözaltına alındı. Görüntüler akşam haberlerinde döndü, Avrupa başkentlerinde de döndü.', hy: 'Oylar yetmedi. Kapıda bekleyen polis arabaları gece yarısı sessizce ayrıldı. İçeride bir milletvekili çantasını topladı, sonra vazgeçip yerine oturdu.',
    e: 'baris-6 ab-4 ordu-2 kutup+2', h: 'baris+10 dem+6 ab+5 kurt+3 ordu+6 kir-1 #depkaldi', le: 'DEP\'lilerin dokunulmazlığı kaldırıldı', lh: 'DEP milletvekilleri Meclis\'te kaldı', r: 'Dokunulmazlıklar 2 Mart 1994\'te kaldırıldı.' },
  egitim8: { ad: 'Sekiz yıllık kesintisiz eğitim', es: .473, tarih: 1, b: { dsp: .98, anap: .9, chp: .95, dyp: .25, rp: .02, mhp: 0 },
    ev: 'Yasa sabaha karşı geçti. Köyde altıncı sınıfa başlayacak bir kız, kimin oyuyla başladığını bilmeyecek.', hy: 'Tasarı reddedildi. İmam hatiplerin orta kısmı açık kaldı, köylerde okul beşinci sınıfta bitmeyi sürdürüyor. Askerler sonucu televizyondan izledi.',
    e: 'memur+1 kent+1 kutup+2', h: 'gece+2 kir+2 kent-2 memur-2 ordu+8 kutup+3 #egitimret', le: 'Sekiz yıllık eğitim yasalaştı', lh: 'Sekiz yıllık eğitim Meclis\'te reddedildi', r: 'Yasa 16 Ağustos 1997\'de kabul edildi.' },
  gensoru: { ad: 'Yılmaz hükümeti için gensoru', es: .5, tarih: 1, k: function (Q) { return Q.huk.tarih && Q.huk.pm === 'anap'; }, b: { rp: .9, dyp: .93, chp: .98, mhp: 1, anap: .01, dsp: .03, hep: .9 },
    ev: 'Gece uzundu, sayım kısa sürdü. Hükümet düştü. Koridorda telefonlar aynı anda çaldı.', hy: 'Gensoru reddedildi. Hükümet nisandaki seçime kadar yerinde kaldı. Banka satışı iptal edildi, kasetler arşive kalktı.',
    e: 'dem+1', h: 'itibar+1 ordu-1', son: function (Q, v) { if (!v) Q.f.dg_1999 = 1; }, le: 'Yılmaz hükümeti gensoruyla düştü', lh: 'Yılmaz hükümeti gensoruyu atlattı, seçime kadar görevde kaldı', r: 'Hükümet 25 Kasım 1998\'de düştü, Ecevit azınlık hükümeti kurdu.' },
  halk00: { ad: 'Cumhurbaşkanını halk seçsin', es: .6, tarih: 0, b: { dsp: .3, mhp: .35, anap: .62, rp: .82, dyp: .75, chp: .35, hep: .7 },
    ev: 'Anayasa değişikliği geçti. Çankaya\'nın anahtarı bu kez Meclis\'te değil, sandıkta. Matbaalar pusulayı nasıl basacaklarını soruyor, çünkü bunu daha önce hiç yapmadılar.', hy: 'Anayasa için gereken oy bulunamadı. Aynı hafta Meclis eski yoldan Ahmet Necdet Sezer\'i seçti.',
    e: 'dem+5 kir+2 gece+2 itibar+4', h: 'itibar-1', son: function (Q, v) { if (v) { Q.f.halkCB = Q.yil; Q.cbHalk = 1; } else Q.cb = { ad: 'Ahmet Necdet Sezer', p: 'dig', yil: 2000 }; }, le: 'Cumhurbaşkanını halk seçecek', lh: 'Cumhurbaşkanını halk seçsin teklifi reddedildi, Sezer seçildi', r: 'Cumhurbaşkanını Meclis seçti. Halk ilk kez 2014\'te oy verdi.' },
  uyum: { ad: 'Avrupa uyum paketi', es: .5, tarih: 1, b: { dsp: .9, anap: .95, dyp: .75, rp: .8, chp: .9, mhp: .02, hep: 1, iyi: .5 },
    ev: 'Oylama sabaha karşı bitti. İdam cezası kalktı, Kürtçe yayının önü açıldı. Bir tutanakçı saati yazdı, yanına da "aydınlık" diye not düştü.', hy: 'Paket reddedildi. Brüksel\'den gelen açıklama iki satırdı, ikincisi "üzgünüz" diye başlıyordu. Müzakere kapısı, paket yeniden gelene kadar kapalı.',
    e: 'dem+6 ab+8 kurt+2 #uyum #uyumret=0', h: 'dem-4 ab-11 kurt-2 kutup+3 *isveren-4 #uyumret', le: 'Uyum paketi kabul edildi, idam cezası kalktı', lh: 'Uyum paketi reddedildi, Avrupa yolu tıkandı', r: 'Paket 3 Ağustos 2002\'de kabul edildi.' },
  tezkere: { ad: '1 Mart tezkeresi', es: .485, tarih: 0, b: { rp: .68, chp: 0, dyp: .38, anap: .42, dsp: .1, mhp: .25, hep: 0 },
    ev: 'Tezkere kabul edildi. İskenderun\'daki tırlar sabah yola çıktı. Diyarbakır\'da bir çocuk, geçen konvoyları gazoz kapağıyla saydı ve kapakları yetmedi.', hy: 'Oylar sayıldı, önce geçti sanıldı, sonra geçmediği anlaşıldı. Dışarıdaki kalabalık haberi radyodan duydu.',
    e: '*abd+14 *arap-10 *isveren+4 enf-1 kutup+5 baris-5 dem-3 #irak03', h: '*abd-9 *arap+6 dem+3', le: '1 Mart tezkeresi kabul edildi, asker Irak yolunda', lh: '1 Mart tezkeresi reddedildi', r: '264 evet, 250 hayır çıktı. Salt çoğunluk sağlanamadığı için tezkere geçmedi.' },
  ortu: { ad: 'Üniversitede başörtüsü serbestliği', es: .6, tarih: 0, b: function (Q, t) { var u = t === 'guvence' ? clamp(.12 + ((Q.r.chp === undefined ? 40 : Q.r.chp) - 10) / 130, .1, .8) : 0; return { rp: .98, mhp: .98, chp: u, dsp: u, hep: .95, dyp: .8, anap: .8, iyi: .7 }; },
    ev: '', hy: '', yaz: function (Q, S) { // kabul edilse de 110 milletvekili imzalarsa mahkemeye gider ve iptal edilir
      var kars = S.top - S.evet, dava = Math.floor(S.top / 5); S.kabul = S.v; if (S.v && kars >= dava) { S.v = 0; return 'Meclis ' + S.evet + ' oyla kabul etti, ama karşı çıkanlar Anayasa Mahkemesi için gereken ' + dava + ' imzayı topladı. Mahkeme değişikliği iptal etti. Aynı öğrenciler aynı kapıda beklemeyi sürdürüyor.'; }
      return S.v ? 'Meclis ' + S.evet + ' oyla kabul etti. Karşı çıkanlar dava açmak için gereken ' + dava + ' imzayı bulamadı. Eylülde üniversite kapıları herkese açıldı ve kapıdaki görevli bütün gün "günaydın" dedi.' : 'Teklif ' + S.gerek + ' oya ulaşamadı. Yasak sürüyor, tartışma da.'; },
    e: 'kutup-6 dem+6 gece+4 kir+3 itibar+3 ordu+3 #ortucoz', h: 'kutup+3 gece-1', le: 'Üniversitede başörtüsü yasağı uzlaşmayla kalktı', lh: 'Başörtüsü değişikliği yürürlüğe giremedi', r: 'Meclis kabul etti, Anayasa Mahkemesi Haziran 2008\'de iptal etti.' },
  divan: { ad: 'Eski bakanlar için Yüce Divan', es: .5, tarih: 0, b: { rp: .1, chp: 1, mhp: 1, hep: 1, iyi: 1, dsp: 1, dyp: 1, anap: .8 },
    ev: 'Oylama gizliydi, sonuç açık: Bakanlar Yüce Divan\'da yargılanacak. Mahkeme salonuna konan ayakkabı kutusunun içinde bu kez dava dosyaları vardı.', hy: 'Oylar yetmedi, dosya kapandı. Sayım bitince salonun bir yarısı alkışladı, öteki yarısı tavana baktı.',
    e: 'dem+8 itibar+6 kutup-2 !rp-3 #divan', h: 'dem-3 kutup+2', le: 'Dört eski bakan Yüce Divan\'a gönderildi', lh: 'Yüce Divan önerisi reddedildi', r: '20 Ocak 2015\'te dört eski bakanın hiçbiri Yüce Divan\'a gönderilmedi.' },
  dolmabahce: { ad: 'Barış ve silah bırakma yasası', es: .5, tarih: 0, b: { rp: .42, chp: .45, mhp: 0, hep: 1, iyi: 0, dsp: .1, dyp: .2, anap: .5 },
    ev: 'Yasa geçti. Silah bırakmanın takvimi artık bir telefon konuşmasında değil, Resmî Gazete\'de yazıyor. Dağ köyünde bir okul müdürü, gelecek yıl için sıra sipariş etti.', hy: 'Yasa Meclis\'te kabul edilmedi. Masa duruyor, sandalyeler boşalıyor.',
    e: 'baris+20 kurt+4 dem+5 ordu+2 kutup-3 ab+4 #barisyasa', h: 'baris-9 kutup+3', le: 'Barış yasası Meclis\'ten geçti', lh: 'Barış yasası reddedildi', r: 'Açıklanan on madde yasaya dönüşmedi, süreç Temmuz 2015\'te çöktü.' },
  maden: { ad: 'Maden denetimi yasası', es: .5, tarih: 0, b: { rp: .22, chp: 1, mhp: .7, hep: 1, iyi: 1, dsp: 1, dyp: .8, anap: .5 },
    ev: 'Yasa geçti. Yaşam odası olmayan ocak çalışamayacak. Bir madenci eşi yalnızca bir maddesini okudu, o maddeyi.', hy: 'Yasa reddedildi. Tutanakta "maliyeti yüksek" cümlesi üç kez geçiyor.',
    e: 'emek+8 isci+4 *isveren-4 itibar+4 dem+1 #maden', h: 'isci+1 kutup+1', le: 'Madenlere sıkı denetim yasası çıktı', lh: 'Maden denetimi yasası reddedildi', r: 'Faciadan iki hafta önce verilen araştırma önergesi reddedilmişti.' },
  sis17: { ad: 'Başkanlık sistemi için anayasa değişikliği', es: .6, tarih: 1, b: { rp: .985, mhp: .9, chp: 0, hep: 0, iyi: 0, dsp: 0, dyp: .05, anap: .2 },
    ev: 'Meclis değişikliği kabul etti. Son sözü halk söyleyecek, sandıklar kuruluyor.', hy: 'Beşte üç bulunamadı, sandık kurulmadan konu kapandı. Matbaadaki afişler geri dönüşüme gitti, başbakanlık kapısındaki tabela yerinde kaldı.',
    e: '', h: 'dem+7 kutup-2 itibar+2 !rp-2 #sis17ret', son: function (Q, v, t) { if (v) T.fn.ref17(Q, yon(t)); }, le: 'Başkanlık değişikliği Meclis\'ten geçti', lh: 'Başkanlık sistemi Meclis\'te reddedildi, referandum yapılmadı', r: 'Meclis 339 oyla kabul etti, Nisan 2017 referandumunda yüzde 51,4 evet çıktı.' },
  ist: { ad: 'Sözleşmeden çıkışa Meclis karar versin', es: .5, tarih: 0, b: { rp: .06, mhp: .02, chp: 1, hep: 1, iyi: .95, dsp: .9, dyp: .8, anap: .8 },
    ev: 'Meclis çekilme kararını durdurdu. Sözleşme yürürlükte kalıyor. Kürsüde adlar okundu, liste uzundu, kimse yerine oturmadı.', hy: 'Teklif reddedildi, çekilme kararı yürürlüğe giriyor. Meydanlar o gece de doluydu.',
    e: 'dem+7 kent+4 ab+5 emek+2 itibar+4 #kadin #sozlesme', h: 'dem-4 ab-4 kutup+2', le: 'İstanbul Sözleşmesi Meclis kararıyla yürürlükte kaldı', lh: 'İstanbul Sözleşmesi\'nden çekilme durdurulamadı', r: 'Türkiye 1 Temmuz 2021\'de sözleşmeden çıktı.' },
  cb00: { ad: 'Cumhurbaşkanı seçimi', cb: 1, es: .5, r: 'Ahmet Necdet Sezer 5 Mayıs 2000\'de 330 oyla seçildi.' },
  cb07: { ad: 'Cumhurbaşkanı seçimi', cb: 1, es: .5, r: 'Abdullah Gül 28 Ağustos 2007\'de 339 oyla seçildi.' },
  cb14: { ad: 'Cumhurbaşkanı seçimi', cb: 1, es: .5, r: 'Halk ilk kez oy verdi, Recep Tayyip Erdoğan yüzde 51,8 ile seçildi.' }
};

/* ---------- Yasa teklifleri ----------
   Oyuncu istediği zaman verir. t0-t1: teklifin anlamlı olduğu yıllar · b: partilerin evet payı · kos: ek koşul */
T.YASA = {
  uyum: { ad: 'Uyum paketini yeniden getir', alt: 'İdam kalkar, anadilde yayın açılır. Avrupa müzakereleri için şart.', kos: function (Q) { return !!Q.f.uyumret; }, b: { dsp: .8, anap: .9, dyp: .65, rp: .75, chp: .9, mhp: .02, hep: 1, iyi: .5 }, e: 'dem+6 ab+9 kurt+2 #uyum #uyumret=0 #uyumgec', ev: 'Paket bu kez geçti. Brüksel\'deki dosyanın üstündeki toz, küçük bir törenle silindi.' },
  idam: { ad: 'İdam cezasını kaldır', alt: '1984\'ten beri kimse asılmadı, ama madde duruyor.', t1: 2002.55, b: { chp: .85, hep: 1, anap: .5, dsp: .7, dyp: .32, rp: .36, mhp: .02 }, e: 'dem+6 ab+7 kurt+2 kir-2 kutup+2 #idam', ev: 'İdam cezası yasalardan çıktı. Ankara\'da bir müzeye ip değil, boş bir çivi asıldı.', r: 'İdam cezası 2002\'de kaldırıldı.' },
  baraj: { ad: 'Seçim barajını yüzde 5\'e indir', alt: 'Küçük partiler Meclis\'e girer, tek parti çoğunluğu zorlaşır.', kos: function (Q) { return !Q.f.baraj5; }, b: { rp: .15, chp: .62, dsp: .6, dyp: .32, anap: .34, mhp: .4, hep: 1, iyi: .8 }, e: '@baraj5 dem+6 itibar+3 kurt+2', ev: 'Baraj yüzde 5\'e indi. Küçük partilerin genel merkezlerinde o gece ışıklar sönmedi, bazılarında elektrik yeni bağlanmıştı.', r: 'Baraj 2022\'ye kadar yüzde 10 kaldı, sonra yüzde 7 oldu.' },
  halkcb: { ad: 'Cumhurbaşkanını halk seçsin', alt: 'Anayasa değişikliğidir. Sıradaki cumhurbaşkanı seçimi sandıkta yapılır.', es: .6, t1: 2007.3, kos: function (Q) { return !Q.f.halkCB && !Q.sis; }, b: { rp: .78, chp: .32, dsp: .3, dyp: .6, anap: .58, mhp: .4, hep: .7 }, e: 'dem+4 kir+2 gece+2 #halkCB', ev: 'Değişiklik kabul edildi. Bundan sonra Çankaya\'nın yolu meydanlardan geçiyor.', r: 'Bu kural 2007 referandumuyla geldi, ilk seçim 2014\'te yapıldı.' },
  kapatma: { ad: 'Parti kapatmayı zorlaştır', alt: 'Anayasa değişikliğidir. Şiddete bulaşmayan parti kapatılamaz.', es: .6, kos: function (Q) { return !Q.f.kapatmazor; }, b: { rp: .92, hep: 1, chp: .5, dsp: .4, dyp: .5, anap: .52, mhp: .25, iyi: .4 }, e: 'dem+7 ab+4 kurt+2 ordu+4 #kapatmazor', ev: 'Mühür artık yalnızca şiddet için kullanılabilecek. Anayasa Mahkemesi\'nin arşiv memuru, boş rafa çiçek koydu.', r: '2008\'de iktidar partisi bile kapatılma davasıyla karşılaştı.' },
  sendika: { ad: 'Grev ve sendika hakkını genişlet', alt: 'Memura toplu sözleşme, işçiye kolay üyelik.', b: { chp: .82, dsp: .8, dyp: .35, anap: .2, rp: .4, mhp: .35, hep: 1, iyi: .5 }, e: 'emek+9 isci+4 memur+3 *isveren-7 *turkis+5 *disk+6 enf+1', ev: 'Yasa geçti. Bir konfeksiyon atölyesinde üyelik formu yemek molasında imzalandı, molanın süresi tartışılmadı.' },
  kadin: { ad: 'Meclis\'e kadın kotası', alt: 'Her partinin listesinde en az üçte bir kadın aday.', b: { chp: .75, dsp: .62, dyp: .4, anap: .45, rp: .22, mhp: .2, hep: 1, iyi: .7 }, e: 'dem+4 kent+4 memur+2 ab+3 birlik-1 #kadin #kota', ev: 'Kota kabul edildi. Bazı il başkanları listeye eşlerini yazdı, eşlerden üçü seçildikten sonra başka komisyona geçti.' },
  ahlak: { ad: 'Siyasi ahlak yasası', alt: 'Mal beyanı açıklanır, ihaleler internete ve gazeteye konur.', b: { chp: .55, dsp: .72, dyp: .22, anap: .22, rp: .38, mhp: .4, hep: .85, iyi: .55 }, e: 'itibar+8 dem+5 kent+2 *isveren-3 birlik-2 #ahlak', ev: 'Mal beyanları yayımlandı. Üç milletvekilinin aynı bahçeyi beyan ettiği anlaşıldı.' },
  yerel: { ad: 'Belediyelere yetki ve pay', alt: 'Vergiden daha çok pay belediyelere kalır, Ankara\'nın vesayeti azalır.', b: { chp: .62, dsp: .45, dyp: .4, anap: .55, rp: .6, mhp: .2, hep: 1, iyi: .4 }, e: 'kent+2 gece+2 kurt+3 org+3 baris+4 enf+1 #yerel', ev: 'Belediyelerin payı arttı. Küçük bir ilçe ilk iş olarak otogarın saatini tamir ettirdi.' },
  yapi: { ad: 'Yapı denetimi yasası', alt: 'Her binaya bağımsız denetçi. Müteahhitler sevmez, depremde fark eder.', t1: 1999.55, kos: function (Q) { return !Q.f.denetim; }, b: { chp: .72, dsp: .72, dyp: .34, anap: .28, rp: .42, mhp: .4, hep: .8 }, e: 'itibar+3 kent+2 esnaf-2 *isveren-4 #denetim #denetimerken', ev: 'Yasa çıktı. Denetçiler ilk hafta kırk şantiyeyi durdurdu, birinde demir yerine boru bulundu.', r: 'Yapı denetimi ancak 1999 depreminden sonra yasalaştı.' },
  banka: { ad: 'Bağımsız Merkez Bankası ve banka denetimi', alt: 'Hükümet para bastıramaz, batık bankaya göz yumulmaz.', t1: 2001.1, kos: function (Q) { return !Q.f.bagimsizmb; }, b: { chp: .5, dsp: .5, dyp: .28, anap: .48, rp: .22, mhp: .35, hep: .6 }, e: 'enf-6 itibar+3 *isveren+4 esnaf-1 #banka #bagimsizmb', ev: 'Merkez Bankası başkanı artık telefona kendisi karar vererek çıkıyor. İlk aradığını geri aramadığı kişi bir bakandı.', r: 'Merkez Bankası bağımsızlığı 2001 krizinden sonra yasalaştı.' },
  ifade: { ad: 'Düşünce suçunu kaldır', alt: 'Yazı yüzünden hapis biter, basın davaları azalır.', b: { chp: .7, dsp: .45, dyp: .3, anap: .42, rp: .5, mhp: .08, hep: 1, iyi: .35 }, e: 'dem+9 ab+5 kent+3 kurt+2 ordu+4 kutup+1 #ifade', ev: 'Yasa geçti. Bir gazete ertesi gün birinci sayfasını boş bastı, altına "bu kez isteyerek" yazdı.' },
  cocuk: { ad: 'Kreş ve okul yemeği yasası', alt: 'Her mahalleye kreş, her öğrenciye bir öğün.', b: { chp: .85, dsp: .82, dyp: .5, anap: .38, rp: .56, mhp: .5, hep: 1, iyi: .7 }, e: 'gece+4 isci+3 kir+2 emek+3 buy-.2 enf+1.5 #yemek', ev: 'İlk hafta mercimek çorbası çıktı. Bir öğretmen, derste uyuyanların sayısının yarıya indiğini not etti.' }
};
T.YASASIRA = ['uyum', 'baraj', 'kapatma', 'halkcb', 'idam', 'ifade', 'sendika', 'cocuk', 'kadin', 'ahlak', 'yerel', 'yapi', 'banka'];
T.YASASIRA.forEach(function (k) { var Y = T.YASA[k]; T.OY['y_' + k] = { ad: Y.ad, yasa: k, es: Y.es || .5, b: Y.b, e: Y.e + ' itibar+1.5 oy+.5', h: 'itibar-2.5 birlik-1.5', ev: Y.ev, hy: 'Teklifiniz reddedildi. Tutanaklara geçti, gerekçesi ders kitabına girecek kadar iyiydi. Birkaç ay sonra yeniden deneyebilirsiniz.', le: Y.ad, lh: Y.ad, r: Y.r || '' }; });
T.yasaListe = function (Q) { var t = T.an(Q); return T.YASASIRA.filter(function (k) { var Y = T.YASA[k]; return !Q.f['y_' + k] && !(Y.t1 && t > Y.t1) && (!Y.kos || Y.kos(Q)); }); };
T.yasaNeden = function (Q) { return (Q.mv[Q.p] || 0) < 7 ? 'Teklif için Meclis\'te en az 7 milletvekiliniz olmalı.' : Q.f.b_yasa > Q.tur ? 'Meclis takvimi dolu. ' + (Q.f.b_yasa - Q.tur) + ' tur sonra yeni bir teklif verebilirsiniz.' : ''; };
T.yasaAcik = function (Q) { return Q.tur > 0 && !T.yasaNeden(Q) && T.yasaListe(Q).length > 0; };
T.yasaAc = function (Q) { var L = T.yasaListe(Q); if (L.indexOf(Q.yasaSec) < 0) Q.yasaSec = L[0]; };
T.yasaSec = function (Q, k) { Q.yasaSec = k; Q.yasaM = 0; };
T.yasaUyum = function (Q, k) { var b = T.YASA[k].b[kok(Q.p)]; return Math.round((b === undefined ? .65 : b) * 100); };
T.yasaKulisOlur = function (Q) { return Q.f.yasaKT !== Q.tur && Q.kasa >= .4 && T.yasaAcik(Q); };
T.yasaKulis = function (Q) { if (!T.yasaKulisOlur(Q)) return; Q.f.yasaKT = Q.tur; Q.yasaM = 1; T.e(Q, 'kasa-.4 itibar-.5'); Q.fark = 0; };
T.yasaVer = function (Q) { var k = Q.yasaSec; if (!k || !T.yasaAcik(Q)) return; Q.oyla = { k: 'y_' + k, t: 'evet', m: Q.yasaM ? 1 : 0 }; Q.yasaM = 0; Q.f.b_yasa = Q.tur + (Q.devam ? 2 : 3); };

/* ---------- Oy tahmini ---------- */
var OZAD = { shp: 'Perihan Ulusoy', chp: 'Perihan Ulusoy', dsp: 'Cevat Yalın', dyp: 'Sabiha Eroğuz', rp: 'Halil Demirsoy', anap: 'Nevzat Karahan', hep: 'Şirin Baran', yeni: 'Suat Erdinç' }; // kurmaca adaylar
T.ozAday = function (Q) { return Q.p === 'rp' && !Q.f.sp && Q.yil >= 2007 ? Q.yil < 2012 ? 'Abdullah Gül' : 'Recep Tayyip Erdoğan' : OZAD[Q.p]; };
T.hukAday = function (Q) { var p = Q.huk.pm; return p === Q.p ? { ad: T.ozAday(Q), p: p } : p === 'rp' && !Q.f.sp ? { ad: Q.yil < 2012 ? 'Abdullah Gül' : 'Recep Tayyip Erdoğan', p: p } : { ad: T.lider(Q, p), p: p }; };
var gerekli = function (Q, es) { return es === .5 ? Math.floor(Q.mvTop / 2) + 1 : Math.ceil(Q.mvTop * es - .001); };
var tahmin = function (Q, O, t, m) {
  var s = O.cb ? 1 : yon(t) || (t === 'guvence' ? 1 : t === 'ikna' ? -1 : 0), B = O.cb ? {} : typeof O.b === 'function' ? O.b(Q, t) : O.b, L = [], ev = 0, ben = (Q.mv[Q.p] || 0) / Q.mvTop, w = ben ? .5 + .5 * Math.min(1, ben / .3) : .25;
  T.P.forEach(function (p) {
    var n = Q.mv[p] || 0, r = Q.r[p] === undefined ? 30 : Q.r[p], bir = Q.iktidar && Q.huk.o.indexOf(p) >= 0, b = B[kok(p)], o; if (!n || p === 'dig') return; if (b === undefined) b = .4;
    if (O.cb) { // Meclis'te cumhurbaşkanı seçimi: t = 'aday' (ortak ad ya da hükümetin adayı), 'ben', 'uzlasi', 'hayir'
      if (t === 'ben') o = p === Q.p ? .9 + Q.birlik / 1200 : clamp((r - 36) / 105 + (bir ? .08 + Q.ortak / 420 : 0), 0, .85);
      else if (t === 'uzlasi') o = p === Q.p ? .72 + Q.birlik / 500 : clamp(.16 + (r - 30) / 100 + (Q.itibar - 50) / 240 + (bir ? .06 + Q.ortak / 700 : 0), .03, .93);
      else if (O === T.OY.cb00) o = p === Q.p && t === 'aday' ? .84 : p === Q.p ? .2 : .62;
      else o = p === Q.p ? t === 'aday' ? .94 : .03 : p === Q.huk.pm ? .97 : Q.huk.o.indexOf(p) >= 0 ? .85 : clamp(((T.YAKIN[kok(p) === 'chp' ? 'shp' : p] || {})[Q.huk.pm] || 20) / 300 + (t === 'aday' ? Math.max(0, r - 45) / 160 : 0), 0, .5);
    } else if (p === Q.p) o = O.yasa ? clamp(.6 + b * .3 + Q.birlik / 900, .5, .97) : s > 0 ? Math.max(b, (.9 + Q.birlik / 900) * (.62 + .38 * b)) : s < 0 ? clamp(.12 - Q.birlik / 900, .02, .12) + b * .08 : b; // partisinin çizgisine ters karar fire verdirir
    else o = b + s * w * (Math.max(0, r - 45) / 105 + (Q.itibar - 50) / 420 * (s > 0 ? 1 : .5)) + (bir ? s * (.05 + Q.ortak / 420) : 0) + (t === 'ikna' ? -.08 : 0) + (m ? .08 : 0) - (O.yasa && !bir ? .1 : 0); // teklif sahibine oy yazdırmak istemezler
    o = clamp(o, 0, .985); L.push({ p: p, n: n, o: o, e: Math.round(n * o) }); ev += Math.round(n * o);
  });
  L.sort(function (a, b) { return b.n - a.n; }); return { L: L, evet: ev, gerek: gerekli(Q, O.es), top: Q.mvTop };
};
T.oyTahmin = function (Q, k, t, m) { return tahmin(Q, T.OY[k], t, m); };
var say_ = function (Q, k, t, m) { // gerçek sayım: tahminin çevresinde küçük oynama
  var M = T.oyTahmin(Q, k, t, m), s = 0; M.L.forEach(function (x) { x.e = clamp(Math.round(x.e + (T.tohum(k + t + x.p + Q.tur + (Q.kt || 0)) - .5) * x.n * .05), 0, x.n); s += x.e; }); M.evet = s; return M;
};

/* ---------- Halk oylamaları ---------- */
T.SANDIK = {
  h07: { ad: 'Cumhurbaşkanını halk seçsin mi?', tarih: 1, gun: 69, f: { rp: .93, mhp: .74, chp: .3, dsp: .35, dyp: .68, anap: .68, hep: .7, iyi: .6, dig: .62, yeni: .6 },
    ev: 'Bundan sonra cumhurbaşkanını halk seçecek. Genel seçim de dört yılda bir yapılacak.', hy: 'Halk değişikliği istemedi. Cumhurbaşkanını yine Meclis seçecek. Hükümet sözcüsü sonucu "mesaj" diye yorumladı, mesajın ne olduğunu açıklamadı.',
    e: 'dem+1', h: 'dem+1 kutup-1 !rp-2 #mecCB', le: '2007 halk oylaması kabul edildi', lh: '2007 halk oylaması reddedildi, cumhurbaşkanını Meclis seçmeyi sürdürüyor', r: 'Yüzde 69 evet çıktı.' },
  h10: { ad: 'Anayasa paketi kabul edilsin mi?', tarih: 1, gun: 57.9, f: { rp: .95, mhp: .34, chp: .07, dsp: .1, dyp: .38, anap: .5, hep: .55, iyi: .3, dig: .5, yeni: .5 },
    ev: 'Paket kabul edildi. Otuz yıl sonra ilk kez bir general ifadeye çağrıldı. Yüksek yargının seçimi de değişti.', hy: 'Paket sandıkta kaldı. Yüksek yargının yapısı değişmedi. Darbecilerin yargılanması ayrı bir teklif olarak Meclis\'e geri döndü ve bu kez kimse karşı çıkmadı.',
    e: 'ordu-5 kutup+2', h: 'dem+5 kutup-2 ordu-2 itibar+1 !rp-2 #hsykkaldi', le: '2010 halk oylaması kabul edildi', lh: '2010 halk oylaması reddedildi, yüksek yargının yapısı değişmedi', r: 'Yüzde 57,9 evet çıktı.' },
  ab: { ad: 'Avrupa Birliği\'ne üye olalım mı?', tarih: 0, gun: 62, f: { rp: .5, mhp: .22, chp: .7, dsp: .64, dyp: .56, anap: .78, hep: .9, iyi: .5, dig: .5, yeni: .55 }, ek: function (Q) { return (Q.ab - 84) * .35; },
    ev: 'Halk evet dedi, son imza Ankara\'da atıldı. Edirne\'deki sınır kapısında bir memur, damgasını hatıra olarak saklamak için dilekçe yazdı.', hy: 'Halk hayır dedi. Otuz beş faslın dosyası arşive kalktı. Bir Avrupa komiseri, bunun ilk kez karşı taraftan geldiğini itiraf etti.',
    e: 'ab+15 dem+7 kent+5 *isveren+12 buy+1 itibar+8 oy+3 ordu-8', h: 'ab-14 itibar-4 kutup+3 #abdur', son: function (Q, v) { if (v) Q.f.abUye = Q.yil; }, le: 'Türkiye Avrupa Birliği üyesi oldu', lh: 'Avrupa Birliği üyeliği halk oylamasında reddedildi', r: 'Müzakereler 2018\'den beri fiilen durmuş durumda, üyelik oylaması hiç yapılmadı.' }
};
T.sanTahmin = function (Q, k, t) {
  var S = T.SANDIK[k], s = yon(t), g = {}, top = 0, py = 0; T.G.forEach(function (x) { var v = 0, a = 0; T.P.forEach(function (p) { var o = (Q.g[x][p] || 0), f = p === Q.p ? s > 0 ? .95 : s < 0 ? .06 : S.f[kok(p)] : S.f[kok(p)]; v += o * f; a += o; }); g[x] = v / a * 100; top += T.GRUP[x].pay * g[x]; py += T.GRUP[x].pay; });
  var e = top / py, it = s * clamp((Q.itibar - 45) / 8 + Q.oy[Q.p] * .15, -1, 10) + (S.ek ? S.ek(Q) : 0); return { evet: clamp(e + it, 4, 96), g: g };
};
T.kibTahmin = function (Q, n) { return clamp(24.2 + Math.max(0, (Q.i ? Q.i.yunan : 45) - 46) * .85 + Math.max(0, Q.ab - 56) * .45 + +n, 8, 88); };

/* ---------- Olaylardan gelen oylama, sonraki sahne ---------- */
T.fn.oyla = function (Q, a) { var x = a.split(','), O = T.OY[x[0]]; if (!O) throw new Error('oylama yok: ' + a); if (!O.k || O.k(Q)) Q.oyla = { k: x[0], t: x[1] || 'evet', o: Q.olayId }; };
T.fn.sandik = function (Q, a) { var x = a.split(','); if (!T.SANDIK[x[0]]) throw new Error('sandık yok: ' + a); Q.oyla = { k: x[0], t: x[1], san: 1, o: Q.olayId }; };
T.fn.kibris = function (Q, n) { Q.oyla = { k: 'kibris', t: +n, kib: 1, o: Q.olayId }; };
T.fn.fasil = function (Q, n) { Q.f.abF = clamp((Q.f.abF || 0) + +n, 0, 35); Q.etki.push(['Kapanan fasıl', +n, 0]); };
T.fn.degisti = function (Q, a) { T.log(Q, 'Tarih değişti: ' + a, 0); Q.f.degN = (Q.f.degN || 0) + 1; var M = T.META && T.META[Q.olayId]; Q.kayit[Q.kayit.length - 1].g = M ? M.g.replace(/^Gerçekte /, '') : ''; };
/* Oyuncunun partisinin karar vermediği ortak olaylarda da Meclis oy kullanır */
T.oyOto = function (Q, o) { var m = /^ortak\.h_(\w+)$/.exec(o.sahne), k = m && ({ turkbank: 'gensoru' }[m[1]] || m[1]); if (k && T.OY[k]) T.fn.oyla(Q, k + ',serbest'); };
var eskiAd = T.adlar; T.adlar = function (Q) { eskiAd(Q); if (Q.huk) Q.hukaday = T.hukAday(Q).ad; };
T.oySira = function (Q) {
  if (Q.oyla) return 'oylama';
  if (Q.cbHalk) { Q.cbHalk = 0; T.cbAc(Q, 0); return 'cb_aday'; }
  return '';
};
/* Seçeneğin altında görünen tahmin (T.OYC: derle.js üretir) */
T.oyCip = function (Q, id) {
  var c = (T.OYC || {})[id]; if (!c) return null; var k = c[1], t = c[2], M, O;
  if (c[0] === 'sandik') { M = T.sanTahmin(Q, k, t).evet; return ['Sandık tahmini: yüzde ' + Math.round(M) + ' evet', M > 50]; }
  if (c[0] === 'kibris') { M = T.kibTahmin(Q, +k); return ['Adanın güneyinde evet tahmini: yüzde ' + Math.round(M), M > 50]; }
  O = T.OY[k]; if (O.k && !O.k(Q)) return null; M = T.oyTahmin(Q, k, t);
  if (O.cb) return [(t === 'hayir' ? 'Hükümetin adayına' : t === 'aday' ? 'Bu ada' : 'Adayınıza') + ' tahmini ' + M.evet + ' oy, ' + M.gerek + ' gerekiyor. ' + (M.evet >= M.gerek ? 'Yeter' : 'Yetmez'), M.evet >= M.gerek];
  return ['Meclis tahmini: ' + M.evet + ' evet, ' + M.gerek + ' gerekiyor. ' + (M.evet >= M.gerek ? 'Geçer' : 'Geçmez'), M.evet >= M.gerek];
};

/* ---------- Oylama günü ---------- */
var bitir = function (Q, S, O, v, etki, le, lh) { // arşiv, etkiler, "tarih değişti" işareti
  var M = S.o && T.META && T.META[S.o]; S.deg = O.yasa ? 0 : S.v === O.tarih ? 0 : 1; S.r = O.r || ''; var ad = O.yasa ? (S.v ? 'Yasa çıktı: ' : 'Yasa teklifi reddedildi: ') + O.ad : (S.deg ? 'Tarih değişti: ' : S.tip === 'halk' ? 'Halk oylaması: ' : 'Meclis oylaması: ') + (S.v ? le : lh);
  T.karar(Q, '', ad, etki, !O.yasa && !S.deg ? 1 : 0); if (M && /-/.test(M.t)) { var z = M.t.split('-'), kk = Q.kayit[Q.kayit.length - 1]; kk.y = +z[0]; kk.a = +z[1]; } if (O.r && (S.deg || O.yasa)) Q.kayit[Q.kayit.length - 1].g = O.r; if (S.deg) Q.f.degN = (Q.f.degN || 0) + 1;
  var E = {}; Q.etki = Q.etki.filter(function (x) { if (E[x[0]]) { E[x[0]][1] += x[1]; return false; } E[x[0]] = x; return true; }).filter(function (x) { return x[1]; });
};
T.oyYap = function (Q) {
  var B = Q.oyla, S, O, M, v; if (!B) return; Q.oyla = null;
  if (B.kib) {
    var g = Math.round((T.kibTahmin(Q, B.t) + (T.tohum('kib' + Q.tur + (Q.kt || 0)) - .5) * 2) * 10) / 10, ku = Math.round((64.9 + B.t * .4) * 10) / 10; v = g > 50 && ku > 50 ? 1 : 0;
    S = Q.oyS = { tip: 'kibris', ad: 'Annan Planı oylaması', bar: [['Kuzey: evet', ku], ['Güney: evet', g]], v: v, o: B.o }; Q.oyB = v ? 'Ada birleşiyor' : 'Plan uygulanmadı';
    Q.oyY = v ? 'İki taraftan da evet çıktı. Lefkoşa\'daki kontrol noktasında iki bekçi, kapıyı kimin açacağını konuştu ve birlikte açtı. Avrupa yolundaki en büyük engel kalktı.' : 'Kuzey evet, güney hayır dedi. Yeşil Hat yerinde kaldı. Avrupa yolunda Kıbrıs dosyası açık duruyor.';
    return bitir(Q, S, { tarih: 0, r: 'Güneyde yüzde 75,8 hayır çıktı, plan uygulanmadı.' }, v, v ? 'ab+14 *yunan+15 itibar+6 baris+4 dem+2 oy+1.5 ordu+2 #kibris' : 'ab-1', 'Kıbrıs\'ta iki taraf da evet dedi, ada birleşti', 'Annan Planı uygulanmadı');
  }
  if (B.san) {
    O = T.SANDIK[B.k]; M = T.sanTahmin(Q, B.k, B.t); var e = Math.round((M.evet + (T.tohum('san' + B.k + (Q.kt || 0)) - .5) * 2) * 10) / 10; if (e === 50) e = 50.1; v = e > 50 ? 1 : 0;
    S = Q.oyS = { tip: 'halk', ad: O.ad, evet: e, v: v, il: T.rejIl(Q, M.g, e), o: B.o }; Q.oyB = v ? 'Sandıktan evet çıktı' : 'Sandıktan hayır çıktı'; Q.oyY = 'Yüzde ' + say(e) + ' evet, yüzde ' + say(100 - e) + ' hayır. ' + (v ? O.ev : O.hy);
    var kaz = yon(B.t) ? (yon(B.t) > 0) === !!v ? ' itibar+3 oy+1 birlik+2' : ' itibar-2 oy-.5' : ''; bitir(Q, S, O, v, (v ? O.e : O.h) + kaz, O.le, O.lh); if (O.son) O.son(Q, v); return;
  }
  O = T.OY[B.k];
  if (O.cb) return cbGun(Q, B, O);
  M = say_(Q, B.k, B.t, B.m); v = M.evet >= M.gerek ? 1 : 0;
  S = Q.oyS = { tip: 'meclis', ad: O.ad, L: M.L, evet: M.evet, gerek: M.gerek, top: M.top, v: v, o: B.o, yasa: O.yasa || '' };
  Q.oyY = O.yaz ? O.yaz(Q, S) : v ? O.ev : O.hy; if (B.k === 'uyum' && v && Q.f.idam) Q.oyY = Q.oyY.replace('İdam cezası kalktı, Kürtçe', 'Kürtçe'); v = S.v; Q.oyB = (S.kabul || v ? 'Meclis kabul etti: ' : 'Meclis reddetti: ') + M.evet + ' evet';
  bitir(Q, S, O, v, v ? O.e : O.h, O.le, O.lh); if (O.yasa && v) { Q.f['y_' + O.yasa] = 1; var u = T.yasaUyum(Q, O.yasa); if (u < 45) T.e(Q, 'birlik-' + Math.round((50 - u) / 6), 1); }
  if (O.son) O.son(Q, v, B.t);
};
/* Meclis'in cumhurbaşkanı seçmesi */
var cbGun = function (Q, B, O) {
  var F = B.k === 'cb00' ? { ad: 'Ahmet Necdet Sezer', p: 'dig' } : T.hukAday(Q), N = { ad: 'Nihal Erdemli', p: 'dig', kurgu: 1 }, ben = B.t === 'ben' || B.t === 'uzlasi', A = B.t === 'ben' ? { ad: T.ozAday(Q), p: Q.p } : B.t === 'uzlasi' ? N : F, M = say_(Q, B.k, B.t), K = null, y = '', son = M.evet;
  if (B.k === 'cb00' && !ben && M.evet < M.gerek) M.evet = son = M.gerek; // ortak aday son turda mutlaka seçilir
  if (M.evet >= M.gerek) { K = A; y = ben ? K.ad + ' üçüncü turda ' + son + ' oyla seçildi.' + ((Q.mv[Q.p] || 0) < M.gerek * .75 ? ' Oyların önemli kısmı başka sıralardan geldi, kimse kimin verdiğini sormadı.' : ' Grubunuz üç tur boyunca salondan çıkmadı.') : K.ad + ' ' + son + ' oyla cumhurbaşkanı seçildi. Meclis stenografları alkışın süresini de not etti.'; }
  else {
    var M2 = A === F ? M : say_(Q, B.k, 'hayir'); y = A.ad + ' ' + M.evet + ' oyda kaldı, ' + M.gerek + ' gerekiyordu. ';
    if (B.k === 'cb00') { K = F; y += 'Meclis iki gün sonra ortak aday Ahmet Necdet Sezer\'i seçti.'; }
    else if (A !== F && F.ad !== A.ad && M2.evet >= M2.gerek) { K = F; y += 'Son turda ' + F.ad + ' ' + M2.evet + ' oyla seçildi.'; }
    else if (A !== N) { K = N; y += 'Meclis kilitlenince partiler, siyaset dışından bir adda anlaştı: Anayasa profesörü Nihal Erdemli. Haberi ders anlatırken aldı, dersi bitirip geldi.'; }
    else { K = F; y += 'Seçim yenilenmesin diye partiler son turda ' + F.ad + ' adında birleşti.'; }
  }
  var tarihi = B.k === 'cb00' ? 'Ahmet Necdet Sezer' : B.k === 'cb07' ? 'Abdullah Gül' : '', v = K.ad === tarihi ? 1 : 0; Q.cb = { ad: K.ad, p: K.p, yil: Q.yil };
  var S = Q.oyS = { tip: 'meclis', cb: 1, ad: A.ad + ' için oylar', L: M.L, evet: M.evet, gerek: M.gerek, top: M.top, v: v, o: B.o, kaz: K.ad, benim: K === A ? 1 : 0 }; Q.oyB = K.ad + ' cumhurbaşkanı'; Q.oyY = y + (K.p === Q.p ? ' Çankaya sizde: Her tur itibarınız ve örgütünüz biraz güçlenecek.' : K === N && ben ? ' Kurmaca bir addır, ama kavgasız bir seçimdi.' : '');
  bitir(Q, S, { tarih: 1, r: O.r }, v, K.p === Q.p ? 'itibar+6 birlik+5 oy+2 org+2' : K === A && ben ? 'itibar+7 kutup-6 dem+4 oy+1 birlik+1' : ben ? 'itibar-1 birlik+1' : 'kutup-1', K.ad + ' cumhurbaşkanı seçildi', K.ad + ' cumhurbaşkanı seçildi');
};

/* ---------- Avrupa yolu ---------- */
T.abMuz = function (Q) { return !!Q.devam && !Q.f.abUye && !Q.f.abdur && !!(Q.f.g_devam_muzakere || Q.f.g_devam_muzakeregec); };
T.abTavan = function (Q) { return Q.f.kibris || Q.f.liman ? 35 : 27; };
T.abHiz = function (Q) { return T.abMuz(Q) ? clamp((Q.ab - 68) * .035 + (Q.dem - 65) * .035 + (Q.f.kibris ? .5 : 0) + (Q.f.liman ? .25 : 0) + (Q.iktidar && Q.ab > 52 ? .3 : 0) + (Q.f.abhiz ? .3 : 0) - (Q.sis ? .3 : 0) - .25, 0, 1.5) : 0; };
T.abHazir = function (Q) { return T.abMuz(Q) && (Q.f.abF || 0) >= 34.5 && Q.ab >= 70 && Q.dem >= 62; };
T.abYol = function (Q) { // [aşama, durum: 1 bitti / 0 sırada / -1 kapalı, not]
  var f = Q.f, t = T.an(Q), n = Math.floor(f.abF || 0), aday = Q.devam && (f.g_devam_helsinki || t >= 2000), uy = aday && (f.uyum || (t > 2002.7 && !f.uyumret)), mz = f.g_devam_muzakere || f.g_devam_muzakeregec, hz = T.abHiz(Q), tv = T.abTavan(Q);
  return [['Adaylık', aday ? 1 : 0, aday ? '1999' : 'Gümrük Birliği ve hak reformları yolu hazırlar'], ['Uyum yasaları', uy ? 1 : 0, f.uyumret ? 'Reddedildi. Yasa teklifiyle yeniden getirebilirsiniz' : uy ? 'Tamam' : 'Meclis\'te oylanacak'], ['Müzakere', mz ? 1 : 0, f.abdur ? 'Durdu' : mz ? 'Sürüyor' : 'Uyum yasalarından sonra başlar'],
    ['35 fasıl', f.abUye || n >= 35 ? 1 : 0, f.abUye ? 'Tamam' : mz ? n + ' fasıl kapandı. ' + (n >= tv && tv < 35 ? 'Sekiz fasıl Kıbrıs yüzünden dondu' : hz > .05 ? 'Hız: turda ' + say(Math.round(hz * 10) / 10) : 'İlerlemiyor. Avrupa ve demokrasi göstergeleri yükselmeli') : 'Müzakereden sonra'], ['Üyelik oylaması', f.abUye ? 1 : 0, f.abUye ? f.abUye + ' yılında üye oldunuz' : 'Avrupa 70, demokrasi 62 ve bütün fasıllar gerekir']];
};
var eskiTur = T.rejTur;
T.rejTur = function (Q) {
  eskiTur(Q); var hz = T.abHiz(Q); if (hz) Q.f.abF = clamp((Q.f.abF || 0) + hz, 0, Math.max(T.abTavan(Q), Q.f.abF || 0));
  if (Q.f.abUye) { T.e(Q, 'dem+.7 ab+1 kent+.2 *isveren+.5', 1); Q.buyd += .1; }
  if (Q.f.barisyasa) T.e(Q, 'baris+.8', 1); if (Q.f.bagimsizmb) Q.enfd -= .3; if (Q.f.ifade) T.e(Q, 'dem+.3', 1);
  if (!Q.sis && Q.cb && Q.cb.p === Q.p) T.e(Q, 'itibar+.35 org+.3', 1);
};
root.T = T; if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
