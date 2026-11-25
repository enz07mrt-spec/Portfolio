# Guide pour l'assistant IA — portfolio d'Enzo Martin

Dernière vérification : 25 nov. 2026 (après l’audit de vitesse et les variantes d’images).

Lis ce guide en entier avant de toucher au dépôt, puis fais ce qu'Enzo te demande. Il ne remplace pas la lecture du code : quand un détail te manque, cherche dans `index.html` avec les repères donnés ici (des chaînes à rechercher, pas des numéros de ligne, car le fichier change souvent).

## 1. Ce qu'est le site

- Portfolio d'Enzo Martin, étudiant en architecture d'intérieur (B2, Ynov Campus Bordeaux), entre Bordeaux et La Rochelle. Il vise la scénographie.
- Dépôt : `camillealberic-lab/portfolio-enzo`, branche `main`. En ligne : https://portfolio-enzo-btbl.vercel.app/ (Vercel, déploiement automatique à chaque push sur `main`).
- C'est une application d'une seule page (SPA) dans un seul fichier, `index.html` : tout le CSS, tout le JS et toutes les données de contenu sont dedans. Pas de framework, pas de build, aucune dépendance. Les images sont dans `assets/<slug-du-projet>/`.
- À côté : `projet/*.html` (pages statiques générées, pour le référencement), `sitemap.xml` (généré), `robots.txt`, `vercel.json` (URLs propres, cache 7 jours sur `/assets/`), `scripts/pages.mjs` (le générateur), `assets/MANIFEST.txt` (liste `chemin<TAB>largeurxhauteur` des images, à tenir à jour). `maquette-apropos.html` est une ancienne maquette : ne pas l'éditer.

### Routes (par le hash de l'URL)

| URL | Page | Section HTML |
|---|---|---|
| `#/` | Accueil : carrousel de projets | `#p-home` |
| `#/index` | Index : liste ou grille, filtres, tri | `#p-index` |
| `#/projet/<slug>` | Page d'un projet, rendue en JS | `#p-projet` (contenu dans `#pj`) |
| `#/a-propos` | À propos | `#p-about` |
| `#/contact` | Contact | `#p-contact` |

Le routeur est la fonction `parse()` puis `route()` (cherche `function parse`). Les transitions passent par un rideau (`#curtain`). `show()` affiche la bonne section.

### Les pages

- **Accueil** : carrousel infini de cartes (`.card`), molette, flèches ou glisser. Chaque carte montre la couverture (`cover`) et, au survol ou en vue « plan », le plan (`plan`). Une fiche à 4 rubriques s'affiche à côté (Cadre, Mission, Budget, Logiciels). Une animation d'ouverture joue une fois par session (clé `enzo-ouverture` en `sessionStorage`).
- **Index** : tableau de tous les projets et exercices (colonnes N°, Projet, Catégorie, Lieu, Année, m²), bascule liste/grille, aperçu au survol.
- **Projet** : colonne de gauche avec la fiche, colonne centrale avec les plans, rendus et textes, mini-carte à droite sur ordinateur, bloc « projet suivant » en bas. Les dessins techniques (`k:'d'`) s'agrandissent dans une fenêtre `dialog#zoom` ; les autres images s'ouvrent dans la visionneuse `#lb`.
- **À propos** : l'avatar d'Enzo (visage dessiné, yeux qui suivent le curseur). Un clic sur le visage fait sortir un bouquet de 6 icônes et ouvre la planche « Carnet » (5 lieux qui l'inspirent). Un clic sur une icône ouvre une carte Polaroid à droite, avec ses photos. En dessous, 4 colonnes : Parcours, Logiciels, Démarche, Contact.
- **Contact** : adresse e-mail, bouton « Copier l'adresse », lieux, formation, langues.

### Principes de design à préserver

Observés dans le CSS (variables au début de la balise `<style>`, cherche `:root{--paper`) :

- **Couleurs** : papier chaud `--paper:#F5EFE5` en fond, encre noire `--ink:#000`, gris `--ink2:#5E5C57`, filets `--rule:#CFCBC2`, tons `--t2` et `--t3` pour les aplats, `--sheet:#FBFAF7` sous les plans. Aucun mode sombre, aucun dégradé de fond, ombres quasi absentes (seules la carte Polaroid et quelques fenêtres flottantes en ont une), coins presque toujours droits (seuls les ronds, comme le curseur, sont arrondis). La couleur vient des images et d'une palette par projet (`c`).
- **Polices** : Archivo (`--g`, variable en graisse et en largeur, les grands titres utilisent `font-stretch`) et Familjen Grotesk (`--s`) pour les petits textes, via Google Fonts. N'en ajoute pas d'autre.
- **Style sobre, d'architecte** : filets fins de 1 px, lignes de construction en fond (`.gl`, 4 colonnes sur mobile, 12 sur ordinateur), cotes (« N° 001 », « 20 m² »), beaucoup de blanc. Les plans sont montrés sans cartouche. Pas d'emoji, pas de décor ajouté.
- **Mouvement** : roulement de lettres au survol (`data-roll`, fonction `roll()`), curseur rond en `mix-blend-mode:difference` (seulement pour `html.fine`, souris précise), rideau entre les pages, apparitions en flou (`data-spring`). Les courbes sont `--e` (`cubic-bezier(.25,.46,.45,.94)`) et `--ec` pour le rideau. Un mouvement doit rester discret.
- Le JS lit `prefers-reduced-motion` : `html.rm` (réduit) ou `html.mo` (mouvement), posé par un script au début du `<head>`, et la constante `RM`. Tout nouveau mouvement doit avoir sa version sans animation.

## 2. Plan du code dans `index.html`

Ordre du fichier, avec la chaîne à chercher :

1. `<head>` : balises SEO, Open Graph, `ld+json`, polices.
2. Un petit script d'amorçage (`classList.add(rm?'rm':'mo')`) puis le grand `<style>` (CSS de tout le site). Les règles de l'À propos sont préfixées `#p-about` ou `.ea-` ; la page Index `.ix-` ; la page projet `.pj`, `.pl`, `.pair`, `.duo`, `.note` ; l'accueil `.card`, `.stage`, `.river`.
3. `<body>` : `<header class="frame" id="frame">` (menu fixe, e-mail, horloge), puis les sections `#p-home`, `#p-index`, `#p-projet`, `#p-about` (avec la planche `#ea-cn` et les 6 icônes dans `.ea-ico`), `#p-contact`, la visionneuse `#lb`, `dialog#zoom`.
4. Le script principal, une IIFE. Chaîne à chercher, dans l'ordre :
   - `const I=(f,w,h,t,m,k='r')` : l'aide qui fabrique une image.
   - `const P=[` : projets montrés dans le carrousel (7 entrées).
   - `const A=[` : exercices et ateliers, hors carrousel (3 entrées, avec `atelier:true`).
   - `const ALT={` : textes alternatifs précis, fichier par fichier ; sinon `altOf()` en fabrique un.
   - `const ORD=[` (la première) : ordre des slugs pour l'Index, le « projet suivant » et les pages statiques. Juste après : `PROJ=new Set(ORD.slice(0,3))` et `const ALL=ORD.map(`.
   - `const F4={` : la fiche à 4 rubriques par slug (`fk4()` la rend). `const COL={` : couleur de pastille de chaque projet dans l'Index.
   - `function fig(p,x,k,n)` : rend une image de page projet. `function renderProject(slug)` : rend toute la page projet à partir de `imgs`.
   - `function parse` / `function route` / `function show` : routeur.
   - `const SL=[` puis `ORD=[2,5,3,0,4,1]` (la seconde, locale à l'À propos) : le bouquet d'icônes.
5. Un second `<style>` (cartes Polaroid, classes `.pz-`) puis un second script avec `const CARDS=[` : le contenu des cartes de l'À propos.

Attention, il y a deux `ORD` sans rapport : celui des projets (liste de slugs) et celui du bouquet (liste de nombres, dans un bloc à part).

### Un projet : les champs de `P` et `A`

`{n, s, t, sh?, cat, lieu, date, m2, cadre, log, atelier?, ex, c, mn, d, ab, st?, cover, plan, imgs}`

- `n` : numéro affiché (`'001'`). `s` : slug, identique au dossier `assets/<s>/` et à l'URL. `t` : titre ; `sh` : titre court (utilisé partout s'il existe).
- `cat`, `lieu`, `date` (texte libre, l'année est lue par regex `\d{4}`), `m2` (chaîne, `''` si sans objet), `cadre`, `log` (logiciels).
- `ex` : lignes de fiche en plus, `[['Matériaux','…'],['Résultat','…']]` (HTML permis). `Budget` et `Mission` y sont ignorés : ils passent par `F4`.
- `c` : 3 couleurs hexadécimales (bandeau de palette, proportions 6/3/1) ; `mn` : leurs 3 noms.
- `d` : une phrase pour l'accueil et l'Index. `ab` : paragraphe de présentation de la page projet.
- `cover` : image de couverture (type `I`). `plan` : image montrée au verso de la carte, ou `null`.
- `imgs` : la suite de la page (voir recette 3).

## 3. Recettes

### 3.1 L'aide `I(f, w, h, t, m, k)`

`I('eclipse/coupe-aa.jpg', 2000, 1100, 'Coupe AA', 'Coupe, AutoCAD', 'd')`

- `f` : chemin sous `assets/`. `w`, `h` : largeur et hauteur **réelles en pixels** du fichier (voir §4). Une valeur fausse déforme la mise en page et casse le zoom.
- `t` : légende (affichée, et base du texte alternatif). Le tiret long ` — ` devient « : » dans l'alt.
- `m` : précision secondaire (`'Plan, ArchiCAD'`), `''` si rien.
- `k` : type, qui change le rendu :
  - `'r'` (défaut) : rendu ou photo.
  - `'w'` : rendu Twinmotion avec filigrane en bas ; l'image est recadrée à un rapport 1920/972 (`object-position:center 15%`). À réserver aux rendus 1920×1080 avec filigrane.
  - `'d'` : dessin technique (plan, coupe, élévation, planche). Agrandissable par clic, taille plafonnée, regroupé sous « Plans » dans la mini-carte.
  - `'m'` : matière (échantillon), utilisée dans un bloc `mats`.

### 3.2 Ajouter un projet

1. Crée `assets/<slug>/` et mets-y les images optimisées (§4). Mets à jour `assets/MANIFEST.txt`.
2. Dans `index.html`, ajoute l'objet dans `P` (il apparaît alors dans le carrousel) ou dans `A` (exercice, hors carrousel, avec `atelier:true` s'il s'agit d'un atelier). Copie un objet voisin et change tout.
3. Ajoute le slug dans le `ORD` des projets. **Les 3 premiers slugs de `ORD` sont les « projets », tous les suivants sont des « exercices »** (`PROJ=new Set(ORD.slice(0,3))`, utilisé par l'Index et par le libellé « Projet suivant / Exercice suivant »). Si le nouveau doit être un projet, insère-le dans les 3 premiers et ajuste `ORD.slice(0,3)` en conséquence. Un slug absent de `ORD` n'apparaît nulle part dans l'Index ni dans les pages statiques ; un slug de `ORD` sans objet fait planter la page.
4. Ajoute une entrée dans `F4` (Cadre, Mission, Budget ou `'—'`, Logiciels) et dans `COL` (fond, texte).
5. Si la couverture a un rendu `'w'`, vérifie le recadrage ; si `plan` est `null`, la carte n'a pas de verso (normal).
6. Dans `scripts/pages.mjs`, ajoute le slug dans `SEO` (`[titre de page, description]`) et, si la date est sûre, dans `DATE`. Sans `SEO`, le script s'arrête avec « Pas de texte SEO pour <slug> ».
7. Lance le script et teste (§5). Le carrousel gère n'importe quel nombre de cartes, mais l'animation d'ouverture (cherche `const C0=`) a été réglée pour 7 : regarde-la.

### 3.3 Modifier un texte ou la fiche d'un projet

- Textes de page : champs `d`, `ab`, `ex`, et les blocs `note`/`pair` de `imgs`. Le HTML y est permis (`<p>`, `<ol class="rooms">`, `<blockquote>`, `<a class="u" …>`).
- Fiche à 4 rubriques (accueil et page projet) : `F4['<slug>']`. Fiche de l'Index : `lieu`, `date`, `m2`, `cat`.
- Les pages statiques lisent les mêmes champs, d'où l'obligation de relancer `pages.mjs` (§5).
- Titre de l'onglet : `renderProject` utilise `t` et `cat`. SEO des pages statiques : `SEO` dans `pages.mjs`.

### 3.4 Ajouter, remplacer ou réordonner des images

- **Ajouter** : optimise le fichier, place-le dans `assets/<slug>/`, ajoute un `I(...)` dans `imgs`, ajoute une ligne à `MANIFEST.txt`. Si le texte alternatif automatique ne suffit pas, ajoute une clé dans `ALT`.
- **Remplacer** : `/assets/` est mis en cache 7 jours (`vercel.json`). Si tu réécris le même nom de fichier, les visiteurs peuvent voir l'ancienne image jusqu'à une semaine. Donne un **nouveau nom** (`rendu-02-alcove-v2.jpg`), mets à jour `I(...)` (dimensions comprises), supprime l'ancien fichier s'il n'est plus utilisé (cherche son nom dans `index.html` d'abord, aussi dans `CARDS`, `ALT`, le Carnet et `cover`/`plan`).
- **Réordonner** : change l'ordre des éléments de `imgs`. Le compteur de la visionneuse et la mini-carte se recalculent seuls.

### 3.5 Les blocs de `imgs`

```js
imgs:[
 I('eclipse/plan-rdc.jpg',1400,900,'Plan du rez-de-chaussée','Plan, AutoCAD','d'),   // une image seule

 [I('x/a.jpg',1920,1080,'Rendu A','Rendu Twinmotion','w'),                           // duo : tableau de 2 images
  I('x/b.jpg',1920,1080,'Rendu B','Rendu Twinmotion','w')],

 {note:['Titre du paragraphe','<p>Texte en HTML.</p>']},                               // titre + texte

 {pair:[[I('x/plan.jpg',626,628,'Plan','','d'),I('x/plan2.jpg',540,631,'Plan 2','','d')],   // image(s) à gauche + texte à droite
        'Titre','<ol class="rooms"><li><b>Le défi.</b> …</li></ol>', true]},                // 4e valeur facultative : true = inverse les côtés

 {mats:[I('x/a.jpg',1000,1000,'Plâtre','Matière','m'),I('x/b.jpg',1024,1024,'Pin','Matière','m'),I('x/c.jpg',960,540,'Béton','Matière','m')]},
   // exactement 3 images en ligne, sous un titre fixe « Matières » (une seule fois par projet : l'id h-mat est unique)

 {pend:['Titre','Texte simple, sans HTML.']},                                           // encart « à venir » ; éviter en ligne

 {video:['le-mouvement/video-3d.mp4','le-mouvement/rendu-02-face.jpg','Légende de la vidéo']}
   // [fichier mp4, image d'affiche (poster), légende]
]
```

Vidéo : mp4 H.264, compressée au maximum (idéalement moins de 10 Mo), `preload="none"` déjà réglé. Le texte de `note` n'est pas échappé : écris du HTML valide, apostrophes typographiques `’`, espaces insécables `&nbsp;` avant `?`, `!`, `:`.

### 3.6 Changer l'ordre du carrousel de l'accueil

Le carrousel suit l'**ordre du tableau `P`**, pas `ORD`. Pour l'ordre des cartes : déplace les objets dans `P`. Pour l'ordre de l'Index et du « projet suivant » : modifie `ORD`. Les deux sont indépendants, pense à regarder les deux. Le champ `n` (numéro affiché) ne se met pas à jour seul ; ne renumérote que si Enzo le demande.

### 3.7 Modifier une carte de l'À propos

Les cartes Polaroid sont dans `CARDS` (second script, cherche `const CARDS=[`). Chaque entrée correspond à **une icône, dans l'ordre des icônes** :

```js
{t:'Mon stage', s:'Mon stage : un décor d’aquarium',      // t = titre de la carte, s = bulle au survol de l'icône
 items:[{i:'enzo/stage-greg-1.jpg', d:'Légende à la 1re personne.'},
        {i:'enzo/stage-greg-2.jpg', d:'…', fit:'contain'}],   // fit:'contain' = image entière sur fond blanc (dessins) ; sinon recadrée (cover)
 cta:['Voir le projet Provennica','#/projet/provennica']}      // facultatif : lien souligné sous le texte
```

- `i` : chemin sous `assets/` ; `d` : légende (texte brut, échappé). Un seul item = pas de bouton « Suivante ».
- `ph` à la place de `i` affiche un cadre vide avec un texte : à éviter en ligne.
- Les images des cartes ont `alt=""` (décoratives, la légende `d` dit tout). Ne mets pas d'info utile uniquement dans l'image.
- La planche « Carnet » (`#ea-cn`) est du HTML écrit à la main, et son contenu est aussi dans la carte « Lieux et voyages » : modifie les deux.

### 3.8 Ajouter ou retirer une icône du bouquet

Quatre éléments restent synchronisés, **dans le même ordre d'indice** (il y en a 6 aujourd'hui) :

1. le balisage : un `<div class="ea-it" style="--i:N">` par icône dans `.ea-ico` (copie un existant, SVG compris) ;
2. `CARDS` : une entrée à l'indice N ;
3. `SL` : une ligne `[x, y, rotation]` (position en « unités d'icône », y compté depuis la rangée du bas) ;
4. le `ORD` du bouquet : ordre de sortie, une permutation de `0…n-1` (chaque indice une seule fois, le bas d'abord).

Ensuite : dans la boucle `loop`, le retour des icônes utilise `(5-ORD[k])`, où 5 = nombre d'icônes − 1 : change-le si le nombre change. Dans `cnLayout`, `3.81*u` est la hauteur du bouquet : s'il grandit ou rétrécit, regarde que le visage ne passe pas sous le menu (ordinateur et 390 px). Retire une icône en supprimant les 4 éléments au même indice et en renumérotant `--i`.

### 3.9 Changer le contact ou le lien LinkedIn

- E-mail public d'Enzo : `emartin.archi17@gmail.com`. Il est écrit à 5 endroits : l'en-tête (`class="mail mini"`), le menu mobile (`#mnav`), la colonne Contact de l'À propos (`ea-c4`), la page Contact (`class="cmail`) et le bouton de copie (cherche `Copier l` puis le JS voisin). Fais `grep -n "mailto:" index.html` et `grep -n "gmail" index.html`, remplace partout, vérifie que le bouton copie bien la nouvelle adresse.
- LinkedIn : lien `https://www.linkedin.com/in/…` dans la colonne `ea-c4` de l'À propos (`grep -n "linkedin" index.html`). Garde `target="_blank" rel="noopener"`.
- Jamais de numéro de téléphone, nulle part.

## 4. Règles pour les images

- Un dossier par projet : `assets/<slug>/`. Noms en kebab-case, minuscules, sans accent ni espace : `rendu-02-alcove-lit.jpg`, `plan-rdc.jpg`, `coupe-aa.jpg`. Les photos d'Enzo sont dans `assets/enzo/`, le Carnet dans `assets/carnet/` (variantes `-800` pour l'À propos).
- **Passe toujours la largeur et la hauteur exactes** à `I()` (en pixels, du fichier tel que publié). Vérifie avec `sips -g pixelWidth -g pixelHeight fichier.jpg`. Ces valeurs réservent la place avant le chargement (pas de saut de page) et fixent le rapport des cartes.
- Tailles recommandées, JPEG progressif :
  - rendus : 1920 px de large, qualité 80 à 85, idéalement moins de 400 Ko ;
  - plans, coupes, planches (`'d'`) : 1400 à 2400 px de large selon la finesse du trait, qualité 82 à 88 ; une planche très haute (Throw It, 2400×3599) reste exceptionnelle ;
  - photos : 1600 px sur le grand côté, 800 px pour le Carnet ; qualité 80 ;
  - total d'une image sous 500 Ko autant que possible, une vidéo sous 10 Mo.
- Exemple avec macOS : `sips -Z 1920 -s format jpeg -s formatOptions 82 original.jpg --out assets/<slug>/rendu-01.jpg`.
- **Supprime l'EXIF et le GPS** de toute photo avant de la mettre dans `assets/` : `exiftool -all= -overwrite_original fichier.jpg` (ou, avec ImageMagick, `magick in.jpg -strip -quality 82 out.jpg`). Contrôle : `exiftool -gps:all fichier.jpg` ne doit rien afficher.
- **Dessins techniques** : pas de cartouche (le cadre avec nom, échelle, date), l'image est recadrée sur le dessin lui-même, fond blanc ou papier, trait net. Type `'d'`.
- **Variantes légères, obligatoires (depuis le 25 nov.)** : le code affiche automatiquement des versions réduites, rangées sous le même chemin dans deux dossiers (cherche `const NOV=` dans `index.html`) :
  - `assets/m/<slug>/<nom>.jpg` : 1200 px de large, pour toute image de plus de 1400 px de large (affichage dans la page, `srcset`) ;
  - `assets/t/<slug>/<nom>.jpg` : 400 px de large, pour toute image de plus de 520 px de large (mini-carte, liste de l'Index).
  - Les dossiers `carnet/` et `enzo/` n'en ont pas (exception gérée par `NOV`), sauf les images des cartes de l'À propos listées dans `PZM`.
  - Le zoom et la visionneuse gardent le fichier d'origine.
  - **Si tu ajoutes, remplaces ou recadres une image, refais ses deux variantes**, sinon l'image n'apparaît pas (fichier manquant) ou l'ancienne version s'affiche en petit. Commandes (macOS) :
    ```bash
    f=<slug>/<nom>.jpg
    mkdir -p assets/m/$(dirname $f) assets/t/$(dirname $f)
    sips -s format jpeg -s formatOptions 80 --resampleWidth 1200 assets/$f --out assets/m/$f   # si largeur > 1400
    sips -s format jpeg -s formatOptions 68 --resampleWidth 400  assets/$f --out assets/t/$f   # si largeur > 520
    ```
  - `/assets/*` est mis en cache par les navigateurs (7 jours). Une image remplacée sous le même nom peut rester ancienne chez un visiteur déjà passé : pour un changement important, donne un nouveau nom au fichier.
- **Les originaux restent hors du dépôt** (Documents, iCloud…). Seules les versions optimisées entrent dans `assets/`. Pas de PSD, de PDF de rendu, de fichier de plus de 2,5 Mo.
- Un `loading="lazy"` et `decoding="async"` sont déjà posés par le code ; garde-les pour toute image écrite à la main (`width` et `height` toujours présents).

## 5. Après chaque changement de contenu

### 5.1 Régénérer les pages statiques

```
node scripts/pages.mjs
```

Aucune dépendance (Node 18 ou plus). Le script :

1. lit dans `index.html` tout ce qui est entre `const I=(f,w,h,t,m,k` et `const ALL=` (donc `I`, `P`, `A`, `ALT`, `ORD`) et l'exécute avec `new Function`. **Ne mets donc rien d'autre que des données entre ces deux repères** (pas de DOM, pas de code qui lit `document`), et ne change pas ces deux chaînes ;
2. réécrit `projet/<slug>.html` pour chaque slug de `ORD` (pages complètes avec balises SEO, JSON-LD, image sociale, fiche, images, lien vers la version SPA), et supprime les `projet/*.html` qui n'ont plus de slug ;
3. réécrit `sitemap.xml` ;
4. met à jour dans `index.html` la liste de liens `<nav class="sr" aria-label="Pages des projets et des exercices">` (seul endroit de `index.html` que le script modifie) ;
5. **anonymise** : le tableau `ANON` remplace des prénoms et noms de camarades et de personnes du FabLab par des formules neutres (« En binôme », « l'équipe du FabLab »…) dans les pages statiques, car ces noms ne doivent pas être référencés par les moteurs de recherche sans l'accord des personnes. La SPA (`index.html`) garde le texte complet ; seules les pages statiques sont filtrées ;
6. **garde-fou** : après génération de chaque page, une boucle cherche la liste de noms interdits (dans la ligne `for (const bad of [...])`) et **lève une erreur** `<slug> contient « Nom »` si l'un d'eux subsiste.

Si tu vois cette erreur, ne supprime pas le garde-fou et ne retire pas le nom de sa liste. Cherche la phrase exacte qui contient le nom dans `index.html` (`grep -n "Nom" index.html`), puis ajoute une ligne dans `ANON` : `['phrase exacte telle qu'écrite', 'remplacement neutre']`. Respecte les apostrophes typographiques, les espaces et les accents. Place les phrases longues avant les courtes (le tableau est appliqué dans l'ordre). Si un **nouveau** prénom ou nom de tiers apparaît, ajoute-le aussi à la liste du garde-fou. Relance jusqu'à voir `N pages dans projet/, sitemap.xml, liens de l'accueil à jour.` Les légendes et textes alternatifs passent aussi par `anon()`.

Ne modifie jamais `projet/*.html` ni `sitemap.xml` à la main : ils sont écrasés. Ils sont versionnés (Vercel n'a pas d'étape de build), donc commite-les avec le reste. Ne lance pas le script pendant qu'un autre outil édite `index.html`.

### 5.2 Tester en local

```
python3 -m http.server 8781
```

puis ouvre `http://localhost:8781/`. Ne double-clique pas sur `index.html` (le chargement des polices et des chemins en dépend). Remarque : les liens `/projet/<slug>` des pages statiques n'existent en local qu'avec `.html` (`/projet/eclipse.html`), car `cleanUrls` ne vaut que sur Vercel ; ce n'est pas un bug. Arrête le serveur à la fin.

### 5.3 Liste de contrôle manuelle

- Console du navigateur sans erreur ni avertissement (onglet Console, rechargement complet, puis navigation sur toutes les pages).
- Toutes les images se chargent (onglet Réseau : aucun 404). Teste chaque page projet touchée jusqu'en bas.
- Mobile à **390 px** de large (outils de développement, mode appareil) : pas de défilement horizontal, menu, carrousel au glisser, fiche lisible, boutons d'au moins 44 px.
- Ordinateur à 1440 px : accueil sans défilement, curseur rond, mini-carte du projet.
- À propos : un clic sur le visage ouvre le Carnet et le bouquet, un clic sur chaque icône ouvre sa carte, « Suivante » fait défiler, Échap et « Fermer » ferment, les photos s'affichent. Même test au clavier (Tab, Entrée).
- Dessins `'d'` : clic = zoom, Échap ferme. Visionneuse `#lb` : flèches gauche et droite.
- Index : filtres, tri, bascule liste/grille. « Projet suivant » en bas d'un projet.
- Avec « réduire les animations » activé dans le système : la page reste utilisable sans mouvement.

## 6. Règles et pièges

- **Faits réels uniquement** : n'invente jamais un chiffre, une date, un lieu, un prix, un nom, une école, un stage, un client. Si Enzo ne t'a pas donné l'information, demande-la ou laisse-la de côté. Pas de budget inventé : `'—'` dans `F4`.
- Les textes sont à la **première personne** (« je »), au ton simple d'Enzo : phrases courtes, pas de jargon commercial, pas de formules creuses.
- **Camarades et tiers** : ne jamais ajouter de nom sans l'accord de la personne ; passe par les règles d'anonymisation de `pages.mjs` (§5.1). Dans la SPA, les noms déjà présents ont été validés ; ne les étends pas.
- **Aucun numéro de téléphone**, nulle part. Seuls l'e-mail public et LinkedIn.
- **Accessibilité** : garde les `alt` (texte descriptif, pas « image »), les `aria-label`, `aria-expanded`, `aria-live`, `role`, le lien d'évitement `.skip`, les titres `h1` focalisables (`tabindex="-1"`), les zones cliquables d'au moins 44 px, `:focus-visible`. Une nouvelle interaction souris doit marcher au clavier.
- **Mouvement réduit** : toute animation passe par `RM` / `html.rm`, ou `@media(prefers-reduced-motion:reduce)`.
- **Pas de framework, pas d'étape de build, pas de dépendance npm, pas de bibliothèque ajoutée par CDN.** Un seul fichier `index.html` : n'extrais pas le CSS ou le JS dans d'autres fichiers.
- **Performance** : n'ajoute pas de lecture de mise en page (`getBoundingClientRect`, `offsetWidth`, `scrollY` en rafale) dans une boucle `requestAnimationFrame` ; mesure une fois (au `resize`, avec `ResizeObserver`) et réutilise la valeur. Anime seulement `transform` et `opacity`. Images en `loading="lazy"` sauf les premières ; dimensions toujours indiquées ; pas d'image de plus de 2,5 Mo.
- **Ne jamais pousser en force** (`git push --force`, `--force-with-lease` compris) et ne jamais réécrire l'historique de `main`.
- Ne lis, ne copie ni n'affiche jamais de fichier `.env*` ou de secret. Il n'y a pas de clé dans ce projet.

### Points fragiles connus

- `scripts/pages.mjs` extrait un morceau de `index.html` par repères textuels (§5.1) : une donnée qui appelle autre chose que `I(...)` entre ces repères le casse.
- Le nom de classe `.wm` désigne deux choses : un masque de mot pour l'animation des titres (`.wm` simple) et le recadrage des rendus à filigrane (`.med.wm`, `.card.wm`, `.lb-f.wm`). Ne les mélange pas.
- `--g` a deux sens : pile de polices à la racine, couleur grise (`rgba(0,0,0,.62)`) dans `#p-about`. Les cartes Polaroid (`.pz`) sont hors de `#p-about` et utilisent pourtant `var(--g)` comme couleur (`.pz-d`, `.pz-f`, `.pz-ph`) : elles retombent sur la couleur héritée. Regarde le rendu avant de toucher à ces couleurs.
- Le « bouquet » (SL, ORD, `(5-ORD[k])`, `3.81*u`) dépend du nombre d'icônes (§3.8).
- L'animation d'ouverture de l'accueil (`T`, `C0`, `N=P.length`) est chorégraphiée pour le nombre actuel de cartes.
- `x.pair[3]` (inversion) n'existe que dans la SPA, pas dans les pages statiques.
- `README.md` dit « ouvrir `index.html` dans un navigateur » : pour tester, utilise plutôt le serveur local du §5.2.

## 7. Déployer

1. Régénère (`node scripts/pages.mjs`), teste (§5), puis `git status` : seuls les fichiers voulus doivent être modifiés (pas de `.DS_Store`, pas d'original lourd, pas de `.vercel/`).
2. Montre à Enzo le résumé de ce qui change et attends son accord : un push sur `main` met le site en ligne.
3. `git add` des fichiers précis (pas de `git add .` aveugle), puis un commit en français, court, qui dit quoi et pourquoi.
4. `git push origin main`. Jamais en force.
5. Vercel déploie en moins d'une minute. Vérifie : `curl -sI https://portfolio-enzo-btbl.vercel.app/ | head -1` (doit répondre `200`), puis ouvre le site, vérifie la page modifiée et une page `/projet/<slug>`. Les images remplacées sous le même nom peuvent rester en cache 7 jours (§3.4). Pour voir l'état de la mise en ligne, regarde l'onglet Deployments du projet du portfolio sur le tableau de bord Vercel.
6. **Retour en arrière** : `git revert <hash du commit>` puis `git push origin main` (déploie la version précédente en moins d'une minute). Pas de `git reset --hard` ni de push forcé. En urgence, dans l'onglet Deployments de Vercel, tu peux aussi repromouvoir un déploiement précédent, puis corriger dans Git.

Fichiers exclus du déploiement : `.vercelignore` (dont `README.md`, `scripts/`, `assets/MANIFEST.txt`, `maquette-*.html`, `CLAUDE.md`, `AGENTS.md`). Ajoute-y tout nouveau fichier de travail.

## 8. Pistes d'évolution (à proposer, jamais à faire sans demande)

- Ajouter des photos aux cartes de l'À propos (stage, voyages, dessins) : nouveaux `items` dans `CARDS`, légendes à la première personne, photos sans EXIF.
- Nouveaux projets ou exercices de l'année (recette §3.2), avec un `SEO` soigné.
- Une version anglaise : demande d'abord à Enzo ses textes et le niveau de traduction ; piste simple = pages statiques `/en/…` générées par `pages.mjs` à partir de champs `en`, `hreflang`, plutôt qu'un système de traduction dans la SPA.
- Variantes légères des images pour le zoom : une version 1200 px pour l'affichage, la grande version chargée seulement au clic.
- Aperçu social (`og-enzo-martin.jpg`) par projet, des liens de partage, une page 404 propre.
- Contrôle automatique : un petit script Node qui vérifie que chaque fichier cité dans `index.html` existe et que `w`/`h` correspondent aux vrais pixels.
