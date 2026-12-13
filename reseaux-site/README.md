# USTHB — Réseaux Informatiques · laboratoire bilingue (FR / عربي)

Site d'apprentissage interactif pour le module *Réseau : concepts de base*. Il couvre les TP1 à TP6 du *Cahier des Travaux Pratiques*. Les TP7 (Wireshark) et TP8 (routage statique) sont hors programme : l'enseignant a demandé de s'arrêter au TP6.

## Ouvrir le site

- Double-cliquer sur `index.html`. Aucun serveur ni installation n'est nécessaire.
- Une connexion Internet sert seulement aux polices IBM Plex. Sans connexion, le site utilise les polices du système.
- La progression (« Marquer comme étudié »), les scores des QCM, la langue et le thème sont gardés dans le navigateur (`localStorage`, préfixe `usthb-res-`).

## Contenu

| Partie | Pages |
|---|---|
| Bases | Fondamentaux, Équipements, Câbles et couleurs |
| Travaux pratiques | TP1 → TP6 : chaque question du cahier avec sa réponse (FR + AR), avec topologies animées |
| Pratique | Architecture complexe (non officielle), Calculs IP (calculatrice, annexe D résolue), Commandes Cisco IOS (bibliothèque + simulateur CLI), Diagnostic et dépannage (12 scénarios) |
| Examens | Banque Q&R filtrable, QCM corrigés, exercices et sujets générés, 3 examens blancs avec barème, fiches de révision |
| Référence | Glossaire FR–AR, Sources et couverture |

Ce que vous pouvez faire sur le site :

- **Langue :** bouton FR+ع / FR / ع.
- **Thème :** bouton ◐ (clair / sombre).
- **Recherche :** champ en haut de page, ou Ctrl+K / « / ». Flèches pour parcourir les résultats.
- **Examens blancs :** mode examen chronométré (navigation entre questions, remise de copie, puis corrigé et auto-notation selon le barème).
- **Hub :** le lien « Hub » en haut à gauche revient à l'accueil USTHB Learning Hub (`../index.html`).

### Version imprimable

`guide.html` rassemble tout le cours, réponses visibles, prêt pour Ctrl+P. Pour n'imprimer que certaines pages, ajoutez leurs identifiants après `#`, par exemple `guide.html#qr,examens`.

Les PDF déjà générés sont dans `pdf/` :

- `Guide-revision-complet.pdf`
- `Questions-reponses-et-examens.pdf`
- `Commandes-et-calculs.pdf`

## Étiquettes de source

Chaque bloc porte une étiquette :

- **Officiel :** repris du cahier, avec la page imprimée.
- **Explication pédagogique.**
- **Complément (hors cahier).**
- **Exercice nouveau.**
- **Examen blanc — non officiel.**
- **Sujet réel 2026 — corrigé non officiel** (page « Examen TP 2026 », `js/content/examen-reel.js`).

Les adresses MAC et les sorties de commandes sont illustratives.

## Structure

```
index.html            coquille (barre, menu, zone de contenu)
guide.html            guide imprimable
css/tokens.css        jetons du design system (couleurs, polices, rayons) — partagés avec le hub
css/style.css         composants, mise en page, RTL, impression
js/core.js            moteur : pages, navigation, recherche, Q&R, progression
js/topo.js            topologies SVG cliquables + lecteur d'animations
js/widgets.js         calculatrices IP, simulateur IOS, QCM, générateur de sujets, glossaire
js/content/*.js       contenu (une page ou un groupe de pages par fichier)
img/src/              figures extraites du cahier (nom = page PDF)
pdf/                  PDF de révision générés depuis guide.html
COUVERTURE.md         rapport de couverture
```

## Ajouter un TP (ex. TP7) sans rien dupliquer

1. Créer `js/content/tp7.js`. Dedans :
   - ajouter les questions avec `H.QA.push({ id: "TP7-Q1", tp: 7, page: "…", task: "…", fr, ar, ask: [fr, ar], a: [fr, ar] })` ;
   - définir éventuellement des topologies avec `Topo.def(...)` et `Topo.scen(...)` ;
   - déclarer la page avec `App.page({ id: "tp7", group: "tp", nav, navAr, title, titleAr, body: () => … })`. Utiliser `H.qaById("TP7-Q1")` dans la page et `H.qaIndex(7)` pour l'index.
2. Ajouter `<script src="js/content/tp7.js"></script>` dans `index.html` et `guide.html`, avant `exams.js`.
3. Dans `exams.js`, ajouter `7` à la liste des TP de la page « Questions-réponses » et au filtre `qrfilter`. Ajouter les QCM avec `tp: "tp7"`.

Le menu, la recherche, la pagination et la progression se mettent à jour automatiquement.
