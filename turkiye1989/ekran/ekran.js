/* Türkiye 1989 ekranı: Dendry motorunun UserInterface sınıfını telefon için uygular. */
(function () {
'use strict';
var T = window.T, D = window.Dendry, kok = document.getElementById('kok'), KAYIT = 'turkiye1989-kayit-1';
var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
var say = T.say, renk = function (p) { return T.PARTI[p].renk; };
var harf = function (c) { // Dendry içeriği → güvenli HTML
  if (c === undefined || c === null) return '';
  if (Array.isArray(c)) return c.map(harf).join('');
  if (typeof c === 'object') { var i = harf(c.content); return c.type === 'emphasis-1' ? '<em>' + i + '</em>' : c.type === 'emphasis-2' ? '<strong>' + i + '</strong>' : i; }
  return esc(c);
};
/* ---- Amblemler: oyuna özgü çizimler, gerçek parti logoları değildir ---- */
var AMB = {
  shp: '<path d="M8 42C16 34 26 22 40 8"/><path d="M16 34c-7 0-9-5-8-10 6 0 9 4 8 10ZM24 26c-7 0-9-5-8-10 6 0 9 4 8 10ZM32 17c-6 0-8-4-7-9 5 0 8 4 7 9ZM20 31c0 7 5 9 10 8 0-6-4-9-10-8ZM28 22c0 7 5 9 10 8 0-6-4-9-10-8Z" fill="currentColor"/>',
  dsp: '<path d="M5 25c8 1 12-2 15-7 3-6 8-9 13-9 4 0 6 3 6 6l5 3-5 2c-1 9-8 15-17 15l-9 6 1-8C9 31 6 29 5 25Z" fill="currentColor"/><path d="M19 27c3-8 1-15-5-20 10 1 16 8 15 17" fill="currentColor"/>',
  dyp: '<path d="M13 41V24a11 11 0 0 1 22 0v17" stroke-width="7"/><path d="M8 42h10M30 42h10"/>',
  rp: '<path d="M24 45V14"/><path d="M24 14c-4-4-4-7 0-11 4 4 4 7 0 11ZM23 23c-7 0-9-4-9-9 6 0 9 4 9 9ZM25 23c7 0 9-4 9-9-6 0-9 4-9 9ZM23 33c-7 0-9-4-9-9 6 0 9 4 9 9ZM25 33c7 0 9-4 9-9-6 0-9 4-9 9Z" fill="currentColor"/>',
  anap: '<path d="M24 4l9 5v10l-9 5-9-5V9ZM15 21l9 5v10l-9 5-9-5V26ZM33 21l9 5v10l-9 5-9-5V26Z"/><path d="M24 9l5 3v5l-5 3-5-3v-5Z" fill="currentColor"/>',
  hep: '<circle cx="24" cy="24" r="8" fill="currentColor"/><path d="M24 4v7M24 37v7M4 24h7M37 24h7M10 10l5 5M33 33l5 5M38 10l-5 5M15 33l-5 5"/>'
};
/* Yeni partinin seçilebilen amblemleri */
var AMBY = {
  kopru: '<path d="M4 34h40M8 34c4-16 28-16 32 0M16 34V23M24 34V20M32 34V23"/>', anahtar: '<circle cx="14" cy="24" r="8"/><path d="M22 24h22M38 24v8M31 24v6"/>',
  fener: '<path d="M18 44h12l-3-26h-6ZM17 18h14M20 18v-7h8v7M24 11V6"/><path d="M12 12L4 9M36 12l8-3"/>', cinar: '<path d="M24 45V27" /><path d="M24 5c10 0 17 7 15 15-1 6-7 9-15 9s-14-3-15-9C7 12 14 5 24 5Z" fill="currentColor"/>'
};
var amb = function (p, y) { return '<svg class="amb" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + (y ? AMBY[y] : p === 'yeni' ? AMBY[durum.ekran !== 'oyun' && durum.kur ? durum.kur.amb : Q().yp ? Q().yp.amb : 'kopru'] : AMB[p]) + '</svg>'; };

/* ---- Motor bağlantısı ---- */
var bas = '', govde = [], sec = [], sekme = 'oyun', e, durum = { ekran: 'pusula', p: null, h: null, zor: 0, kur: null }, silSor = 0, sonS = '';
var UI = function () {}; D.UserInterface.makeParentOf(UI);
UI.prototype.newPage = function () { bas = ''; govde = []; };
UI.prototype.displayContent = function (L) { L.forEach(function (x) { var h = harf(x.content).trim().replace(/^: /, ''); if (!h) return; if (x.type === 'heading') bas = h; else govde.push(h); }); };
UI.prototype.displayChoices = function (c) { sec = c; };
UI.prototype.removeChoices = function () { sec = []; };
UI.prototype.displayGameOver = function () { sec = []; };
UI.prototype.endOutput = function () { if (durum.ekran !== 'oyun') return; var yeni = sonS !== e.state.sceneId; sonS = e.state.sceneId; sekme = 'oyun'; kaydet(); ciz(yeni); if (Q().gece) return; if (yeni && sonS === 'oyun.secim') ses('gong'); bildir(Q()); };
e = new D.DendryEngine(new UI(), window.OYUN);
var Q = function () { return e.state.qualities; };
var paket = function () { return durum.ekran === 'oyun' && e.state ? { s: JSON.parse(JSON.stringify(e.getExportableState())) } : null; };
var kaydet = function () { try { localStorage.setItem(KAYIT, JSON.stringify(paket())); } catch (x) {} };
// Kayıttaki sahne yeni sürümde kaldırılmışsa oyun aynı turdan sürer
var onar = function (k) { if (k && k.s && k.s.qualities && !window.OYUN.scenes[k.s.sceneId]) { k.s.sceneId = 'root'; k.s.qualities.siradaki = 'oyun.tur'; } return k && k.s && k.s.qualities ? k : null; };
var kayitli = function () { try { return onar(JSON.parse(localStorage.getItem(KAYIT))); } catch (x) { return null; } };
var yukle = function (k) { try { e.setState(k.s); T.tamam(Q()); durum.ekran = 'oyun'; sekme = 'oyun'; if (k.s.sceneId === 'root') e.goToScene(Q().siradaki); else ciz(1); // eski sürümde parasızlıktan takılan kayıtlar olaya geri döner
  return true; } catch (x) { durum.ekran = 'pusula'; return false; } };
var basla = function () {
  durum.ekran = 'baslıyor'; e.beginGame(); T.yeni(Q(), durum.h, durum.zor, durum.p === 'yeni' ? durum.kur : undefined); T.acilis(Q()); durum.ekran = 'oyun'; e.goToScene('oyun.acilis');
};

/* ---- Parçalar ---- */
var olcu = function (ad, v, yazi, r, ham) { return '<div class="olcu"><div class="s"><span>' + (ham || esc(ad)) + '</span><span>' + yazi + '</span></div><div class="yolcuk"><i style="width:' + Math.max(1, Math.min(100, v)) + '%' + (r ? ';--r:' + r : '') + '"></i></div></div>'; };
var der = function (v, a) { return a[v < 20 ? 0 : v < 40 ? 1 : v < 60 ? 2 : v < 80 ? 3 : 4]; };
var BES = ['Çok düşük', 'Düşük', 'Orta', 'Yüksek', 'Çok yüksek'];
var oyListe = function (oy, ad, mv) {
  var L = T.P.filter(function (p) { return oy[p] >= .3; }).sort(function (a, b) { return (a === 'dig') - (b === 'dig') || oy[b] - oy[a]; }), m = Math.max.apply(null, L.map(function (p) { return oy[p]; }));
  return '<ul class="oylar">' + L.map(function (p) { return '<li class="' + (p === Q().p ? 'ben ' : '') + (mv ? 'mv' : '') + '"><span>' + (p === 'dig' ? esc(ad(p)) : ptd(p, ad(p))) + '</span><div class="yolcuk"><i style="width:' + oy[p] / m * 100 + '%;--r:' + renk(p) + '"></i></div><span>%' + say(oy[p]) + '</span>' + (mv ? '<span style="text-align:right">' + (mv[p] || 0) + '</span>' : '') + '</li>'; }).join('') + '</ul>';
};
var YER = {};
var meclis = function (mv, top, ad) {
  if (!YER[top]) { var P = [], S = 9, tr = 0, i, j; for (i = 0; i < S; i++) tr += 62 + i * 15; for (i = 0; i < S; i++) { var r = 62 + i * 15, n = i === S - 1 ? top - P.length : Math.round(top * r / tr); for (j = 0; j < n; j++) { var a = Math.PI * (1 - (j + .5) / n); P.push([200 + r * Math.cos(a), 192 - r * Math.sin(a), a]); } } P.sort(function (x, y) { return y[2] - x[2]; }); YER[top] = P; }
  var sira = ['hep', 'shp', 'chp', 'dsp', 'yeni', 'iyi', 'dyp', 'anap', 'mhp', 'rp'].filter(function (p) { return mv[p] > 0; }), k = 0, s = '';
  sira.forEach(function (p) { s += '<g fill="' + renk(p) + '">'; for (var i = 0; i < mv[p] && k < top; i++, k++) s += '<circle cx="' + YER[top][k][0].toFixed(1) + '" cy="' + YER[top][k][1].toFixed(1) + '" r="3.1"/>'; s += '</g>'; });
  return '<svg class="meclis" viewBox="0 0 400 200" role="img" aria-label="Meclis dağılımı">' + s + '<text x="200" y="190" text-anchor="middle" style="font:800 34px var(--dar);fill:var(--murekkep)">' + top + '</text></svg><div class="lejant">' + sira.map(function (p) { return '<span><i style="--r:' + renk(p) + '"></i>' + esc(ad(p)) + ' ' + mv[p] + '</span>'; }).join('') + '</div>';
};
var bolum = function (h, i) { return '<section class="bolum"><h2>' + h + '</h2>' + i + '</section>'; };

/* ---- Açılış ekranları ---- */
var pusula = function () {
  var k = kayitli(), p = durum.p, h = '<main class="dar acilis"><button class="ayarb" data-is="ayar">Ayarlar ve başarımlar</button><h1>Türkiye 1989</h1><p class="alt">1989\'dan 2023\'e bir parti, sizin kararlarınız. Mührü partinize basın.</p>';
  if (k) { var q = k.s.qualities; h += '<button class="devamk" data-is="devam"><span><b>Kaldığın yerden devam et</b><span>' + esc(q.partiad + ', ' + q.tarih) + '</span></span><span aria-hidden="true">▶</span></button>'; }
  h += '<div class="pusula" role="group" aria-label="Parti seçimi"><div class="ust">Birleşik oy pusulası, 1989</div>' + T.SIRA.map(function (x) {
    var K = T.KIM[x], a = T.ACIK.indexOf(x) >= 0; return '<button class="oy' + (p === x ? ' sec' : '') + '" data-parti="' + x + '"' + (a ? '' : ' disabled') + ' aria-pressed="' + (p === x) + '"><span style="color:' + K.renk + '">' + amb(x) + '</span><b>' + esc(K.ad.split(' / ')[0]) + '</b><small>' + esc(K.lid) + '<br>' + (K.oy === 'yeni' ? '1990\'da kuruluyor' : 'Mart 1989: %' + K.oy) + '</small><span class="yuva">' + (p === x ? '<span class="muhur">EVET</span>' : a ? '' : 'Yakında') + '</span></button>';
  }).join('') + '</div><button class="kendi" data-parti="yeni" aria-pressed="' + (p === 'yeni') + '"><span class="yuva">' + (p === 'yeni' ? '<span class="muhur">EVET</span>' : '+') + '</span><span><b>Kendi partini kur</b><small>Pusulada yeriniz yok. Kurucusunu, adını ve çizgisini siz seçin, ayakta tutun.</small></span></button><p class="not" style="margin-top:14px">Tarihî olaylara dayanan bir kurgu oyunudur. Gerçekte olanlar her kararın altında ayrıca yazılır. Amblemler oyuna özgüdür.</p><p class="not" style="margin-top:8px">Autumn Chen\'in Social Democracy oyunu ve Anatolian Dawn 1972 modunun açık kaynak kodları temel alındı. Motor: Dendry (MIT).</p></main>';
  if (p) h += '<div class="alttan" style="--parti:' + T.KIM[p].renk + '"><div class="dar"><p><strong>' + esc(T.KIM[p].dert) + '</strong> ' + esc(T.KIM[p].hedef) + ' Zorluk: ' + T.KIM[p].zorluk.toLocaleLowerCase('tr') + '.</p><button class="ana p" data-is="hikayeler">' + (p === 'yeni' ? 'Partiyi kurmaya başla' : 'Hikâyeni seç') + '</button></div></div>';
  return h;
};
var hikayeler = function () {
  var K = T.KIM[durum.p], F = durum.p === 'yeni' ? durum.kur : null, hata = F ? T.kurHata(durum) : '';
  return '<main class="dar acilis" style="padding-top:calc(8px + env(safe-area-inset-top))"><button class="geri" data-is="pusula"><span aria-hidden="true">‹</span> Pusulaya dön</button><div class="hikbas">' + amb(durum.p) + '<div><h1>' + (F ? 'Yeni bir parti' : 'Nereden başlıyoruz?') + '</h1><p class="not">' + (F ? 'Önce başlangıç yılı, sonra kurucu, sonra tabela' : esc(K.uzun)) + '</p></div></div>' +
    T.HIKSIRA[durum.p].map(function (h) { var H = T.HIK[h]; return '<button class="kupur" data-hik="' + h + '" aria-pressed="' + (durum.h === h) + '"><span class="y">' + H.yil + '</span><span class="m"><h2>' + esc(H.ad) + '</h2><p>' + esc(H.alt) + '</p></span></button>'; }).join('') + (F ? kurucuForm(F) : '') +
    '<h2 style="font-size:23px;margin-top:20px">Tarih ne kadar ağır bassın?</h2><div class="zor">' + ['Hafif', 'Dengeli', 'Ağır'].map(function (z, i) { return '<button data-zor="' + i + '" aria-pressed="' + (durum.zor === i) + '">' + z + '</button>'; }).join('') + '</div><p class="not">' + ['Kararlarınız oyları kolay değiştirir. İlk oyun için uygun.', 'Partiniz gerçek tarihteki gidişine doğru çekilir.', 'Gerçek sonuçları değiştirmek için çok iyi oynamanız gerekir.'][durum.zor] + '</p></main>' +
    '<div class="alttan"><div class="dar"><button class="ana p" data-is="basla"' + (durum.h && !hata ? '' : ' disabled') + '>' + (F ? 'Partiyi kur ve başla' : durum.h ? 'Oyuna başla' : 'Bir hikâye seçin') + '</button></div></div>';
};

/* ---- Oyun ekranı ---- */
var TUR = { orgut: ['Parti işi', '#6a7078'], program: ['Siyaset', '#5b3a8c'], meydan: ['Meydan', '#1f7fc4'], ittifak: ['Diğer partiler', '#17693f'], iktidar: ['Hükümet işi', '#b57a00'] };
var cipler = function (q) { return q.etki.length ? '<div class="cipler" aria-label="Kararın etkileri">' + q.etki.map(function (x) { var iyi = x[2] ? x[1] < 0 : x[1] > 0, b = Math.abs(x[1]); return '<span class="cip' + (iyi ? '' : ' k') + '">' + esc(x[0]) + ' ' + (x[0] === 'Kasa' ? (x[1] > 0 ? '+' : '−') + say(b) : (x[1] > 0 ? '▲' : '▼').repeat(b >= 10 ? 3 : b >= 4 ? 2 : 1)) + '</span>'; }).join('') + (Math.abs(q.fark) >= .1 ? '<span class="cip n">Anket ' + (q.fark > 0 ? '+' : '−') + say(Math.abs(q.fark)) + ' puan</span>' : '') + (Math.abs(q.gFark || 0) >= 5 ? '<span class="cip' + (q.gFark > 0 ? '' : ' k') + '">Kişi başına gelir ' + (q.gFark > 0 ? '+' : '−') + Math.abs(q.gFark) + ' $</span>' : '') + '</div>' : ''; };
var paralar = function () { return govde.map(function (p) { return '<p>' + p + '</p>'; }).join(''); };
var bedelYaz = function (c, kapali) { var b = T.BEDEL[c.id], x = kapali ? 0 : T.borc(Q(), b); return '<u class="bedel">Kasa −' + say(b) + (x > .05 ? '. Eksik ' + say(x) + ' borç alınır: örgüt ve itibar düşer' : '') + '</u>'; };
var oyCip = function (c) { var x = T.oyCip(Q(), c.id); return x ? '<u class="bedel oyt' + (x[1] ? '' : ' k') + '">' + x[0] + '</u>' : ''; };
var secenekler = function (f) { return '<div class="secenek">' + sec.map(function (c, i) {
  if (f && !f(c)) return ''; var t = harf(c.title).trim(), a = harf(c.subtitle).trim(), kapali = c.canChoose === false, tek = sec.length === 1 && !a;
  if (kapali && c.unavailableSubtitle) a = harf(c.unavailableSubtitle).trim();
  return tek ? '<button class="ana p" data-sec="' + i + '">' + t + '</button>' : '<button class="sk' + (/Vazgeç|pas geç/.test(t) ? ' sade' : '') + '" data-sec="' + i + '"' + (kapali ? ' disabled' : '') + '><b>' + t + '</b>' + (a ? '<span>' + a + '</span>' : '') + (T.BEDEL[c.id] ? bedelYaz(c, kapali) : '') + (kapali ? '' : oyCip(c)) + '</button>'; }).join('') + '</div>' + (sec.some(function (c) { return (T.OYC || {})[c.id]; }) ? '<p class="not">Tahminler oyunun hesabıdır. Daha çok milletvekili, iyi ilişkiler, sağlam bir ortaklık ve itibar sonucu değiştirir.</p>' : ''); };
var secimEkrani = function (q) {
  var s = q.son, gk = T.gercekSec(s), bj = s.baraj || 10, ad = function (p) { return s.ad[p]; }, once = q.secimler[q.secimler.length - 2];
  var h = '<div class="gazete"><div class="kunye"><span>' + T.AY[s.ay] + ' ' + s.yil + '</span><span>' + (s.tur === 'genel' ? 'Genel seçim' : 'Yerel seçim') + '</span></div><h1 class="manset" style="background:' + renk(s.sira[0]) + '">' + (s.it[q.p] ? esc(ad(s.sira[0])) + ' önde, ' + esc(ad(q.p)) + ' Meclis\'te' : s.benimSira === 1 ? esc(ad(q.p)) + ' birinci parti' : esc(ad(s.sira[0])) + ' önde, ' + esc(ad(q.p)) + ' ' + s.benimSira + '. sırada') + '</h1><div class="metin"><p>' +
    (s.tur === 'genel' ? (s.it[q.p] && q.p !== 'hep' ? ad(s.it[q.p]) + ' listesinden ' + (s.listemv || 0) + ' milletvekili çıkardınız. Listenin oyu yüzde ' + say(s.oy[s.it[q.p]]) + '.' : s.bag ? 'Seçime bağımsız adaylarla girdiniz. ' + (s.bagmv ? s.bagmv + ' adayınız Meclis\'e girdi.' : 'Meclis\'e giren adayınız olmadı.') : q.p === 'hep' && s.it.hep ? 'SHP listesinden ' + s.hepmv + ' milletvekili çıkardınız. İttifakın oyu yüzde ' + say(s.oy.shp) + '.' : s.muaf && s.muaf[q.p] && s.oy[q.p] < bj ? 'Yüzde ' + say(s.oy[q.p]) + ' aldınız. ' + (q.p === 'hep' && s.yil < 2018 ? 'Bağımsız adaylara' : 'İttifak içindeki partiye') + ' baraj işlemiyor: ' + (s.mv[q.p] || 'hiç') + ' milletvekili çıkardınız.' : s.oy[q.p] < bj ? 'Yüzde ' + say(s.oy[q.p]) + ' aldınız ve yüzde ' + bj + ' barajının altında kaldınız. Meclis\'e giremiyorsunuz.' : 'Yüzde ' + say(s.oy[q.p]) + ' oy aldınız ve ' + s.mv[q.p] + ' milletvekili çıkardınız.') : (s.bag ? 'Seçime bağımsız adaylarla girdiniz, oyları size yazıldı. ' : '') + 'Yüzde ' + say(s.oy[q.p]) + ' oy aldınız. Oyunun izlediği 15 büyük şehrin ' + s.bel[q.p] + ' tanesi sizde.') +
    (once && once.oy[q.p] > 0 && !once.it[q.p] && !s.it[q.p] ? ' Önceki seçimde yüzde ' + say(once.oy[q.p]) + ' almıştınız.' : '') + '</p></div></div>';
  h += bolum('Türkiye geneli', oyListe(s.oy, ad, s.mv) + (s.mv ? '<p class="not" style="margin-top:6px">Sağdaki sayılar milletvekilleri. ' + Object.keys(s.it).filter(function (o) { return s.it[o] !== q.p || o !== q.p; }).map(function (o) { return ad(o) + ', ' + ad(s.it[o]) + ' listesinden girdi.'; }).join(' ') + '</p>' : ''));
  if (s.mv) h += bolum('Yeni Meclis', meclis(s.mv, s.top, ad));
  var n = q.secimler.length - 1, K = s.tur === 'genel' ? [['s' + n, 'Genel seçim']] : []; if (s.yer) { K.push(['y' + n, 'Belediyeler']); if (T.GERCEK_YEREL[s.yil]) K.push(['g' + s.yil, 'Gerçek belediyeler']); }
  h += haritaKutu(q, 'Haritada', K);
  if (s.yer) { var iller = function (ad, L) { return L.length ? '<p style="margin-top:10px"><strong>' + ad + '</strong> ' + L.map(function (n) { return T.ILNO[n].ad; }).join(', ') + '</p>' : ''; }; h += bolum('Belediyeler', '<div class="ikili">' + kutu(s.belil[q.p], 'il belediyesi sizde') + kutu(s.bel[q.p], '15 büyük şehirden') + '</div>' + iller('Aldıklarınız:', s.al) + iller('Kaybettikleriniz:', s.ver)); }
  if (gk) h += '<details class="bolum"><summary>Gerçekte ne olmuştu?</summary><div><table><tr><th>Parti</th><th>Sizin oyununuz</th><th>Gerçek</th></tr>' + Object.keys(gk.oy).map(function (p) { var o = q.p === 'shp' && p === 'chp' && !s.oy.chp ? 'shp' : p; return '<tr><td>' + esc(/^(shp|chp|rp)$/.test(p) ? T.gercekAd(p, s.yil) : ad(p)) + '</td><td>%' + say(s.oy[o] || 0) + '</td><td>%' + say(gk.oy[p]) + (gk.mv ? ' (' + (gk.mv[p] || 0) + ')' : '') + '</td></tr>'; }).join('') + '</table></div></details>';
  return h + secenekler();
};
var izYaz = function (z) { // kararların bıraktığı izler
  if (!z.soz.length && !z.karar.length) return '';
  return '<div class="iz"><b>Sizin payınız</b>' + z.soz.map(function (x) { return '<p class="' + (x.i ? 'i' : 'k') + '">' + esc(x.m) + '</p>'; }).join('') + (z.karar.length ? '<ul>' + z.karar.map(function (k) { return '<li class="' + (k.i ? 'i' : 'k') + '"><span aria-label="' + (k.i ? 'iyileştirdi' : 'kötüleştirdi') + '">' + (k.i ? '▲' : '▼') + '</span>' + k.y + ', ' + esc(k.n) + '</li>'; }).join('') + '</ul>' : '') + '</div>';
};
var bugunEkrani = function (q) {
  if (!q.bugun || q.bugun.s !== 3) q.bugun = T.gunumuz(q);
  var b = q.bugun, adB = {}, h = '<div class="bugun"><div class="dar"><div class="yil">' + new Date().getFullYear() + '</div><h1>' + esc(b.ad) + '</h1><p>' + esc(b.alt) + '</p></div></div><main class="dar oyun">';
  b.oy.forEach(function (o) { adB[o.p] = o.ad; }); var ad = function (p) { return adB[p] || T.ad(q, p); };
  h += bolum('Rakamlarla', '<table class="rakam"><tr><th>Gösterge</th><th>Sizinki</th><th>Gerçek</th></tr>' + b.rakam.map(function (r) { return '<tr><td>' + r[0] + '</td><td><strong>' + r[1].replace('yüzde ', '%') + '</strong></td><td>' + r[2].replace('yüzde ', '%') + '<small>' + r[3] + '</small></td></tr>'; }).join('') + '</table>');
  h += '<section class="bolum"><h2>Sizin Türkiye\'niz ve gerçek</h2><p class="not">Oklar, hangi kararınızın o konuyu iyileştirdiğini ya da kötüleştirdiğini gösterir.</p>' + b.g.map(function (x) { if (x.k === 'rejim') return '<div class="fark"><h3>' + x.ad + '</h3><div class="iki"><p>' + esc(x.m) + '</p><p class="g"><b>Gerçekte</b>' + esc(x.r) + '</p></div></div>'; var n = Math.max(1, Math.round(x.p / 10)), i = '', j; for (j = 0; j < 10; j++) i += '<i' + (j < n ? ' class="d"' : '') + '></i>'; return '<div class="fark"><h3>' + x.ad + '</h3><div class="skala" role="img" aria-label="10 üzerinden ' + n + '">' + i + '</div><div class="iki"><p>' + esc(x.m) + '</p>' + izYaz(x.iz) + '<p class="g"><b>Gerçekte</b>' + esc(x.r) + '</p></div></div>'; }).join('') + '</section>';
  h += bolum('Bugün beş kişi', b.insan.map(function (x) { return '<div class="kisi"><h3>' + esc(x[0]) + '</h3><p>' + esc(x[1]) + '</p></div>'; }).join('') + '<p class="not">Kurmaca kişilerdir. Hayatları, yukarıdaki sonuçlardan hesaplanır.</p>');
  h += bolum(esc(q.partiad) + ' bugün', '<p>' + esc(b.parti) + '</p>');
  h += bolum(q.secimler.length && b.yol[0][0] < '1999' ? 'Yıl yıl sizin Türkiye\'niz' : '1999\'dan bugüne', '<ol class="zaman">' + b.yol.map(function (y) { return '<li><b>' + y[0] + '</b><span>' + esc(y[1]) + (y[2] ? '<em>Gerçekte: ' + esc(y[2]) + '</em>' : '') + '</span></li>'; }).join('') + '</ol>');
  var m = b.oy[0].v; h += bolum('Bugün seçim olsa', '<ul class="oylar genis">' + b.oy.map(function (o) { return '<li class="' + (o.p === q.p ? 'ben' : '') + '"><span>' + esc(o.ad) + '</span><div class="yolcuk"><i style="width:' + o.v / m * 100 + '%;--r:' + renk(o.p) + '"></i></div><span>%' + o.v + '</span></li>'; }).join('') + '</ul>' + (Object.keys(b.mv).length ? '<h3 class="gb2">Yeni Meclis, 600 sandalye</h3>' + meclis(b.mv, 600, ad) + '<p class="not" style="margin-top:6px">Sizin Türkiye\'nizde baraj yüzde ' + b.baraj + '.</p>' : '') +
    '<h3 class="gb2">İl il birinciler</h3>' + ulkeSvg(function (no) { return [renk(b.il[ilBagli(q, no)] || 'dig'), 1]; }, []));
  h += bolum('Oyununuzun özeti', '<p><strong>' + esc(b.sonAd) + '.</strong> ' + esc(q.sonMetin) + '</p>' + (q.yp && q.yp.kok ? '<p style="margin-top:8px">' + q.yp.yil + ' yılında ' + esc(q.yp.uzun) + ' adlı partiyi sıfırdan kurdunuz. Kurucusu bir ' + T.KOK[q.yp.kok].ad.toLocaleLowerCase('tr') + ', memleketi ' + T.ILNO[q.yp.ev].ad + '. ' + T.BASAMAK.length + ' kuruluş basamağının ' + Object.keys(q.yp.bas).length + ' tanesini çıktınız.</p>' : q.yp ? '<p style="margin-top:8px">' + q.yp.yil + ' yılında ' + esc(q.yp.eskiAd) + (q.yp.eskiAd === 'ANAP' ? '\'tan' : /EP$/.test(q.yp.eskiAd) ? '\'ten' : '\'den') + ' ayrılıp ' + esc(q.yp.uzun) + ' adıyla kendi partinizi kurdunuz.</p>' : '') + '<div class="ikili" style="margin-top:14px"><div><strong>' + (q.kararN ? '%' + b.yakin : '–') + '</strong><span>büyük kararların tarihle aynı oranı</span></div><div><strong>%' + say(q.benim) + '</strong><span>son oy desteğiniz</span></div><div><strong>' + (q.f.kurWin || 0) + '</strong><span>kazandığınız kurultay</span></div><div><strong>' + (q.rk && q.rk.cevap || 0) + '</strong><span>cevap verdiğiniz rakip hamlesi</span></div></div>' + (q.eko && q.eko.length > 2 ? enfEgri(q) : '') + '<button class="ikinci" data-is="basarim" style="margin-top:16px">' + basSay() + '</button>');
  h += '<details class="bolum"><summary>Gerçek bilgilerin kaynakları</summary><div><ul class="kaynak">' + T.BUGUN_KAYNAK.map(function (k) { return '<li><a href="' + k[1] + '" target="_blank" rel="noopener">' + k[0] + '</a></li>'; }).join('') + '</ul><p class="not">Son kontrol: Aralık 2026.</p></div></details>';
  h += '<p class="not" style="margin:14px 0">Bu ekran, oyundaki kararlarınızdan hesaplanan bir alternatif tarih kurgusudur. "Gerçekte" satırları gerçek gelişmelerdir.</p><button class="ana p" data-is="yeni">Başka bir hikâye oyna</button></main>';
  return h;
};
var olayEkrani = function (q) {
  var id = e.state.sceneId, m = /^(\w+)\.(.+?)(?:_(\d+))?$/.exec(id), sah = m[2].replace(/^h_/, ''), M = T.META[m[1] + '_' + sah] || (m[1] !== 'kartlar' && m[1] !== 'oyun' && T.META[sah]), h = '';
  if (M && !m[3]) { h = '<article class="gazete"><div class="kunye"><span>' + (M.t === '+' ? q.tarih : tarih(M.t)) + '</span><span>' + esc(M.ad) + '</span></div><h1 class="manset">' + bas + '</h1><div class="metin">' + paralar() + '</div></article>'; if (m[1] === 'ortak') h += gercek(M, 1); return h + secenekler(); }
  if (m[3]) return '<article class="gazete"><div class="kunye"><span>Kararınız</span><span>' + esc(M ? M.ad : '') + '</span></div><h1 class="manset sakin">' + bas + '</h1><div class="metin">' + paralar() + cipler(q) + '</div></article>' + (M ? gercek(M) : '') + secenekler();
  return '<article class="gazete"><div class="kunye"><span>' + q.tarih + '</span><span>' + esc(q.partiad) + '</span></div><h1 class="manset sakin">' + bas + '</h1><div class="metin">' + paralar() + '</div></article>' + (/^oyun\.(dugum)/.test(id) && q.mvTop ? bolum('Meclis\'te dağılım', meclis(q.mv, q.mvTop, function (p) { return T.ad(q, p); }) + '<p class="not" style="margin-top:6px">Çoğunluk için ' + q.gerek + ' sandalye gerekiyor.</p>') + koHesap(q) : '') + secenekler();
};
var tarih = function (t) { var x = t.split('-'); return T.AY[+x[1]] + ' ' + x[0]; };
var gercek = function (M, kaynak) { return (M.g || M.u) ? '<aside class="gercek">' + (M.g && !kaynak ? '<b>Gerçekte</b>' + esc(M.g.replace(/^Gerçekte:? /, '')) + '<br>' : '') + (M.u ? '<a href="' + esc(M.u) + '" target="_blank" rel="noopener">Olayın kaynağını aç</a>' : '') + '</aside>' : ''; };
