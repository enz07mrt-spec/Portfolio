# Portfolio — Enzo Martin

Portfolio d'Enzo Martin, étudiant en architecture d'intérieur (Ynov Bordeaux), basé à Bordeaux et à La Rochelle. En ligne : https://portfolio-enzo-btbl.vercel.app/

Site statique en un seul fichier : `index.html` (tout le CSS, le JS et le contenu) et le dossier `assets/` (images en JPEG optimisé). Pas de build, pas de dépendance.

- **Voir en local :** `python3 -m http.server 8781`, puis `http://localhost:8781/`.
- **Après un changement de contenu :** `node scripts/pages.mjs` (régénère `projet/*.html` et `sitemap.xml`).
- **Déployer :** un push sur `main` met le site en ligne sur Vercel en moins d'une minute.

Pour modifier le site (à la main ou avec un assistant IA), lis d'abord [`CLAUDE.md`](CLAUDE.md) : structure du code, recettes pas à pas, règles sur les images et les textes, déploiement et retour en arrière.
