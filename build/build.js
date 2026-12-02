const fs = require('fs');
const path = require('path');
const bmRender = require('./rt.js');

const BASE = path.resolve(__dirname, '..');
const SITE = process.env.URL || 'https://bm-asociados.netlify.app';
const SRC = path.join(BASE, 'src');
const OUT = path.join(BASE, 'site');

const LD_BASE = { '@context': 'https://schema.org', '@type': 'AccountingService', name: 'BM & Asociados', url: 'https://bm-asociados.netlify.app/', email: 'info@escritoriobm.com', telephone: '+1-980-535-2754', availableLanguage: ['es', 'en'], areaServed: [{ '@type': 'City', name: 'Charlotte' }, { '@type': 'State', name: 'North Carolina' }], address: { '@type': 'PostalAddress', addressLocality: 'Charlotte', addressRegion: 'NC', addressCountry: 'US' } };
const pages = [
  { src: 'Sitio.dc.html', out: 'index.html', url: '/', wa: 'Hola BM, quiero hablar de lo mío.', ld: LD_BASE,
    title: 'BM & Asociados | Impuestos, contabilidad y consultoría en Charlotte y Lechería',
    desc: 'Taxes anuales, contabilidad mensual y consultoría financiera en Charlotte, North Carolina. Escritorio jurídico contable en Lechería, Venezuela. 35 años de trayectoria.' },
  { src: 'Calendario.dc.html', out: 'tax-season/index.html', url: '/tax-season/', wa: 'Hola BM, quiero hablar de mis taxes.', ld: { ...LD_BASE, name: 'BM & Asociados · Calendario fiscal', url: 'https://bm-asociados.netlify.app/tax-season/' },
    title: 'Calendario fiscal | BM & Asociados, Charlotte NC',
    desc: 'El calendario fiscal del año, de un vistazo. Preparación de taxes, bookkeeping y sales tax en Charlotte, en tu idioma.' },
  { src: 'Escritorio.dc.html', out: 'escritorio-juridico/index.html', url: '/escritorio-juridico/', wa: 'Hola BM, escribo desde Venezuela y quiero hablar de lo mío.', ld: { '@context': 'https://schema.org', '@type': 'AccountingService', name: 'Escritorio Jurídico Contable Barrios Maza y Asociados', url: 'https://bm-asociados.netlify.app/escritorio-juridico/', telephone: '+58-414-824-1640', email: 'info@escritoriobm.com', address: { '@type': 'PostalAddress', streetAddress: 'C.C. Coconut Center, Pisos 2 y 3, Av. Principal de Lechería', addressLocality: 'Lechería', addressRegion: 'Anzoátegui', addressCountry: 'VE' }, parentOrganization: { '@type': 'Organization', name: 'BM & Asociados' } },
    title: 'Escritorio Jurídico Contable | BM & Asociados, Lechería',
    desc: 'Impuestos, declaraciones, auditorías, consultorías y estados financieros para personas y empresas en Venezuela. 35 años en Lechería, Anzoátegui.' }
];

const FONT_CSS = `
@font-face{font-family:'Archivo';font-style:normal;font-weight:900;font-stretch:100%;font-display:block;src:url(/assets/fonts/archivo-900.woff2) format('woff2')}
@font-face{font-family:'Plus Jakarta Sans';font-style:normal;font-weight:400 700;font-display:block;src:url(/assets/fonts/plus-jakarta-sans-400-700.woff2) format('woff2')}
@font-face{font-family:'Playwrite IT Trad';font-style:normal;font-weight:400;font-display:swap;src:url(/assets/fonts/playwrite-it-trad-400.woff2) format('woff2')}
`;
const EXTRA_CSS = `
.bm-bar{display:none}
@media (max-width:820px){.bm-bar{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:40;align-items:center;justify-content:center;gap:10px;padding:12px 20px calc(12px + env(safe-area-inset-bottom));background:#152C40;color:#E4DFCB;font-family:'Plus Jakarta Sans',system-ui,sans-serif;font-weight:530;font-size:16px;text-decoration:none;box-shadow:0 -12px 32px rgba(0,0,0,.25)}#app>div{padding-bottom:72px}}
.bm-bar:focus-visible{outline-color:#E4DFCB!important;box-shadow:0 0 0 2px #152C40,0 0 0 7px #E4DFCB!important}

html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{background:#152C40}
::selection{background:#C3D4C0;color:#152C40}
@media (max-width:820px){header{gap:12px!important}header img{height:32px!important}}
@media (max-width:600px){header img{height:26px!important}.bm-menu summary{padding:0 12px}.bm-menu summary span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}.bm-menu .bm-panel{position:fixed!important;left:16px!important;right:16px!important;top:76px!important;min-width:0!important}header .mg-cta,header .cf-cta,header .ej-cta{padding:13px 14px!important;font-size:13px!important;line-height:18px}}
`;

class DCLogic { constructor(p) { this.props = p || {}; this.state = {}; } setState(s) { Object.assign(this.state, s); } }

function links(s) {
  return s
    .replace(/href="Sitio\.dc\.html(#[\w-]*)?"/g, 'href="/$1"')
    .replace(/href="Calendario\.dc\.html(#[\w-]*)?"/g, 'href="/tax-season/$1"')
    .replace(/href="Escritorio\.dc\.html(#[\w-]*)?"/g, 'href="/escritorio-juridico/$1"')
    .replace(/\/_blob\/548f1615624346f01bee156efb7c7fee/g, '/assets/logo-azul.svg')
    .replace(/\/_blob\/7a7d6cf49a0af55acbe84154651a1f44/g, '/assets/logo-marfil.svg');
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.copyFileSync(path.join(__dirname, 'rt.js'), path.join(OUT, 'assets', 'rt.js'));
fs.copyFileSync(path.join(BASE, 'brand', 'logo-horizontal-azul.svg'), path.join(OUT, 'assets', 'logo-azul.svg'));
fs.copyFileSync(path.join(BASE, 'brand', 'logo-horizontal-marfil.svg'), path.join(OUT, 'assets', 'logo-marfil.svg'));
fs.copyFileSync(path.join(BASE, 'brand', 'og.png'), path.join(OUT, 'assets', 'og.png'));
fs.copyFileSync(path.join(BASE, 'brand', 'apple-touch-icon.png'), path.join(OUT, 'assets', 'apple-touch-icon.png'));
fs.writeFileSync(path.join(OUT, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + SITE + '/sitemap.xml\n');
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + pages.map((q) => '<url><loc>' + SITE + q.url + '</loc></url>').join('') + '</urlset>\n');
fs.mkdirSync(path.join(OUT, 'assets', 'fonts'), { recursive: true });
for (const f of fs.readdirSync(path.join(BASE, 'brand', 'fonts'))) fs.copyFileSync(path.join(BASE, 'brand', 'fonts', f), path.join(OUT, 'assets', 'fonts', f));
fs.writeFileSync(path.join(OUT, 'assets', 'favicon.svg'),
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -175 640 640"><rect x="-60" y="-175" width="640" height="640" rx="120" fill="#152C40"/><path fill="#E4DFCB" fill-rule="evenodd" d="M0 0 H170 C230 0 270 21 270 65 C270 101 252 124 218 136 C259 147 280 170 280 211 C280 260 244 290 182 290 H0 V112 H174 C195 112 205 103 205 87 C205 70 195 60 174 60 H0 Z M62 172 V230 H177 C200 230 212 220 212 201 C212 182 200 172 177 172 Z"/><path fill="#E4DFCB" d="M280 61 L343 118 L439 0 H520 V290 H445 V100 L344 220 L254 139 C272 119 280 94 280 61 Z"/></svg>');

for (const p of pages) {
  const raw = fs.readFileSync(path.join(SRC, p.src), 'utf8');
  const helmet = raw.match(/<helmet>([\s\S]*?)<\/helmet>/)[1];
  const css = helmet.match(/<style>([\s\S]*?)<\/style>/)[1];
  const tpl = links(raw.slice(raw.indexOf('</helmet>') + 9, raw.indexOf('</x-dc>')).trim());
  const logic = raw.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/)[1].trim();
  if (tpl.includes('</script')) throw new Error('script en plantilla: ' + p.src);

  const Component = new Function('DCLogic', 'window', logic + '\nreturn Component;')(DCLogic, {});
  const html = bmRender(tpl, new Component({}).renderVals());

  const page = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p.title.replace(/&/g, '&amp;')}</title>
<meta name="description" content="${p.desc}">
<meta name="theme-color" content="#152C40">
<link rel="canonical" href="${SITE}${p.url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_US">
<meta property="og:site_name" content="BM &amp; Asociados">
<meta property="og:title" content="${p.title.replace(/&/g, '&amp;')}">
<meta property="og:description" content="${p.desc}">
<meta property="og:url" content="${SITE}${p.url}">
<meta property="og:image" content="${SITE}/assets/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(p.ld)}</script>
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/archivo-900.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/plus-jakarta-sans-400-700.woff2" as="font" type="font/woff2" crossorigin>
<style>${FONT_CSS}${css}${EXTRA_CSS}</style>
</head>
<body>
<a class="bm-skip" href="#inicio">Saltar al contenido</a>
<main id="app">${html}</main>
<a class="bm-bar" href="https://wa.me/19805352754?text=${encodeURIComponent(p.wa)}" target="_blank" rel="noopener">Escríbenos por WhatsApp ↗</a>
<script type="text/x-tpl" id="tpl">${tpl}</script>
<script src="/assets/rt.js"></script>
<script>
${logic}
bmBoot(Component);
</script>
</body>
</html>
`;
  const dest = path.join(OUT, p.out);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, page);
  console.log(p.out, page.length);
}
