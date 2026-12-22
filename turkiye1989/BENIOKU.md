# Türkiye 1989

1989-1999 Türkiye'sinde bir partiyi yönettiğiniz, telefonda çalışan siyaset ve tarih oyunu.
1972 oyunundan (Anatolian Dawn) ayrı bir klasördedir, ona dokunmaz.

| Yer | İçerik |
| --- | --- |
| `hikaye/00-ortak.txt` | Bütün partilerin yaşadığı tarihî olaylar |
| `hikaye/10-shp.txt` ... | Partilerin kendi hikâyeleri ve kararları |
| `hikaye/90-kartlar.txt` | Gündem kartları ve kulis hamleleri |
| `hikaye/partiler.js` | Partiler, kanatlar, başlangıç hikâyeleri |
| `motor/sim.js` | Seçmen, seçim, Meclis, ekonomi, koalisyon hesabı |
| `motor/son.js` | Oyun sonu ve "Günümüz Türkiye" ekranı |
| `ekran/` | Telefon arayüzü |
| `derle.js` | Metinleri Dendry sahnelerine, sonra tek bir HTML dosyasına çevirir |

## Çalıştırma

    npm install                       # depo kökünde, bir kez
    node turkiye1989/derle.js         # cikti/index.html üretir
    node turkiye1989/test/oyna.js 20  # her hikâyeyi otomatik oynar, hata arar
    node turkiye1989/test/ekran.js    # telefon ekranını dener (Playwright)

## Hikâye biçimi

    ## kimlik | yıl-ay | manşet | kısa ad | kaynak bağlantısı
    ? koşul (JavaScript, isteğe bağlı)
    % Gerçekte ne oldu
    Olay metni.
    >* Tarihte yapılan seçim | alt yazı | isci+3 birlik-4 ~dyp+5 | koşul
    Sonuç metni.
    > Başka seçim | alt yazı | etkiler

Etkiler: grup (`isci+3`), gösterge (`dem+4`), parti ilişkisi (`~dyp+5`), rakip oyu (`!dsp-2`), kanat (`k1+4`), bayrak (`#ad`), fonksiyon (`@istifa`).

## Teşekkür ve lisans

- Social Democracy: An Alternate History, Autumn Chen (MIT)
- Anatolian Dawn 1972 modunu yapanlar
- Dendry motoru, Ian Millington ve Autumn Chen'in DendryNexus sürümü (MIT)

Seçmen gruplarının büyüklükleri ve bölge dağılımları oyun varsayımıdır. Amblemler oyuna özgü çizimlerdir.
