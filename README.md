# Portfolio Factory

Galerie des sites portfolio de l'Eracom : les élèves designers (GR450, GR451…) maquettent un portfolio, les élèves développeurs (ID432…) l'intègrent en WordPress. Ce dépôt affiche tous ces projets, année après année.

Site : https://eracom-id432.github.io/portfolio-factory/

Toutes les données sont dans **un seul fichier** : [`data/projets.json`](data/projets.json). Pour ajouter ou corriger un projet, on modifie ce fichier, rien d'autre.

## Ajouter ton projet

1. **Fork** ce dépôt (bouton *Fork* en haut à droite), ou crée une branche si tu as accès en écriture.
2. Ouvre `data/projets.json` et ajoute ton projet **à la fin du tableau**. Copie ce modèle, mets une virgule après le projet précédent, et remplis :

   ```json
   {
     "id": "dupont-marie",
     "titre": "Portfolio de Marie Dupont",
     "annee": 2027,
     "style": "portfolio",
     "designer": { "nom": "Marie Dupont", "classe": "GR451" },
     "developpeur": { "nom": "Luc Martin", "classe": "ID432" },
     "site": "https://eracom-pedagogique.ch/ID/wp/12/",
     "telechargement": "https://eduvaud-my.sharepoint.com/…",
     "cover": "covers/dupont-marie.webp",
     "description": "Deux ou trois phrases sur le projet : le parti pris graphique, ce qui a été développé."
   }
   ```

3. Ajoute l'image de couverture dans `covers/` avec **le même nom que l'`id`** (ex. `covers/dupont-marie.webp`) : capture de la page d'accueil du site, format 16:10 (ex. 1600 × 1000 px), **moins de 500 Ko**. Le format `.webp` est le plus léger ; `.jpg`, `.png` et `.avif` marchent aussi.
4. Ouvre une **pull request**. Une vérification automatique contrôle le fichier et dit s'il y a une erreur (onglet *Checks*). Un·e enseignant·e relit puis fusionne : le site se met à jour tout seul.

Pour modifier un projet existant (ajouter ta description, ton lien de téléchargement, ton style…), même chemin : change les champs dans `data/projets.json`, puis pull request.

### Les champs

| Champ | Obligatoire | Contenu |
|---|---|---|
| `id` | oui | minuscules, chiffres et tirets, unique, ex. `dupont-marie` (nom puis prénom du ou de la designer). Ne plus le changer une fois publié : il sert à l'adresse de la fiche (`projet.html?id=dupont-marie`) |
| `titre` | oui | nom du projet affiché sur la carte |
| `annee` | oui | année de création, **nombre sans guillemets** : `2027` |
| `style` | oui* | `portfolio`, `galerie`, `presentation` ou `autres` (minuscules, sans accent) |
| `designer` | oui | `nom` (prénom + nom) et `classe` de l'élève qui a fait la maquette |
| `developpeur` | oui | `nom` et `classe` de l'élève qui a développé le site |
| `site` | oui | adresse complète du site en ligne, en `https://` |
| `telechargement` | non | lien OneDrive vers le **zip** du projet. Vide `""` : le bouton est grisé |
| `cover` | non | chemin de l'image, ex. `covers/dupont-marie.webp`. Vide `""` : image « Aperçu à venir » |
| `description` | non | texte libre, affiché sur la fiche du projet. Pour aller à la ligne : `\n` |

\* Pour les projets de la première volée (2026), `style` est encore vide : chaque élève le complète. Un style vide donne un avertissement, pas une erreur.

### Lien OneDrive de téléchargement

Dans OneDrive : clic droit sur le zip → *Partager* → *Tout le monde disposant du lien peut afficher* → *Copier le lien*. Vérifie le lien dans une fenêtre de navigation privée avant de l'ajouter.

### Erreurs JSON fréquentes

- **Virgule** : une virgule entre chaque projet `},{`, mais **pas** après le dernier.
- **Guillemets** : toujours des guillemets droits doubles `"…"`, jamais `'…'` ni `« … »` autour des clés et des valeurs.
- **Guillemet dans un texte** : écris `\"` (ex. `"description": "Le projet \"Atlas\""`).
- **Année** : `2027`, pas `"2027"`.

Pour tester avant d'ouvrir la pull request (si Node est installé) :

```sh
node scripts/validate.mjs
```

## Voir le site en local

Le site lit `data/projets.json` avec `fetch()`, qui ne marche pas en ouvrant `index.html` par double-clic. Lance un petit serveur dans le dossier du dépôt :

```sh
python3 -m http.server 8000
```

puis ouvre http://localhost:8000.

## Fonctionnement

| Fichier / dossier | Rôle |
|---|---|
| `index.html` | galerie : cartes, filtres par style et par année, recherche, tri |
| `projet.html` | fiche d'un projet, `projet.html?id=<id>` |
| `data/projets.json` | les projets (source unique) |
| `covers/` | images de couverture, une par projet |
| `assets/css/style.css` | styles (variables en haut du fichier) |
| `assets/js/data.js` | chargement et nettoyage des données, utilitaires |
| `assets/js/gallery.js` | galerie, filtres, tri |
| `assets/js/project.js` | fiche projet |
| `scripts/validate.mjs` | vérification de `projets.json` (lancée par GitHub Actions) |
| `mentions-legales.html` | mentions légales et confidentialité (**à compléter par l'école**) |

HTML, CSS et JavaScript sans bibliothèque ni étape de build. Aucun cookie, aucun traceur, aucune ressource externe (polices système).

Les filtres sont gardés dans l'adresse, par exemple `#style=galerie&annee=2026`, pour envoyer un lien filtré.

## Mise en ligne (une seule fois)

Dans GitHub : *Settings* → *Pages* → *Build and deployment* → Source : *Deploy from a branch*, branche `main`, dossier `/ (root)`. Le site est ensuite publié à chaque fusion sur `main`.

## À ne jamais mettre dans ce dépôt

Le dépôt est public : pas de mot de passe WordPress, pas de numéro de licence de plugin, pas d'adresse e-mail, pas de lien Figma privé.
