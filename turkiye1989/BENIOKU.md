# Türkiye 1989

1989-2023 Türkiye'sinde bir partiyi yönettiğiniz, telefonda çalışan siyaset ve tarih oyunu.
1972 oyunundan (Anatolian Dawn) ayrı bir klasördedir, ona dokunmaz.

| Yer | İçerik |
| --- | --- |
| `hikaye/00-ortak.txt` | Bütün partilerin yaşadığı tarihî olaylar |
| `hikaye/10-shp.txt` ... | Partilerin kendi hikâyeleri ve kararları |
| `hikaye/70-yeni.txt` | Oyuncunun kurduğu partinin olayları ve kartları |
| `hikaye/80-rejim.txt` | Büyük hamlelerin (refah, güçlü Meclis, başkanlık) olayları |
| `hikaye/85-devam.txt` | 1999 Ağustos'undan 2023'e, "Devam et" diyen oyuncunun olayları |
| `hikaye/90-kartlar.txt` | Gündem kartları ve kulis hamleleri |
| `hikaye/92-secenek.txt` | Kartların yedek seçenekleri: kart her gelişinde havuzundan üçünü gösterir |
| `hikaye/91-danisman.txt` | Danışmanlar ve önerileri |
| `hikaye/partiler.js` | Partiler, kanatlar, başlangıç hikâyeleri |
| `motor/sim.js` | Seçmen, seçim, Meclis, ekonomi, koalisyon hesabı |
| `motor/rehber.js` | Uyarılar, kabine, güvenlik, gazete, tanıtımlar, iller, başarımlar |
| `motor/harita.js` | İl sınırları, il il oy, belediyeler, il gezisi, adaylar, bakanlık pazarlığı |
| `motor/yeni.js` | Rakip hamleleri, kurultay yarışı, partiden kopup yeni parti kurma |
| `motor/kurucu.js` | Oyunun başında parti kurma: kurucu geçmişi, il örgütleri, seçime katılma şartı, kuruluş basamakları |
| `motor/rejim.js` | Büyük hamleler: halk desteği, Meclis oylaması, halk oylaması, etkileri. Kaldırılan sistemlerdeki eski kayıtları dönüştürür |
| `motor/butce.js` | Devlet bütçesi: gelir, gider, borç, harcama yetkisi, kişi başına gelir |
| `motor/devam.js` | Seçim takvimi, bitir ya da devam et, baraj ve ittifaklar, darbeden sonra dönüş |
| `motor/baskan.js` | İki turlu cumhurbaşkanı seçimi |
| `motor/oylama.js` | Tarihi değiştirebilen oylamalar: Meclis, Meclis'te cumhurbaşkanı seçimi, halk oylaması, Avrupa yolu, yasa teklifleri |
| `motor/son.js` | Partinin sonu |
| `motor/bugun.js` | "Günümüz Türkiye" ekranı: konular, kararların izleri, gerçek veriler ve kaynakları |
| `ekran/` | Arayüz: `ekran.js` temel ekranlar, `panel.js` paneller, harita, ayarlar |
| `derle.js` | Metinleri Dendry sahnelerine, sonra tek bir HTML dosyasına çevirir |

## Çalıştırma

    npm install                       # depo kökünde, bir kez
    node turkiye1989/derle.js         # cikti/index.html üretir
    node turkiye1989/test/oyna.js 20  # her hikâyeyi otomatik oynar, hata arar
    node turkiye1989/test/oyna.js 10 shp,dyp kopus  # partiden ayrılıp yeni parti kurarak dener
    node turkiye1989/test/oyna.js 10 yeni            # baştan kurulan partiyi dener
    node turkiye1989/test/oyna.js 6 shp,dyp rejim    # büyük hamleleri dener
    node turkiye1989/test/oyna.js 6 shp,dyp kisa     # 1999'da bitirilen oyunlar
    node turkiye1989/test/ekran.js    # telefon ekranını dener (Playwright)

## Hikâye biçimi

    ## kimlik | yıl-ay | manşet | kısa ad | kaynak bağlantısı
    ? koşul (JavaScript, isteğe bağlı)
    % Gerçekte ne oldu
    Olay metni.
    >* Tarihte yapılan seçim | alt yazı | isci+3 birlik-4 ~dyp+5 | koşul
    Sonuç metni.
    > Başka seçim | alt yazı | etkiler
    >*[shp,rp] Yalnızca bu partilerin tarihte yaptığı seçim | alt yazı | etkiler

`hikaye/70-yeni.txt` oyuncunun kurduğu partinin metinleridir. Orada tarih yerine `+` yazılan olay, koşulu tutunca bir kez gelir.

Etkiler: grup (`isci+3`), gösterge (`dem+4`), parti ilişkisi (`~dyp+5`), rakip oyu (`!dsp-2`), kanat (`k1+4`), sendika, iş dünyası ya da ülke (`*turkis+6`, `*abd-4`), bayrak (`#ad`), fonksiyon (`@istifa`).

Oylama: `@oyla:uyum,evet` (tavır: evet, hayir, serbest; cumhurbaşkanı için aday, ben, uzlasi, hayir), `@sandik:h07,hayir`, `@kibris:4`, `@fasil:2`. Sonucu `motor/oylama.js` hesaplar, bu yüzden seçeneğin metni sonucu önceden söylememelidir. Tarihteki Meclis ve tavırla oynanınca tarihteki sonuç çıkacak biçimde ayarlandı.

Kartlar `## kart:id | başlık | alt yazı | deste | bekleme`, danışmanlar `## dan:id | ad | alt yazı | bekleme | parti` satırıyla başlar. Oynanan kart bir sonraki seçime (genel ya da yerel) kadar dönmez. Bir kartın seçenekleri `92-secenek.txt` içindeki `## ek:id` bloğuyla çoğalır, yeni seçenek hep sona eklenir.

## Teşekkür ve lisans

- Social Democracy: An Alternate History, Autumn Chen (MIT)
- Anatolian Dawn 1972 modunu yapanlar
- Dendry motoru, Ian Millington ve Autumn Chen'in DendryNexus sürümü (MIT)
- İl sınırları: turkey-map-react, Erdi Gökçe (MIT), sadeleştirildi
- 1989, 1994 ve 1999 il belediye sonuçları: Vikipedi

Seçime katılma şartı gerçektir: 2820 sayılı Siyasi Partiler Kanunu, madde 36 (illerin yarısında örgüt ve büyük kongre altı ay önceden, ya da TBMM'de grup). Metin: https://www.qsl.net/ta2iz/KANUN/SIPARK.htm

Büyük hamleler kurgudur. Halk desteği, milletvekili oyları ve kabul eşikleri oyun kuralıdır. Kişi başına gelirin gerçek yolu Vikipedi'dendir (Economy of Turkey), bütçe kalemleri ve borç yolu oyun modelidir. Kayıtlı bir oyunun sahnesi kaldırılırsa oyun aynı turdan sürer.

İl il oy oranları, seçmen gruplarının büyüklükleri ve bölge dağılımları oyun varsayımıdır. Amblemler oyuna özgü çizimlerdir.
