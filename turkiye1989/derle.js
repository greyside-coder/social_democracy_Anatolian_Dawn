/* Türkiye 1989 derleyicisi
   hikaye/*.txt → source/scenes/*.scene.dry → Dendry → cikti/index.html
   Kullanım: node turkiye1989/derle.js   (önce depo kökünde: npm install) */
'use strict';
const fs = require('fs'), path = require('path');
const K = __dirname, oku = f => fs.readFileSync(path.join(K, f), 'utf8');
const T = require('./motor/sim.js'); require('./hikaye/partiler.js'); require('./motor/rehber.js'); require('./motor/harita.js'); require('./motor/yeni.js'); require('./motor/kurucu.js'); require('./motor/rejim.js'); require('./motor/butce.js'); require('./motor/devam.js'); require('./motor/baskan.js'); require('./motor/oylama.js');
const PARTI = T.SIRA, hata = [];

/* ---- 1. Metinleri oku ---- */
function ayikla(dosya) {
  const L = []; let o = null, s = null;
  oku('hikaye/' + dosya).split('\n').forEach((ln, i) => {
    const x = ln.trim(), yer = dosya + ':' + (i + 1);
    if (x.startsWith('//')) return;
    if (x.startsWith('## ')) { const p = x.slice(3).split('|').map(y => y.trim()); o = { id: p[0], p, m: [], s: [], k: '', g: '', yer }; s = null; L.push(o); return; }
    if (!x || !o) return;
    if (x[0] === '?') { o.k = x.slice(1).trim(); return; }
    if (x[0] === '%') { o.g = x.slice(1).trim(); return; }
    if (x[0] === '>') {
      const pm = /^>\*\[([a-z,]+)\]/.exec(x), th = pm ? pm[1].split(',') : x[1] === '*', p = x.slice(pm ? pm[0].length : th ? 2 : 1).split(' | ').map(y => y.trim());
      if (p.length < 3) hata.push(yer + ' seçenekte başlık | açıklama | etki eksik');
      s = { ad: p[0], alt: p[1], e: p[2] || '', k: p.slice(3).join(' | '), th, m: [] }; o.s.push(s);
      try { dene(s.e); } catch (e) { hata.push(yer + ' ' + e.message); } return;
    }
    (s ? s.m : o.m).push(x);
  });
  return L;
}
const deneQ = {}; T.yeni(deneQ, 'shp89', 0);
function dene(e) { const q = JSON.parse(JSON.stringify(deneQ)); T.e(q, e); }

const ortak = ayikla('00-ortak.txt'), kartlar = [];
const dosyalar = { shp: '10-shp.txt', dsp: '20-dsp.txt', dyp: '30-dyp.txt', rp: '40-rp.txt', anap: '50-anap.txt', hep: '60-hep.txt', yeni: '70-yeni.txt' }; // yeni: oyuncunun oyun içinde kurduğu parti
const ACIK = PARTI.filter(p => fs.existsSync(path.join(K, 'hikaye', dosyalar[p])));

/* ---- 2. Sahneleri yaz ---- */
let DOS = 'ortak';
const HAVUZ = {}, DAN = [], BEDEL = {}, OYC = {}, META = {}, OLAY = [], kac = t => t.replace(/([*_])/g, '\\$1');
const js = s => JSON.stringify(s);
const tarih = t => { if (t === '+') return { n: 0 }; const [y, a] = t.split('-').map(Number); return { n: y * 12 + a, y, a }; };
const met = (arr) => arr.map(p => { const m = /^\{(.+?)\}\s+(.*)$/.exec(p); return m ? `[? if {! return ${m[1]}; !} : ${kac(m[2])} ?]` : kac(p); }).join('\n\n');
function sahne(id, baslik, govde, sec, olay, geri, ek) {
  let o = `@${id}\ntitle: ${kac(baslik)}\nnew-page: true\n${ek || ''}\n= ${kac(baslik)}\n\n${met(govde)}\n\n`;
  if (!sec.length) o += `- ${geri}: Devam\n`;
  sec.forEach((s, i) => { o += `- @${id}_${i + 1}\n`; });
  if (ek) o += '- @oyun.gundem: Vazgeç\n';
  o += '\n';
  if (ek) HAVUZ[id] = sec.map(s => `{${/(?:^| )kasa-/.test(s.e) ? 'b:1' : ''}${s.k ? (/(?:^| )kasa-/.test(s.e) ? ',' : '') + `k:function(Q){return ${s.k}}` : ''}}`);
  sec.forEach((s, i) => {
    const para = /(?:^| )kasa-([\d.]+)/.exec(s.e); if (para) BEDEL[DOS + '.' + id + '_' + (i + 1)] = +para[1];
    const oy = /@(oyla|sandik|kibris):(-?[\w]+)(?:,(\w+))?/.exec(s.e); if (oy) OYC[DOS + '.' + id + '_' + (i + 1)] = oy.slice(1);
    const gizli = /icinde\(/.test(s.k);
    o += `@${id}_${i + 1}\ntitle: ${kac(s.ad)}\nsubtitle: ${kac(s.alt)}\nnew-page: true\n`;
    if (ek) o += `view-if: {! return T.goster(Q, ${js(id)}, ${i}); !}\n`; // havuzdan bu gelişte üçü görünür
    else if (s.k && gizli) o += `view-if: {! return ${s.k}; !}\n`;
    const ko = []; if (s.k && !gizli && !ek) ko.push('(' + s.k + ')'); if (para && !olay.id) ko.push(`Q.kasa >= ${para[1]}`);
    if (ko.length) o += `choose-if: {! return ${ko.join(' && ')}; !}\nunavailable-subtitle: ${/girebilir/.test(s.k) ? 'Şart tamam değil: seçimden altı ay önce illerin yarısında örgüt ve büyük kongre, ya da 20 milletvekili' : s.k && !gizli ? 'Önceki kararların ya da ilişkilerin buna izin vermiyor' : 'Kasada yeterli para yok'}\n`;
    const kapa = olay.dan ? ` Q.f[${js('b_' + id)}] = Q.tur + ${olay.bek}; Q.danT = Q.tur;` : geri === '@oyun.gundem' ? ' Q.kulis = 3;' : ek ? ` Q.f[${js('b_' + id)}] = Q.tur + ${olay.bek}; T.oynandi(Q, ${js(id)});` : '';
    const goz = ek ? ` T.gosterildi(Q, ${js(id)}, ${i});` : '';
    o += `on-arrival: {!${goz} T.karar(Q, ${js(olay.id || '')}, ${js(olay.ad + ': ' + s.ad)}, ${js(s.e)}, ${Array.isArray(s.th) ? js(s.th) + '.indexOf(Q.p) >= 0 ? 1 : 0' : s.th ? 1 : 0});${kapa} !}\n\n= ${kac(s.ad)}\n\n${met(s.m)}\n\n- ${ek && geri !== '@oyun.gundem' ? '@oyun.sonraki_tur' : geri}: ${ek && geri !== '@oyun.gundem' ? '[+ adimS +]' : 'Devam'}\n\n`;
  });
  return o;
}
const yaz = (ad, govde) => fs.writeFileSync(path.join(K, 'source/scenes', ad + '.scene.dry'), `# Bu dosya hikaye/ klasöründen derle.js ile üretilir. Elle değiştirmeyin.\ntitle: ${ad}\n\n${govde}`);
const O = {}; ortak.forEach((o, i) => { O[o.id] = o; o.sira = i; META[o.id] = { b: o.p[2], ad: o.p[3], t: o.p[1], u: o.p[4], g: o.g }; });
let og = '';
ortak.forEach(o => { og += sahne('h_' + o.id, o.p[2], o.m, [], { id: o.id, ad: o.p[3] }, '@oyun.tur'); });
yaz('ortak', og);
ACIK.concat('yeni').forEach(p => {
  DOS = p; const L = ayikla(dosyalar[p]); let g = '', var_ = {};
  L.forEach((o, i) => {
    if (/^(kart|kulis|dan):/.test(o.id)) { o.parti = [p]; kartlar.push(o); return; }
    const b = O[o.id], t = tarih(b ? b.p[1] : o.p[1] || hata.push(o.yer + ' tarih yok') && '1989-1');
    if (!b) META[p + '_' + o.id] = { b: o.p[2], ad: o.p[3], t: o.p[1], u: o.p[4], g: o.g };
    const id = b ? o.id : p + '_' + o.id, m = META[id];
    if (!o.s.length) hata.push(o.yer + ' seçenek yok: ' + o.id);
    if (o.s.length && o.s.every(s => s.k && !/icinde\(/.test(s.k))) hata.push(o.yer + ' her zaman seçilebilen bir seçenek yok: ' + o.id);
    if (p !== 'yeni' && !o.s.some(s => s.th)) hata.push(o.yer + ' tarihsel seçenek (>*) yok: ' + o.id);
    var_[o.id] = o.k || '1';
    g += sahne(o.id, m.b, (b ? b.m : []).concat(o.m), o.s, { id, ad: m.ad }, '@oyun.tur');
    const k = [b && b.k, o.k].filter(Boolean).map(x => `(${x})`).join(' && ');
    OLAY.push(`{id:${js(id)},n:${t.n},s:${b ? b.sira : 100 + i},p:${js(p)},sahne:${js(p + '.' + o.id)}${k ? `,k:function(Q){return ${k}}` : ''}}`);
  });
  ortak.forEach(o => { if (!var_[o.id]) OLAY.push(`{id:${js(o.id)},n:${tarih(o.p[1]).n},s:${o.sira},p:${js(p)},sahne:${js('ortak.h_' + o.id)}${o.k ? `,k:function(Q){return ${o.k}}` : ''}}`); });
  yaz(p, g);
});
DOS = 'rejim'; // yönetim sistemi olayları: bütün partiler yaşar, tarihleri yoktur
yaz('rejim', ayikla('80-rejim.txt').map((o, i) => {
  const id = 'rejim_' + o.id; META[id] = { b: o.p[2], ad: o.p[3], t: '+', u: o.p[4], g: o.g };
  if (!o.s.some(s => !s.k)) hata.push(o.yer + ' her zaman seçilebilen bir seçenek yok: ' + o.id);
  OLAY.push(`{id:${js(id)},n:0,s:${300 + i},sahne:${js('rejim.' + o.id)},k:function(Q){return ${o.k}}}`);
  return sahne(o.id, o.p[2], o.m, o.s, { id, ad: o.p[3] }, '@oyun.tur');
}).join(''));
DOS = 'devam'; // 1999'dan sonraki olaylar: bütün partiler yaşar, koşullar metnin kime görüneceğini belirler
yaz('devam', ayikla('85-devam.txt').map((o, i) => {
  const id = 'devam_' + o.id, t = tarih(o.p[1]), hp = [...new Set(o.s.flatMap(s => Array.isArray(s.th) ? s.th : []))];
  META[id] = { b: o.p[2], ad: o.p[3], t: o.p[1], u: o.p[4], g: o.g, hp };
  if (!o.s.some(s => !s.k)) hata.push(o.yer + ' her zaman seçilebilen bir seçenek yok: ' + o.id);
  if (!o.g || !o.p[4]) hata.push(o.yer + ' gerçek bilgi ya da kaynak yok: ' + o.id);
  OLAY.push(`{id:${js(id)},n:${t.n},s:${100 + i},sahne:${js('devam.' + o.id)},k:function(Q){return Q.devam&&(${o.k || 1})}}`);
  return sahne(o.id, o.p[2], o.m, o.s, { id, ad: o.p[3] }, '@oyun.tur');
}).join(''));
T.SEC.forEach(x => OLAY.push(`{id:'${x[0]}',n:${x[2] * 12 + x[3]},s:900,sahne:'oyun.secim'${x[2] > 1999 ? `,k:function(Q){return Q.devam${x[0] === 'secim15k' ? '&&Q.f.tekrar15' : ''}}` : ''}}`));
[2004, 2009, 2014, 2019].forEach(y => OLAY.push(`{id:'aday${y % 100}',n:${y * 12 + 1},s:950,sahne:'oyun.adaylar',k:function(Q){return Q.devam}}`));
/* Halkın cumhurbaşkanı seçtiği yıllar. 2000, 2007 ve 2019 yalnızca oyuncu tarihi değiştirdiyse gelir. */
[[2000, 5, 'Q.f.halkCB'], [2007, 8, 'Q.f.halkCB'], [2014, 8, '!Q.f.mecCB'], [2019, 8, '!Q.f.mecCB']].forEach(x => OLAY.push(`{id:'cb${String(x[0]).slice(2)}',n:${x[0] * 12 + x[1]},s:910,sahne:'oyun.cb_aday',k:function(Q){return Q.devam&&!Q.sis&&${x[2]}}}`));
OLAY.push("{id:'aday94',n:" + (1994 * 12 + 1) + ",s:950,sahne:'oyun.adaylar',k:function(Q){return Q.p!=='hep'}}", "{id:'aday99',n:" + (1999 * 12 + 1) + ",s:950,sahne:'oyun.adaylar'}");
kartlar.push(...ayikla('90-kartlar.txt'), ...ayikla('91-danisman.txt'));
const kartId = k => ({ kulis: 'ku_', dan: 'dan_' }[k.id.split(':')[0]] || '') + (k.parti ? k.parti[0] + '_' : '') + k.id.split(':')[1];
ayikla('92-secenek.txt').forEach(o => { const k = kartlar.find(x => 'ek:' + kartId(x) === o.id); if (!k) hata.push(o.yer + ' böyle bir kart yok: ' + o.id); else k.s.push(...o.s); });
kartlar.forEach(k => { if (!k.id.startsWith('dan:') && !k.s.some(s => !s.k && !/(?:^| )kasa-/.test(s.e))) hata.push(k.yer + ' koşulsuz ve parasız seçenek yok: ' + k.id); });
DOS = 'kartlar';
let kg = ''; const KART = [];
kartlar.forEach(k => {
  if (k.id.startsWith('dan:')) {
    const parti = k.p[4] || '', kid = (k.parti ? k.parti[0] + '_' : '') + k.id.slice(4), id = 'dan_' + kid;
    DAN.push({ id: kid, ad: k.p[1], alt: k.p[2], p: parti });
    const kos = `view-if: {! return T.kadroda(Q, ${js(kid)}); !}\n`;
    kg += `@aday_${kid}\ntitle: ${k.p[1]}\nsubtitle: ${k.p[2]}\ntags: aday\n${parti ? `view-if: p = "${parti}"\n` : ''}choose-if: {! return Q.kadro.indexOf(${js(kid)}) >= 0 || Q.kadro.length < 3; !}\nunavailable-subtitle: Üç koltuk da dolu\non-arrival: {! T.kadroSec(Q, ${js(kid)}); !}\ngo-to: oyun.kadro\n\n`;
    kg += sahne(id, k.p[1], k.m, k.s, { ad: k.p[1], bek: +k.p[3] || 6, dan: 1 }, '@oyun.gundem', `subtitle: ${k.p[2]}\ntags: danisman\n${kos}choose-if: {! return !(Q.f[${js('b_' + id)}] > Q.tur); !}\nunavailable-subtitle: Dinleniyor, birkaç tur sonra yine gelir\n`); return;
  }
  const kul = k.id.startsWith('kulis:'), id = (k.parti ? k.parti[0] + '_' : '') + k.id.split(':')[1];
  if (kul) { kg += sahne('ku_' + id, k.p[1], k.m.length ? k.m : ['Ne istiyorsunuz?'], k.s, { ad: k.p[1], bek: 3 }, '@oyun.gundem', `subtitle: ${k.p[2]}\ntags: kulis\n${k.parti ? `view-if: p = "${k.parti[0]}"\n` : ''}`); return; }
  KART.push(`{id:${js(id)},tur:${js(k.p[3])}${k.parti ? `,p:${js(k.parti)}` : ''}${k.k ? `,k:function(Q){return ${k.k}}` : ''}}`);
  kg += sahne(id, k.p[1], k.m, k.s, { ad: k.p[1], bek: +k.p[4] || 3 }, '@oyun.sonraki_tur', `subtitle: ${kac(k.p[2])}\ntags: kart\nview-if: {! return T.elde(Q, ${js(id)}); !}\n`);
  META['k_' + id] = { tur: k.p[3] };
});
yaz('kartlar', kg);
// Olaylarda en az bir seçenek her durumda açık olmalı, yoksa oyun kilitlenir (parası yetmeyen borçlanır).
if (hata.length) { console.error('HATALAR:\n' + hata.join('\n')); process.exit(1); }
const veri = `/* derle.js üretir */\n(function(){var T=(typeof window!=='undefined'?window:globalThis).T;\nT.ACIK=${js(ACIK)};\nT.META=${JSON.stringify(META)};\nT.BEDEL=${JSON.stringify(BEDEL)};\nT.OYC=${JSON.stringify(OYC)};\nT.DAN=${JSON.stringify(DAN)};\nT.HAVUZ={${Object.keys(HAVUZ).map(k => `${js(k)}:[${HAVUZ[k].join(',')}]`).join(',\n')}};\nT.OLAY=[${OLAY.join(',\n')}];\nT.KART=[${KART.join(',\n')}];\n})();\n`;

/* ---- 3. Dendry ile derle ---- */
const kok = [path.join(K, '..'), process.env.DENDRY_KOK].filter(Boolean).find(d => fs.existsSync(path.join(d, 'node_modules/dendrynexus')));
if (!kok) { console.error('dendrynexus bulunamadı: depo kökünde "npm install" çalıştırın'); process.exit(1); }
const cmd = require(path.join(kok, 'node_modules/dendrynexus/lib/cli/cmd/compile')).cmd;
fs.rmSync(path.join(K, 'out'), { recursive: true, force: true });
cmd.run({ project: K, force: true }, (e) => {
  if (e) { console.error(String(e.message || e)); process.exit(1); }
  /* Fonksiyonları düz JavaScript olarak yaz: sayfa eval kullanmaz (güvenlik kuralları engeller). */
  const oyun = JSON.parse(fs.readFileSync(path.join(K, 'out/game.json'), 'utf8'));
  const cik = v => v && v.$code !== undefined ? `function(state,Q){${v.$code}\n}` : Array.isArray(v) ? '[' + v.map(cik).join(',') + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).map(k => js(k) + ':' + cik(v[k])).join(',') + '}' : js(v);
  const sahneler = 'window.OYUN=' + cik(oyun) + ';';
  const motor = 'window.Dendry=(function(){var module={exports:{}},exports=module.exports;\n' + oku('motor/dendry-engine.js') + '\nreturn module.exports;})();';
  fs.mkdirSync(path.join(K, 'cikti'), { recursive: true });
  const js_ = [motor, oku('motor/sim.js'), oku('motor/son.js'), oku('motor/rehber.js'), oku('motor/harita.js'), oku('hikaye/partiler.js'), oku('motor/yeni.js'), oku('motor/kurucu.js'), oku('motor/rejim.js'), oku('motor/butce.js'), oku('motor/devam.js'), oku('motor/baskan.js'), oku('motor/oylama.js'), oku('motor/bugun.js'), veri, sahneler].join('\n');
  fs.writeFileSync(path.join(K, 'cikti/oyun.js'), js_);
  /* Tek dosya: stil ve kod sayfanın içinde, telefon tarayıcısında doğrudan açılır. */
  const kapa = x => x.replace(/<\/script/gi, '<\\/script');
  const html = oku('ekran/index.html').replace('/*STIL*/', () => oku('ekran/stil.css')).replace('/*OYUN*/', () => kapa(js_)).replace('/*EKRAN*/', () => kapa(oku('ekran/ekran.js') + oku('ekran/panel.js')));
  fs.writeFileSync(path.join(K, 'cikti/index.html'), html);
  console.log(`Tamam: ${OLAY.length} olay kaydı, ${KART.length} kart, partiler: ${ACIK.join(', ')}. cikti/oyun.js ${(js_.length / 1024).toFixed(0)} KB`);
});
