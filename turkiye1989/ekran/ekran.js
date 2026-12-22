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
var amb = function (p) { return '<svg class="amb" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + AMB[p] + '</svg>'; };

/* ---- Motor bağlantısı ---- */
var bas = '', govde = [], sec = [], sekme = 'oyun', e, durum = { ekran: 'pusula', p: null, h: null, zor: 0 }, silSor = 0;
var UI = function () {}; D.UserInterface.makeParentOf(UI);
UI.prototype.newPage = function () { bas = ''; govde = []; };
UI.prototype.displayContent = function (L) { L.forEach(function (x) { var h = harf(x.content).trim().replace(/^: /, ''); if (!h) return; if (x.type === 'heading') bas = h; else govde.push(h); }); };
UI.prototype.displayChoices = function (c) { sec = c; };
UI.prototype.removeChoices = function () { sec = []; };
UI.prototype.displayGameOver = function () { sec = []; };
UI.prototype.endOutput = function () { if (durum.ekran === 'oyun') { sekme = 'oyun'; kaydet(); ciz(1); } };
e = new D.DendryEngine(new UI(), window.OYUN);
var Q = function () { return e.state.qualities; };
var paket = function () { return durum.ekran === 'oyun' && e.state ? { s: JSON.parse(JSON.stringify(e.getExportableState())) } : null; };
var kaydet = function () { try { localStorage.setItem(KAYIT, JSON.stringify(paket())); } catch (x) {} };
var kayitli = function () { try { var k = JSON.parse(localStorage.getItem(KAYIT)); return k && k.s && window.OYUN.scenes[k.s.sceneId] ? k : null; } catch (x) { return null; } };
var yukle = function (k) { try { e.setState(k.s); durum.ekran = 'oyun'; sekme = 'oyun'; ciz(1); return true; } catch (x) { durum.ekran = 'pusula'; return false; } };
var basla = function () {
  durum.ekran = 'baslıyor'; e.beginGame(); T.yeni(Q(), durum.h, durum.zor); T.acilis(Q()); durum.ekran = 'oyun'; e.goToScene('oyun.acilis');
};

/* ---- Parçalar ---- */
var olcu = function (ad, v, yazi, r) { return '<div class="olcu"><div class="s"><span>' + esc(ad) + '</span><span>' + yazi + '</span></div><div class="yolcuk"><i style="width:' + Math.max(1, Math.min(100, v)) + '%' + (r ? ';--r:' + r : '') + '"></i></div></div>'; };
var der = function (v, a) { return a[v < 20 ? 0 : v < 40 ? 1 : v < 60 ? 2 : v < 80 ? 3 : 4]; };
var BES = ['Çok düşük', 'Düşük', 'Orta', 'Yüksek', 'Çok yüksek'];
var oyListe = function (oy, ad, mv) {
  var L = T.P.filter(function (p) { return oy[p] >= .3; }).sort(function (a, b) { return (a === 'dig') - (b === 'dig') || oy[b] - oy[a]; }), m = Math.max.apply(null, L.map(function (p) { return oy[p]; }));
  return '<ul class="oylar">' + L.map(function (p) { return '<li class="' + (p === Q().p ? 'ben ' : '') + (mv ? 'mv' : '') + '"><span>' + esc(ad(p)) + '</span><div class="yolcuk"><i style="width:' + oy[p] / m * 100 + '%;--r:' + renk(p) + '"></i></div><span>%' + say(oy[p]) + '</span>' + (mv ? '<span style="text-align:right">' + (mv[p] || 0) + '</span>' : '') + '</li>'; }).join('') + '</ul>';
};
var YER = {};
var meclis = function (mv, top, ad) {
  if (!YER[top]) { var P = [], S = 9, tr = 0, i, j; for (i = 0; i < S; i++) tr += 62 + i * 15; for (i = 0; i < S; i++) { var r = 62 + i * 15, n = i === S - 1 ? top - P.length : Math.round(top * r / tr); for (j = 0; j < n; j++) { var a = Math.PI * (1 - (j + .5) / n); P.push([200 + r * Math.cos(a), 192 - r * Math.sin(a), a]); } } P.sort(function (x, y) { return y[2] - x[2]; }); YER[top] = P; }
  var sira = ['hep', 'shp', 'chp', 'dsp', 'dyp', 'anap', 'mhp', 'rp'].filter(function (p) { return mv[p] > 0; }), k = 0, s = '';
  sira.forEach(function (p) { s += '<g fill="' + renk(p) + '">'; for (var i = 0; i < mv[p] && k < top; i++, k++) s += '<circle cx="' + YER[top][k][0].toFixed(1) + '" cy="' + YER[top][k][1].toFixed(1) + '" r="3.1"/>'; s += '</g>'; });
  return '<svg class="meclis" viewBox="0 0 400 200" role="img" aria-label="Meclis dağılımı">' + s + '<text x="200" y="190" text-anchor="middle" style="font:800 34px var(--dar);fill:var(--murekkep)">' + top + '</text></svg><div class="lejant">' + sira.map(function (p) { return '<span><i style="--r:' + renk(p) + '"></i>' + esc(ad(p)) + ' ' + mv[p] + '</span>'; }).join('') + '</div>';
};
var bolum = function (h, i) { return '<section class="bolum"><h2>' + h + '</h2>' + i + '</section>'; };

/* ---- Açılış ekranları ---- */
var pusula = function () {
  var k = kayitli(), p = durum.p, h = '<main class="dar acilis"><h1>Türkiye 1989</h1><p class="alt">On yıl, bir parti, sizin kararlarınız. Mührü partinize basın.</p>';
  if (k) { var q = k.s.qualities; h += '<button class="devamk" data-is="devam"><span><b>Kaldığın yerden devam et</b><span>' + esc(q.partiad + ', ' + q.tarih) + '</span></span><span aria-hidden="true">▶</span></button>'; }
  h += '<div class="pusula" role="group" aria-label="Parti seçimi"><div class="ust">Birleşik oy pusulası, 1989</div>' + T.SIRA.map(function (x) {
    var K = T.KIM[x], a = T.ACIK.indexOf(x) >= 0; return '<button class="oy' + (p === x ? ' sec' : '') + '" data-parti="' + x + '"' + (a ? '' : ' disabled') + ' aria-pressed="' + (p === x) + '"><span style="color:' + K.renk + '">' + amb(x) + '</span><b>' + esc(K.ad.split(' / ')[0]) + '</b><small>' + esc(K.lid) + '<br>' + (K.oy === 'yeni' ? '1990\'da kuruluyor' : 'Mart 1989: %' + K.oy) + '</small><span class="yuva">' + (p === x ? '<span class="muhur">EVET</span>' : a ? '' : 'Yakında') + '</span></button>';
  }).join('') + '</div><p class="not" style="margin-top:14px">Tarihî olaylara dayanan bir kurgu oyunudur. Gerçekte olanlar her kararın altında ayrıca yazılır. Amblemler oyuna özgüdür.</p><p class="not" style="margin-top:8px">Autumn Chen\'in Social Democracy oyunu ve Anatolian Dawn 1972 modunun açık kaynak kodları temel alındı. Motor: Dendry (MIT).</p></main>';
  if (p) h += '<div class="alttan" style="--parti:' + T.KIM[p].renk + '"><div class="dar"><p><strong>' + esc(T.KIM[p].dert) + '</strong> ' + esc(T.KIM[p].hedef) + ' Zorluk: ' + T.KIM[p].zorluk.toLocaleLowerCase('tr') + '.</p><button class="ana p" data-is="hikayeler">Hikâyeni seç</button></div></div>';
  return h;
};
var hikayeler = function () {
  var K = T.KIM[durum.p];
  return '<main class="dar acilis" style="padding-top:calc(8px + env(safe-area-inset-top))"><button class="geri" data-is="pusula"><span aria-hidden="true">‹</span> Pusulaya dön</button><div class="hikbas">' + amb(durum.p) + '<div><h1>Nereden başlıyoruz?</h1><p class="not">' + esc(K.uzun) + '</p></div></div>' +
    T.HIKSIRA[durum.p].map(function (h) { var H = T.HIK[h]; return '<button class="kupur" data-hik="' + h + '" aria-pressed="' + (durum.h === h) + '"><span class="y">' + H.yil + '</span><span class="m"><h2>' + esc(H.ad) + '</h2><p>' + esc(H.alt) + '</p></span></button>'; }).join('') +
    '<h2 style="font-size:23px;margin-top:20px">Tarih ne kadar ağır bassın?</h2><div class="zor">' + ['Hafif', 'Dengeli', 'Ağır'].map(function (z, i) { return '<button data-zor="' + i + '" aria-pressed="' + (durum.zor === i) + '">' + z + '</button>'; }).join('') + '</div><p class="not">' + ['Kararlarınız oyları kolay değiştirir. İlk oyun için uygun.', 'Partiniz gerçek tarihteki gidişine doğru çekilir.', 'Gerçek sonuçları değiştirmek için çok iyi oynamanız gerekir.'][durum.zor] + '</p></main>' +
    '<div class="alttan"><div class="dar"><button class="ana p" data-is="basla"' + (durum.h ? '' : ' disabled') + '>' + (durum.h ? 'Oyuna başla' : 'Bir hikâye seçin') + '</button></div></div>';
};

/* ---- Oyun ekranı ---- */
var TUR = { orgut: ['Parti işi', '#6a7078'], program: ['Siyaset', '#5b3a8c'], meydan: ['Meydan', '#1f7fc4'], ittifak: ['Diğer partiler', '#17693f'], iktidar: ['Hükümet işi', '#b57a00'] };
var cipler = function (q) { return q.etki.length ? '<div class="cipler" aria-label="Kararın etkileri">' + q.etki.map(function (x) { var iyi = x[2] ? x[1] < 0 : x[1] > 0, b = Math.abs(x[1]); return '<span class="cip' + (iyi ? '' : ' k') + '">' + esc(x[0]) + ' ' + (x[0] === 'Kasa' ? (x[1] > 0 ? '+' : '−') + say(b) : (x[1] > 0 ? '▲' : '▼').repeat(b >= 10 ? 3 : b >= 4 ? 2 : 1)) + '</span>'; }).join('') + (Math.abs(q.fark) >= .1 ? '<span class="cip n">Anket ' + (q.fark > 0 ? '+' : '−') + say(Math.abs(q.fark)) + ' puan</span>' : '') + '</div>' : ''; };
var paralar = function () { return govde.map(function (p) { return '<p>' + p + '</p>'; }).join(''); };
var secenekler = function (f) { return '<div class="secenek">' + sec.map(function (c, i) {
  if (f && !f(c)) return ''; var t = harf(c.title).trim(), a = harf(c.subtitle).trim(), kapali = c.canChoose === false, tek = sec.length === 1 && !a;
  if (kapali && c.unavailableSubtitle) a = harf(c.unavailableSubtitle).trim();
  return tek ? '<button class="ana p" data-sec="' + i + '">' + t + '</button>' : '<button class="sk' + (/Vazgeç|pas geç/.test(t) ? ' sade' : '') + '" data-sec="' + i + '"' + (kapali ? ' disabled' : '') + '><b>' + t + '</b>' + (a ? '<span>' + a + '</span>' : '') + '</button>'; }).join('') + '</div>'; };
var secimEkrani = function (q) {
  var s = q.son, gk = T.GERCEK[s.yil + s.tur[0]], ad = function (p) { return s.ad[p]; }, once = q.secimler[q.secimler.length - 2];
  var h = '<div class="gazete"><div class="kunye"><span>' + q.tarih + '</span><span>' + (s.tur === 'genel' ? 'Genel seçim' : 'Yerel seçim') + '</span></div><h1 class="manset" style="background:' + renk(s.sira[0]) + '">' + (s.it[q.p] ? esc(ad(s.sira[0])) + ' önde, ' + esc(ad(q.p)) + ' Meclis\'te' : s.benimSira === 1 ? esc(ad(q.p)) + ' birinci parti' : esc(ad(s.sira[0])) + ' önde, ' + esc(ad(q.p)) + ' ' + s.benimSira + '. sırada') + '</h1><div class="metin"><p>' +
    (s.tur === 'genel' ? (q.p === 'hep' && s.it.hep ? 'SHP listesinden ' + s.hepmv + ' milletvekili çıkardınız. İttifakın oyu yüzde ' + say(s.oy.shp) + '.' : s.oy[q.p] < 10 ? 'Yüzde ' + say(s.oy[q.p]) + ' aldınız ve yüzde 10 barajının altında kaldınız. Meclis\'e giremiyorsunuz.' : 'Yüzde ' + say(s.oy[q.p]) + ' oy aldınız ve ' + s.mv[q.p] + ' milletvekili çıkardınız.') : 'Yüzde ' + say(s.oy[q.p]) + ' oy aldınız. 15 büyükşehrin ' + s.bel[q.p] + ' tanesi sizde.') +
    (once && !once.it[q.p] && !s.it[q.p] ? ' Önceki seçimde yüzde ' + say(once.oy[q.p]) + ' almıştınız.' : '') + '</p></div></div>';
  h += bolum('Türkiye geneli', oyListe(s.oy, ad, s.mv) + (s.mv ? '<p class="not" style="margin-top:6px">Sağdaki sayılar milletvekilleri. ' + Object.keys(s.it).filter(function (o) { return s.it[o] !== q.p || o !== q.p; }).map(function (o) { return ad(o) + ', ' + ad(s.it[o]) + ' listesinden girdi.'; }).join(' ') + '</p>' : ''));
  if (s.mv) h += bolum('Yeni Meclis', meclis(s.mv, s.top, ad));
  var hr = []; T.BOLGE.forEach(function (b) { hr.push('<div style="--r:' + renk(s.bolge[b.id].bir) + ';grid-column:' + (b.x + 1) + ';grid-row:' + (b.y + 1) + '"><span>' + b.ad + '</span><b>' + esc(ad(s.bolge[b.id].bir)) + ' %' + Math.round(s.bolge[b.id].oy) + '</b></div>'); });
  h += bolum('Bölgelerin birincisi', '<div class="harita">' + hr.join('') + '</div>');
  if (gk) h += '<details class="bolum"><summary>Gerçekte ne olmuştu?</summary><div><table><tr><th>Parti</th><th>Sizin oyununuz</th><th>Gerçek</th></tr>' + Object.keys(gk.oy).map(function (p) { var o = q.p === 'shp' && p === 'chp' && !s.oy.chp ? 'shp' : p; return '<tr><td>' + esc(p === 'shp' ? 'SHP' : p === 'chp' ? 'CHP' : ad(p)) + '</td><td>%' + say(s.oy[o] || 0) + '</td><td>%' + say(gk.oy[p]) + (gk.mv ? ' (' + (gk.mv[p] || 0) + ')' : '') + '</td></tr>'; }).join('') + '</table></div></details>';
  return h + secenekler();
};
var bugunEkrani = function (q) {
  var b = q.bugun, h = '<div class="bugun"><div class="dar"><div class="yil">' + new Date().getFullYear() + '</div><h1>' + esc(b.ad) + '</h1><p>' + esc(b.alt) + '</p></div></div><main class="dar oyun">';
  h += '<section class="bolum"><h2>Sizin Türkiye\'niz ve gerçek</h2>' + b.g.map(function (x) { var n = Math.max(1, Math.round(x.p / 10)), i = '', j; for (j = 0; j < 10; j++) i += '<i' + (j < n ? ' class="d"' : '') + '></i>'; return '<div class="fark"><h3>' + x.ad + '</h3><div class="skala" role="img" aria-label="10 üzerinden ' + n + '">' + i + '</div><div class="iki"><p>' + esc(x.m) + '</p><p class="g"><b>Gerçekte</b>' + esc(x.r) + '</p></div></div>'; }).join('') + '</section>';
  h += bolum('1999\'dan bugüne', '<ol class="zaman">' + b.yol.map(function (y) { return '<li><b>' + y[0] + '</b><span>' + esc(y[1]) + '</span></li>'; }).join('') + '</ol>');
  var m = b.oy[0].v; h += bolum('Bugün seçim olsa', '<ul class="oylar genis">' + b.oy.map(function (o) { return '<li class="' + (o.p === q.p ? 'ben' : '') + '"><span>' + esc(o.ad) + '</span><div class="yolcuk"><i style="width:' + o.v / m * 100 + '%;--r:' + renk(o.p) + '"></i></div><span>%' + o.v + '</span></li>'; }).join('') + '</ul>');
  h += bolum('On yılınızın özeti', '<p><strong>' + esc(b.sonAd) + '.</strong> ' + esc(q.sonMetin) + '</p><div class="ikili" style="margin-top:14px"><div><strong>%' + b.yakin + '</strong><span>büyük kararların tarihle aynı oranı</span></div><div><strong>%' + say(q.benim) + '</strong><span>son oy desteğiniz</span></div></div>');
  h += '<p class="not" style="margin:14px 0">Bu ekran, oyundaki kararlarınızdan hesaplanan bir alternatif tarih kurgusudur. "Gerçekte" satırları gerçek gelişmelerdir.</p><button class="ana p" data-is="yeni">Başka bir hikâye oyna</button></main>';
  return h;
};
var olayEkrani = function (q) {
  var id = e.state.sceneId, m = /^(\w+)\.(.+?)(?:_(\d+))?$/.exec(id), sah = m[2].replace(/^h_/, ''), M = T.META[m[1] + '_' + sah] || (m[1] !== 'kartlar' && m[1] !== 'oyun' && T.META[sah]), h = '';
  if (M && !m[3]) { h = '<article class="gazete"><div class="kunye"><span>' + tarih(M.t) + '</span><span>' + esc(M.ad) + '</span></div><h1 class="manset">' + bas + '</h1><div class="metin">' + paralar() + '</div></article>'; if (m[1] === 'ortak') h += gercek(M, 1); return h + secenekler(); }
  if (m[3]) return '<article class="gazete"><div class="kunye"><span>Kararınız</span><span>' + esc(M ? M.ad : '') + '</span></div><h1 class="manset sakin">' + bas + '</h1><div class="metin">' + paralar() + cipler(q) + '</div></article>' + (M ? gercek(M) : '') + secenekler();
  return '<article class="gazete"><div class="kunye"><span>' + q.tarih + '</span><span>' + esc(q.partiad) + '</span></div><h1 class="manset sakin">' + bas + '</h1><div class="metin">' + paralar() + '</div></article>' + (/^oyun\.(dugum)/.test(id) && q.mvTop ? bolum('Meclis\'te dağılım', meclis(q.mv, q.mvTop, function (p) { return T.ad(q, p); }) + '<p class="not" style="margin-top:6px">Çoğunluk için ' + q.gerek + ' sandalye gerekiyor.</p>') : '') + secenekler();
};
var tarih = function (t) { var x = t.split('-'); return T.AY[+x[1]] + ' ' + x[0]; };
var gercek = function (M, kaynak) { return (M.g || M.u) ? '<aside class="gercek">' + (M.g && !kaynak ? '<b>Gerçekte</b>' + esc(M.g.replace(/^Gerçekte:? /, '')) + '<br>' : '') + (M.u ? '<a href="' + esc(M.u) + '" target="_blank" rel="noopener">Olayın kaynağını aç</a>' : '') + '</aside>' : ''; };
var gundemEkrani = function (q) {
  var h = '<div style="padding:18px 0 4px"><h1 style="font-size:35px;font-weight:800">' + bas + '</h1><p class="not" style="margin-top:6px">' + esc(q.hukad) + (q.iktidar ? ', siz de içindesiniz.' : ' işbaşında, siz muhalefettesiniz.') + ' Kasa ' + say(q.kasa) + ', birlik ' + der(q.birlik, BES).toLocaleLowerCase('tr') + ', örgüt ' + der(q.org, BES).toLocaleLowerCase('tr') + '.</p></div><div class="secenek">';
  sec.forEach(function (c, i) { var k = c.id.split('.'), M = T.META['k_' + k[1]], u = M && (TUR[M.tur] || [M.tur, '#6a7078']); h += u ? '<button class="sk kart" data-sec="' + i + '"><i style="--r:' + u[1] + '"></i><div><em>' + esc(u[0]) + '</em><b>' + harf(c.title) + '</b><span>' + harf(c.subtitle) + '</span></div></button>' : '<button class="sk sade" data-sec="' + i + '"><b>' + harf(c.title) + '</b><span>' + harf(c.subtitle) + '</span></button>'; });
  return h + '</div>' + (q.tur < 2 ? '<p class="not" style="margin-top:14px">Bir iş seçince iki ay geçer. Kulis hamleleri zamanı ilerletmez. Alttaki sekmelerden ülkeyi ve partinizi izleyin.</p>' : '');
};

/* ---- Sekmeler ---- */
var ulke = function (q) {
  var ad = function (p) { return T.ad(q, p); };
  return bolum('Hükümet', '<p><strong>' + esc(q.huk.ad) + '</strong><br>Başbakan ' + esc(q.huk.kisi) + '</p>' + (q.iktidar && q.huk.o.length > 1 ? olcu('Koalisyon uyumu', q.ortak, der(q.ortak, BES)) : '')) +
    bolum('Ekonomi', '<div class="ikili"><div><strong>%' + q.enf + '</strong><span>yıllık enflasyon</span></div><div><strong>' + (q.buy < 0 ? '−' : '') + '%' + say(Math.abs(q.buy)) + '</strong><span>büyüme</span></div></div>') +
    bolum('Son anket', oyListe(q.oy, ad) + '<p class="not" style="margin-top:6px">Genel seçimde baraj yüzde 10.</p>') +
    bolum('Ülkenin havası', olcu('Demokrasi', q.dem, der(q.dem, BES)) + olcu('Ordu gerginliği', q.ordu, der(q.ordu, BES), '#7a5a12') + olcu('Kutuplaşma', q.kutup, der(q.kutup, BES), '#7a5a12') + olcu('Barış umudu', q.baris, der(q.baris, BES)) + olcu('Emek hakları', q.emek, der(q.emek, BES)) + olcu('Avrupa\'ya yakınlık', q.ab, der(q.ab, BES))) +
    bolum('Meclis', meclis(q.mv, q.mvTop, ad));
};
var egri = function (q) {
  var A = q.anket, n = A.length, ust = Math.max(20, Math.ceil(Math.max.apply(null, A.map(function (a) { return a[1]; })) / 10) * 10), x0 = A[0][0], x1 = Math.max(A[n - 1][0], x0 + 1), X = function (t) { return 34 + (t - x0) / (x1 - x0) * 296; }, Y = function (v) { return 130 - v / ust * 115; }, s = '';
  for (var g = 0; g <= ust; g += 10) s += '<line x1="34" x2="330" y1="' + Y(g) + '" y2="' + Y(g) + '" stroke="var(--cizgi)"' + (g === 10 ? ' stroke-dasharray="4 3"' : '') + '/><text x="28" y="' + (Y(g) + 4) + '" text-anchor="end">' + g + '</text>';
  var a = A[n - 1]; return '<svg class="cizgi" viewBox="0 0 370 152" role="img" aria-label="Anket çizgisi">' + s + '<polyline fill="none" stroke="var(--parti)" stroke-width="2.5" stroke-linejoin="round" points="' + A.map(function (a) { return X(a[0]).toFixed(1) + ',' + Y(a[1]).toFixed(1); }).join(' ') + '"/><circle cx="' + X(a[0]) + '" cy="' + Y(a[1]) + '" r="4" fill="var(--parti)"/><text x="' + (X(a[0]) + 7) + '" y="' + (Y(a[1]) + 4) + '" style="font-weight:700;fill:var(--murekkep)">' + say(a[1]) + '</text><text x="34" y="149">' + Math.floor(x0 + .01) + '</text><text x="330" y="149" text-anchor="end">' + Math.floor(a[0] + .01) + '</text></svg>';
};
var partim = function (q) {
  return bolum(esc(q.partiad) + ', ' + esc(q.lid), '<div class="ikili"><div><strong>%' + say(q.benim) + '</strong><span>anket desteği</span></div><div><strong>' + say(q.kasa) + '</strong><span>kasa (en çok 12)</span></div></div>' + (q.anket.length > 1 ? '<div style="margin-top:14px">' + egri(q) + '</div>' : '')) +
    bolum('Parti gücü', olcu('Örgüt', q.org, der(q.org, BES)) + olcu('Birlik', q.birlik, der(q.birlik, BES)) + olcu('İtibar', q.itibar, der(q.itibar, BES)) + '<p class="not">Birlik çok düşerse koltuğu kaybedersiniz. Kopma noktasına gelen kanadın yarısı partiden ayrılır.</p>') +
    bolum('Kanatlar', q.kanat.map(function (k) { return olcu(k.ad + ', partinin yüzde ' + k.g + ' kadarı', k.m, der(k.m, ['Kopmak üzere', 'Kırgın', 'İdare ediyor', 'Memnun', 'Çok memnun'])); }).join('')) +
    bolum('Size kim oy veriyor?', T.G.map(function (g) { var v = q.g[g][q.p] * 100; return olcu(T.GRUP[g].ad, v, '%' + Math.round(v), 'var(--parti)'); }).join('') + '<p class="not">Grup büyüklükleri oyunun tahminidir, resmî istatistik değildir.</p>') +
    bolum('Diğer partilerle ilişkiler', Object.keys(q.r).filter(function (p) { return p !== 'dig' && (q.oy[p] > .5); }).map(function (p) { return olcu(T.ad(q, p) + ', ' + T.lider(q, p), q.r[p], der(q.r[p], ['Düşman', 'Soğuk', 'Mesafeli', 'Yakın', 'Çok yakın']), renk(p)); }).join(''));
};
var arsiv = function (q) {
  return bolum('Kararlarınız', (q.kararN ? '<p class="not" style="margin-bottom:8px">' + q.kararN + ' büyük kararın ' + q.tarihN + ' tanesinde tarihtekiyle aynı yolu seçtiniz.</p>' : '') + (q.kayit.length ? '<ul class="arsiv">' + q.kayit.slice().reverse().map(function (k) { return '<li><time>' + T.AY[k.a] + ' ' + k.y + '</time><span>' + esc(k.n) + (k.t ? '<em>Tarihte de böyle oldu</em>' : '') + '</span></li>'; }).join('') + '</ul>' : '<p>Henüz bir karar almadınız.</p>')) +
    bolum('Oyun', '<p class="not" style="margin-bottom:10px">Oyun bu telefona kendiliğinden kaydedilir.</p>' + (silSor ? '<p style="margin-bottom:10px"><strong>Bu oyun silinecek. Emin misiniz?</strong></p><div class="ikili"><button class="ikinci" data-is="silvazgec">Vazgeç</button><button class="ana" data-is="yeni">Sil, baştan başla</button></div>' : '<button class="ikinci" data-is="silsor">Yeni oyun</button>'));
};
var IK = { oyun: '<path d="M4 4h12v16H6a2 2 0 0 1-2-2ZM16 9h4v9a2 2 0 0 1-2 2M7 8h6M7 12h6M7 16h4"/>', ulke: '<path d="M3 20h18M5 20v-9M10 20v-9M14 20v-9M19 20v-9M3 9l9-5 9 5Z"/>', parti: '<path d="M5 21V4M5 5h13l-3 4 3 4H5"/>', arsiv: '<path d="M3 5h18v4H3ZM5 9v11h14V9M10 13h4"/>' };
var cizOyun = function () {
  var q = Q(), id = e.state.sceneId, top = q.partiad;
  document.documentElement.style.setProperty('--parti', T.KIM[q.p].renk);
  if (id === 'oyun.gunumuz') return bugunEkrani(q);
  var ic = sekme === 'ulke' ? ulke(q) : sekme === 'parti' ? partim(q) : sekme === 'arsiv' ? arsiv(q) : id === 'oyun.secim' ? secimEkrani(q) : id === 'oyun.gundem' ? gundemEkrani(q) : olayEkrani(q);
  return '<header class="bant"><div class="dar">' + amb(q.p) + '<div class="t"><b>' + esc(top) + '</b><br>' + q.tarih + '</div><div class="oran">%' + say(q.benim) + '<small>anket</small></div></div></header><main class="dar oyun">' + ic + '</main><nav class="sekme" aria-label="Bölümler"><div role="tablist">' + [['oyun', 'Oyun'], ['ulke', 'Ülke'], ['parti', 'Parti'], ['arsiv', 'Arşiv']].map(function (s) { return '<button role="tab" data-sekme="' + s[0] + '" aria-selected="' + (sekme === s[0]) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + IK[s[0]] + '</svg>' + s[1] + '</button>'; }).join('') + '</div></nav>';
};
var ciz = function (yukari) {
  if (durum.p && durum.ekran !== 'oyun') document.documentElement.style.setProperty('--parti', T.KIM[durum.p].renk);
  kok.innerHTML = durum.ekran === 'oyun' ? cizOyun() : durum.ekran === 'hikaye' ? hikayeler() : pusula();
  if (yukari) window.scrollTo(0, 0);
};
kok.addEventListener('click', function (o) {
  var b = o.target.closest('button'); if (!b || b.disabled) return; var d = b.dataset;
  if (d.parti) { durum.p = d.parti; durum.h = null; ciz(); }
  else if (d.hik) { durum.h = d.hik; ciz(); }
  else if (d.zor) { durum.zor = +d.zor; ciz(); }
  else if (d.sekme) { sekme = d.sekme; silSor = 0; ciz(1); }
  else if (d.sec) { b.disabled = true; e.choose(+d.sec); }
  else if (d.is === 'devam') { var k = kayitli(); if (!k || !yukle(k)) ciz(1); }
  else if (d.is === 'hikayeler') { durum.ekran = 'hikaye'; durum.h = durum.h || T.HIKSIRA[durum.p][0]; ciz(1); }
  else if (d.is === 'pusula') { durum.ekran = 'pusula'; ciz(1); }
  else if (d.is === 'basla') basla();
  else if (d.is === 'silsor') { silSor = 1; ciz(); } else if (d.is === 'silvazgec') { silSor = 0; ciz(); }
  else if (d.is === 'yeni') { try { localStorage.removeItem(KAYIT); } catch (x) {} silSor = 0; durum = { ekran: 'pusula', p: null, h: null, zor: durum.zor }; ciz(1); }
});
var ac = function (k) { if (!(k && k.s && window.OYUN.scenes[k.s.sceneId] && yukle(k))) ciz(); };
var hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) { hot.snapshot(paket); if (hot.ready) hot.ready(ac); else ac(hot.data); } else ac();
})();
