#!/usr/bin/env node
/* Génère les pages statiques /projet/<slug>.html, sitemap.xml et la liste de liens de l'accueil
   à partir des tableaux P (projets) et A (ateliers) de index.html.
   Usage : node scripts/pages.mjs   (à relancer à chaque changement de contenu dans index.html)
   Aucune dépendance. Les fichiers générés sont versionnés (Vercel n'a pas d'étape de build). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://portfolio-enzo-btbl.vercel.app';
const idx = path.join(root, 'index.html');
let html = fs.readFileSync(idx, 'utf8');

/* --- lecture des données (de "const I=" jusqu'à "const ALL=") --- */
const a = html.indexOf('const I=(f,w,h,t,m,k');
const b = html.indexOf('const ALL=');
if (a < 0 || b < 0) throw new Error('Données P/A introuvables dans index.html');
const { P, A, ALT, ORD } = new Function(html.slice(a, b) + ';return {P,A,ALT,ORD}')();
const ALL = ORD ? ORD.map(s => [...P, ...A].find(p => p.s === s)) : [...P, ...A];

/* --- textes SEO du rapport (analyse-seo.html, section 5) --- */
const SEO = {
  'eclipse': ['Eclipse, bibliothèque dans une ancienne galerie | Enzo Martin', 'Projet d’architecture d’intérieur : une ancienne galerie d’art et boulangerie devient une bibliothèque de 500 m² à Bordeaux. Plans, coupe, rendus.'],
  'maison-pey-berland': ['Suite parentale place Pey-Berland, Bordeaux | Enzo Martin', 'Exercice d’école, phase DCE : une suite parentale avec vue sur la place Pey-Berland depuis la chambre, la salle de bains et le dressing.'],
  'brewpub': ['Brewpub, d’un bar à une brasserie | Enzo Martin', 'Projet d’école : transformer un bar en brasserie. Un comptoir de 5,22 m en chêne et inox s’enroule autour des poteaux. Zone du bar au 1:20.'],
  'le-mouvement': ['Le Mouvement, stand modulable de 12 m² | Enzo Martin', 'Challenge de 48 h en groupe de quatre : un stand de 12 m² modulable et simple à installer, en tiges métalliques et matériaux PERENE. Rendu, plans et coupes.'],
  'espejo-de-salar': ['Espejo de Salar, tiny house dans le salar d’Uyuni | Enzo Martin', 'Une tiny house de 30 m² dans le salar d’Uyuni, en Bolivie : trois façades en miroir reprennent le reflet du sol après la pluie. Plans et rendus.'],
  'provennica': ['Provennica, chambre d’hôtel 4 étoiles en Formica | Enzo Martin', 'Chambre d’hôtel 4 étoiles de 20 m² en stratifiés Formica, FENIX et Homapal. Concours national Talent lycéen architecture d’intérieur, Ynov × Formica.'],
  'throw-it': ['Throw It, rangement d’entrée en carton | Enzo Martin', 'Un mobilier d’entrée en boîte de céréales recyclée : on y lance un objet, une double pente le fait redescendre doucement. Planche à la main, maquette.'],
  'maison-bonnetan': ['Maison individuelle à Bonnetan, dossier DCE | Enzo Martin', 'Maison individuelle à Bonnetan (33) jusqu’au dossier de consultation des entreprises : plans, coupe et façade au 1:50 et 1:75.'],
  'fabryk-tapisserie': ['Fabryk, atelier de tapisserie : une assise Carnaval de Rio | Enzo Martin', 'Atelier d’école dans un espace de 250 m² dédié à la tapisserie et à la couture : une assise sur le thème du Carnaval de Rio, en trois tissus.'],
  'fabryk-capscience': ['Abat-jour lattice au FabLab de Capscience | Enzo Martin', 'Atelier au FabLab de Capscience : un abat-jour sur le thème du lattice, sans aucun point de colle, réalisé en découpe laser et impression 3D.'],
};
/* Dates confirmées par le rapport. Throw It et Le Mouvement : pas de date dans le JSON-LD. */
const DATE = { 'eclipse': '2026-02', 'espejo-de-salar': '2025-11', 'provennica': '2025-04', 'maison-pey-berland': '2026-03', 'brewpub': '2026-03', 'maison-bonnetan': '2026-03', 'fabryk-tapisserie': '2026-03', 'fabryk-capscience': '2026-03' };

/* Prénoms et noms de tiers : non indexés sans leur accord (rapport, section 8). */
const ANON = [
  ['En binôme avec Alexis Rivet', 'En binôme'],
  ['Atelier, en binôme avec Maëlys', 'Atelier, en binôme'],
  ['avec mon binôme Alexis Rivet-Granelle', 'en binôme'],
  ['On y retrouve Axelle et Léonie, deux anciennes', 'On y retrouve deux anciennes'],
  ['Avec Maëlys, nous avons choisi le thème', 'En binôme, nous avons choisi le thème'],
  ['accueillis par Alexandre et Aymeric', 'accueillis par l’équipe du FabLab'],
  ['Alexandre et Aymeric, du FabLab', 'L’équipe du FabLab'],
  ['Axelle et Léonie', 'Les deux anciennes indépendantes'],
  ['Maëlys au travail', 'Le binôme au travail'],
  [', avec Alexis Rivet et Jyhanne Tie By', ', à trois'],
];
const anon = s => ANON.reduce((t, [x, y]) => t.split(x).join(y), String(s ?? ''));

const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const name = p => p.sh || p.t;
const altOf = (p, x) => anon(ALT[x.f] || `${x.t.replace(/ — /g, ' : ')} — ${name(p)}, ${p.cat}`);
const abs = f => `${SITE}/assets/${f}`;

function fig(p, x, first) {
  const cap = Math.round(Math.max(x.w * 1.6, 420));
  return `<figure><img src="/assets/${x.f}" width="${x.w}" height="${x.h}" alt="${esc(altOf(p, x))}" style="max-width:min(100%,${cap}px)"${first ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"><figcaption>${esc(anon(x.t))}</figcaption></figure>`;
}

function body(p) {
  let first = true;
  const f = x => { const r = fig(p, x, first); first = false; return r; };
  return p.imgs.map(x => {
    if (Array.isArray(x)) return `<div class="duo">${x.map(f).join('')}</div>`;
    if (x.note) return `<section class="note"><h2>${anon(x.note[0])}</h2>${anon(x.note[1])}</section>`;
    if (x.pend) return `<section class="note"><h2>${anon(x.pend[0])}</h2><p>${anon(x.pend[1])}</p></section>`;
    if (x.pair) return `<div class="duo">${x.pair[0].map(f).join('')}</div><section class="note"><h2>${anon(x.pair[1])}</h2>${anon(x.pair[2])}</section>`;
    if (x.video) return `<figure><video src="/assets/${x.video[0]}" poster="/assets/${x.video[1]}" controls playsinline preload="none" style="width:100%"></video><figcaption>${esc(x.video[2])}</figcaption></figure>`;
    if (x.mats) return `<section class="note"><h2>Matières</h2><p>Les trois matières du projet, traduites en stratifiés.</p></section><div class="trio">${x.mats.map(f).join('')}</div>`;
    return f(x);
  }).join('\n');
}

function facts(p) {
  const rows = [['Catégorie', p.cat], ['Lieu', p.lieu], ['Date', p.date], ['Surface', p.m2 ? p.m2 + ' m²' : ''], ['Cadre', p.cadre], ['Logiciels', p.log],
    ...(p.ex || []).filter(([k]) => !['Budget', 'Mission'].includes(k))].filter(([, v]) => v);
  return `<dl class="fk">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(anon(v).replace(/<[^>]+>/g, ''))}</dd></div>`).join('')}</dl>`;
}

const CSS = `:root{--paper:#F5EFE5;--ink:#000;--ink2:#5E5C57;--rule:#CFCBC2;--m:16px;--g:"Archivo","Helvetica Neue",Arial,sans-serif;--s:"Familjen Grotesk","Archivo",Helvetica,Arial,sans-serif}
@media(min-width:1024px){:root{--m:20px}}
*,*::before,*::after{box-sizing:border-box}
html{background:var(--paper);-webkit-text-size-adjust:100%}
body{margin:0;background:var(--paper);color:var(--ink);font:400 16px/1.55 var(--g);-webkit-font-smoothing:antialiased}
h1,h2,p,ul,dl,dd,figure{margin:0;padding:0}
a{color:inherit}
img{display:block;height:auto}
.w{max-width:1240px;margin:0 auto;padding:0 var(--m)}
header.top{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;padding:16px 0;border-bottom:1px solid var(--rule)}
header.top a{text-decoration:none;display:inline-flex;align-items:center;min-height:44px}
.brand{font:500 18px/1 var(--g)}
nav.m{display:flex;gap:20px;flex-wrap:wrap;font:400 14px/1 var(--s)}
nav.m a:hover,.back a:hover{text-decoration:underline;text-underline-offset:4px}
.hero{padding:48px 0 32px}
.kick{font:400 13px/1.2 var(--s);color:var(--ink2);text-transform:uppercase;letter-spacing:.06em;margin-bottom:16px}
h1{font:500 clamp(40px,8vw,104px)/.98 var(--g);letter-spacing:-.025em;font-stretch:90%}
.sub{margin-top:20px;font:400 18px/1.4 var(--s);color:var(--ink2);max-width:60ch}
.cta{display:inline-flex;align-items:center;min-height:48px;margin-top:28px;padding:0 24px;background:var(--ink);color:var(--paper);text-decoration:none;font:500 15px/1 var(--s)}
.cta:hover{background:#2b2b2b}
.cta:focus-visible,a:focus-visible{outline:2px solid currentColor;outline-offset:3px}
.cols{display:grid;gap:32px;padding:32px 0;border-top:1px solid var(--rule)}
@media(min-width:900px){.cols{grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:48px}}
.ab{font:400 20px/1.45 var(--g);max-width:36ch}
.fk div{display:grid;grid-template-columns:120px 1fr;gap:12px;padding:10px 0;border-bottom:1px solid var(--rule)}
.fk dt{font:400 13px/1.5 var(--s);color:var(--ink2);text-transform:uppercase;letter-spacing:.05em}
.fk dd{font:400 16px/1.5 var(--g)}
.plates{padding:16px 0 48px;display:grid;gap:40px;justify-items:start}
figure{width:100%}
figure img{width:100%;border:1px solid var(--rule);background:#FBFAF7}
figcaption{margin-top:8px;font:400 13px/1.4 var(--s);color:var(--ink2)}
.duo{display:grid;gap:24px;width:100%}
.trio{display:grid;gap:16px;width:100%}
@media(min-width:700px){.duo{grid-template-columns:1fr 1fr;align-items:start}.trio{grid-template-columns:repeat(3,1fr);align-items:start}}
.note{max-width:62ch}
.note h2{font:500 28px/1.15 var(--g);letter-spacing:-.01em;margin-bottom:12px}
.note p+p,.note ul,.note blockquote{margin-top:12px}
.note ul{padding-left:20px;list-style:disc}
.note li+li{margin-top:8px}
.note blockquote{margin-left:0;padding-left:16px;border-left:2px solid var(--ink);font:400 20px/1.4 var(--g)}
.back{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:24px 0;border-top:1px solid var(--rule);font:400 16px/1.4 var(--s)}
.back a{display:inline-flex;align-items:center;min-height:44px}
.all{padding:24px 0 48px;border-top:1px solid var(--rule)}
.all h2{font:400 13px/1.2 var(--s);text-transform:uppercase;letter-spacing:.06em;color:var(--ink2);margin-bottom:8px}
.all ul{list-style:none;display:flex;flex-wrap:wrap;gap:4px 24px}
.all a{display:inline-flex;align-items:center;min-height:44px;font:400 15px/1.2 var(--s)}
.all a:hover{text-decoration:underline;text-underline-offset:4px}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}`;

function page(p, i) {
  const [title, desc] = SEO[p.s];
  const url = `${SITE}/projet/${p.s}`;
  const nx = ALL[(i + 1) % ALL.length], pr = ALL[(i - 1 + ALL.length) % ALL.length];
  const og = p.cover;
  const ld = {
    '@context': 'https://schema.org', '@type': 'CreativeWork', name: name(p), url,
    description: anon(p.d), genre: `Architecture d’intérieur, ${p.cat.charAt(0).toLowerCase() + p.cat.slice(1)}`,
    ...(DATE[p.s] ? { dateCreated: DATE[p.s] } : {}), inLanguage: 'fr-FR',
    ...(p.lieu ? { locationCreated: { '@type': 'Place', name: anon(p.lieu) } } : {}),
    image: abs(og.f),
    creator: { '@type': 'Person', name: 'Enzo Martin', url: SITE + '/' },
    isPartOf: { '@type': 'WebSite', url: SITE + '/' },
  };
  const meta = [p.cat, p.lieu, p.date, p.m2 ? p.m2 + ' m²' : ''].filter(Boolean).join(' · ');
  const kick = p.atelier ? 'Atelier' : 'Projet d’architecture d’intérieur';
  const full = `/#/projet/${p.s}`;
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="Enzo Martin">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${abs(og.f)}">
<meta property="og:image:width" content="${og.w}">
<meta property="og:image:height" content="${og.h}">
<meta property="og:image:alt" content="${esc(altOf(p, og))}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${abs(og.f)}">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..700&family=Familjen+Grotesk:wght@400..700&display=swap" rel="stylesheet">
<script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
</script>
<style>${CSS}</style>
</head>
<body>
<div class="w">
<header class="top"><a class="brand" href="/">Enzo Martin</a><nav class="m" aria-label="Navigation du portfolio"><a href="/">Projets</a><a href="/#/index">Index</a><a href="/#/a-propos">À propos</a><a href="/#/contact">Contact</a></nav></header>
<main>
<section class="hero">
<p class="kick">${kick}</p>
<h1>${esc(name(p))}</h1>
<p class="sub">${esc(anon(meta))}</p>
<a class="cta" href="${full}">Voir ce projet dans le portfolio</a>
</section>
<section class="cols" aria-label="Présentation">
<p class="ab">${anon(p.ab)}</p>
${facts(p)}
</section>
<section class="plates" aria-label="Plans, rendus et photos">
${body(p)}
</section>
<nav class="back" aria-label="Autres pages"><a href="/projet/${pr.s}">&larr; ${esc(name(pr))}</a><a href="${full}">Voir le portfolio complet</a><a href="/projet/${nx.s}">${esc(name(nx))} &rarr;</a></nav>
</main>
<footer class="all"><h2>Tous les projets et ateliers</h2><ul>${ALL.map(q => `<li><a href="/projet/${q.s}"${q.s === p.s ? ' aria-current="page"' : ''}>${esc(name(q))}</a></li>`).join('')}</ul></footer>
</div>
</body>
</html>
`;
}

/* --- écriture --- */
const out = path.join(root, 'projet');
fs.mkdirSync(out, { recursive: true });
const keep = new Set(ALL.map(p => p.s + '.html'));
for (const f of fs.readdirSync(out)) if (f.endsWith('.html') && !keep.has(f)) fs.unlinkSync(path.join(out, f));
let all = '';
ALL.forEach((p, i) => {
  if (!SEO[p.s]) throw new Error('Pas de texte SEO pour ' + p.s);
  const h = page(p, i);
  for (const bad of ['Alexis', 'Rivet', 'Maëlys', 'Axelle', 'Léonie', 'Alexandre', 'Aymeric']) if (h.includes(bad)) throw new Error(`${p.s} contient « ${bad} »`);
  fs.writeFileSync(path.join(out, p.s + '.html'), h);
  all += h;
});

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE}/</loc><lastmod>${today}</lastmod></url>
${ALL.map(p => `  <url><loc>${SITE}/projet/${p.s}</loc></url>`).join('\n')}
</urlset>
`);

/* Liens crawlables dans l'accueil (nav .sr, non focalisables au clavier) */
const links = ALL.map(p => `<a href="/projet/${p.s}" tabindex="-1">${esc(name(p))}</a>`).join('');
const re = /(<nav class="sr" aria-label="Pages des projets et des exercices">)[\s\S]*?(<\/nav>)/;
if (!re.test(html)) throw new Error('nav .sr introuvable dans index.html');
const html2 = html.replace(re, (_, o, c) => o + links + c);
if (html2 !== html) fs.writeFileSync(idx, html2);
console.log(`${ALL.length} pages dans projet/, sitemap.xml, liens de l'accueil à jour.`);
