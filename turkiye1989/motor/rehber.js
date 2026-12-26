/* Uyarılar, Bakanlar Kurulu, gazete ve tanıtım metinleri: oyunun o anki durumundan hesaplanır. */
(function (root) {
'use strict';
var T = root.T || require('./sim.js');
var say = T.say;

/* ---------- Bakanlar Kurulu ---------- */
T.BAKANLIK = [['icisleri', 'İçişleri', 'Emniyet ve valiler'], ['maliye', 'Maliye', 'Vergi ve bütçe'], ['disisleri', 'Dışişleri', 'Avrupa ve komşular'], ['calisma', 'Çalışma', 'Ücret ve sendika'], ['egitim', 'Millî Eğitim', 'Okullar ve öğretmenler'], ['saglik', 'Sağlık', 'Hastaneler'], ['tarim', 'Tarım', 'Taban fiyat ve destek'], ['bayindirlik', 'Bayındırlık', 'Yol, baraj, konut']];
var OYUNCU = { 1: ['icisleri'], 2: ['maliye'], 3: ['calisma', 'saglik', 'egitim'], 4: ['tarim', 'bayindirlik'] };
T.kabine = function (Q) {
  var o = Q.huk.o, al = {}, r = {}, istek = T.icinde(Q) && Q.f.bakl && Q.f.bakh === Q.huk.ad ? Q.f.bakl : T.icinde(Q) && Q.f.bk && Q.f.bkh === Q.huk.ad ? OYUNCU[Q.f.bk] : [];
  o.forEach(function (p) { al[p] = 0; });
  istek.forEach(function (b) { r[b] = Q.p; al[Q.p]++; });
  T.BAKANLIK.forEach(function (b) {
    if (r[b[0]]) return; var en = o[0], m = -1;
    o.forEach(function (p) { var v = ((Q.mv[p] || 0) + 10) / (al[p] + 1) * (p === Q.huk.pm ? 1.05 : 1); if (v > m) { m = v; en = p; } });
    r[b[0]] = en; al[en]++;
  });
  return r;
};
T.bakan = function (Q, b) { return T.icinde(Q) && T.kabine(Q)[b] === Q.p; };

/* ---------- Uyarılar: ne yaklaşıyor, ne olur, nasıl önlenir ---------- */
T.uyarilar = function (Q) {
  var U = [], s = T.siradakiSecim(Q), ek = function (agir, ad, ne, nasil) { U.push({ agir: agir, ad: ad, ne: ne, nasil: nasil }); };
  if (Q.bitti) return U;
  if (Q.birlik < 45) ek(Q.birlik < 36, 'Parti içinde isyan büyüyor', 'Birlik ' + Math.round(Q.birlik) + '. 28\'in altına düşerse olağanüstü kurultay toplanır, koltuğu kaybedebilirsiniz.', 'Kulisten kanat liderleriyle yemek yapın, teşkilat sorumlusuna küsleri barıştırın ya da "Kanatlar kavgalı" kartını oynayın.');
  Q.kanat.forEach(function (k) { if (k.g >= 6 && k.m < 24) ek(k.m < 14, k.ad + ' kopmak üzere', 'Memnuniyetleri ' + Math.round(k.m) + '. 6\'ya inerse yarısı partiden ayrılır, oy ve örgüt kaybedersiniz.', 'Kuliste en kırgın kanadı dinleyin. Onları kızdıran kararlardan bir süre kaçının.'); });
  if (Q.ordu >= 60) ek(Q.ordu >= 69, 'Kışlalarda huzursuzluk', 'Ordu gerginliği ' + Math.round(Q.ordu) + '. 76\'ya çıkar ve demokrasi yeterince güçlü değilse darbe olur, oyun biter.', 'Kulisten paşalarla görüşün, hukuk danışmanını çağırın ve orduyu geren kararları erteleyin. Demokrasi göstergesi yükseldikçe darbe zorlaşır.');
  if (Q.iktidar && Q.huk.o.length > 1 && Q.ortak < 38) ek(Q.ortak < 22, 'Koalisyon çatırdıyor', 'Uyum ' + Math.round(Q.ortak) + '. 10\'a inerse hükümet dağılır ve pazarlık yeniden başlar.', '"Ortakla yemek" kartı gelince taviz verin ya da protokole dönün.');
  if (Q.iktidar && T.enfR(Q) >= 90) ek(T.enfR(Q) >= 110, 'Enflasyon oylarınızı eritiyor', 'Yıllık enflasyon yüzde ' + Q.enf + '. Hükümetteyken yüksek enflasyon her tur oy kaybettirir.', 'İktisat danışmanıyla fiyatları soğutun. Bütçe ekranında açığı kapatın: harcamayı kısın ya da vergiyi artırın.');
  if (Q.but && Q.but.b > T.butHesap(Q).borc0 + 14) ek(Q.but.b > T.butHesap(Q).borc0 + 28, 'Devletin borcu büyüyor', 'Borç milli gelirin yüzde ' + Math.round(Q.but.b) + ' kadarı. Faiz giderleri artıyor, kişi başına gelir yavaşlıyor.', 'Bütçe ekranında harcama ya da vergi kalemlerini değiştirin. Muhalefetteyseniz bu yük hükümetin.');
  if (Q.sis && Q.basbakan && s && s.genel && s.ay <= 12) ek(0, 'Her şey tek sandıkta', 'Başkanlık sisteminde cumhurbaşkanı seçimini kaybederseniz hükümeti de kaybedersiniz.', 'İtibarınızı ve öteki partilerle ilişkinizi yükseltin. İkinci turda onların seçmeni belirleyici olur.');
  if (Q.kasa < 1 || (s && s.ay <= 6 && Q.kasa < 2)) ek(0, Q.kasa < 1 ? 'Kasa boş' : 'Kampanya parası eksik', 'Kampanyalar 1 ile 2 arası para ister. Kasa yetmezse borçlanırsınız, örgüt ve itibar düşer. Para isteyen kartlar kilitli kalır.', 'Kulisten kaynak bulun, "Kasa boş" kartını oynayın ya da bir turu pas geçin.');
  if (s && s.genel && s.ay <= 16 && Q.benim < T.baraj(Q) * 1.3 && Q.p !== 'hep' && !(Q.devam && Q.f.blok && Q.f.blok !== 'yok') && !(Q.f.ittifak && Q.f.listeYil === Q.yil)) ek(Q.benim < T.baraj(Q) + .5, 'Baraj tehlikesi', s.ad + ' için ' + (s.ay ? s.ay + ' ay' : 'son günler') + ' kaldı, anketteki oyunuz yüzde ' + say(Q.benim) + '. Yüzde ' + T.baraj(Q) + ' barajının altında Meclis\'e giremezsiniz.', 'Size en yakın seçmen gruplarına hitap eden kartları oynayın. Parti sekmesinde kimlerin oy verdiğine bakın.' + (Q.p === 'yeni' ? ' Seçim ayında bir partiyle aranız iyiyse onun listesinden de girebilirsiniz.' : ''));
  if (Q.p === 'yeni' && s && Q.yp && Q.yp.il && s.ay && !T.girebilir(Q)) { var os = T.orgSay(Q); ek(s.ay <= 12, 'Seçime kendi adınızla giremiyorsunuz', 'Kanuna göre bir parti seçimden en az altı ay önce illerin yarısında örgüt kurmuş ve büyük kongresini yapmış olmalı, ya da Meclis\'te 20 milletvekillik grubu bulunmalı. Şu an ' + os.n + ' ildesiniz, gereken ' + os.yari + '. Kongre ' + (Q.yp.kongre ? 'yapıldı' : 'yapılmadı') + '.', s.ay <= 6 ? 'Altı aylık süre geçti. Milletvekili transfer edip grup kurabilir ya da seçim ayında başka partinin listesinden veya bağımsız adaylarla girebilirsiniz.' : '"İl örgütü aç" hamlesini her tur kullanın. Turu harcamaz, yalnızca kasadan ' + say(T.ilBedel) + ' alır.' + (Q.yp.kongre ? '' : ' Büyük kongreye ' + Math.max(1, Q.f.kurT - Q.tur) * T.adimAy(Q) + ' ay kadar var.')); }
  if (Q.f.kurT - Q.tur <= 2 && Q.f.kurT > Q.tur && T.kurZaman) ek(0, 'Kurultay yaklaşıyor', 'Olağan kurultay ' + (Q.f.kurT - Q.tur) * T.adimAy(Q) + ' ay içinde. Karşınıza bir aday çıkacak.', 'Oylar kanatlara göre dağılır. Parti sekmesinde kırgın kanatlara bakın ve kurultaydan önce gönüllerini alın.');
  return U.sort(function (a, b) { return b.agir - a.agir; });
};

/* ---------- Güvenlik ve devlet ---------- */
var CATISMA = [30, 40, 48, 78, 86, 90, 78, 68, 58, 42, 28, 14, 12, 12, 12, 22, 30, 32, 38, 40, 30, 38, 46, 56, 16, 14, 62, 78, 56, 46, 40, 34, 30, 28, 24]; // yıllara göre göreli yoğunluk (oyun değeri)
var son1 = function (L) { return function (t) { var r = L[0][1]; L.forEach(function (x) { if (t >= x[0]) r = x[1]; }); return r; }; };
var GKB = son1([[1998.6, 'Hüseyin Kıvrıkoğlu'], [2002.66, 'Hilmi Özkök'], [2006.66, 'Yaşar Büyükanıt'], [2008.66, 'İlker Başbuğ'], [2010.66, 'Işık Koşaner'], [2011.6, 'Necdet Özel'], [2015.64, 'Hulusi Akar'], [2018.54, 'Yaşar Güler']]),
  CB = son1([[1982, 'Kenan Evren'], [1989.86, 'Turgut Özal'], [1993.3, 'Süleyman Demirel'], [2000.37, 'Ahmet Necdet Sezer'], [2007.66, 'Abdullah Gül'], [2014.66, 'Recep Tayyip Erdoğan']]);
T.cbTarih = CB;
T.guvenlik = function (Q) {
  var t = T.an(Q), c = CATISMA[Math.min(34, Math.max(0, Q.yil - 1989))] - (Q.baris - 30) * .5;
  return { catisma: T.clamp(c, 3, 100), sokak: T.clamp(Q.kutup * .9 + (T.enfR(Q) - 60) * .15, 3, 100),
    darbe: Math.round(T.clamp((Q.ordu - 35) / 41 * 100 - Math.max(0, Q.dem - 50) * .9, 0, 100)),
    gkb: t < 1990.92 ? 'Necip Torumtay' : t < 1994.6 ? 'Doğan Güreş' : t < 1998.6 ? 'İsmail Hakkı Karadayı' : GKB(t),
    cba: 'Cumhurbaşkanı', cb: Q.cb ? Q.cb.ad : CB(t),
    turkis: t < 1992.95 ? 'Şevket Yılmaz' : t < 2002.95 ? 'Bayram Meral' : t < 2007.95 ? 'Salih Kılıç' : t < 2013.7 ? 'Mustafa Kumlu' : 'Ergün Atalay' };
};
T.catismaYol = CATISMA;
/* İşsizlik ve dolar: gerçek yıllık ortalamalardan yola çıkar, oyundaki ekonomiyle sapar. */
var ISSIZ = [8.6, 8.0, 8.2, 8.5, 8.9, 8.6, 7.6, 6.6, 6.8, 6.9, 7.2, 6.0, 7.8, 9.8, 9.9, 9.7, 9.2, 8.7, 8.9, 9.8, 13.0, 11.0, 9.0, 8.3, 8.9, 9.9, 10.3, 10.9, 10.9, 10.9, 13.7, 13.1, 12.0, 10.8, 10.5],
  DOLAR = [2122, 2609, 4172, 6872, 10985, 29609, 45845, 81405, 151865, 260724, 418783, 625218, 1225588, 1507226, 1500885, 1425500, 1343600, 1428500, 1302900, 1301500, 1550000, 1502800, 1675000, 1796000, 1903800, 2188500, 2720000, 3020100, 3648100, 4828100, 5673800, 7008600, 8850400, 16548600, 23738800];
T.issizlik = function (Q) { return T.clamp(ISSIZ[T.clamp(Q.yil - 1989, 0, 34)] - Q.buyd * .25, 3, 18); };
T.dolar = function (Q) {
  var x = T.clamp(T.an(Q) - 1989.5, 0, 33.999), i = Math.floor(x), v = DOLAR[i] * Math.pow(DOLAR[i + 1] / DOLAR[i], x - i) * Math.exp(Q.enfd / 220);
  var b = v < 10000 ? 50 : v < 100000 ? 500 : 1000; return Math.round(v / b) * b;
};
T.dolarYazi = function (Q) { var d = T.dolar(Q); return Q.yil >= 2005 ? T.say(Math.round(d / 1e4) / 100).replace(/^(\d+)$/, '$1,0') : d.toLocaleString('tr-TR'); }; // 2005'te liradan altı sıfır atıldı
/* Meclis'te mümkün çoğunluklar: en çok üç parti, fazlalık ortak yok */
T.cogunluk = function (Q) {
  var g = Math.floor(Q.mvTop / 2) + 1, L = T.P.filter(function (p) { return p !== 'dig' && Q.mv[p] > 0; }), R = [];
  var yak = function (a, b) { return a === Q.p ? Q.r[b] : b === Q.p ? Q.r[a] : (T.YAKIN[a] || T.YAKIN[b] || {})[T.YAKIN[a] ? b : a] || 25; };
  var bak = function (o) { var s = 0, u = 100, i, j; o.forEach(function (p) { s += Q.mv[p]; }); if (s < g || (o.length > 1 && o.some(function (p) { return s - Q.mv[p] >= g; }))) return; for (i = 0; i < o.length; i++) for (j = i + 1; j < o.length; j++) u = Math.min(u, yak(o[i], o[j])); R.push({ o: o, mv: s, u: Math.round(u) }); };
  L.sort(function (a, b) { return Q.mv[b] - Q.mv[a]; }); L.forEach(function (a, i) { bak([a]); L.forEach(function (b, j) { if (j <= i) return; bak([a, b]); L.forEach(function (c, k) { if (k > j) bak([a, b, c]); }); }); });
  return R.sort(function (a, b) { return b.u - a.u; }).slice(0, 6);
};

/* ---------- Tanıtımlar ---------- */
T.TANIT = {
  shp: 'Erdal İnönü\'nün partisi. Halkçı Parti ile SODEP\'in 1985\'te birleşmesinden doğdu. 1989 yerel seçiminde birinci oldu, 1995\'te CHP\'ye katıldı.',
  chp: 'Atatürk\'ün kurduğu parti. 12 Eylül\'den sonra kapatıldı, 9 Eylül 1992\'de yeniden açıldı. Şubat 1995\'te SHP ile birleşti.',
  dsp: 'Ecevit ailesinin 1985\'te kurduğu merkez sol parti. "Demokratik sol" çizgisini savunur, hiziplere kapalı bir örgütü vardır.',
  dyp: 'Demokrat Parti ve Adalet Partisi geleneğinin 1983\'te kurulan merkez sağ partisi. Gücünü köylüden ve taşradan alır.',
  anap: 'Turgut Özal\'ın 1983\'te kurduğu merkez sağ parti. Piyasa ekonomisini savunur, 1983\'ten 1991\'e kadar ülkeyi tek başına yönetti.',
  rp: 'Necmettin Erbakan\'ın Millî Görüş çizgisindeki İslamcı partisi. 1983\'te kuruldu, Ocak 1998\'de kapatıldı. Yerine Fazilet Partisi (FP) geçti.',
  mhp: 'Alparslan Türkeş\'in ülkücü milliyetçi partisi. Milliyetçi Çalışma Partisi (MÇP), 1993\'te yeniden Milliyetçi Hareket Partisi (MHP) adını aldı.',
  iyi: 'Ekim 2017\'de MHP\'den ayrılan Meral Akşener ve arkadaşlarının kurduğu milliyetçi merkez partisi. 2018 seçimine Millet İttifakı içinde girdi.',
  hep: 'Kürt siyasetinin ilk yasal partilerinden, 1990\'da kuruldu. Kapatıldıkça yerine yenisi geldi: önce Demokrasi Partisi (DEP), sonra Halkın Demokrasi Partisi (HADEP).'
};
/* 1999'dan sonra partilerin tanıtımına eklenen bölüm */
T.TANIT2 = {
  shp: 'Nisan 1999\'da CHP adıyla barajın altında kaldı, 2002\'de Meclis\'e döndü ve ana muhalefet oldu.', chp: 'Nisan 1999\'da barajın altında kaldı, 2002\'de Meclis\'e döndü ve ana muhalefet oldu.', dsp: '1999\'da birinci parti oldu, 2002\'de yüzde 1,2\'ye düştü.', dyp: '2002\'de barajın hemen altında kaldı. Mayıs 2007\'de adını Demokrat Parti (DP) yaptı.', anap: '2002\'de barajın altında kaldı, Ekim 2009\'da Demokrat Parti\'ye katıldı.',
  rp: 'Fazilet Partisi Haziran 2001\'de kapatıldı. Yenilikçiler 14 Ağustos 2001\'de AK Parti\'yi, gelenekçiler Saadet Partisi\'ni kurdu. AK Parti 2002\'den beri iktidarda.', mhp: '1999\'da ikinci parti oldu, 2002\'de baraj altında kaldı, 2007\'de döndü. 2018\'de Cumhur İttifakı\'na katıldı.', hep: 'HADEP\'in ardından DEHAP, DTP ve BDP adlarıyla sürdü. HDP Haziran 2015\'te yüzde 13,1 ile barajı aştı.'
};
T.LIDER = {
  'Erdal İnönü': 'Fizik profesörü, İsmet İnönü\'nün oğlu. Nazik ve esprili üslubuyla tanınır.',
  'Murat Karayalçın': 'Ankara Büyükşehir Belediye Başkanlığından geldi. Ankara metrosunu başlattı.',
  'Hikmet Çetin': 'Diyarbakırlı iktisatçı ve eski dışişleri bakanı. SHP ile CHP birleşirken uzlaşma adıydı.',
  'Deniz Baykal': 'Antalyalı siyaset bilimci. Örgüte hâkimiyetiyle ve sert muhalefetiyle bilinir.',
  'Aydın Güven Gürkan': 'Kamu maliyesi profesörü. Halkçı Parti\'yi SODEP ile birleştirip SHP\'nin ilk genel başkanı oldu.',
  'Bülent Ecevit': 'Şair, gazeteci ve üç kez başbakan. 1974\'te Kıbrıs harekâtı kararını verdi.',
  'Süleyman Demirel': 'Su mühendisi, "Baba" diye anılır. Hükümetten altı kez gitti, yedi kez geldi.',
  'Tansu Çiller': 'İktisat profesörü. Haziran 1993\'te Türkiye\'nin ilk kadın başbakanı oldu.',
  'İsmet Sezgin': 'Aydınlı siyasetçi, Demirel\'in eski yol arkadaşlarından. İçişleri bakanlığı yaptı.',
  'Köksal Toptan': 'Zonguldaklı hukukçu. Millî eğitim bakanlığı yaptı, uzlaşmacı bilinir.',
  'Turgut Özal': 'Elektrik mühendisi. 24 Ocak 1980 kararlarının mimarı, ANAP\'ın kurucusu.',
  'Yıldırım Akbulut': 'Erzincanlı hukukçu. Meclis Başkanlığından başbakanlığa geçti.',
  'Mesut Yılmaz': 'Rizeli siyasetçi. Özal hükümetlerinde dışişleri bakanlığı yaptı.',
  'Hasan Celal Güzel': 'Gaziantepli eski bürokrat. Özal hükümetinde millî eğitim bakanlığı yaptı.',
  'Necmettin Erbakan': 'Makine profesörü, Millî Görüş hareketinin kurucusu. "Ağır sanayi" ve "Adil Düzen" söylemiyle tanınır.',
  'Recai Kutan': 'Malatyalı inşaat mühendisi. Erbakan\'ın en eski çalışma arkadaşlarından.',
  'Abdullah Gül': 'Kayserili iktisatçı. Refah\'ın dış ilişkilerini yürüttü, yenilikçi kanadın sözcülerinden.',
  'Fehmi Işıklar': 'Eski DİSK genel sekreteri. HEP\'in kurucu genel başkanı.',
  'Feridun Yazar': 'Eski Şanlıurfa belediye başkanı ve avukat. Aralık 1991\'de HEP\'in başına geçti.',
  'Ahmet Türk': 'Mardinli siyasetçi. Meclis\'e ilk kez 1973\'te girdi.',
  'Yaşar Kaya': 'Yazar ve gazete sahibi. DEP\'in kurucu genel başkanı.',
  'Hatip Dicle': 'Diyarbakırlı inşaat mühendisi. İnsan Hakları Derneği\'nin Diyarbakır şubesini yönetti.',
  'Murat Bozlak': 'Avukat. HADEP\'in kurucu genel başkanı.',
  'Altan Öymen': 'Gazeteci kökenli siyasetçi. Mayıs 1999\'da CHP genel başkanı oldu.',
  'Kemal Kılıçdaroğlu': 'Tuncelili maliyeci, eski SSK genel müdürü. Mayıs 2010\'da CHP genel başkanı oldu.',
  'Recep Tayyip Erdoğan': 'Eski İstanbul Büyükşehir Belediye Başkanı. Ağustos 2001\'de AK Parti\'nin kurucu genel başkanı oldu.',
  'Ahmet Davutoğlu': 'Siyaset bilimi profesörü, eski dışişleri bakanı.',
  'Binali Yıldırım': 'Gemi mühendisi, uzun süre ulaştırma bakanlığı yaptı. Türkiye\'nin son başbakanı.',
  'Mehmet Ağar': 'Eski emniyet genel müdürü ve içişleri bakanı.',
  'Erkan Mumcu': 'Hukukçu, eski turizm ve kültür bakanı.',
  'Meral Akşener': 'Tarihçi, eski içişleri bakanı. İYİ Parti\'nin kurucusu.',
  'Selahattin Demirtaş': 'Avukat. HDP\'nin eş genel başkanıydı, Kasım 2016\'da tutuklandı.',
  'Zeki Sezer': 'Temmuz 2004\'te Ecevit\'ten sonra DSP genel başkanı oldu.',
  'Alparslan Türkeş': 'Emekli albay. 27 Mayıs 1960 darbesini radyodan duyuran subay, ülkücü hareketin lideri.',
  'Devlet Bahçeli': 'Osmaniyeli iktisatçı. Türkeş\'in ölümünden sonra Temmuz 1997\'de MHP\'nin başına geçti.'
};

/* ---------- Gazete: Memleket Postası (kurmaca) ---------- */
var HAYAT = [ // [yıl, ilk ay, son ay, haber] : dönemin gerçek gündelik hayatı
  [1989, 4, 5, 'Galatasaray, Avrupa Şampiyon Kulüpler Kupası\'nda yarı final oynadı.'], [1989, 6, 12, 'Bulgaristan\'dan zorla göç ettirilen yüz binlerce Türk sınırı geçti. Edirne\'de çadır kentler kuruldu.'],
  [1990, 5, 12, 'Çanak anteni olan evlere komşu akını var. Ülkenin ilk özel televizyonu uydudan yayında.'], [1991, 3, 6, 'Kuzey Irak\'tan kaçan yüz binlerce insan sınır dağlarında. Kamyonlar battaniye taşıyor.'],
  [1992, 3, 5, 'Erzincan 13 Mart depreminin yarasını sarıyor. Yüzlerce kişi öldü.'], [1992, 8, 9, 'Naim Süleymanoğlu Barselona\'da ikinci olimpiyat altınını kazandı.'], [1992, 1, 12, 'Her şehirde yeni bir özel radyo açılıyor.'],
  [1993, 4, 7, 'Özel radyolar kapatıldı. Sürücüler antenlerine siyah kurdele bağlayıp protesto ediyor.'], [1993, 11, 12, 'Galatasaray, Manchester United\'ı eleyip Şampiyonlar Ligi\'ne kaldı.'], [1993, 4, 12, 'Ankara\'da üniversiteliler yeni bir şeyden söz ediyor: internet.'],
  [1994, 3, 12, 'Cep telefonu geldi. Fiyatı bir memurun aylarca çalışmasına denk.'], [1995, 10, 12, 'Afyon Dinar 1 Ekim depreminin ardından çadırlarda kışa hazırlanıyor.'], [1995, 1, 12, 'Bir milyon liralık banknot cüzdanlara girdi. Herkes milyoner, kimse zengin değil.'],
  [1996, 6, 7, 'İstanbul, Birleşmiş Milletler\'in konut zirvesi HABITAT II\'ye ev sahipliği yapıyor.'], [1996, 8, 9, 'Naim Süleymanoğlu Atlanta\'da üçüncü olimpiyat altınını kazandı.'], [1997, 1, 12, 'Beş milyon liralık banknot tedavülde. Bakkallar bozuk para yerine sakız veriyor.'],
  [1999, 8, 12, 'Marmara depremin yarasını sarıyor. Çadır kentlerde okullar açılıyor, mahalleler kolilerce battaniye topluyor.'], [2000, 4, 8, 'Galatasaray, Kopenhag\'da Arsenal\'i penaltılarla yenip UEFA Kupası\'nı kazandı.'], [2001, 4, 12, 'Yazar kasa fırlatan esnafın fotoğrafı hâlâ konuşuluyor. Dolar her sabah ilk haber.'], [2002, 4, 8, 'Millî futbol takımı Dünya Kupası\'nda üçüncü oldu. Sabah maçları için iş yerleri geç açıldı.'],
  [2003, 4, 8, 'Sertab Erener, Riga\'da Eurovision Şarkı Yarışması\'nı kazandı.'], [2004, 4, 8, 'İstanbul NATO zirvesine ev sahipliği yaptı. Eurovision da bu bahar aynı şehirdeydi.'], [2005, 1, 4, 'Liradan altı sıfır atıldı. Herkes eski milyonlarını yeni kuruşa çeviriyor.'], [2005, 5, 8, 'Atatürk Olimpiyat Stadı\'nda Liverpool, üç golü geriden gelip Şampiyonlar Ligi\'ni kazandı.'], [2006, 9, 12, 'Orhan Pamuk Nobel Edebiyat Ödülü\'nü kazandı. Kitapçılarda raf kalmadı.'],
  [2008, 5, 8, 'Millî takım Avrupa Şampiyonası\'nda son dakikalarda kazanarak yarı finale çıktı.'], [2009, 7, 12, 'Kahvelerde ve lokantalarda sigara yasağı başladı. Kapı önleri doldu.'], [2010, 1, 7, 'İstanbul bu yıl Avrupa Kültür Başkenti.'], [2010, 8, 12, 'Millî basketbol takımı, evindeki Dünya Şampiyonası\'nda ikinci oldu.'], [2011, 9, 12, 'Van 23 Ekim depreminin yaralarını sarıyor. Yüzlerce kişi öldü.'], [2012, 1, 12, 'Akıllı telefonlar okul bahçesine girdi. Zorunlu eğitim on iki yıla çıkıyor.'],
  [2013, 9, 12, 'Marmaray açıldı, Boğaz\'ın altından tren geçiyor. İlk günlerde bilet bedavaydı.'], [2014, 5, 8, 'Nuri Bilge Ceylan, Kış Uykusu filmiyle Cannes\'da Altın Palmiye kazandı.'], [2015, 9, 12, 'Savur doğumlu Aziz Sancar Nobel Kimya Ödülü\'nü kazandı.'], [2016, 8, 12, 'Boğaz\'ın üçüncü köprüsü trafiğe açıldı.'], [2017, 1, 12, 'Herkes aynı diziyi aynı saatte izlemiyor artık. Televizyonun yerini telefon ekranı alıyor.'], [2018, 9, 12, 'İstanbul\'un yeni havalimanı açıldı.'],
  [2019, 1, 12, 'Market poşetleri paralı oldu. Bez çantalar moda.'], [2020, 3, 8, 'Okullar kapandı, dersler televizyondan ve bilgisayardan. Büyükler balkondan alkış tutuyor.'], [2021, 5, 9, 'Kadın voleybol takımı Tokyo\'da ülkeyi ekrana kilitledi. Güneyde büyük orman yangınları var.'], [2022, 1, 5, 'Çanakkale Boğazı\'na ilk köprü açıldı.'], [2022, 6, 12, 'Kiralık ev ilanları birkaç saatte kapanıyor. Öğrenciler yurt arıyor.'],
  [1998, 7, 9, 'Adana ve Ceyhan 27 Haziran depreminin enkazını kaldırıyor.'], [1998, 10, 12, 'Cumhuriyet 75 yaşında. Meydanlarda konserler, caddelerde fener alayları var.'], [1999, 1, 4, 'On milyon liralık banknot çıktı. Hesap makinelerine sıfır sığmıyor.']
];
var sec = function (Q, L, tuz) { return L[(Q.yil * 6 + Math.floor(Q.ay / 2) + (tuz || 0)) % L.length]; };
T.gazete = function (Q) {
  var ad = function (p) { return T.ad(Q, p); }, ben = ad(Q.p), B = [], man, alt, n = Q.anket.length, fark = n > 1 ? Q.anket[n - 1][1] - Q.anket[n - 2][1] : 0, s = T.siradakiSecim(Q), U = T.uyarilar(Q);
  var son = Q.son, yeni = son && Q.yil * 12 + Q.ay - son.yil * 12 - son.ay <= T.adimAy(Q), sira = T.P.filter(function (p) { return p !== 'dig'; }).sort(function (a, b) { return Q.oy[b] - Q.oy[a]; });
  var kirgin = Q.kanat.slice().sort(function (a, b) { return a.m - b.m; })[0], guclu = Q.kanat.slice().sort(function (a, b) { return b.g - a.g; })[0];
  if (yeni) { man = 'Sandıktan ' + ad(son.sira[0]) + ' çıktı'; alt = ben + ' yüzde ' + say(son.oy[Q.p]) + ' oy aldı.'; if (son.it[Q.p]) alt = ben + ' adayları ' + ad(son.it[Q.p]) + ' listesinden Meclis\'e girdi.'; }
  else if (Q.sis && Q.tur - Q.sis.tur < 2) { man = 'Başbakanlığın tabelası söküldü'; alt = 'Başkanlık sistemi ilk haftalarını yaşıyor.'; }
  else if (Q.gmec && Q.tur - Q.gmec.tur < 2) { man = 'Bakanlar hesap kuyruğunda'; alt = 'Güçlü Meclis düzeni ilk haftalarını yaşıyor.'; }
  else if (Q.rej && Q.rej.gecti) { man = 'Ülke sandığa gidiyor: Evet mi, hayır mı?'; alt = T.REJ[Q.rej.k].ad + ' halk oylamasında. Tahminler yüzde ' + Math.round(T.rejHalk(Q, Q.rej.k)) + ' evet diyor.'; }
  else if (Q.ordu >= 66) { man = sec(Q, ['Ankara\'da ışıklar geç sönüyor', 'Paşalar konuştu, siyaset sustu', 'Karargâhtan uzun toplantı']); alt = 'Hükümet ve muhalefet komutanların ne dediğini öğrenmeye çalışıyor.'; }
  else if (Q.iktidar && Q.huk.o.length > 1 && Q.ortak < 30) { man = 'Ortaklar selamı kesti'; alt = Q.huk.ad + ' için kulislerde ömür biçiliyor.'; }
  else if (Q.birlik < 40) { man = ben + '\'de bıçaklar çekildi'; alt = kirgin.ad + ' Genel Merkez\'e açıkça karşı çıkıyor.'; }
  else if (T.enfR(Q) >= 95) { man = sec(Q, ['Etiketler sabah başka, akşam başka', 'File boş, cüzdan sıfır dolu', 'Maaş ayın onunu göremedi']); alt = 'Yıllık enflasyon yüzde ' + Q.enf + '.'; }
  else if (s && s.ay <= 6) { man = sec(Q, ['Meydanlar ısındı', 'Liderler yollarda', 'Afiş kâğıdı kalmadı']); alt = s.ad + ' kapıda. Anketlerde ' + ad(sira[0]) + ' önde.'; }
  else if (fark >= .8) { man = ben + ' yükseliyor'; alt = 'Son ankette ' + say(fark) + ' puan artış var.'; }
  else if (fark <= -.8) { man = ben + ' kan kaybediyor'; alt = 'Son ankette ' + say(-fark) + ' puan düşüş var.'; }
  else if (Q.buy < 0) { man = 'Kepenkler erken iniyor'; alt = 'Ekonomi küçülüyor, işsizlik büyüyor.'; }
  else { man = sec(Q, Q.iktidar ? ['Kabine gece yarısına kadar toplandı', 'Hükümetten tasarruf genelgesi', 'Bakanlar il il geziyor', 'Güvenoyu yetti, geçim yetmedi'] : ['Muhalefet Meclis\'i sabaha kadar çalıştırdı', 'Gensoru bir oyla reddedildi', 'Lider otobüsleri yola çıktı', 'Genel Kurul\'da su bardakları uçtu']); alt = Q.huk.ad + ' işbaşında, ' + T.basAd(Q) + ' ' + Q.huk.kisi + '.'; }
  B.push(['Siyaset', Q.huk.ad + ' ' + (T.TOPLAM ? Q.huk.o.reduce(function (t, p) { return t + (Q.mv[p] || 0); }, 0) : '') + ' sandalyeyle ülkeyi yönetiyor. Çoğunluk için ' + (Math.floor(Q.mvTop / 2) + 1) + ' gerekiyor. ' + (Q.iktidar ? ben + ' hükümetin ' + (Q.basbakan ? 'başında' : 'ortağı') + '.' : ben + ' muhalefette.')]);
  if (Q.rej) B.push(['Anayasa kavgası', T.REJ[Q.rej.k].ad + ' projesi kahvede, berberde ve düğünde konuşuluyor. Halk desteği yüzde ' + Math.round(T.rejHalk(Q, Q.rej.k)) + ' dolayında.']); 
  var rk = Q.rk ? Q.rk.son.filter(function (x) { return x.t === Q.tur; }) : []; if (rk.length) B.push(['Rakip cephesi', rk.map(function (x) { return x.ne; }).join(' ')]);
  B.push(['Çarşı pazar', 'Yıllık enflasyon yüzde ' + Q.enf + ', büyüme ' + (Q.buy < 0 ? 'eksi ' : '') + 'yüzde ' + say(Math.abs(Q.buy)) + '. ' + (T.enfR(Q) >= 90 ? 'Ev sahipleri kirayı dolarla istiyor.' : T.enfR(Q) >= 70 ? 'Pazarcılar etiket yazmaktan vazgeçti, fiyatı bağırıyor.' : 'Esnaf veresiye defterini inceltmeye çalışıyor.')]);
  B.push(['Anket', 'İlk üç sıra: ' + sira.slice(0, 3).map(function (p) { return ad(p) + ' yüzde ' + say(Q.oy[p]); }).join(', ') + '. ' + (sira.indexOf(Q.p) > 2 ? ben + ' yüzde ' + say(Q.benim) + ' ile ' + (sira.indexOf(Q.p) + 1) + '. sırada. ' : '') + (s ? s.ad + ' için ' + (s.ay ? s.ay + ' ay var.' : 'geri sayım bitti.') : '')]);
  B.push([ben + ' kulisi', 'Partide en güçlü grup ' + guclu.ad + '. ' + (kirgin.m < 35 ? kirgin.ad + ' kırgın, kendi aralarında toplanıyor.' : Q.birlik >= 58 ? 'Genel Merkez\'de sular durgun.' : 'Koridorda herkes selamlaşıyor, kimse uzun konuşmuyor.')]);
  B.push(['Ankara fısıltısı', Q.ordu >= 60 ? 'Orduevlerinde siyaset konuşuluyor. Bu şehirde herkes bunun ne demek olduğunu bilir.' : Q.kutup >= 60 ? 'Meclis lokantasında bile masalar ayrıldı. Garsonlar iki ayrı servis yapıyor.' : Q.dem >= 65 ? 'Yazarlar bu ara savcılıktan çok imza gününe gidiyor.' : 'Milletvekilleri tatil hesabı yapıyor, danışmanları seçim hesabı.']);
  var h = HAYAT.filter(function (x) { return x[0] === Q.yil && Q.ay >= x[1] && Q.ay <= x[2]; })[0]; if (h) B.push(['Gündelik hayat', h[3]]);
  return { ad: 'Memleket Postası', manset: man, alt: alt, b: B, sayi: Q.tur + 1, uyari: U.length };
};
/* ---------- İl il sonuç (oyun tahmini: bölge sonucu + illerin bilinen eğilimleri) ---------- */
T.IL = '1,Adana,akd,7,5|2,Adıyaman,gdo,10,5|3,Afyon,ege,4,4|4,Ağrı,dog,14,3|5,Amasya,bka,8,2|6,Ankara,ank,6,2|7,Antalya,akd,4,6|8,Artvin,dka,13,1|9,Aydın,ege,1,5|10,Balıkesir,mar,2,3|11,Bilecik,mar,4,2|12,Bingöl,dog,12,3|13,Bitlis,dog,13,4|14,Bolu,bka,5,2|15,Burdur,akd,3,5|16,Bursa,mar,2,2|17,Çanakkale,mar,0,2|18,Çankırı,ica,6,1|19,Çorum,bka,7,1|20,Denizli,ege,2,4|21,Diyarbakır,gdo,11,4|22,Edirne,mar,0,0|23,Elazığ,dog,10,3|24,Erzincan,dog,10,2|25,Erzurum,dog,13,2|26,Eskişehir,ica,4,3|27,Gaziantep,gdo,9,5|28,Giresun,dka,10,1|29,Gümüşhane,dka,11,2|30,Hakkâri,dog,15,5|31,Hatay,akd,8,6|32,Isparta,akd,4,5|33,İçel,akd,7,6|34,İstanbul,ist,2,1|35,İzmir,ege,1,4|36,Kars,dog,14,2|37,Kastamonu,bka,6,0|38,Kayseri,ica,8,3|39,Kırklareli,mar,1,0|40,Kırşehir,ica,7,3|41,Kocaeli,mar,3,1|42,Konya,ica,5,4|43,Kütahya,ege,3,3|44,Malatya,dog,10,4|45,Manisa,ege,1,3|46,Kahramanmaraş,akd,9,4|47,Mardin,gdo,12,5|48,Muğla,ege,2,5|49,Muş,dog,13,3|50,Nevşehir,ica,7,4|51,Niğde,ica,8,4|52,Ordu,dka,9,1|53,Rize,dka,12,1|54,Sakarya,mar,4,1|55,Samsun,bka,8,1|56,Siirt,gdo,13,5|57,Sinop,bka,7,0|58,Sivas,ica,9,3|59,Tekirdağ,mar,1,1|60,Tokat,bka,9,2|61,Trabzon,dka,11,1|62,Tunceli,dog,11,3|63,Şanlıurfa,gdo,11,5|64,Uşak,ege,3,4|65,Van,dog,14,4|66,Yozgat,ica,7,2|67,Zonguldak,bka,4,0|68,Aksaray,ica,6,4|69,Bayburt,dka,12,2|70,Karaman,ica,6,5|71,Kırıkkale,ica,6,3|72,Batman,gdo,12,4|73,Şırnak,gdo,14,5|74,Bartın,bka,5,0|75,Ardahan,dog,14,1|76,Iğdır,dog,15,2|77,Yalova,mar,3,2|78,Karabük,bka,5,1|79,Kilis,gdo,9,6|80,Osmaniye,akd,8,5';
T.IL = T.IL.split('|').map(function (s) { var x = s.split(','); return { no: +x[0], ad: x[1], b: x[2], x: +x[3], y: +x[4] }; });
var KURULUS = { 68: 1989.45, 69: 1989.45, 70: 1989.45, 71: 1989.45, 72: 1990.4, 73: 1990.4, 74: 1991.65, 75: 1992.4, 76: 1992.4, 77: 1995.4, 78: 1995.4, 79: 1995.4, 80: 1996.8 };
var KALE = {
  shp: { 62: 1, 8: .3, 75: .5, 24: .3, 22: .3, 33: .2, 31: .3, 58: .15 }, dsp: { 67: .5, 74: .35, 22: .3, 39: .4, 59: .3, 26: .3, 57: .3, 52: .3 },
  dyp: { 32: .7, 15: .4, 9: .3, 16: .2, 48: .2, 45: .2, 55: .15 }, anap: { 53: .6, 44: .4, 61: .2, 4: .2, 35: .15 },
  rp: { 42: .5, 46: .35, 63: .2, 12: .7, 58: .3, 23: .45, 38: .45, 54: .4, 29: .2, 25: .35, 2: .3, 72: .2, 61: .15 },
  mhp: { 66: .7, 80: 1, 40: .4, 25: .35, 60: .35, 18: .5, 29: .4, 71: .3, 76: .5, 79: .3, 3: .2, 68: .3, 70: .2, 1: .1, 33: .2 },
  hep: { 21: .6, 30: 1, 72: .6, 73: .6, 65: .5, 56: .4, 4: .4, 47: .4, 49: .4, 76: .3, 62: .2, 25: -1.2, 24: -1.5, 23: -1, 44: -1.2, 36: -.6, 75: -.6, 27: -.7, 79: -1.2, 2: -.6, 63: -.2 }
};
KALE.chp = KALE.shp;
KALE.iyi = { 32: .35, 15: .35, 48: .25, 51: .25, 7: .2, 26: .15, 64: .15, 22: .15, 40: .15 };
/* 2002'den sonra değişen kaleler */
T.KALE2 = { chp: { 62: .6, 35: .5, 48: .45, 22: .55, 39: .55, 59: .45, 9: .3, 7: .25, 17: .25, 10: .2, 8: .2, 20: .25, 6: .1, 31: .3, 33: .2, 26: .2, 63: -.8, 53: -.3, 42: -.4, 46: -.3, 25: -.6 },
  rp: { 42: .3, 46: .35, 38: .25, 53: .4, 61: .2, 25: .3, 44: .3, 54: .2, 55: .15, 58: .2, 63: .25, 69: .3, 14: .15, 35: -.35, 48: -.35, 62: -.8, 22: -.45, 39: -.4, 59: -.25, 9: -.2, 17: -.1 } };
T.KALE2.shp = T.KALE2.chp;
T.KALE = KALE; T.KURULUS = KURULUS;

/* ---------- Başarımlar ---------- */
T.BASARIM = [
  ['ilk', 'On yılın sonu', 'Bir hikâyeyi 1999\'a kadar götür.', function (Q) { return (Q.bugun && Q.sonTur === 'secim') || !!Q.devam; }],
  ['uzun', 'Yüzüncü yıl', 'Devam et ve bir hikâyeyi 2023\'e kadar götür.', function (Q) { return Q.bugun && Q.devam && Q.yil >= 2023; }],
  ['cumhur', 'Çankaya yokuşu', 'Cumhurbaşkanı seçimini kazan.', function (Q) { return Q.f.cbKaz > 0; }],
  ['degis', 'Tarih başka yazıldı', 'Bir tarihî olayın sonucunu değiştir.', function (Q) { return Q.f.degN > 0; }],
  ['degis5', 'Paralel evren', 'Aynı oyunda beş tarihî olayın sonucunu değiştir.', function (Q) { return Q.f.degN >= 5; }],
  ['abuye', 'Avrupa başkenti', 'Türkiye\'yi Avrupa Birliği\'ne üye yap.', function (Q) { return !!Q.f.abUye; }],
  ['yasa', 'Kanun koyucu', 'Üç yasa teklifini Meclis\'ten geçir.', function (Q) { return Object.keys(Q.f).filter(function (k) { return /^y_/.test(k); }).length >= 3; }],
  ['refah', 'Üçüncü paket', 'Refahı üç kez artır.', function (Q) { return Q.refah >= 3; }],
  ['gelir', 'Cüzdan kalınlaştı', 'Kişi başına yıllık geliri gerçekte olduğundan yüzde 20 yukarı çıkar.', function (Q) { return Q.but && Q.but.kd >= .183; }],
  ['donus', 'Kapı yeniden açıldı', 'Darbeden sonra siyasete dön ve bir genel seçimde barajı aş.', function (Q) { return Q.f.darbeN && Q.son && Q.son.tur === 'genel' && Q.son.mv && Q.son.mv[Q.p] > 0 && Q.son.tur_ > Q.f.darbeT; }],
  ['birinci', 'Sandığın birincisi', 'Bir genel seçimden birinci parti çık.', function (Q) { return Q.secimler.some(function (s) { return s.tur === 'genel' && s.benimSira === 1; }); }],
  ['tek', 'Ortağa gerek yok', 'Seçimden sonra tek başına hükümet kur.', function (Q) { return Q.iktidar && Q.huk.o.length === 1 && !Q.huk.tarih; }],
  ['basbakan', 'Çankaya\'dan davet', 'Tarihte olmayan bir koalisyonda başbakanlığı al.', function (Q) { return Q.basbakan && !Q.huk.tarih && Q.huk.o.length > 1; }],
  ['uclu', 'Üç kişilik masa', 'Üç partili bir koalisyona gir.', function (Q) { return Q.iktidar && Q.huk.o.length === 3; }],
  ['kilpayi', 'Kıl payı', 'Barajı yüzde 10 ile 11 arasında bir oyla geç.', function (Q) { return Q.secimler.some(function (s) { return s.tur === 'genel' && s.oy[Q.p] >= 10 && s.oy[Q.p] < 11; }); }],
  ['tarihci', 'Tarihçi', 'Kararlarının en az yüzde 80\'i tarihtekiyle aynı olsun.', function (Q) { return Q.bugun && Q.kararN >= 6 && Q.yakin >= 80; }],
  ['baskayol', 'Başka bir yol', 'Kararlarının en çok yüzde 15\'i tarihtekiyle aynı olsun.', function (Q) { return Q.bugun && Q.kararN >= 6 && Q.yakin <= 15; }],
  ['baris', 'Güvercin havalandı', 'Barış umudunu 75\'e çıkar.', function (Q) { return Q.baris >= 75; }],
  ['demokrat', 'Konuşan ülke', 'Demokrasi göstergesini 80\'e çıkar.', function (Q) { return Q.dem >= 80; }],
  ['ucuz', 'Etiketçinin tatili', 'Yıllık enflasyonu 2000\'den önce 50\'nin altına indir.', function (Q) { return Q.enf < 50 && Q.yil < 2000; }],
  ['aile', 'Mutlu aile', 'Parti birliğini 75\'e çıkar.', function (Q) { return Q.birlik >= 75; }],
  ['kasa', 'Muhasebecinin rüyası', 'Kasayı 11\'e çıkar.', function (Q) { return Q.kasa >= 11; }],
  ['kapanmaz', 'Kapıya mühür vurulamadı', 'Refah Partisi\'ni kapatılmaktan kurtar.', function (Q) { return !!Q.f.kapanmadi; }],
  ['bugun', 'Başka bir Türkiye', 'Günümüz Türkiye ekranında en iyi sonucu gör.', function (Q) { return Q.bugun && Q.bugun.puan >= 62 && Q.sonTur === 'secim'; }],
  ['agir', 'Tarihin ağırlığı', 'Bir hikâyeyi "Ağır" ayarında bitir.', function (Q) { return Q.bugun && Q.zor === 2 && Q.sonTur === 'secim'; }],
  ['mars', 'Radyoda marş', 'Bir darbeyle oyunu kaybet.', function (Q) { return Q.sonTur === 'darbe'; }],
  ['harita', 'Haritayı boyadın', 'Bir seçimde en az 25 ilde birinci parti ol.', function (Q) { return Q.secimler.some(function (s) { var n = 0; [s.il, s.yer].forEach(function (r) { var k = 0; for (var x in r || {}) if (r[x][0] === Q.p) k++; n = Math.max(n, k); }); return n >= 25; }); }],
  ['uckent', 'Üç büyükler', 'İstanbul, Ankara ve İzmir belediyelerini aynı anda yönet.', function (Q) { return Q.bsk && [34, 6, 35].every(function (n) { return T.bskP(Q, n) === Q.p; }); }],
  ['rejim', 'Sistemi değiştirdin', 'Başkanlığı ya da güçlü Meclis\'i halk oylamasından geçir.', function (Q) { return !!(Q.gmec || (Q.sis && !Q.sis.tarih)); }],
  ['hayir', 'Sandıktan hayır çıktı', 'Bir halk oylamasını kaybet.', function (Q) { return !!Q.f.rejHayir; }],
  ['kurucu', 'Kendi tabelan', 'Baştan ya da partinden ayrılarak yeni bir parti kur.', function (Q) { return Q.p === 'yeni'; }],
  ['yenibaraj', 'Apartman katından Meclis\'e', 'Kurduğun partiyle yüzde 10 barajını aş.', function (Q) { return Q.p === 'yeni' && Q.secimler.some(function (s) { return s.tur === 'genel' && s.oy.yeni >= 10; }); }],
  ['delege', 'Delege ustası', 'İki kurultay kazan.', function (Q) { return Q.f.kurWin >= 2; }],
  ['alti', 'Altı pusula', 'Altı partinin hepsiyle en az bir hikâye bitir.', function (Q, B) { return (B.partiler || []).filter(function (p) { return T.SIRA.indexOf(p) >= 0; }).length >= 6; }],
  ['sifirdan', 'Sıfırdan', 'Oyunun başında kurduğun partiyi 1999\'a kadar yaşat.', function (Q) { return Q.yp && Q.yp.kok && ((Q.bugun && Q.sonTur === 'secim') || !!Q.devam); }],
  ['ilkbel', 'İlk makam odası', 'Baştan kurduğun partiyle bir belediye kazan.', function (Q) { return Q.yp && Q.yp.kok && Q.p === 'yeni' && T.belSay(Q, 'yeni') > 0; }]
];
if (typeof module !== 'undefined') module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
