/* Paneller, Türkiye haritası, seçim yaptıran ekranlar, ayarlar ve ana çizim.
   derle.js bu dosyayı ekran.js'nin sonuna, aynı fonksiyonun içine ekler. */

/* ---- Türkiye haritası ---- */
var ilSec = 0, buyut = 0, hm = 'genel', kay = 0;
var ulkeSvg = function (boya, secili) {
  var h = ''; T.IL.concat([{ no: 81 }]).forEach(function (i) { var b = boya(i.no); h += '<path data-il="' + i.no + '" d="' + T.HARITA[i.no].d + '" fill="' + b[0] + '" fill-opacity="' + b[1] + '"/>'; });
  (secili || []).forEach(function (n) { h += '<path class="sil" d="' + T.HARITA[n].d + '"/>'; });
  return '<div class="tr' + (buyut ? ' b' : '') + '"><svg viewBox="' + T.HARITA_KUTU + '" role="img" aria-label="Türkiye haritası, iller">' + h + '</svg></div>';
};
var koyuluk = function (f) { return f < 3 ? .55 : f < 8 ? .78 : 1; };
var haritaAlt = function (q) {
  return '<div class="halt"><label class="ilsec"><span>İle dokunun ya da listeden seçin</span><select data-ils><option value="0">İl seçin</option>' + T.IL.filter(function (i) { return T.ilVar(q, i.no); }).sort(function (a, b) { return a.ad.localeCompare(b.ad, 'tr'); }).map(function (i) { return '<option value="' + i.no + '"' + (i.no === ilSec ? ' selected' : '') + '>' + i.ad + '</option>'; }).join('') + '</select></label><button class="kucuk" data-is="buyut">' + (buyut ? 'Küçült' : 'Büyüt') + '</button></div>';
};
var ilSayim = function (r, kim, ad) {
  var n = {}; Object.keys(r).forEach(function (i) { var p = kim(r[i], i); n[p] = (n[p] || 0) + 1; });
  return '<div class="lejant">' + Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }).map(function (p) { return '<span><i style="--r:' + renk(p) + '"></i>' + esc(p === 'dig' ? 'Bağımsız' : ad(p)) + ' ' + n[p] + ' il</span>'; }).join('') + '</div>';
};
var ilBar = function (v, ad, q) {
  var L = T.sirala(v).slice(0, 4), m = v[L[0]]; if (L.indexOf(q.p) < 0) L.push(q.p);
  return '<ul class="oylar">' + L.map(function (p) { return '<li class="' + (p === q.p ? 'ben' : '') + '"><span>' + esc(ad(p)) + '</span><div class="yolcuk"><i style="width:' + v[p] / m * 100 + '%;--r:' + renk(p) + '"></i></div><span>%' + say(v[p]) + '</span></li>'; }).join('') + '</ul>';
};
/* Harita kipleri: anketler, belediyeler ve geçmiş seçimler */
var kipler = function (q) {
  var L = [['genel', 'Genel seçim anketi'], ['yerel', 'Belediye anketi'], ['ben', 'Sizin oyunuz'], ['bsk', 'Bugünkü belediyeler']];
  if (q.rk && Object.keys(q.rk.il).some(function (p) { return p !== q.p && Object.keys(q.rk.il[p]).length; })) L.push(['rakip', 'Rakip mitingleri']);
  T.gercekYerel(q).forEach(function (y) { L.push(['g' + y, y + ' yerel (gerçek)']); });
  q.secimler.forEach(function (s, i) { if (s.il && s.tur === 'genel') L.push(['s' + i, (s.yil === 2015 ? T.AY[s.ay] + ' ' : '') + s.yil + ' genel']); if (s.yer) { L.push(['y' + i, s.yil + ' yerel']); if (T.GERCEK_YEREL[s.yil]) L.push(['g' + s.yil, s.yil + ' yerel (gerçek)']); } });
  return L;
};
var haritaKip = function (q, k) { // boya(il), sayim, not, ay(il)
  var ad = function (p) { return T.ad(q, p); }, c = k[0], n = +k.slice(1), v, m = 0, r;
  if (k === 'genel' || k === 'yerel' || k === 'ben') {
    v = k === 'yerel' ? T.yerelOy(q) : T.ilOy(q); for (var i in v) m = Math.max(m, v[i][q.p]);
    return {
      boya: function (no) { var o = v[T.ilKim(v, no)], a = T.sirala(o); return k === 'ben' ? [renk(q.p), Math.max(.06, o[q.p] / m)] : [renk(a[0]), koyuluk(o[a[0]] - o[a[1]])]; },
      sayim: k === 'ben' ? '<p class="not">En koyu ilde oyunuz yüzde ' + say(m) + '.</p>' : ilSayim(v, function (o) { return T.sirala(o)[0]; }, ad),
      not: k === 'yerel' ? 'Belediye başkanlığı için oyunun tahmini. Görevdeki başkan, güçlü örgüt ve iyi aday avantaj sağlar.' : 'İl il oranlar oyunun tahminidir, gerçek anket değildir.',
      ay: function (no) { return ilBar(v[no], ad, q); }
    };
  }
  if (k === 'rakip') {
    var kimde = function (no) { var en = '', b = .02; no = T.ilKim(T.ilOy(q), no); for (var p in q.rk.il) if (p !== q.p && q.rk.il[p][no] > b) { b = q.rk.il[p][no]; en = p; } return en; };
    return {
      boya: function (no) { var p = kimde(no); return p ? [renk(p), 1] : ['#8a8f98', .3]; }, sayim: '',
      not: 'Renkli illerde son aylarda bir rakip miting yaptı ve oyunu artırdı. Etkisi birkaç turda söner. İl gezisiyle karşılık verebilirsiniz.',
      ay: function (no) { var p = kimde(no); return '<p>' + (p ? '<strong>' + esc(ad(p)) + '</strong> burada yakın zamanda miting yaptı.' : 'Son aylarda rakip mitingi yok.') + '</p>'; }
    };
  }
  if (k === 'bsk' || c === 'g') {
    var kim, a2 = ad; r = k === 'bsk' ? T.bsk(q) : T.GERCEK_YEREL[n];
    kim = k === 'bsk' ? function (x, no) { return T.bskP(q, no); } : function (x, no) { return r[T.ilKim(r, no)]; };
    if (c === 'g') a2 = function (p) { return p === 'mhp' ? (n < 1993 ? 'MÇP' : 'MHP') : p === 'rp' && n === 1999 ? 'FP' : p === 'hep' ? 'HADEP' : T.PARTI[p].ad; };
    return {
      boya: function (no) { return [renk(kim(0, no)), 1]; }, sayim: ilSayim(r, kim, a2),
      not: c === 'g' ? 'Gerçek sonuç: il merkezi belediye başkanlıkları. <a href="' + T.KAYNAK_YEREL(n) + '" target="_blank" rel="noopener">Kaynağı aç</a>' : 'İl merkezi belediyeleri. Oyunun başında gerçek sonuçlar geçerlidir.',
      ay: function (no) { var p = kim(0, no); return '<p>Belediye başkanı: <strong>' + (p === 'dig' ? 'bağımsız' : esc(a2(p))) + '</strong></p>'; }
    };
  }
  var s = q.secimler[n], a3 = function (p) { return s.ad[p]; }; r = c === 'y' ? s.yer : s.il;
  return {
    boya: function (no) { var o = r[T.ilKim(r, no)]; return [renk(o[0]), o[4] === undefined ? 1 : koyuluk(o[1] - o[4])]; }, sayim: ilSayim(r, function (o) { return o[0]; }, a3),
    not: 'Oyundaki sonucunuz. İl il oranlar oyunun tahminidir.',
    ay: function (no) { var o = r[T.ilKim(r, no)]; return '<p><strong>' + esc(a3(o[0])) + '</strong> yüzde ' + o[1] + ' ile birinci' + (o[3] ? ', ' + esc(a3(o[3])) + ' yüzde ' + o[4] + ' ile ikinci' : '') + '.' + (o[0] !== q.p ? ' Sizin oyunuz yüzde ' + say(o[2]) + '.' : '') + '</p>'; }
  };
};
var ilBagli = function (q, no) { return T.ilVar(q, no) ? no : T.ilVar(q, T.ATA[no]) ? T.ATA[no] : T.ATA[T.ATA[no]]; };
var ilKart = function (q, H) {
  if (!ilSec) return ''; var no = ilBagli(q, ilSec), i = T.ILNO[no], b = T.bskP(q, no);
  return '<div class="ilkart"><h3>' + i.ad + '</h3>' + (no === ilSec ? '' : '<p class="not">' + (ilSec === 81 ? 'Düzce' : T.ILNO[ilSec].ad) + (ilSec === 81 && T.an(q) >= 1999.95 ? ' oyunda Bolu ile birlikte sayılıyor.' : ' henüz il değil, buraya bağlı.') + '</p>') + H.ay(no) + '<p class="not">Belediye bugün: ' + (b === 'dig' ? 'bağımsız' : esc(T.ad(q, b))) + '. Öne çıkan seçmen: ' + secmenAd(no) + '.' + (q.ilk && q.ilk[no] > .02 ? ' Son geziniz hâlâ etkili.' : '') + '</p></div>';
};
var secmenAd = function (no) { return T.enSecmen(no).map(function (g) { return T.GRUP[g].ad; }).join(', '); };
var cipSec = function (L, veri, acik) { return '<div class="cipsec">' + L.map(function (k) { return '<button data-' + veri + '="' + k[0] + '" aria-pressed="' + acik(k[0]) + '">' + esc(k[1]) + '</button>'; }).join('') + '</div>'; };
var haritaKutu = function (q, ad, K) {
  if (!K.some(function (k) { return k[0] === hm; })) hm = K[0][0]; var H = haritaKip(q, hm);
  return bolum(ad, (K.length > 1 ? cipSec(K, 'hm', function (k) { return k === hm; }) : '') + ulkeSvg(H.boya, ilSec ? [ilSec] : []) + H.sayim + haritaAlt(q) + ilKart(q, H) + '<p class="not" style="margin-top:8px">' + H.not + (/^(genel|yerel|s|y)/.test(hm) ? ' Koyu renk açık farkı, soluk renk başa baş yarışı gösterir.' : '') + '</p>');
};

/* ---- Oyun ekranının üstü: dönem manzarası (kodla çizilir), lider, uyarılar ---- */
var manzara = function (q) {
  var s = '', x = 0, i = 0, r, w, h, a;
  while (x < 400) {
    r = T.tohum('ev' + i); w = 20 + Math.floor(r * 26); h = 26 + Math.floor(T.tohum('boy' + i) * 44); s += '<rect x="' + x + '" y="' + (100 - h) + '" width="' + w + '" height="' + h + '"/>';
    if (r > .35) s += q.yil < 1993 || r > .7 ? '<path d="M' + (x + 8) + ' ' + (100 - h) + 'v-13m-6 0h12m-10 4h8" fill="none" stroke="currentColor" stroke-width="1.4"/>' : '<path d="M' + (x + 5) + ' ' + (92 - h) + 'a8 8 0 0 0 11 7l-4-4Z"/>';
    for (a = 0; a < 2; a++) if (T.tohum('p' + i + a) > .4) s += '<rect x="' + (x + 5 + a * 9) + '" y="' + (108 - h) + '" width="4" height="5" fill="#ffd21f"/>';
    x += w + (r > .8 ? 7 : 1); i++;
  }
  s += '<path d="M318 100V42h3l2-9 2 9h3v58ZM262 100V38h-5v-6h16v6h-5v62Z"/>';
  return '<svg class="manzara' + (q.ordu >= 60 || q.kutup >= 65 ? ' g' : '') + '" viewBox="0 0 400 100" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="currentColor">' + s + '</g></svg>';
};
var liderKart = function (q) {
  var ad = q.lid, bio = T.LIDER[ad];
  return '<section class="lider">' + manzara(q) + '<div class="li"><div class="mono" aria-hidden="true">' + ad.split(' ').map(function (x) { return x[0]; }).slice(0, 3).join('') + '</div><div><h2>' + esc(ad) + '</h2><p>' + (q.basbakan ? T.basAd(q) + ', ' : '') + esc(q.partiad) + ' genel başkanı</p></div></div><div class="lo">' + olcu('Parti birliği', q.birlik, der(q.birlik, BES), 'var(--parti)') + (bio ? '<p class="not">' + esc(bio) + '</p>' : '') + '</div></section>';
};
var uyariKutu = function (q) {
  var U = T.uyarilar(q); return U.length ? '<div class="uyarilar">' + U.map(function (u) { return '<details class="uyari' + (u.agir ? ' a' : '') + '"><summary><span aria-hidden="true">!</span><b>' + esc(u.ad) + '</b></summary><div><p>' + esc(u.ne) + '</p><p><strong>Nasıl önlenir?</strong> ' + esc(u.nasil) + '</p></div></details>'; }).join('') + '</div>' : '';
};
var rakipKutu = function (q) {
  var L = q.rk ? q.rk.son.filter(function (x) { return x.t === q.tur; }) : [];
  return L.length ? '<section class="rakip" aria-label="Rakip hamleleri"><h2>Rakipler bu ' + T.adimYazi(q) + 'da</h2>' + L.map(function (x) { return '<p style="--r:' + renk(x.p) + '">' + esc(x.ne) + '</p>'; }).join('') + '</section>' : '';
};
var gundemEkrani = function (q) {
  var s = T.siradakiSecim(q), G = T.gazete(q), el = '', des = '', dig = '', n = 0;
  sec.forEach(function (c, i) {
    var k = c.id.split('.')[1], M = T.META['k_' + k], kapali = c.canChoose === false, a = harf(kapali && c.unavailableSubtitle ? c.unavailableSubtitle : c.subtitle), dis = kapali ? ' disabled' : '';
    if (M) { n++; el += '<button class="sk kart" data-sec="' + i + '"><i style="--r:' + TUR[M.tur][1] + '"></i><div><em>' + esc(TUR[M.tur][0]) + '</em><b>' + harf(c.title) + '</b><span>' + a + '</span></div></button>'; }
    else if (/^cek_/.test(k)) des += '<button class="deste" data-sec="' + i + '"' + dis + ' style="--r:' + TUR[k.slice(4)][1] + '"><b>' + harf(c.title) + '</b><span>' + T.deste(q, k.slice(4)).length + ' kart</span></button>';
    else if ((k !== 'ilorgut' || !q.yp.kok) && (k !== 'rejim' || kapali || !q.rej)) dig += '<button class="sk sade" data-sec="' + i + '"' + dis + '><b>' + harf(c.title) + '</b><span>' + a + '</span></button>';
  });
  return liderKart(q) + uyariKutu(q) + '<button class="serit" data-sekme="gazete" data-pan="gazete"><small>' + G.ad + '</small><b>' + esc(G.manset) + '</b></button>' +
    basamakKutu(q) + rejKutu(q) + butKutu(q) + rakipKutu(q) + '<div class="durumsat"><span>' + esc(q.hukad) + (q.iktidar ? ', siz de içindesiniz' : ', siz muhalefettesiniz') + '</span>' + (s ? '<span><strong>' + esc(s.ad) + '</strong> ' + (s.ay ? s.ay + ' ay sonra' : 'kapıda') + '</span>' : '') + '</div>' +
    '<h1 class="gb">' + bas + '</h1><h2 class="ab">Eliniz <small>' + n + ' kart. Birini oynayınca ' + T.adimYazi(q) + ' geçer. Oynanan kart bir sonraki seçime kadar dönmez</small></h2><div class="secenek">' + (el || '<p class="not">Elinizde kart yok. Aşağıdaki destelerden çekin ya da turu pas geçin.</p>') + '</div>' +
    '<h2 class="ab">Desteler <small>' + (q.cekHak > 0 ? 'Bu tur ' + q.cekHak + ' çekiş hakkınız var. Eliniz en çok dört kart tutar' : 'Bu turun çekiş hakkı bitti') + '</small></h2><div class="desteler">' + des + '</div>' +
    '<h2 class="ab">Diğer hamleler</h2><div class="secenek">' + dig + '</div>';
};

/* ---- Seçim yaptıran ekranlar: il gezisi, adaylar, bakanlıklar, danışman kadrosu ---- */
var giris = function (k) { return '<article class="gazete"><div class="kunye"><span>' + Q().tarih + '</span><span>' + k + '</span></div><h1 class="manset sakin">' + bas + '</h1><div class="metin">' + paralar() + '</div></article>'; };
var geziEkrani = function (q) {
  var g = q.gezi, v = T.ilOy(q), m = 0, n; if (!g) { T.geziAc(q); g = q.gezi; } for (n in v) m = Math.max(m, v[n][q.p]);
  return giris('İl gezisi') + bolum('Meydanda ne konuşacaksınız?', cipSec(Object.keys(T.MESAJ).map(function (k) { return [k, T.MESAJ[k][0]]; }), 'mesaj', function (k) { return k === g.m; })) +
    bolum('Nereye?', ulkeSvg(function (no) { return [renk(q.p), Math.max(.06, v[T.ilKim(v, no)][q.p] / m)]; }, g.il) + '<p class="not">Koyu iller size daha çok oy veriyor. Oranlar oyunun tahminidir.</p>' + haritaAlt(q) +
      (g.il.length ? '<ul class="gezi">' + g.il.map(function (no) { var u = T.uyum(no, g.m); return '<li><div><b>' + T.ILNO[no].ad + '</b><span>Oyunuz yüzde ' + say(v[no][q.p]) + '. Konu ' + (u >= 1.25 ? 'bu ile çok uygun' : u >= .85 ? 'idare eder' : 'bu ile uymuyor') + '. Kasa −' + say(T.geziBedel(no)) + '</span></div><button class="kucuk" data-ilcik="' + no + '">Çıkar</button></li>'; }).join('') + '</ul>' : '<p style="margin-top:10px">Henüz il seçmediniz.</p>') +
      '<p class="topla">Toplam <strong>' + say(T.geziTop(q)) + '</strong>, kasada <strong>' + say(q.kasa) + '</strong></p>') + secenekler();
};
var adayEkrani = function (q) {
  var v = T.yerelOy(q), ad = function (p) { return p === 'dig' ? 'bağımsız' : T.ad(q, p); };
  return giris('Büyükşehir adayları') + T.adayIl(q).map(function (no) {
    return bolum(T.ILNO[no].ad, '<p class="not" style="margin-bottom:8px">Belediye bugün: ' + esc(ad(T.bskP(q, no))) + '. Seçmen: ' + secmenAd(no) + '.</p>' + cipSec(Object.keys(T.ADAY).map(function (a) { return [no + ':' + a, T.ADAY[a].ad]; }), 'aday', function (k) { return k === no + ':' + q.aday[no]; }) + '<p style="margin:10px 0">' + T.ADAY[q.aday[no]].alt + '</p>' + ilBar(v[no], ad, q));
  }).join('') + '<p class="not" style="margin-top:12px">Aday tipleri kurgudur. Belediye anketleri oyunun tahminidir.</p>' + secenekler();
};
var pazEkrani = function (q) {
  if (!q.paz) T.pazAc(q); var P = q.paz, kal = P.sabir - T.pazTop(q), o = kal / P.sabir;
  return giris('Hükümet kuruluyor') + bolum(P.tek ? 'Üç öncelik' : 'Hangi bakanlıklar sizin?', (P.tek ? '<p>' + P.sec.length + ' / 3 seçildi</p>' : olcu('Ortağın sabrı', o * 100, kal < 0 ? 'Masadan kalkıyor' : o >= .4 ? 'Rahat' : o >= .15 ? 'Azalıyor' : 'Sınırda', o < .15 ? 'var(--kotu)' : 'var(--iyi)')) +
    '<div class="bak">' + T.BAKANLIK.map(function (b) { var d = T.bkDeger(q, b[0]); return '<button data-bak="' + b[0] + '" aria-pressed="' + (P.sec.indexOf(b[0]) >= 0) + '"><b>' + b[1] + '</b><span>' + b[2] + '</span>' + (P.tek ? '' : '<em>' + (d >= 20 ? 'Çok pahalı' : d >= 15 ? 'Pahalı' : d >= 11 ? 'Orta' : 'Kolay') + '</em>') + '</button>'; }).join('') + '</div>' + (P.tek ? '' : '<p class="not" style="margin-top:10px">Sabır artarsa koalisyon daha uyumlu başlar. Aldığınız bakanlıkların özel kartları destenize girer.</p>')) + secenekler();
};
var kadroEkrani = function (q) {
  var h = ''; sec.forEach(function (c, i) { var m = /aday_(.+)$/.exec(c.id); if (m) h += '<button data-sec="' + i + '" aria-pressed="' + (q.kadro.indexOf(m[1]) >= 0) + '"' + (c.canChoose === false ? ' disabled' : '') + '><b>' + harf(c.title) + '</b><span>' + harf(c.subtitle) + '</span><em>' + esc(T.danKanat(q, m[1]).ad) + '</em></button>'; });
  return giris('Genel merkez') + bolum('Üç koltuk, ' + q.kadro.length + ' dolu', '<div class="bak">' + h + '</div><p class="not" style="margin-top:10px">En alttaki yazı danışmanın yaslandığı kanattır. O kanadın memnuniyeti her tur artar. Kadroyu sonradan değiştirebilirsiniz.</p>') + secenekler(function (c) { return !/aday_/.test(c.id); });
};

var kurultayEkrani = function (q) {
  var K = q.kl, P = T.kurPay(q), D = T.kurDelege(q), t = T.kurTop(q), kal = K.n - K.tur, k = q.kanat[K.sec];
  return giris(K.ol ? 'Olağanüstü kurultay' : 'Olağan kurultay') + secenekler(function (c) { return /kur_atla/.test(c.id); }) + bolum('Salonun nabzı', '<div class="kobar"><div><i style="width:' + t / 10 + '%;--r:var(--parti)"></i></div></div><p><strong>Tahmin: ' + Math.round(t / 10) * 10 + ' delege sizde.</strong> Kazanmak için 501 delege gerekiyor. Tahmin yüzde birkaç şaşabilir.</p><p class="not" style="margin-top:6px">Rakibiniz ' + esc(K.ad) + ', ' + esc(q.kanat[K.kan].ad) + ' kanadının adayı. ' + (K.kurgu ? 'Kurmaca bir addır.' : 'Bu yarış oyunun kurgusudur.') + '</p>') +
    bolum(kal > 0 ? 'Kime gideceksiniz? <small>' + kal + ' görüşme hakkınız var</small>' : 'Görüşmeler bitti', '<div class="kanatlar">' + q.kanat.map(function (x, i) { return '<button data-kan="' + i + '" aria-pressed="' + (kal > 0 && i === K.sec) + '"' + (kal > 0 ? '' : ' disabled') + '><b>' + esc(x.ad) + '</b><span>' + D[i] + ' delegenin yaklaşık ' + Math.round(P[i] * D[i] / 5) * 5 + ' tanesi sizde</span><div class="yolcuk"><i style="width:' + P[i] * 100 + '%;--r:var(--parti)"></i></div></button>'; }).join('') + '</div>' +
      (kal > 0 ? '<h3 class="gb2">' + esc(k.ad) + ' için ne yapacaksınız?</h3><div class="bak">' + Object.keys(T.KURH).map(function (m) { var H = T.KURH[m]; return '<button data-hamle="' + m + '"' + (T.kurHamleOlur(q, m) ? '' : ' disabled') + '><b>' + H.ad + '</b><span>' + H.alt + '</span></button>'; }).join('') + '</div>' : '') +
      (K.h.length ? '<ul class="gunluk">' + K.h.map(function (x) { return '<li><b>Siz:</b> ' + esc(x[0]) + ', ' + x[1].toLocaleLowerCase('tr') + '. <b>Rakip:</b> ' + esc(x[2]) + ' ile görüştü.</li>'; }).join('') + '</ul>' : '')) + secenekler(function (c) { return !/kur_atla/.test(c.id); });
};
var kurSonucEkrani = function (q) {
  var S = q.kurS; return giris('Kurultay sonucu') + bolum('Sayım', '<div class="sayim"><div><strong>' + S.x + '</strong><span>siz</span></div><div><strong>' + (1000 - S.x) + '</strong><span>' + esc(S.ad) + '</span></div></div><div class="kobar"><div><i style="width:' + S.x / 10 + '%;--r:var(--parti)"></i></div></div>' + cipler(q)) + secenekler();
};
var hamleEkrani = function (q) {
  var h = q.hm; return '<article class="gazete"><div class="kunye"><span>' + q.tarih + '</span><span>Rakip hamlesi</span></div><h1 class="manset" style="background:' + renk(h.p) + '">' + bas + '</h1><div class="metin">' + paralar() + '</div></article>' + secenekler();
};
var hamleSonEkrani = function (q) { return '<article class="gazete"><div class="kunye"><span>Cevabınız</span><span>' + q.tarih + '</span></div><h1 class="manset sakin">' + bas + '</h1><div class="metin">' + paralar() + cipler(q) + '</div></article>' + secenekler(); };
var kurSonEkrani = function (q) { return '<article class="gazete"><div class="kunye"><span>' + q.tarih + '</span><span>' + esc(q.yp.uzun) + '</span></div><h1 class="manset" style="background:' + renk('yeni') + '">' + bas + '</h1><div class="metin">' + paralar() + '</div></article><div class="ambbuyuk" style="color:' + renk('yeni') + '">' + amb('yeni') + '</div>' + secenekler(); };
/* Parti bilgileri formu: oyunun başında durum.kur, partiden ayrılırken Q.kur doldurulur. */
var KK = function () { return durum.ekran === 'hikaye' ? durum : Q(); };
var kurForm = function (K, hata) {
  var C = T.CIZGI[K.cizgi], gir = function (k, ad, n, ek) { return '<label class="yazi"><span>' + ad + '</span><input data-yaz="' + k + '" maxlength="' + n + '" value="' + esc(K[k]) + '" autocomplete="off" autocorrect="off" spellcheck="false"' + (ek || '') + '></label>'; };
  return bolum('Çizgisi', '<div class="bak">' + T.CIZGISIRA.map(function (c) { return '<button data-cizgi="' + c + '" aria-pressed="' + (c === K.cizgi) + '"><b>' + T.CIZGI[c].ad + '</b><span>' + T.CIZGI[c].alt + '</span></button>'; }).join('') + '</div><p class="not" style="margin-top:10px">Çizgi, hangi seçmenin size yakın duracağını ve diğer partilerle ilişkinizi belirler. En yakın seçmen: ' + T.G.slice().sort(function (a, b) { return C.yat[b] - C.yat[a]; }).slice(0, 3).map(function (g) { return T.GRUP[g].ad.toLocaleLowerCase('tr'); }).join(', ') + '.</p>') +
    bolum('Adı ve yüzü', gir('uzun', 'Partinin adı', 36) + gir('ad', 'Kısa adı, en çok 6 harf', 6, ' autocapitalize="characters"') + gir('lid', 'Genel başkanı. Kendi adınızı da yazabilirsiniz', 26) + '<p class="hata" role="status">' + esc(hata) + '</p>' +
      '<h3 class="gb2">Rengi</h3><div class="renkler">' + T.YRENK.map(function (r) { return '<button data-renk="' + r[0] + '" aria-label="' + r[1] + '" aria-pressed="' + (r[0] === K.renk) + '" style="--r:' + r[0] + '"></button>'; }).join('') + '</div><h3 class="gb2">Amblemi</h3><div class="renkler">' + T.YAMB.map(function (a, i) { return '<button class="ay" data-amb="' + a + '" aria-label="Amblem: ' + ['köprü', 'anahtar', 'fener', 'çınar'][i] + '" aria-pressed="' + (a === K.amb) + '" style="--r:' + K.renk + '">' + amb('yeni', a) + '</button>'; }).join('') + '</div>');
};
var kurEkrani = function (q) {
  var K = q.kur, S = T.kopusSay(q);
  return giris('Yeni parti') + kurForm(K, T.kurHata(q)) +
    bolum('Arkanızdan kim gelir?', '<div class="ikili">' + kutu(S.mv, 'milletvekili') + kutu('%' + say(S.oy), 'ilk anket tahmini') + kutu(say(S.kasa), 'kasa') + kutu('%' + Math.round(S.F * 100), 'eski örgütten gelen') + '</div>' + S.kanat.map(function (k) { return olcu(k.ad, k.pay * 100, k.pay < .06 ? 'Neredeyse kimse' : '%' + Math.round(k.pay * 100), K.renk); }).join('') + '<p class="not">Kanatlar, bugüne kadar verdiğiniz kararlara göre sizi izler. Memnun ettiğiniz kanat gelir, kırdığınız kalır. Çizginiz eski partinizden uzaksa gelen azalır.</p>') +
    '<aside class="gercek"><b>Gerçekte de oldu</b>Baykal ve arkadaşları 1992\'de SHP\'den ayrılıp CHP\'yi yeniden açtı. Muhsin Yazıcıoğlu ve arkadaşları MÇP\'den ayrılıp 1993\'te Büyük Birlik Partisi\'ni kurdu. Aralık 1994\'te kurulan Yeni Demokrasi Hareketi bir yıl sonraki seçimde yüzde 0,5 oy aldı.<br><a href="https://en.wikipedia.org/wiki/1995_Turkish_general_election" target="_blank" rel="noopener">1995 seçiminin kaynağını aç</a></aside>' + secenekler();
};
/* Oyunun başındaki kurucu seçimi */
var kurucuForm = function (K) {
  var B = T.KOK[K.kok], h = T.HIK[durum.h] || {};
  return bolum('Kurucusu kim?', '<div class="bak">' + T.KOKSIRA.map(function (k) { return '<button data-kok="' + k + '" aria-pressed="' + (k === K.kok) + '"><b>' + T.KOK[k].ad + '</b><span>' + T.KOK[k].alt + '</span></button>'; }).join('') + '</div><ul class="artieksi"><li class="i"><i aria-label="Güçlü yanı">+</i>' + B.arti + '.</li><li class="k"><i aria-label="Zayıf yanı">−</i>' + B.eksi + '.</li></ul>' +
      '<div class="ikili" style="margin-top:12px">' + kutu(say(B.kasa), 'kasa') + kutu(B.mv || 'Yok', 'milletvekili') + kutu('%' + say(Math.round(B.oy * [1.15, 1, .85][durum.zor] * (h.guc || 1) * 10) / 10), 'ilk oy desteği') + kutu(der(B.itibar, BES), 'itibar') + '</div>') +
    bolum('Memleketi', '<p class="not">Kurucunun şehrinde oyunuz baştan yüksektir. İlk örgütler de çevre illerde açılır. Haritaya dokunun ya da listeden seçin.</p>' + ulkeSvg(function (no) { return ilKok(no) === K.il ? [K.renk, 1] : ['#8a8f98', .4]; }, []) +
      '<div class="halt"><label class="ilsec"><span>Memleket</span><select data-mem>' + T.IL.filter(function (i) { return !T.KURULUS[i.no]; }).sort(function (a, b) { return a.ad.localeCompare(b.ad, 'tr'); }).map(function (i) { return '<option value="' + i.no + '"' + (i.no === K.il ? ' selected' : '') + '>' + i.ad + '</option>'; }).join('') + '</select></label></div>') + kurForm(K, T.kurHata(durum)) + '<p class="not" style="margin-top:12px">Kurucular ve parti kurmacadır. Karşınıza çıkan olaylar ve öteki partiler gerçektir.</p>';
};
var ilKok = function (no) { while (T.ATA[no]) no = T.ATA[no]; return no; }; // sonradan kurulan ilin 1989'da bağlı olduğu il
/* İl örgütü açma: bölge seç, minibüsü yola çıkar */
var ilorgutEkrani = function (q) {
  var s = T.orgSay(q), L = T.ilKalan(q, q.yp.bol).map(function (i) { return i.no; });
  return giris('İl örgütleri') + bolum(s.top + ' ilin ' + s.n + ' tanesindesiniz', '<div class="kobar"><div><i style="width:' + s.n / s.top * 100 + '%;--r:var(--parti)"></i></div></div><p class="not">' + (s.n >= s.yari ? 'Yarı çizgisini geçtiniz. Örgütlü illerde oyunuz daha yüksek olur, devam etmeye değer.' : 'Siyah çizgi illerin yarısı. Seçime kendi adınızla girmek için ' + s.yari + ' il gerekiyor, ' + (s.yari - s.n) + ' eksik.') + '</p>') +
    bolum('Hangi bölgeye?', cipSec(T.ILBOLGE.filter(function (b) { return T.ilKalan(q, b[0]).length; }).map(function (b) { return [b[0], b[1] + ', ' + T.ilKalan(q, b[0]).length + ' boş il']; }), 'bol', function (k) { return k === q.yp.bol; }) +
      ulkeSvg(function (no) { var n = ilBagli(q, no); return T.orgIl(q, n) ? [renk(q.p), 1] : L.indexOf(n) >= 0 ? [renk(q.p), .35] : ['#8a8f98', .3]; }, []) + '<p class="not">Dolu renkli illerde örgütünüz var. Açık renkli iller seçtiğiniz bölgede sizi bekliyor. Bu yolculukta en çok ' + T.ilKac(q) + ' ilde tabela asılır, örgüt güçlendikçe sayı artar.</p>') + secenekler();
};
var basamakKutu = function (q) {
  if (q.p !== 'yeni' || !q.yp || !q.yp.kok || !q.yp.bas) return ''; var L = T.basamaklar(q), kalan = L.filter(function (b) { return !b.v; }), yeni = L.filter(function (b) { return b.v && b.t === q.tur && q.tur > 0; }), s = T.siradakiSecim(q);
  return '<section class="basamak"><h2>Kuruluş basamakları <small>' + (L.length - kalan.length) + ' / ' + L.length + '</small></h2>' + yeni.map(function (b) { return '<p class="yb1"><i aria-hidden="true">★</i> ' + b.ad + ' tamam</p>'; }).join('') +
    kalan.slice(0, 2).map(function (b) { return olcu(b.ad, b.n / b.h * 100, say(b.n) + ' / ' + b.h, 'var(--parti)'); }).join('') + (s ? '<p class="not">' + esc(s.ad) + ': ' + (T.girebilir(q) ? 'kendi adınızla girebilirsiniz.' : 'şimdilik kendi adınızla giremiyorsunuz.') + '</p>' : '') + sec.map(function (c, i) { return c.id === 'oyun.ilorgut' ? '<button class="ikinci" data-sec="' + i + '"' + (c.canChoose === false ? ' disabled' : '') + '>' + (c.canChoose === false ? q.f.ilT === q.tur ? 'Bu tur örgüt açtınız' : 'Örgüt açmak için kasada 0,5 gerekiyor' : 'İl örgütü aç, kasa −0,5') + '</button>' : ''; }).join('') +
    '<details><summary>Bütün basamaklar</summary><ul>' + L.map(function (b) { return '<li class="' + (b.v ? 'v' : '') + '"><i aria-hidden="true">' + (b.v ? '★' : '☆') + '</i>' + b.ad + '</li>'; }).join('') + '</ul></details></section>';
};

/* ---- Yönetim sistemini değiştirme ---- */
var cizgili = function (v, esik, r) { return '<div class="kobar" style="--e:' + esik + '%"><div><i style="width:' + Math.max(1, Math.min(100, v)) + '%;--r:' + r + '"></i></div></div>'; };
var rejHalkKutu = function (q, k) {
  var h = T.rejHalk(q, k), g = T.rejGrup(q, k), R = T.REJ[k];
  return bolum('Halk ne diyor?', cizgili(h, 50, R.renk) + '<p><strong>Evet yüzde ' + Math.round(h) + '.</strong> ' + (R.yasa ? h > 50 ? 'Destek yüksek olunca milletvekilleri de kolay ikna olur.' : 'Destek düşük, milletvekilleri çekiniyor.' : h > 53 ? 'Sandık bugün kurulsa büyük olasılıkla kazanırsınız.' : h > 48 ? 'Başa baş. Sonuç birkaç puan oynayabilir.' : 'Sandıktan hayır çıkar.') + '</p><details class="ac"><summary>Kim destekliyor?</summary>' + T.G.map(function (x) { return olcu(T.GRUP[x].ad, g[x], '%' + Math.round(g[x]), R.renk); }).join('') + '</details><p class="not">Oranlar oyunun tahminidir, gerçek anket değildir.</p>');
};
var rejMeclisKutu = function (q, M, h, ad) {
  return bolum(h, cizgili(M.evet / M.top * 100, M.gerek / M.top * 100, T.REJ[M.k].renk) + '<p><strong>' + M.evet + ' evet.</strong> Kabul için ' + M.gerek + ' gerekiyor, yani ' + T.REJ[M.k].esikAd + '.</p><details class="ac"' + (ad ? ' open' : '') + '><summary>Parti parti oylar</summary>' + M.L.map(function (x) { return olcu(T.ad(q, x.p), x.e / x.n * 100, x.e + ' / ' + x.n, renk(x.p)); }).join('') + '</details>');
};
var rejGercek = function (k) {
  return '<aside class="gercek"><b>Gerçekte</b>' + { baskanlik: esc(T.rejYasa) + '<br><a href="https://en.wikipedia.org/wiki/2017_Turkish_constitutional_referendum" target="_blank" rel="noopener">2017 referandumunun kaynağını aç</a>', meclis: '28 Şubat 2022\'de altı muhalefet partisi "güçlendirilmiş parlamenter sistem" metnini imzaladı. Metin yasalaşmadı.<br><a href="https://en.wikipedia.org/wiki/2023_Turkish_parliamentary_election" target="_blank" rel="noopener">2023 seçiminin kaynağını aç</a>', refah: 'Bu paketler kurgudur. Türkiye\'de kişi başına gelirin ve bütçenin gerçek gidişi Bütçe ekranında kesik çizgiyle gösterilir.' }[k] + '<br>Oranlar ve oy eşikleri oyunun kuralıdır.</aside>';
};
var rejEkrani = function (q) {
  var P = q.rej, k = P ? P.k : T.REJ[q.rejSec] ? q.rejSec : 'refah', R = T.REJ[k], h = giris(P ? R.ad : T.sistemAd(q)), M = T.rejMeclis(q, k), ek = secenekler(); M.k = k;
  if (!P) {
    var b = T.rejBedel(q, k), u = T.rejUyum(q, k), n = T.rejNeden(q, k);
    return h + bolum('Hangi dosya?', '<div class="bak tek">' + T.REJSIRA.map(function (x) { return '<button data-rej="' + x + '" aria-pressed="' + (x === k) + '"><b>' + T.REJ[x].ad + (x === 'refah' && q.refah ? ', ' + (q.refah + 1) + '. paket' : '') + '</b><span>' + T.REJ[x].alt + '</span></button>'; }).join('') + '</div><ul class="artieksi"><li class="i"><i aria-label="Kazandırır">+</i>' + R.arti + '.</li><li class="k"><i aria-label="Kaybettirir">−</i>' + R.eksi + '.</li></ul>' + olcu('Partinizin çizgisine uygunluğu', u, der(u, BES)) + (n ? '<p class="hata">' + n + '</p>' : '<p class="not">Projeyi açıklamak parti birliğinden yaklaşık ' + b.birlik + ' puan götürür.</p>')) + ek + rejHalkKutu(q, k) + rejMeclisKutu(q, M, 'Meclis ne der?') +
      bolum('Yol nasıl işliyor?', '<ol class="adimlar"><li>Projeyi açıklarsınız.</li><li>Her tur bir hamleyle halkı ya da Meclis\'i ikna edersiniz. Hamleler turu harcamaz.</li>' + (R.yasa ? '<li>Meclis\'te yarıdan bir fazla oy çıkarsa paket hemen yasalaşır.</li>' : '<li>Meclis metni oylar. Hükümetin başındaysanız Meclis\'i aşabilirsiniz, ama bu çok tehlikelidir.</li><li>Bir tur sonra halk oylaması yapılır. Yüzde 50\'nin üstünde evet, sistemi değiştirir.</li>') + '</ol>') + rejGercek(k);
  }
  var bos = P.hT !== q.tur;
  return h + (q.rejM ? '<p class="rejm" role="status">' + esc(q.rejM) + '</p>' : '') + (R.yasa ? '' : rejHalkKutu(q, k)) + (P.gecti ? '' : rejMeclisKutu(q, M, 'Meclis\'te tahmin')) + (R.yasa ? rejHalkKutu(q, k) : '') +
    (R.gerilim > .3 ? bolum('Kışlalar', olcu('Ordu gerginliği', q.ordu, Math.round(q.ordu) + ' / 100', '#b3261e') + '<p class="not">76\'ya ulaşır ve demokrasi 75\'in altındaysa darbe olur. Proje sürdükçe gerginlik her tur artar.</p>') : '') +
    bolum(bos ? 'Bu turun hamlesi' : 'Bu turun hamlesi yapıldı', '<div class="bak">' + Object.keys(T.REJH).filter(function (m) { return m !== 'asker' || !R.yasa; }).map(function (m) { var H = T.REJH[m]; return '<button data-rejh="' + m + '"' + (T.rejHamleOlur(q, m) ? '' : ' disabled') + '><b>' + H.ad + '</b><span>' + H.alt + '</span>' + (H.kasa ? '<em>Kasa −' + say(H.kasa) + '</em>' : '') + '</button>'; }).join('') + '</div><p class="not" style="margin-top:8px">' + (P.gecti ? 'Sandık bir tur sonra kuruluyor. Bu son ikna hakkınız.' : 'Her tur bir hamle yapabilirsiniz, turu harcamaz.') + '</p>') + ek;
};
var rejOyEkrani = function (q) { return giris('Meclis') + cipler(q) + (q.rejO ? rejMeclisKutu(q, q.rejO, 'Oylama sonucu', 1) : '') + secenekler(); };
var rejGunEkrani = function (q) {
  var S = q.rejS, R = T.REJ[S.k], e_ = 0, n = 0, no; for (no in S.il) { n++; if (S.il[no] > 50) e_++; }
  return '<article class="gazete"><div class="kunye"><span>' + q.tarih + '</span><span>Halk oylaması</span></div><h1 class="manset"' + (S.v ? ' style="background:' + R.renk + '"' : '') + '>' + bas + '</h1><div class="metin">' + paralar() + cipler(q) + '</div></article>' +
    bolum('Sandık', '<div class="sayim yz"><div><strong>%' + say(S.evet) + '</strong><span>evet</span></div><div><strong>%' + say(100 - S.evet) + '</strong><span>hayır</span></div></div>' + cizgili(S.evet, 50, R.renk)) +
    bolum('İl il', ulkeSvg(function (no) { var v = S.il[ilBagli(q, no)]; return [v > 50 ? R.renk : '#5d6b7a', koyuluk(Math.abs(v - 50) * 1.4)]; }, []) + '<div class="lejant"><span><i style="--r:' + R.renk + '"></i>Evet ' + e_ + ' il</span><span><i style="--r:#5d6b7a"></i>Hayır ' + (n - e_) + ' il</span></div><p class="not">İl il oranlar oyunun tahminidir. Koyu renk açık farkı gösterir.</p>') + secenekler();
};
var rejKutu = function (q) {
  var P = q.rej; if (!P || P.dis) return ''; var R = T.REJ[P.k], h = T.rejHalk(q, P.k), M = T.rejMeclis(q, P.k);
  return '<section class="basamak" style="border-top-color:' + R.renk + '"><h2>' + R.ad + '</h2>' + olcu('Halk desteği', h, '%' + Math.round(h), R.renk) + (P.gecti ? '<p class="not">Halk oylaması bu tur bitince yapılıyor.</p>' : olcu('Meclis\'te evet', M.evet / M.gerek * 100, M.evet + ' / ' + M.gerek, R.renk)) +
    sec.map(function (c, i) { return c.id === 'oyun.rejim' && c.canChoose !== false ? '<button class="ikinci" data-sec="' + i + '" style="margin-bottom:10px">' + (P.hT === q.tur ? 'Projeyi aç' : 'Projeyi aç, bu turun hamlesi hazır') + '</button>' : ''; }).join('') + '</section>';
};

/* ---- Oylamalar, yasa teklifi, Avrupa yolu ---- */
var oyIc = function (q, M, renk_, ac) {
  return cizgili(M.evet / M.top * 100, M.gerek / M.top * 100, renk_) + '<p><strong>' + M.evet + ' evet.</strong> Kabul için ' + M.gerek + ' gerekiyor' + (M.evet >= M.gerek ? '.' : ', ' + (M.gerek - M.evet) + ' eksik.') + '</p><details class="ac"' + (ac ? ' open' : '') + '><summary>Parti parti oylar</summary>' + M.L.map(function (x) { return olcu(T.ad(q, x.p), x.e / x.n * 100, x.e + ' / ' + x.n, renk(x.p)); }).join('') + '</details>';
};
var oylamaEkrani = function (q) {
  var S = q.oyS, M = S.o && T.META[S.o], r = S.v ? '#2f7d4f' : '#b3261e', h = '<article class="gazete"><div class="kunye"><span>' + (M && M.t !== '+' ? tarih(M.t) : q.tarih) + '</span><span>' + esc(S.ad) + '</span></div><h1 class="manset">' + bas + '</h1><div class="metin">' + (S.deg ? '<span class="degis">Tarih değişti</span>' : '') + paralar() + cipler(q) + '</div></article>';
  if (S.tip === 'meclis') h += bolum(S.cb ? esc(S.ad) : 'Meclis\'te sayım', oyIc(q, S, S.evet >= S.gerek ? '#2f7d4f' : '#b3261e', 1));
  if (S.tip === 'kibris') h += bolum('İki sandık', S.bar.map(function (x) { return olcu(x[0], x[1], '%' + say(x[1]), x[1] > 50 ? '#2f7d4f' : '#b3261e'); }).join('') + '<p class="not">İki taraf da yüzde 50\'yi geçerse plan uygulanır.</p>');
  if (S.tip === 'halk') { var e_ = 0, n = 0, no; for (no in S.il) { n++; if (S.il[no] > 50) e_++; }
    h += bolum('Sandık', '<div class="sayim yz"><div><strong>%' + say(S.evet) + '</strong><span>evet</span></div><div><strong>%' + say(100 - S.evet) + '</strong><span>hayır</span></div></div>' + cizgili(S.evet, 50, r)) +
      bolum('İl il', ulkeSvg(function (no) { var v = S.il[ilBagli(q, no)]; return [v > 50 ? '#2f7d4f' : '#5d6b7a', koyuluk(Math.abs(v - 50) * 1.4)]; }, []) + '<div class="lejant"><span><i style="--r:#2f7d4f"></i>Evet ' + e_ + ' il</span><span><i style="--r:#5d6b7a"></i>Hayır ' + (n - e_) + ' il</span></div><p class="not">İl il oranlar oyunun tahminidir.</p>'); }
  return h + secenekler() + (S.r ? '<aside class="gercek"><b>Gerçekte</b>' + esc(S.r) + (M && M.u ? '<br><a href="' + esc(M.u) + '" target="_blank" rel="noopener">Olayın kaynağını aç</a>' : '') + '<br>Oy dağılımı ve eşikler oyunun hesabıdır.</aside>' : S.yasa ? '<p class="not">Bu teklif ve oylama kurgudur.</p>' : '');
};
var yasaEkrani = function (q) {
  var L = T.yasaListe(q), k = L.indexOf(q.yasaSec) < 0 ? L[0] : q.yasaSec; if (!k) return giris('Yasa teklifi') + secenekler(); var u = T.yasaUyum(q, k), M = T.oyTahmin(q, 'y_' + k, 'evet', q.yasaM);
  return giris('Yasa teklifi') + bolum(esc(T.YASA[k].ad), oyIc(q, M, 'var(--parti)') + olcu('Partinizin çizgisine uygunluğu', u, der(u, BES)) + (u < 45 ? '<p class="not">Kendi grubunuzun bir kısmı karşı çıkar, yasa geçerse birlik biraz düşer.</p>' : '') +
      '<button class="ikinci" style="margin-top:12px" data-ykulis="1"' + (T.yasaKulisOlur(q) ? '' : ' disabled') + '>' + (q.yasaM ? 'Öteki gruplar ziyaret edildi' : 'Öteki grupları ziyaret et, kasa −0,4') + '</button>') + secenekler() +
    bolum('Teklifler', '<div class="bak tek">' + L.map(function (x) { var m = T.oyTahmin(q, 'y_' + x, 'evet', x === k ? q.yasaM : 0); return '<button data-yasa="' + x + '" aria-pressed="' + (x === k) + '"><b>' + esc(T.YASA[x].ad) + '</b><span>' + esc(T.YASA[x].alt) + '</span><em>Tahmin: ' + m.evet + ' evet, ' + m.gerek + ' gerekiyor</em></button>'; }).join('') + '</div><p class="not" style="margin-top:8px">Oylar oyunun tahminidir.</p>');
};
var abKutu = function (q) {
  return bolum('Avrupa yolu', '<ol class="abyol">' + T.abYol(q).map(function (x) { return '<li' + (x[1] ? ' class="t"' : '') + '><i aria-hidden="true">' + (x[1] ? '✓' : '○') + '</i><b>' + x[0] + '</b><span>' + esc(x[2]) + '</span></li>'; }).join('') + '</ol>' + (T.abMuz(q) ? olcu('Kapanan fasıl', (q.f.abF || 0) / 35 * 100, Math.floor(q.f.abF || 0) + ' / 35', '#1b4f9c') : '') + '<p class="not">Fasıllar oyunun hesabıdır. Gerçekte 16 fasıl açıldı, biri kapandı.</p>');
};

/* ---- Devlet bütçesi: gelir, gider, borç, harcama yetkisi, kişi başına gelir ---- */
var bin = function (x) { return String(Math.round(x)).replace(/(\d)(?=(\d{3})+$)/g, '$1.'); };
var milyar = function (q, y) { var d = T.butHesap(q).dolar * y / 100; return (d < 100 ? say(Math.round(d * 10) / 10) : bin(d)) + ' milyar $'; };
var yetkiYaz = function (q, Y) {
  var kal = Y.hak - T.butKullan(q);
  return Y.tur === 'yok' ? 'Muhalefettesiniz, bütçeyi hükümet yapıyor. ' + (q.gmec ? 'Güçlü Meclis düzeninde söz hakkı için 20 milletvekili gerekir.' : 'Hükümete girerseniz ya da "Meclis baskısını artır" hamlesini tamamlarsanız burada söz sahibi olursunuz.') :
    (Y.tur === 'tam' ? T.basAd(q) + ' olarak bütün kalemlere karar verirsiniz.' : Y.tur === 'ortak' ? 'Hükümet ortağısınız. Yalnızca kendi bakanlıklarınızın kalemlerine karar verirsiniz.' : 'Güçlü Meclis sayesinde muhalefetten de bir harcama kalemini değiştirebilirsiniz.') + ' ' + q.yil + ' bütçesinde ' + (kal > 0 ? kal + ' değişiklik hakkınız kaldı.' : 'hakkınızı kullandınız, gelecek yıl yenilenir.');
};
var butPanel = function (q) {
  var B = q.but, h = T.butHesap(q), Y = T.butYetki(q), k = T.kisi(q), g = T.kisiG(T.an(q)), en = 0, G = B.g.length > 1 ? B.g : null, ust, L = T.BUTSIRA.map(function (x) { return [x, T.BUTCE[x].ad, h.kalem[x]]; });
  L.push(['', 'Memurlar ve devlet işleri', h.duzen], ['', 'Borç faizi', h.faiz]); if (h.refah) L.push(['', 'Refah paketleri', h.refah]); L.forEach(function (z) { en = Math.max(en, z[2]); });
  var dug = function (x) { var U = T.BUTCE[x]; return Y.tur === 'yok' ? '' : '<div class="butd"><button data-but="' + x + ':-1" aria-label="' + U.ad + ', azalt"' + (T.butOlur(q, x, -1) ? '' : ' disabled') + '>−</button><span>' + T.BUTDUZ[B.k[x] + 2] + '</span><button data-but="' + x + ':1" aria-label="' + U.ad + ', artır"' + (T.butOlur(q, x, 1) ? '' : ' disabled') + '>+</button></div>' + (Y.alan[x] ? '' : '<p class="not">' + (x === 'vergi' && Y.tur === 'meclis' ? 'Vergiye hükümet karar verir.' : U.bAd + ' Bakanlığı sizde değil.') + '</p>'); };
  var mk = function (y, ad) { return '<div><strong>' + milyar(q, y).replace(' milyar $', '') + '<small>milyar $</small></strong><span>' + ad + '</span></div>'; };
  if (G) { ust = Math.max.apply(null, G.map(function (z) { return Math.max(z[1], T.kisiG(z[0])); })); ust = ust > 9000 ? Math.ceil(ust / 4000) * 4000 : Math.ceil(ust / 2000) * 2000; }
  return bolum('Kişi başına yıllık gelir', '<div class="dev"><strong>' + bin(k) + ' $</strong></div><p>' + (Math.abs(k - g) < g * .01 ? 'Gerçek tarihle neredeyse aynı.' : 'Gerçekte bu tarihte ' + bin(g) + ' $. Siz ' + bin(Math.abs(k - g)) + ' $ ' + (k > g ? 'üstündesiniz.' : 'altındasınız.')) + '</p>' + (G ? egriCiz([{ n: G, renk: 'var(--parti)', ad: 'Oyun' }, { n: G.map(function (z) { return [z[0], T.kisiG(z[0])]; }), renk: 'var(--soluk)', ad: 'Gerçek', kesik: 1 }], ust, ust / 4, 'Kişi başına gelir: oyununuz ve gerçek') : '') + '<p class="not">Yatırım, eğitim ve düşük borç bu geliri yavaş yavaş yükseltir. Gerçek değerler yıllık ortalamadır.</p>') +
    bolum(q.yil + ' bütçesi', '<div class="ikili">' + mk(h.gelir, 'gelir, milli gelirin %' + say(Math.round(h.gelir * 10) / 10)) + mk(h.gider, 'gider, milli gelirin %' + say(Math.round(h.gider * 10) / 10)) + mk(Math.abs(h.acik), h.acik > 0 ? 'bütçe açığı, borca eklenir' : 'bütçe fazlası, borcu azaltır') + mk(h.borc, 'devletin borcu, milli gelirin %' + Math.round(h.borc)) + '</div>' + olcu('Toplanan her 100 liranın faize gideni', h.faizPay, Math.round(h.faizPay) + ' lira', '#b3261e')) +
    bolum('Harcama yetkiniz', '<p>' + yetkiYaz(q, Y) + '</p>' + (Y.tur === 'yok' ? '' : '<div class="hak" aria-hidden="true">' + Array.apply(null, Array(Y.hak)).map(function (_, i) { return '<i' + (i < T.butKullan(q) ? '' : ' class="d"') + '></i>'; }).join('') + '</div>')) +
    bolum('Gelir kalemi', '<div class="butk"><div class="s"><b>' + T.BUTCE.vergi.ad + '</b><em>' + milyar(q, h.gelir) + '</em></div><p class="not">' + T.BUTCE.vergi.alt + '</p>' + dug('vergi') + '</div>') +
    bolum('Gider kalemleri', L.map(function (z) { return '<div class="butk"><div class="s"><b>' + z[1] + '</b><em>' + milyar(q, z[2]) + '</em></div><div class="yolcuk"><i style="width:' + z[2] / en * 100 + '%;--r:' + (z[1] === 'Borç faizi' ? '#b3261e' : 'var(--parti)') + '"></i></div>' + (z[0] ? '<p class="not">' + T.BUTCE[z[0]].alt + '</p>' + dug(z[0]) : '') + '</div>'; }).join('') + '<p class="not" style="margin-top:10px">Kişi başına gelirin gerçek değerleri <a href="https://en.wikipedia.org/wiki/Economy_of_Turkey" target="_blank" rel="noopener">Vikipedi</a> kaynaklıdır. Gelir, gider ve borç kalemleri oyunun hesabıdır, resmî bütçe değildir.</p>');
};
var butKutu = function (q) {
  if (!q.but) return ''; var h = T.butHesap(q), Y = T.butYetki(q), kal = Y.hak - T.butKullan(q), m = Math.max(h.gelir, h.gider), k = T.kisi(q);
  return '<section class="basamak" style="border-top-color:#2f7d4f"><h2>Devlet bütçesi <small>' + bin(k) + ' $ kişi başına</small></h2>' + olcu('Gelir', h.gelir / m * 100, milyar(q, h.gelir), '#2f7d4f') + olcu('Gider', h.gider / m * 100, milyar(q, h.gider), '#a87414') + '<p class="not">Borç milli gelirin yüzde ' + Math.round(h.borc) + ' kadarı. ' + (h.acik > 0 ? 'Bu yıl açık veriliyor.' : 'Bu yıl fazla veriliyor.') + '</p><button class="ikinci" data-git="butce" style="margin-bottom:10px">' + (kal > 0 ? 'Bütçeyi aç, ' + kal + ' değişiklik hakkınız var' : 'Bütçeyi aç') + '</button></section>';
};

/* ---- Cumhurbaşkanı seçimi ---- */
var cbRenk = function (r) { return r === 'dig' ? '#6a7078' : renk(r); };
var cbBar = function (q, R, cizgi) { var m = Math.max(55, R[0].oy, R[1] ? R[1].oy : 0); return '<ul class="oylar genis canli cbl">' + R.map(function (r) { return '<li class="' + (r.p === q.p ? 'ben' : '') + '"><span>' + esc(r.ad) + '</span><div class="yolcuk"' + (cizgi ? ' style="--b:' + 50 / m * 100 + '%"' : '') + '><i style="width:' + r.oy / m * 100 + '%;--r:' + cbRenk(r.p) + '"></i></div><span>%' + say(r.oy) + '</span></li>'; }).join('') + '</ul>'; };
var cbHarita = function (q, C) {
  var n = {}, A = {}; C.R.forEach(function (r) { A[r.p] = r.ad; }); Object.keys(C.il).forEach(function (no) { var p = C.il[no][0]; n[p] = (n[p] || 0) + 1; });
  return bolum('İl il', ulkeSvg(function (no) { var v = C.il[ilBagli(q, no)]; return [cbRenk(v[0]), koyuluk(v[1] - v[2])]; }, []) + '<div class="lejant">' + Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }).map(function (p) { return '<span><i style="--r:' + cbRenk(p) + '"></i>' + esc(A[p]) + ' ' + n[p] + ' il</span>'; }).join('') + '</div><p class="not">İl il oranlar oyunun tahminidir. Koyu renk açık farkı gösterir.</p>');
};
var cbGercek = function (C) { return C.tarihi && T.CBGERCEK[C.yil] ? '<aside class="gercek"><b>Gerçekte</b>' + esc(T.CBGERCEK[C.yil]) + '<br><a href="' + T.CBKAYNAK[C.yil] + '" target="_blank" rel="noopener">Seçimin kaynağını aç</a></aside>' : ''; };
var cbAdayEkrani = function (q) {
  var C = q.cbS; return giris('Cumhurbaşkanı seçimi') + bolum('Pusuladaki adaylar', '<dl class="dl">' + C.R.map(function (r) { return '<dt>' + esc(r.ad) + '</dt><dd>' + (r.p === 'dig' ? 'bağımsız çevreler' : esc(T.ad(q, r.p)) + ', partisi %' + say(q.oy[r.p])) + '</dd>'; }).join('') + '</dl><p class="not">Partilerin adayları ' + (C.tarihi ? 'gerçek yarıştan alınmıştır' : 'o günkü genel başkanlarıdır') + '. Oy oranları oyunun hesabıdır.</p>') + secenekler();
};
var cbTurEkrani = function (q) {
  var C = q.cbS, L = C.tur === 2 ? C.son : C.R;
  return '<article class="gazete"><div class="kunye"><span>' + q.tarih + '</span><span>' + (C.tur === 2 ? 'İkinci tur' : 'İlk tur') + '</span></div><h1 class="manset"' + (C.bitti && C.kaz !== 'dig' ? ' style="background:' + renk(C.kaz) + '"' : '') + '>' + bas + '</h1><div class="metin">' + paralar() + (C.tur === 2 ? cipler(q) : '') + '</div></article>' + bolum('Sonuç', cbBar(q, L.slice().sort(function (a, b) { return b.oy - a.oy; }), 1) + '<p class="not">Kesik çizgi yüzde 50.</p>') +
    (C.bitti ? '' : bolum('İki hafta kaldı', '<p>' + (C.finB ? 'Finaldesiniz. Bir hamle seçin.' : 'Adayınız ya da desteklediğiniz isim dışında kalan seçmene ne diyeceksiniz?') + '</p>' + secenekler())) + cbHarita(q, C) + (C.bitti ? cbGercek(C) + secenekler() : '');
};
var cbBitEkrani = function (q) { var C = q.cbS; return giris(q.cb ? esc(q.cb.ad) : 'Cumhurbaşkanı') + (q.sis ? butKutu(q) : '') + secenekler(); };

/* ---- Seçim gecesi: sandıklar açıldıkça harita il il boyanır. t 0'dan 1'e gider, 1 resmî sonuçtur. ---- */
var GC = { k: '', t: 0, hiz: 1, h: [], say: 0, bar: null }, GSURE = 17;
var geceVar = function () { return durum.ekran === 'oyun' && e.state.sceneId === 'oyun.secim' && !!Q().gece; };
var geceEkrani = function (q) {
  var g = q.gece;
  return '<div class="gecebas"><div class="dar"><div><small>' + g.yil + (g.tur === 'genel' ? ' genel seçimi' : ' yerel seçimi') + '</small><h1>Seçim gecesi</h1></div><div class="saat"><strong id="gs">17.00</strong><small>saat</small></div></div><div class="dar"><div class="acilan"><i id="ga"></i></div><p id="gy">Sandıklar kapandı, sayım başlıyor.</p><p id="gm"></p></div></div>' +
    '<main class="gece"><section class="bolum"><h2>' + (g.tur === 'genel' ? 'İllerde kim önde?' : 'Belediyelerde kim önde?') + '</h2>' + ulkeSvg(function () { return ['#8a8f98', .28]; }, []) + '<p class="not" id="gi"></p></section><section class="bolum"><h2>Türkiye geneli</h2><ul class="oylar canli" id="gl"></ul>' + (g.tur === 'genel' ? '<p class="not">Kesik çizgi yüzde ' + (q.son.baraj || 10) + ' barajı.</p>' : '') + '</section><section class="bolum"><h2>Stüdyodan</h2><ul class="akis" id="gh"></ul></section>' +
    '<p class="not" style="margin:12px 0 0">İl il oranlar oyunun tahminidir. Sayım bitince gördüğünüz tablo, oyununuzun kesin sonucudur.</p></main><div class="alttan"><div class="dar gdug" id="gd">' + geceDugme() + '</div></div>';
};
var geceDugme = function () { return GC.t >= 1 ? '<button class="ana p" data-is="gecebit">Kesin sonucu gör</button>' : '<button class="ikinci" data-is="gecehiz">' + (GC.hiz > 1 ? 'Yavaşlat' : 'Hızlandır') + '</button><button class="ikinci" data-is="gecegec">Sonuca geç</button>'; };
var geceHaber = function (m) { GC.h.unshift(m); if (GC.h.length > 5) GC.h.pop(); };
var geceOlay = function (q, a, t0, t1) { // iki an arasında ne oldu?
  var g = q.gece, ad = function (p) { return T.ad(q, p); }, ilAd = function (x) { return T.ILNO[x.no].ad; };
  if (t0 < .05 && t1 >= .05) geceHaber('İlk sandıklar geldi: ' + g.L.slice(0, 3).map(ilAd).join(', ') + '.');
  g.L.forEach(function (x) {
    var buyuk = [34, 6, 35].indexOf(x.no) >= 0, ev = q.yp && q.yp.ev === x.no, bitis = Math.min(1, x.t + .24), donus = x.t + .24 * .65, benim = x.b === q.p;
    if (buyuk && t0 < x.t && t1 >= x.t) geceHaber(ilAd(x) + ' açılmaya başladı.');
    if (x.v[x.b] - x.v[x.i] < 5 && T.tohum('ters' + g.yil + x.no) > .45 && t0 < donus && t1 >= donus && (benim || x.i === q.p || buyuk || GC.say++ < 4)) geceHaber(ilAd(x) + ' el değiştirdi: ' + ad(x.b) + ' öne geçti.');
    else if ((buyuk || ev || (benim && (GC.ben = (GC.ben || 0) + (t0 < bitis && t1 >= bitis ? 1 : 0)) < 6)) && t0 < bitis && t1 >= bitis) geceHaber(ilAd(x) + ' tamam: ' + ad(x.b) + ' birinci, yüzde ' + Math.round(x.v[x.b]) + '.');
  });
  if (g.tur === 'genel' && a.ac > 12 && !q.son.it[q.p]) { var u = a.oy[q.p] >= (q.son.baraj || 10); if (GC.bar !== null && GC.bar !== u) geceHaber(ad(q.p) + (u ? ' barajın üstüne çıktı!' : ' barajın altına indi.')); GC.bar = u; }
  if (t0 < 1 && t1 >= 1) geceHaber('Sayım bitti. Birinci parti ' + ad(q.son.sira[0]) + '.');
};
var geceCiz = function () {
  var q = Q(), a = T.geceAn(q.gece, GC.t), g = q.gece, el = function (i) { return document.getElementById(i); }, n = 0, d = 1020 + Math.round(GC.t * 108) * 5, ev = q.son.it[q.p] || q.p, k;
  [].forEach.call(kok.querySelectorAll('.gece path[data-il]'), function (y) { var x = a.il[ilBagli(q, +y.dataset.il)]; if (!x) return; y.setAttribute('fill', renk(x.p)); y.setAttribute('fill-opacity', (.4 + .6 * x.a).toFixed(2)); });
  for (k in a.il) if (a.il[k].p === ev) n++;
  var L = T.sirala(a.oy).filter(function (p) { return a.oy[p] >= .3; }), ben = L.indexOf(ev), G_ = L.slice(0, 6); if (ben > 5) G_[5] = ev; var m = Math.max(32, a.oy[L[0]] || 0);
  el('gl').innerHTML = a.ac ? G_.map(function (p) { return '<li class="' + (p === ev ? 'ben' : '') + '"><span>' + esc(T.ad(q, p)) + '</span><div class="yolcuk"' + (g.tur === 'genel' ? ' style="--b:' + (q.son.baraj || 10) / m * 100 + '%"' : '') + '><i style="width:' + a.oy[p] / m * 100 + '%;--r:' + renk(p) + '"></i></div><span>%' + say(a.oy[p]) + '</span></li>'; }).join('') : '<li class="bos">Henüz oy yok.</li>';
  el('ga').style.width = a.ac + '%'; el('gs').textContent = ('0' + Math.floor(d / 60) % 24).slice(-2) + '.' + ('0' + d % 60).slice(-2); el('gy').textContent = 'Açılan sandık yüzde ' + Math.floor(a.ac) + (GC.t >= 1 ? '. Sayım bitti.' : '');
  el('gi').textContent = a.ac ? T.ad(q, ev) + (GC.t >= 1 ? (n ? ' ' + n + ' ilde birinci.' : ' hiçbir ilde birinci değil.') : (n ? ' şu anda ' + n + ' ilde önde.' : ' henüz hiçbir ilde önde değil.') + ' Soluk renk, sayımın sürdüğü il.') : 'İller sandıklar açıldıkça boyanacak.';
  el('gm').textContent = GC.h[0] || ''; el('gh').innerHTML = GC.h.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
  return a;
};
var geceSayac = 0, geceAdim = function (dt) {
  if (!geceVar() || !document.getElementById('gl')) { clearInterval(geceSayac); geceSayac = 0; return; }
  var t0 = GC.t; GC.t = Math.min(1, t0 + dt); geceOlay(Q(), T.geceAn(Q().gece, GC.t), t0, GC.t); geceCiz();
  if (GC.t >= 1) { clearInterval(geceSayac); geceSayac = 0; document.getElementById('gd').innerHTML = geceDugme(); ses('gong'); }
};
var geceBasla = function () { // her çizimden sonra çağrılır
  if (!geceVar()) return; var q = Q(), k = q.hid + q.tur + q.gece.tur; if (GC.k !== k) GC = { k: k, t: window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 0, hiz: 1, h: [], say: 0, bar: null, ben: 0 };
  geceCiz(); document.getElementById('gd').innerHTML = geceDugme(); if (GC.t >= 1 || geceSayac) return; var son = Date.now();
  geceSayac = setInterval(function () { var z = Date.now(), dt = Math.min(400, z - son) / 1000; son = z; geceAdim(dt / GSURE * GC.hiz); }, 110);
};

/* ---- Paneller ---- */
var koSec = null, YK = ['Düşman', 'Soğuk', 'Mesafeli', 'Yakın', 'Çok yakın'];
var koHesap = function (q) {
  var L = T.P.filter(function (p) { return p !== 'dig' && q.mv[p] > 0; }), g = Math.floor(q.mvTop / 2) + 1, t = 0, k = q.hid + q.secimler.length, ad = function (p) { return T.ad(q, p); };
  if (!koSec || koSec.k !== k) koSec = { k: k, o: q.huk.o.filter(function (p) { return L.indexOf(p) >= 0; }) };
  koSec.o.forEach(function (p) { t += q.mv[p]; });
  return bolum('Koalisyon hesabı', '<p class="not" style="margin-bottom:8px">Partilere dokunun, sandalyeleri toplayın.</p>' + cipSec(L.map(function (p) { return [p, ad(p) + ' ' + q.mv[p]]; }), 'ko', function (p) { return koSec.o.indexOf(p) >= 0; }) + '<div class="kobar"><div>' + koSec.o.map(function (p) { return '<i style="width:' + q.mv[p] / q.mvTop * 100 + '%;--r:' + renk(p) + '"></i>'; }).join('') + '</div></div><p><strong>' + t + ' sandalye.</strong> ' + (t >= g ? 'Güvenoyu için yeterli.' : 'Çoğunluk için ' + (g - t) + ' eksik.') + '</p>') +
    bolum('Olası çoğunluklar', '<table><tr><th>Ortaklar</th><th>Sandalye</th><th>Uyum</th></tr>' + T.cogunluk(q).map(function (c) { return '<tr><td>' + esc(c.o.map(ad).join(' + ')) + '</td><td>' + c.mv + '</td><td>' + (c.o.length < 2 ? 'Tek parti' : der(c.u, ['Çok zor', 'Zor', 'Olabilir', 'Kolay', 'Çok kolay'])) + '</td></tr>'; }).join('') + '</table>');
};
var iliski = function (q, L) { return L.map(function (k) { return olcu(T.ILISKI[k], q.i[k], der(q.i[k], ['Kopuk', 'Soğuk', 'Mesafeli', 'Yakın', 'Çok yakın'])); }).join(''); };
var kutu = function (a, b) { return '<div><strong>' + a + '</strong><span>' + b + '</span></div>'; };
var PAN = {
  butce: butPanel,
  genel: function (q) {
    var s = T.siradakiSecim(q), g = T.guvenlik(q);
    return bolum('Durum', '<div class="ikili">' + kutu(say(q.kasa), 'kasa (en çok 12)') + kutu(q.basbakan ? T.basAd(q) : q.iktidar ? 'Ortak' : 'Muhalefet', 'konumunuz') + '</div>' + olcu('Parti içi huzursuzluk', 100 - q.birlik, der(100 - q.birlik, BES), '#a87414') + olcu('Darbe tehlikesi', g.darbe, g.darbe + ' / 100', '#b3261e')) +
      bolum('Hükümet', '<p><strong>' + esc(q.huk.ad) + '</strong><br>' + (q.huk.sis ? '' : 'Başbakan ' + esc(q.huk.kisi) + '<br>') + g.cba + ': ' + esc(g.cb) + '<br>' + T.sistemAd(q) + '</p>' + (q.iktidar && q.huk.o.length > 1 ? olcu('Koalisyon uyumu', q.ortak, der(q.ortak, BES)) : '')) +
      (s ? bolum('Sıradaki seçim', '<p><strong>' + esc(s.ad) + '</strong><br>' + (s.ay ? s.ay + ' ay kaldı.' : 'Bu tur yapılıyor.') + ' ' + (s.genel ? 'Baraj yüzde ' + T.baraj(q) + '.' : 'Baraj yok, her belediye ayrı yarış.') + '</p>') : '') +
      bolum('Ekonomi', '<div class="ikili">' + kutu('%' + q.enf, 'yıllık enflasyon') + kutu((q.buy < 0 ? '−' : '') + '%' + say(Math.abs(q.buy)), 'büyüme') + kutu('%' + say(T.issizlik(q)), 'işsizlik') + kutu(T.dolarYazi(q), 'lira, bir dolar') + kutu(bin(T.kisi(q)) + ' $', 'kişi başına yıllık gelir') + kutu('%' + Math.round(q.but.b), 'devlet borcu, milli gelire oranı') + '</div>' + (q.eko && q.eko.length > 2 ? enfEgri(q) : '')) +
      bolum('Ülkenin havası', olcu('Demokrasi', q.dem, der(q.dem, BES)) + olcu('Kutuplaşma', q.kutup, der(q.kutup, BES), '#a87414') + olcu('Emek hakları', q.emek, der(q.emek, BES)) + olcu('Avrupa\'ya yakınlık', q.ab, der(q.ab, BES))) + abKutu(q);
  },
  siyaset: function (q) {
    return bolum('Diğer partiler', Object.keys(q.r).filter(function (p) { return q.oy[p] > .5; }).map(function (p) { return olcu('', q.r[p], der(q.r[p], YK), renk(p), ptd(p, T.ad(q, p) + ', ' + T.lider(q, p))); }).join('')) +
      (q.rk ? bolum('Rakiplerin huyu', '<p class="not" style="margin-bottom:6px">Her oyunda yeniden dağılır.</p>' + Object.keys(q.r).filter(function (p) { return q.oy[p] >= 3.5 && q.rk.tarz[p]; }).map(function (p) { return '<p class="huy" style="--r:' + renk(p) + '"><strong>' + esc(T.ad(q, p)) + '</strong> ' + T.TARZ[q.rk.tarz[p]] + '</p>'; }).join('')) : '') +
      (q.i ? bolum('Sendikalar', iliski(q, ['turkis', 'hakis', 'disk']) + '<p class="not">Üçüyle de iyi geçinirseniz işçi oyları her tur biraz artar.</p>') + bolum('İş dünyası', iliski(q, ['isveren']) + '<p class="not">Yakınlık kasaya bağış getirir. İktidardayken kopukluk büyümeyi düşürür.</p>') + bolum('Dış ilişkiler', iliski(q, ['abd', 'yunan', 'rusya', 'arap']) + olcu('Avrupa', q.ab, der(q.ab, ['Kopuk', 'Soğuk', 'Mesafeli', 'Yakın', 'Çok yakın']))) : '');
  },
  meclis: function (q) { return bolum('Meclis', meclis(q.mv, q.mvTop, function (p) { return T.ad(q, p); })) + koHesap(q); },
  kabine: function (q) {
    var K = T.kabine(q); return bolum('Bakanlar Kurulu', '<p style="margin-bottom:10px"><strong>' + esc(q.huk.ad) + '</strong><br>' + T.basAd(q) + ' ' + esc(q.huk.kisi) + '</p><div class="kabine">' + T.BAKANLIK.map(function (b) { var p = K[b[0]]; return '<div style="--r:' + renk(p) + '"><b>' + b[1] + '</b><span>' + b[2] + '</span><em>' + esc(T.ad(q, p)) + (p === q.p ? ', sizde' : '') + '</em></div>'; }).join('') + '</div><p class="not" style="margin-top:10px">Bakanlık dağılımını oyun hesaplar, gerçek kabine listesi değildir. Sizde olan bakanlıkların kartları Hükümet işleri destesine girer.</p>');
  },
  guvenlik: function (q) {
    var g = T.guvenlik(q);
    return bolum('Darbe tehlikesi', '<div class="dev"><strong>' + g.darbe + '</strong><span>/ 100</span></div>' + olcu('Ordu gerginliği', q.ordu, der(q.ordu, BES), '#a87414') + olcu('Demokrasinin gücü', q.dem, der(q.dem, BES)) + '<p class="not">Gerginlik 76\'ya ulaşır ve demokrasi 75\'in altındaysa darbe olur. İkisini birlikte izleyin.</p>') +
      bolum('Devlet', '<dl class="dl"><dt>Yönetim</dt><dd>' + T.sistemAd(q) + '</dd><dt>' + g.cba + '</dt><dd>' + esc(g.cb) + '</dd><dt>Genelkurmay Başkanı</dt><dd>' + g.gkb + '</dd>' + (q.huk.sis ? '' : '<dt>Başbakan</dt><dd>' + esc(q.huk.kisi) + '</dd>') + '</dl>') +
      bolum('Sokak ve bölge', olcu('Sokak gerginliği', g.sokak, der(g.sokak, BES), '#a87414') + olcu('Güneydoğu\'da çatışma', g.catisma, der(g.catisma, BES), '#b3261e') + olcu('Barış umudu', q.baris, der(q.baris, BES)) + '<p class="not">Çatışma göstergesi, yılların gerçek gidişine ve kararlarınıza bakarak oyunun verdiği bir değerdir.</p>');
  },
  durum: function (q) {
    return bolum(esc(q.partiad) + ', ' + esc(q.lid), '<div class="ikili">' + kutu('%' + say(q.benim), 'anket desteği') + kutu(T.belSay(q, q.p), 'il belediyesi sizde') + '</div>' + (q.anket.length > 1 ? '<h3 class="gb2">Anketteki oyunuz, yüzde</h3>' + egri(q) : '')) +
      bolum('Parti gücü', olcu('Örgüt', q.org, der(q.org, BES)) + olcu('Birlik', q.birlik, der(q.birlik, BES)) + olcu('İtibar', q.itibar, der(q.itibar, BES)) + '<p class="not">Birlik 28\'in altına düşerse olağanüstü kurultay toplanır. Kopma noktasına gelen kanadın yarısı partiden ayrılır.</p>') +
      bolum('Kurultay', '<p>' + (q.f.kurT > q.tur ? 'Olağan kurultaya yaklaşık ' + (q.f.kurT - q.tur) * T.adimAy(q) + ' ay var.' : 'Olağan kurultay kapıda.') + ' Delegeler kanatların büyüklüğüne göre dağılır.</p>' + (q.kurS ? '<p class="not" style="margin-top:6px">Son kurultay: siz ' + q.kurS.x + ', ' + esc(q.kurS.ad) + ' ' + (1000 - q.kurS.x) + ' delege.</p>' : '')) +
      bolum('Kanatlar', q.kanat.map(function (k) { return olcu(k.ad + ', partinin yüzde ' + k.g + ' kadarı', k.m, der(k.m, ['Kopmak üzere', 'Kırgın', 'İdare ediyor', 'Memnun', 'Çok memnun'])); }).join('')) +
      (q.kadro && q.kadro.length ? bolum('Danışman kadronuz', '<dl class="dl">' + T.DAN.filter(function (d) { return q.kadro.indexOf(d.id) >= 0; }).map(function (d) { return '<dt>' + esc(d.ad) + '</dt><dd>' + esc(T.danKanat(q, d.id).ad) + '</dd>'; }).join('') + '</dl>') : '');
  },
  secmen: function (q) {
    return bolum('Size kim oy veriyor?', T.G.map(function (g) { var v = q.g[g][q.p] * 100; return olcu(T.GRUP[g].ad, v, '%' + Math.round(v), 'var(--parti)'); }).join('') + '<p class="not">Grup büyüklükleri oyunun tahminidir, resmî istatistik değildir.</p>') +
      bolum('Grupların birinci partisi', '<table><tr><th>Seçmen</th><th>Birinci</th><th>Oyu</th></tr>' + T.G.map(function (g) { var o = q.g[g], p = T.sirala(o)[0]; return '<tr><td>' + T.GRUP[g].ad + '</td><td>' + esc(T.ad(q, p)) + '</td><td>%' + Math.round(o[p] * 100) + '</td></tr>'; }).join('') + '</table>');
  },
  arsiv: function (q) { var D = q.kayit.filter(function (k) { return /^(Tarih değişti|Yasa çıktı)/.test(k.n); }); return (D.length ? bolum('Değiştirdiğiniz tarih', '<ul class="arsiv">' + D.map(function (k) { return '<li><time>' + T.olayTarih(k) + '</time><span>' + esc(k.n.replace(/^Tarih değişti: /, '')) + (k.g ? '<em>Gerçekte: ' + esc(k.g) + '</em>' : '') + '</span></li>'; }).join('') + '</ul>') : '') + bolum('Kararlarınız', (q.kararN ? '<p class="not" style="margin-bottom:8px">' + q.kararN + ' büyük kararın ' + q.tarihN + ' tanesinde tarihtekiyle aynı yolu seçtiniz.</p>' : '') + (q.kayit.length ? '<ul class="arsiv">' + q.kayit.slice().reverse().map(function (k) { return '<li><time>' + T.olayTarih(k) + '</time><span>' + esc(k.n) + (k.t ? '<em>Tarihte de böyle oldu</em>' : '') + '</span></li>'; }).join('') + '</ul>' : '<p>Henüz bir karar almadınız.</p>')); },
  harita: function (q) { return haritaKutu(q, 'Türkiye haritası', kipler(q)) + bolum('Bugün seçim olsa', oyListe(q.oy, function (p) { return T.ad(q, p); }) + '<p class="not" style="margin-top:6px">Türkiye geneli. Genel seçimde baraj yüzde ' + T.baraj(q) + '. Parti adına dokununca kısa tanıtımı açılır.</p>'); },
  gazete: function (q) {
    var G = T.gazete(q); return '<article class="gazete posta"><div class="logo">' + G.ad + '</div><div class="kunye"><span>' + q.tarih + '</span><span>Sayı ' + G.sayi + '</span></div><h1 class="manset">' + esc(G.manset) + '</h1><div class="metin"><p class="spot">' + esc(G.alt) + '</p><div class="sutun">' + G.b.map(function (b) { return '<section><h3>' + esc(b[0]) + '</h3><p>' + esc(b[1]) + '</p></section>'; }).join('') + '</div></div></article><p class="not" style="margin-top:10px">Memleket Postası kurmaca bir gazetedir. Haberler oyununuzun o anki durumundan yazılır. "Gündelik hayat" köşesi dönemin gerçek olaylarıdır.</p>';
  }
};
var PAD = { genel: 'Genel', butce: 'Bütçe', siyaset: 'Siyaset', meclis: 'Meclis', kabine: 'Kabine', guvenlik: 'Güvenlik', durum: 'Parti', secmen: 'Seçmen', arsiv: 'Arşiv', harita: 'Harita', gazete: 'Gazete' };
var GRUPLAR = { ulke: ['genel', 'butce', 'siyaset', 'meclis', 'kabine', 'guvenlik'], parti: ['durum', 'secmen', 'arsiv'], harita: ['harita'], gazete: ['gazete'], sol: ['genel', 'butce', 'siyaset', 'meclis', 'kabine', 'guvenlik'], sag: ['harita', 'durum', 'secmen', 'gazete', 'arsiv'] };
var altS = { ulke: 'genel', parti: 'durum', harita: 'harita', gazete: 'gazete', sol: 'genel', sag: 'harita' };
var altPanel = function (yer, q) { var L = GRUPLAR[yer]; return (L.length < 2 ? '' : '<div class="altsek" role="tablist">' + L.map(function (k) { return '<button role="tab" data-alt="' + yer + ':' + k + '" aria-selected="' + (altS[yer] === k) + '">' + PAD[k] + '</button>'; }).join('') + '</div>') + PAN[altS[yer]](q); };
var egriCiz = function (S, ust, adim, etiket) { // S: [{n:[[zaman,değer]], renk, ad, kesik}]
  var A = S[0].n, x0 = A[0][0], x1 = A[A.length - 1][0], X = function (t) { return 34 + (t - x0) / Math.max(x1 - x0, .1) * 276; }, Y = function (v) { return 130 - v / ust * 115; }, s = '', g, son = [];
  for (g = 0; g <= ust; g += adim) s += '<line x1="34" x2="310" y1="' + Y(g) + '" y2="' + Y(g) + '" stroke="var(--cizgi)"/><text x="28" y="' + (Y(g) + 4) + '" text-anchor="end">' + g + '</text>';
  S.forEach(function (c) { var y = Y(c.n[c.n.length - 1][1]) + 4; if (son.length && Math.abs(son[0] - y) < 15) y = son[0] > 115 ? son[0] - 15 : son[0] + 15; son.push(y); s += '<polyline fill="none" stroke="' + c.renk + '" stroke-width="2.5" stroke-linejoin="round"' + (c.kesik ? ' stroke-dasharray="5 4"' : '') + ' points="' + c.n.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' ') + '"/><text x="316" y="' + y + '" style="font-weight:700;fill:var(--murekkep)">' + c.ad + '</text>'; });
  return '<svg class="cizgi" viewBox="0 0 370 152" role="img" aria-label="' + etiket + '">' + s + '<text x="34" y="149">' + Math.floor(x0 + .01) + '</text>' + (Math.floor(x1 + .01) > Math.floor(x0 + .01) ? '<text x="310" y="149" text-anchor="end">' + Math.floor(x1 + .01) + '</text>' : '') + '</svg>';
};
var enfEgri = function (q) {
  var A = q.eko, m = Math.max.apply(null, A.map(function (a) { return Math.max(a[1], T.gercekEnf(a[0])); }));
  return '<h3 class="gb2">Enflasyon, yüzde</h3>' + egriCiz([{ n: A, renk: 'var(--parti)', ad: 'Oyun' }, { n: A.map(function (a) { return [a[0], T.gercekEnf(a[0])]; }), renk: 'var(--soluk)', ad: 'Gerçek', kesik: 1 }], Math.ceil(m / 40) * 40, 40, 'Enflasyon: oyununuz ve gerçek');
};
var egri = function (q) { var A = q.anket; return egriCiz([{ n: A, renk: 'var(--parti)', ad: say(A[A.length - 1][1]) }], Math.max(20, Math.ceil(Math.max.apply(null, A.map(function (a) { return a[1]; })) / 10) * 10), 10, 'Anket çizgisi'); };

/* ---- Alttan açılan yapraklar: parti tanıtımı, ayarlar, başarımlar ---- */
var yaprak = null, AYK = 'turkiye1989-ayar', BSK = 'turkiye1989-basarim';
var okuK = function (k, b) { try { return Object.assign(b, JSON.parse(localStorage.getItem(k)) || {}); } catch (x) { return b; } }, yazK = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (x) {} };
var ayar = okuK(AYK, { tema: 'oto', boy: 0, ses: 0 }), basarim = okuK(BSK, { a: [], partiler: [] }), ilkTema = document.documentElement.getAttribute('data-theme');
var ayarla = function () { var r = document.documentElement, t = ayar.tema === 'oto' ? ilkTema : ayar.tema; if (t) r.setAttribute('data-theme', t); else r.removeAttribute('data-theme'); kok.style.zoom = [1, 1.12, 1.25][ayar.boy] || 1; };
var ptd = function (p, ad) { return '<button class="pl" data-pt="' + p + '" style="--r:' + renk(p) + '">' + esc(ad) + '</button>'; };
var ayarSec = function (k, L) { return '<div class="zor" style="grid-template-columns:repeat(' + L.length + ',1fr)">' + L.map(function (x) { return '<button data-ayar="' + k + ':' + x[0] + '" aria-pressed="' + (String(ayar[k]) === String(x[0])) + '">' + x[1] + '</button>'; }).join('') + '</div>'; };
var dl = function (L) { return '<dl class="dl">' + L.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd>'; }).join('') + '</dl>'; };
var basSay = function () { return 'Başarımlar, ' + basarim.a.length + ' / ' + T.BASARIM.length; };
var yaprakCiz = function () {
  if (!yaprak) return ''; var i, ad, q = durum.ekran === 'oyun' ? Q() : null;
  if (yaprak.t === 'parti') {
    var p = yaprak.p, l = T.lider(q, p); ad = T.ad(q, p) + (T.ad(q, p) === T.PARTI[p].ad ? ', ' + T.PARTI[p].uzun : '');
    i = '<div class="ptb" style="--r:' + renk(p) + '"></div><p>' + esc(T.TANIT[p] + (q.devam && T.TANIT2[p] ? ' ' + T.TANIT2[p] : '')) + '</p>' + dl([['Genel başkan', l], ['Anket', '%' + say(q.oy[p])], ['Meclis', (q.mv[p] || 0) + ' sandalye'], ['İl belediyesi', T.belSay(q, p)]].concat(p === q.p ? [] : [['Sizinle arası', der(q.r[p], YK)]])) + (T.LIDER[l] ? '<p class="not">' + esc(l + ': ' + T.LIDER[l]) + '</p>' : '');
  } else if (yaprak.t === 'basarim') {
    ad = basSay(); i = '<ul class="basl">' + T.BASARIM.map(function (b) { var v = basarim.a.indexOf(b[0]) >= 0; return '<li class="' + (v ? 'v' : '') + '"><i aria-hidden="true">' + (v ? '★' : '☆') + '</i><div><b>' + esc(b[1]) + '</b><span>' + esc(b[2]) + '</span></div></li>'; }).join('') + '</ul>';
  } else {
    ad = 'Ayarlar'; i = '<h3>Görünüm</h3>' + ayarSec('tema', [['oto', 'Otomatik'], ['light', 'Açık'], ['dark', 'Koyu']]) + '<h3>Yazı boyu</h3>' + ayarSec('boy', [[0, 'Normal'], [1, 'Büyük'], [2, 'En büyük']]) + '<h3>Ses</h3>' + ayarSec('ses', [[0, 'Kapalı'], [1, 'Açık']]) + '<button class="ikinci" data-is="basarim" style="margin-top:16px">' + basSay() + '</button>' +
      (q ? '<p class="not" style="margin:16px 0 10px">Oyun bu cihaza kendiliğinden kaydedilir.</p>' + (silSor ? '<p style="margin-bottom:10px"><strong>Bu oyun silinecek. Emin misiniz?</strong></p><div class="ikili"><button class="ikinci" data-is="silvazgec">Vazgeç</button><button class="ana" data-is="yeni">Sil, baştan başla</button></div>' : '<button class="ikinci" data-is="silsor">Yeni oyun</button>') : '') +
      '<p class="not" style="margin-top:16px">Tarihî olaylara dayanan bir kurgudur. İl sınırları: turkey-map-react, Erdi Gökçe (MIT). Temel: Autumn Chen, Social Democracy ve Anatolian Dawn 1972. Motor: Dendry (MIT).</p>';
  }
  return '<div class="perde"><div class="yaprak" role="dialog" aria-modal="true" aria-label="' + esc(ad) + '"><div class="yb"><h2>' + esc(ad) + '</h2><button class="kapat" data-kapat="1" aria-label="Kapat">✕</button></div>' + i + '</div></div>';
};
/* Kendi sesimiz: Web Audio ile üretilen kısa vuruş ve zil. Varsayılan kapalı. */
var sesC, ses = function (t) {
  if (!ayar.ses) return;
  try {
    sesC = sesC || new (window.AudioContext || window.webkitAudioContext)(); if (sesC.state === 'suspended') sesC.resume();
    (t === 'zil' ? [[660, 0], [880, .12], [1320, .24]] : t === 'gong' ? [[196, 0], [294, .1]] : [[150, 0]]).forEach(function (x) {
      var o = sesC.createOscillator(), g = sesC.createGain(), z = sesC.currentTime + x[1]; o.type = t ? 'triangle' : 'sine'; o.frequency.setValueAtTime(x[0], z); if (!t) o.frequency.exponentialRampToValueAtTime(60, z + .1);
      g.gain.setValueAtTime(.14, z); g.gain.exponentialRampToValueAtTime(.001, z + (t ? .5 : .13)); o.connect(g); g.connect(sesC.destination); o.start(z); o.stop(z + .6);
    });
  } catch (x) {}
};
var bildir = function (q) {
  var bitti = e.state.sceneId === 'oyun.gunumuz'; if (bitti && basarim.partiler.indexOf(T.soy(q)) < 0) basarim.partiler.push(T.soy(q));
  var yeni = T.BASARIM.filter(function (b) { return basarim.a.indexOf(b[0]) < 0 && b[3](q, basarim); }); yeni.forEach(function (b) { basarim.a.push(b[0]); }); if (bitti || yeni.length) yazK(BSK, basarim);
  if (!yeni.length) return; var es = document.querySelector('.tost'); if (es) es.remove(); var d = document.createElement('div'); d.className = 'tost'; d.setAttribute('role', 'status'); d.innerHTML = '<i aria-hidden="true">★</i><div><b>' + yeni.map(function (b) { return esc(b[1]); }).join(', ') + '</b><span>Yeni başarım</span></div>'; document.body.appendChild(d); ses('zil'); setTimeout(function () { d.remove(); }, 4200);
};

/* ---- Ana çizim ---- */
var genis = window.matchMedia('(min-width:1100px)');
var IK = { oyun: '<path d="M4 6h11v14H4ZM8 6V3h12v14h-5M7 11h5M7 15h3"/>', harita: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2ZM9 4v14M15 6v14"/>', ulke: '<path d="M3 20h18M5 20v-9M10 20v-9M14 20v-9M19 20v-9M3 9l9-5 9 5Z"/>', parti: '<path d="M5 21V4M5 5h13l-3 4 3 4H5"/>', gazete: '<path d="M4 4h12v16H6a2 2 0 0 1-2-2ZM16 9h4v9a2 2 0 0 1-2 2M7 8h6M7 12h6M7 16h4"/>' };
var OZEL = { 'oyun.oylama': oylamaEkrani, 'oyun.yasa': yasaEkrani, 'oyun.gundem': gundemEkrani, 'oyun.secim': secimEkrani, 'oyun.gezi': geziEkrani, 'oyun.adaylar': adayEkrani, 'oyun.kuruldu': pazEkrani, 'oyun.kadro': kadroEkrani, 'oyun.kurultay': kurultayEkrani, 'oyun.kur_sonuc': kurSonucEkrani, 'oyun.kur': kurEkrani, 'oyun.ilorgut': ilorgutEkrani, 'oyun.kur_tamam': kurSonEkrani, 'oyun.rejim': rejEkrani, 'oyun.rejim_oyla': rejOyEkrani, 'oyun.rejim_dogrudan': rejOyEkrani, 'oyun.cb_aday': cbAdayEkrani, 'oyun.cb_tur1': cbTurEkrani, 'oyun.cb_tur2': cbTurEkrani, 'oyun.cb_bit': cbBitEkrani, 'oyun.rejim_gun': rejGunEkrani, 'oyun.hamle': hamleEkrani, 'oyun.hamle_son': hamleSonEkrani };
var ikon = function (d, k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + k + '" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + d + '</svg>'; };
var cizOyun = function () {
  var q = Q(), id = e.state.sceneId, ic = OZEL[id] || olayEkrani; document.documentElement.style.setProperty('--parti', renk(q.p));
  if (id === 'oyun.gunumuz') return bugunEkrani(q); if (geceVar()) return geceEkrani(q);
  var bant = '<header class="bant"><div class="dar">' + amb(q.p) + '<div class="t"><b>' + esc(q.partiad) + '</b><br>' + q.tarih + '</div><div class="oran">' + say(q.kasa) + '<small>kasa</small></div><div class="oran">%' + say(q.benim) + '<small>anket</small></div><button class="disli" data-is="ayar" aria-label="Ayarlar">' + ikon('<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', 2) + '</button></div></header>';
  if (genis.matches) return bant + '<div class="uclu"><aside aria-label="Ülke panelleri">' + altPanel('sol', q) + '</aside><main class="oyun">' + ic(q) + '</main><aside aria-label="Harita ve parti panelleri">' + altPanel('sag', q) + '</aside></div>';
  return bant + '<main class="dar oyun">' + (sekme === 'oyun' ? ic(q) : altPanel(sekme, q)) + '</main><nav class="sekme" aria-label="Bölümler"><div role="tablist">' + [['oyun', 'Oyun'], ['harita', 'Harita'], ['ulke', 'Ülke'], ['parti', 'Parti'], ['gazete', 'Gazete']].map(function (s) { return '<button role="tab" data-sekme="' + s[0] + '" aria-selected="' + (sekme === s[0]) + '">' + ikon(IK[s[0]], 1.8) + s[1] + '</button>'; }).join('') + '</div></nav>';
};
var ciz = function (yukari) {
  if (durum.p && durum.ekran !== 'oyun') document.documentElement.style.setProperty('--parti', durum.p === 'yeni' ? durum.kur.renk : T.KIM[durum.p].renk);
  var yan = [].map.call(kok.querySelectorAll('.uclu>aside'), function (a) { return a.scrollTop; }), hk = kok.querySelector('.tr.b'), yp = kok.querySelector('.yaprak'), ys = yp ? yp.scrollTop : -1; if (hk) kay = hk.scrollLeft;
  kok.innerHTML = (durum.ekran === 'oyun' ? cizOyun() : durum.ekran === 'hikaye' ? hikayeler() : pusula()) + yaprakCiz();
  [].forEach.call(kok.querySelectorAll('.uclu>aside'), function (a, i) { a.scrollTop = yan[i] || 0; }); [].forEach.call(kok.querySelectorAll('.tr.b'), function (h) { h.scrollLeft = kay; });
  yp = kok.querySelector('.yaprak'); if (yp && ys < 0) kok.querySelector('.kapat').focus({ preventScroll: true }); else if (yp) { yp.style.animation = 'none'; yp.scrollTop = ys; }
  if (yukari) window.scrollTo(0, 0); geceBasla();
};
var tazele = function () { if (durum.ekran !== 'oyun') return ciz(); sec = e.choiceCache = e._compileChoices(e.getCurrentScene()); kaydet(); ciz(); }; // ekranda yapılan seçim, seçeneklerin açık mı kapalı mı olduğunu değiştirir
var ilTik = function (no) {
  if (geceVar()) return; if (durum.ekran === 'hikaye') { durum.kur.il = ilKok(no); ciz(); return; }
  if (no && e.state.sceneId === 'oyun.gezi' && (genis.matches || sekme === 'oyun')) { T.geziSec(Q(), ilBagli(Q(), no)); tazele(); return; }
  ilSec = ilSec === no ? 0 : no; ciz();
};
/* Yazarken kutu yeniden çizilmez, yalnızca uyarı ve düğme güncellenir. */
kok.addEventListener('input', function (o) {
  var k = o.target.dataset && o.target.dataset.yaz; var S = KK(); if (!k || !S.kur) return; T.kurYaz(S, k, o.target.value); var h = T.kurHata(S); if (S !== durum) { sec = e.choiceCache = e._compileChoices(e.getCurrentScene()); kaydet(); }
  kok.querySelector('.hata').textContent = h; var b = kok.querySelector(S === durum ? '[data-is=basla]' : 'main .secenek [data-sec="0"]'); if (b) b.disabled = !!h;
});
kok.addEventListener('focusout', function (o) { var k = o.target.dataset && o.target.dataset.yaz; if (k && KK().kur) o.target.value = KK().kur[k]; });
kok.addEventListener('change', function (o) { if (o.target.matches('[data-ils]')) ilTik(+o.target.value); else if (o.target.matches('[data-mem]')) { durum.kur.il = +o.target.value; ciz(); } });
document.addEventListener('keydown', function (o) { if (o.key === 'Escape' && yaprak) { yaprak = null; silSor = 0; ciz(); } });
kok.addEventListener('click', function (o) {
  var y = o.target.closest('[data-il]'); if (y) return ilTik(+y.dataset.il);
  if (o.target.classList.contains('perde')) { yaprak = null; silSor = 0; ciz(); return; }
  var b = o.target.closest('button'); if (!b || b.disabled) return; var d = b.dataset, x;
  if (d.kapat) { yaprak = null; silSor = 0; ciz(); }
  else if (d.parti) { durum.p = d.parti; durum.h = null; if (d.parti === 'yeni') durum.kur = durum.kur || T.kurBos(); ses(); ciz(); }
  else if (d.hik) { durum.h = d.hik; ciz(); }
  else if (d.zor) { durum.zor = +d.zor; ciz(); }
  else if (d.pan && genis.matches) { altS.sag = d.pan; ciz(); }
  else if (d.sekme) { sekme = d.sekme; ciz(1); }
  else if (d.alt) { x = d.alt.split(':'); altS[x[0]] = x[1]; ciz(!genis.matches); }
  else if (d.hm) { hm = d.hm; ciz(); }
  else if (d.pt) { yaprak = { t: 'parti', p: d.pt }; ciz(); }
  else if (d.ko) { x = koSec.o.indexOf(d.ko); if (x >= 0) koSec.o.splice(x, 1); else koSec.o.push(d.ko); ciz(); }
  else if (d.ayar) { x = d.ayar.split(':'); ayar[x[0]] = x[0] === 'tema' ? x[1] : +x[1]; yazK(AYK, ayar); ayarla(); ses('zil'); ciz(); }
  else if (d.mesaj) { Q().gezi.m = d.mesaj; tazele(); }
  else if (d.ilcik) { T.geziSec(Q(), +d.ilcik); tazele(); }
  else if (d.aday) { x = d.aday.split(':'); T.adaySec(Q(), +x[0], x[1]); tazele(); }
  else if (d.kan) { Q().kl.sec = +d.kan; tazele(); }
  else if (d.hamle) { ses(); T.kurHamle(Q(), d.hamle); tazele(); }
  else if (d.rej) { Q().rejSec = d.rej; tazele(); }
  else if (d.yasa) { T.yasaSec(Q(), d.yasa); tazele(); window.scrollTo(0, 0); }
  else if (d.ykulis) { ses(); T.yasaKulis(Q()); tazele(); }
  else if (d.rejh) { ses(); T.rejHamle(Q(), d.rejh); tazele(); }
  else if (d.but) { x = d.but.split(':'); ses(); T.butDegis(Q(), x[0], +x[1]); tazele(); }
  else if (d.git) { if (genis.matches) altS.sol = d.git; else { sekme = 'ulke'; altS.ulke = d.git; } ciz(!genis.matches); }
  else if (d.cizgi) { T.kurCizgi(KK(), d.cizgi); tazele(); }
  else if (d.renk) { KK().kur.renk = d.renk; tazele(); }
  else if (d.amb) { KK().kur.amb = d.amb; tazele(); }
  else if (d.kok) { durum.kur.kok = d.kok; ciz(); }
  else if (d.bol) { Q().yp.bol = d.bol; tazele(); }
  else if (d.bak) { T.pazSec(Q(), d.bak); tazele(); }
  else if (d.sec) { b.disabled = true; ses(); e.choose(+d.sec); }
  else if (d.is === 'buyut') { buyut = buyut ? 0 : 1; ciz(); }
  else if (d.is === 'ayar' || d.is === 'basarim') { yaprak = { t: d.is }; ciz(); }
  else if (d.is === 'devam') { var k = kayitli(); if (!k || !yukle(k)) ciz(1); }
  else if (d.is === 'hikayeler') { durum.ekran = 'hikaye'; durum.h = durum.h || T.HIKSIRA[durum.p][0]; ciz(1); }
  else if (d.is === 'pusula') { durum.ekran = 'pusula'; ciz(1); }
  else if (d.is === 'basla') basla();
  else if (d.is === 'gecehiz') { GC.hiz = GC.hiz > 1 ? 1 : 3; b.textContent = GC.hiz > 1 ? 'Yavaşlat' : 'Hızlandır'; }
  else if (d.is === 'gecegec') geceAdim(1);
  else if (d.is === 'gecebit') { Q().gece = null; kaydet(); ciz(1); bildir(Q()); }
  else if (d.is === 'silsor') { silSor = 1; ciz(); } else if (d.is === 'silvazgec') { silSor = 0; ciz(); }
  else if (d.is === 'yeni') { try { localStorage.removeItem(KAYIT); } catch (z) {} silSor = 0; yaprak = null; ilSec = 0; durum = { ekran: 'pusula', p: null, h: null, zor: durum.zor, kur: null }; ciz(1); }
});
if (genis.addEventListener) genis.addEventListener('change', function () { ciz(); });
ayarla();
var ac = function (k) { if (!((k = onar(k)) && yukle(k))) ciz(); };
var hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) { hot.snapshot(paket); if (hot.ready) hot.ready(ac); else ac(hot.data); } else ac();
})();
