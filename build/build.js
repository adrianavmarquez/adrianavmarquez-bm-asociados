const fs = require('fs');
const path = require('path');
const bmRender = require('./rt.js');

const BASE = path.resolve(__dirname, '..');
const SRC = path.join(BASE, 'src');
const OUT = path.join(BASE, 'site');

const pages = [
  { src: 'Sitio.dc.html', out: 'index.html',
    title: 'BM & Asociados | Impuestos, contabilidad y consultoría en Charlotte y Lechería',
    desc: 'Taxes anuales, contabilidad mensual y consultoría financiera en Charlotte, North Carolina. Escritorio jurídico contable en Lechería, Venezuela. 35 años de trayectoria.' },
  { src: 'Calendario.dc.html', out: 'tax-season/index.html',
    title: 'Tax season | BM & Asociados, Charlotte NC',
    desc: 'El calendario fiscal del año, de un vistazo. Preparación de taxes, bookkeeping y sales tax en Charlotte, en tu idioma.' },
  { src: 'Escritorio.dc.html', out: 'escritorio-juridico/index.html',
    title: 'Escritorio Jurídico Contable | BM & Asociados, Lechería',
    desc: 'Impuestos, declaraciones, auditorías, consultorías y estados financieros para personas y empresas en Venezuela. 35 años en Lechería, Anzoátegui.' }
];

const FONT_CSS = `
@font-face{font-family:'Archivo';font-style:normal;font-weight:900;font-stretch:100%;font-display:block;src:url(/assets/fonts/archivo-900.woff2) format('woff2')}
@font-face{font-family:'Plus Jakarta Sans';font-style:normal;font-weight:400 700;font-display:block;src:url(/assets/fonts/plus-jakarta-sans-400-700.woff2) format('woff2')}
@font-face{font-family:'Playwrite IT Trad';font-style:normal;font-weight:400;font-display:block;src:url(/assets/fonts/playwrite-it-trad-400.woff2) format('woff2')}
`;
const EXTRA_CSS = `
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{background:#152C40}
::selection{background:#C3D4C0;color:#152C40}
a:focus-visible,button:focus-visible{outline:2px solid #C3D4C0;outline-offset:3px}
@media (max-width:820px){header{gap:12px!important}header img{height:32px!important}}
@media (max-width:600px){header img{height:26px!important}.bm-menu summary{padding:0 12px}.bm-menu summary span{display:none}.bm-menu .bm-panel{position:fixed!important;left:16px!important;right:16px!important;top:76px!important;min-width:0!important}header .mg-cta,header .cf-cta,header .ej-cta{padding:13px 14px!important;font-size:13px!important;line-height:18px}}
`;

class DCLogic { constructor(p) { this.props = p || {}; this.state = {}; } setState(s) { Object.assign(this.state, s); } }

function links(s) {
  return s
    .replace(/href="Sitio\.dc\.html"/g, 'href="/"')
    .replace(/href="Calendario\.dc\.html"/g, 'href="/tax-season/"')
    .replace(/href="Escritorio\.dc\.html"/g, 'href="/escritorio-juridico/"')
    .replace(/\/_blob\/548f1615624346f01bee156efb7c7fee/g, '/assets/logo-azul.svg')
    .replace(/\/_blob\/7a7d6cf49a0af55acbe84154651a1f44/g, '/assets/logo-marfil.svg');
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.copyFileSync(path.join(__dirname, 'rt.js'), path.join(OUT, 'assets', 'rt.js'));
fs.copyFileSync(path.join(BASE, 'brand', 'logo-horizontal-azul.svg'), path.join(OUT, 'assets', 'logo-azul.svg'));
fs.copyFileSync(path.join(BASE, 'brand', 'logo-horizontal-marfil.svg'), path.join(OUT, 'assets', 'logo-marfil.svg'));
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
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/archivo-900.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/plus-jakarta-sans-400-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/playwrite-it-trad-400.woff2" as="font" type="font/woff2" crossorigin>
<style>${FONT_CSS}${css}${EXTRA_CSS}</style>
</head>
<body>
<div id="app">${html}</div>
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
