> ⚠️ **Généré par IA — peut être faux, périmé ou incomplet.** Ne pas
> considérer comme source de vérité sans vérification. Toute incohérence
> constatée avec le code réel doit être signalée à Baptiste, jamais corrigée
> silencieusement (voir Règle n°2/n°3 dans [CLAUDE.md](../../.claude/CLAUDE.md)).

# Prep FRM : doc pour agents

Site local de préparation au FRM Part I, pour Baptiste et sa partenaire de
révision. Le `README.md` dit comment s'en servir ; ce fichier dit comment
c'est construit, pourquoi, et où sont les pièges. Le domaine et les PDFs
sont dans `../CLAUDE.md`.

## Ce que fait le site

- **Programme** extrait des PDFs : livres, readings, résumés du study guide,
  learning objectives, chacun avec un lien vers sa page dans le PDF.
- **Suivi** : 5 étapes par reading (cours SchweserNotes lu, questions faites,
  corpus fait, questions associées au corpus, fiche de présentation), chacune
  avec un degré de 1 à 5 ; note de confiance 0–4 par learning objective,
  profil (prénom, nom).
- **Questions** : les 1 293 QCM AnalystPrep, en entraînement (correction
  immédiate) ou en examen (correction à la fin, compte à rebours), examen
  blanc réparti 20/20/30/30, historique des séries consultable. Périmètre :
  tout, un livre, un reading, des readings cochés un à un, ou des entrées du corpus.
  Une question peut être « traitée » (exploitée dans les fiches) : état à
  part des marques, avec son reading pour compter sans charger les questions.
- **Dashboard** : avancement, confiance et réussite, filtrables par livre.
- **Sauvegarde** : tout l'état en un fichier JSON, exporté dans `save/` et
  rechargeable.
- **Fiches (étape 5)** : une fiche Markdown par reading, commune à tous,
  écrite dans `editeur.html` (CodeMirror 6, aperçu en direct, barre
  « Mode maths » en LaTeX, menus « 📚 Corpus » et « 🖼 Images ») ou dans
  Obsidian, affichée sur la page Reading (rendu markdown-it + KaTeX dans le
  navigateur).
- **Portail des fiches** (`fiches.html`, onglet « Fiches ») : les 62
  readings avec étapes, fiches et entrées utilisées ; filtres livre,
  contributeur et type (choix multiples), état de la fiche (dont « écrite,
  ⑤ sous 5 » et « ⑤ notée sans fiche »), recherche de chapitre (un nombre = ce
  chapitre dans chaque livre) et d'entrée ; pastilles ①–⑤ pour trier
  par degré d'étape (plus avancés d'abord, moins avancés, ordre officiel). Lien
  vers `reading.html?id=N#notes-card`.
- **Corpus** (`corpus.html`, `entree.html`) : formules, définitions,
  propriétés, théorèmes, produits financiers, simulations et briques de code écrits par nous. Identifiant
  lisible, titre, type et texte communs, readings saisis à la main (un ou
  plusieurs, un par un ou en lot), tirés des fiches qui l'utilisent et des
  questions qui lui sont liées. Les entrées se
  citent (`[[id]]`) ; les fiches citent ou insèrent (`![[id]]`). Simulations
  et briques ont une section de code Python séparée de leur description.
  Une formule a de même deux champs, Hypothèses et Limites, affichés en blocs sous elle.
  Un produit financier déclare ses variables (nom et note, sans valeur) ; le
  code reçoit un objet à remplir (`from produits import produit`).
  Vues Liste (tri titre / usage / date), Graphe et Stats
  (`corpus-stats.js`), mêmes filtres : type, livre ou « sans reading »,
  contributeur (choix multiples), reading, rattachement, reading direct, entrées liées (sauf
  Stats), recherche.
- **Commun / propre au profil** (choix de Baptiste le 2026-10-07) : fiches,
  entrées du corpus, liens question ↔ entrée, images et boutons de maths
  sont communs (dans `notes/`, partagés par git) ; réponses, séries,
  marques, « traitée », confiance et étapes restent dans la sauvegarde de
  chacun. Qui crée et qui modifie vient de git (voir « Historique »), plus
  du profil.
- **Coffre Obsidian** (choix de Baptiste le 2026-11-19) : `notes/` est un
  coffre Obsidian ; fiches et entrées y sont des `.md` qu'Obsidian lit et
  modifie (liens, graphe, rétroliens), le site gardant ses éditeurs, les
  QCM, le suivi et l'exécution Python.
- **Python** : ▶ Exécuter via le serveur (`/api/run`), sortie,
  erreur et ligne, figures matplotlib ; limite de temps réglable (30 s,
  300 s max) ; une exécution ne change aucune étape. Une brique est un module :
  `from briques.donnees_aleatoires import …`.

## Architecture

- **Pages HTML vides** (`index`, `dashboard`, `quiz`, `question`, `livre`,
  `reading`, `corpus`, `fiches`),
  rendues par des scripts classiques qui remplissent un objet global `FRM`,
  dans l'ordre des balises : `data/curriculum.js` → `store` → `core` →
  `notes/corpus/index.js` (sur toutes les pages : l'étape ④ en dépend) →
  `questions` → `ui` → (`markdown-it`, `katex`, `markdown`) → `save` →
  `profile` → (`quiz-view`, `charts`) → script de la page. `markdown.js`
  (`FRM.renderMarkdown`, `FRM.renderEntryBox`) et `entry-preview.js` sont
  chargés par les pages qui nomment des entrées : Reading, Corpus, Fiches,
  Questions, Question et les deux éditeurs. La page Corpus charge aussi `charts` puis `corpus-stats`
  (infobulles, barres et tableau partagés) ; `corpus-graph.js` (graphe des
  entrées, pages Reading et Corpus) dessine en SVG, disposition par forces
  écrite à la main, par groupes ; `entry-preview.js` (aperçus d'une entrée
  au survol, rendus par `FRM.renderEntryBox`) : tout élément portant
  `data-entry-preview="<id>"` les obtient, bulles du graphe comprises, sans
  rien brancher.
  `corpus-search.js`
  (barre de recherche du corpus : filtres, entrées liées, recherche) sert
  au menu Corpus des éditeurs et au choix des entrées d'une série ; script
  classique, pour que la page Questions marche sans serveur.
  `reading-attach.js` (script classique : sélecteur de readings et appel du
  serveur) sert les pages Corpus et éditeur d'entrée ; la page Reading
  réutilise le menu Corpus des éditeurs.
- **Données générées, jamais éditées à la main** : `data/curriculum.js`
  (`tools/extract_curriculum.py`), `data/questions/rN.js`
  (`tools/extract_questions.py`), `save/exemple-demo.json`
  (`tools/make_demo_save.py`, données fictives).
  Les questions sont mises en page depuis la position des mots dans le PDF
  (PyMuPDF, dépendance de dev), pas par pdftotext : barres de fraction et
  traits de tableau redessinés en `─`, fraction simple en ligne (`1/3`)
  (2026-11-23).
- **État utilisateur** dans `localStorage` : `frm-part1.state.v1` (tout ce
  qui est sauvegardé, format décrit en tête de `store.js`),
  `frm-part1.session.v1` (série en cours, hors sauvegarde),
  `frm-part1.dashboard.v1` (filtres du dashboard).
- **Graphiques** en SVG/HTML écrits à la main (`charts.js`), sans
  bibliothèque.
- **Serveur local** (`server.py` + `backend/`), calqué en plus léger sur
  WorldTradeFinance4 : `errors.py` (hiérarchie `AppError`, sans HTTP),
  services `notes.py`, `corpus.py` (un verrou chacun, jamais imbriqués ;
  écritures atomiques via `files.py`), `frontmatter.py` (en-tête YAML et
  sections), `history.py` (historique git) et `simulations.py`
  (sous-processus, au plus 2 en parallèle), `images.py`, `math_tools.py`
  (boutons de maths ajoutés, `notes/_outils-maths.json`), puis
  `http/` : `guard.py` (seul le site servi passe), `payload.py`
  (validation), `routes.py` (une fonction par route), `context.py`,
  `presenter.py` (enveloppe `{data, links}`), `problem.py` (RFC 9457,
  table unique résolue par MRO), `handler.py` (seul point de conversion
  exception → réponse). Tests dans `tests/` (`uv run pytest`).
- **Éditeurs** : `editeur.html` (fiche) et `entree.html` (entrée du
  corpus) chargent les scripts classiques puis un module ES
  (`assets/js/pages/editeur.js`, `entree.js`, et `assets/js/editor/` :
  `setup.js` commun, `markdown-language.js`, `toolbar.js`,
  `corpus-picker.js`, `api.js`), donc uniquement via le serveur. L'aperçu
  est rendu dans le navigateur, sans appel au serveur. CodeMirror (avec
  `@codemirror/lang-markdown`) est regroupé dans
  `assets/vendor/codemirror/` par `tools/vendor_codemirror/` ;
  markdown-it et KaTeX (polices comprises) sont copiés dans
  `assets/vendor/markdown-it/` et `assets/vendor/katex/` par
  `tools/vendor_markdown/`.
- **Fiches** : `notes/fiches/r<N>.md`, en-tête YAML `reading` et `titre`.
  `notes/index.js` (généré) donne chaque fiche (source, historique) aux
  pages ouvertes en `file://`.
- **Corpus** : `notes/corpus/<id>.md`. En-tête YAML : `type`, `titre`,
  `readings` (saisis à la main), `questions` (`[{id, reading}]`),
  `variables` (produit financier, `[{nom, note}]`). Corps : le texte, puis
  `## Hypothèses` et `## Limites` (formule) ou `## Code` (un bloc
  ```` ```python ````, simulation et brique). Ces sections ne sont
  reconnues qu'en fin de fichier et pour les types qui les portent : ailleurs,
  un tel titre reste du texte. `notes/corpus/index.js` (généré, pour
  `file://`) porte les textes et `citedBy`, `usedBy`, `directReadings`,
  `noteReadings`, `questionReadings`.
- **Manifestes régénérés à la demande** : le serveur réécrit
  `notes/index.js` ou `notes/corpus/index.js` chaque fois qu'une page le
  charge (`handler.py`), en plus d'après chaque écriture et au démarrage :
  Obsidian ou un commit ont pu changer les fichiers.
- **Historique** (`backend/history.py`) : un seul `git log` sur `notes/`
  par manifeste ; un commit = une « séance » de l'ancien journal (même
  forme : auteur, nom, initiales, début, fin, `creation` sur le premier),
  pour que les pages gardent leurs filtres « Contributeur ». Les anciens
  chemins (`corpus/<id>/…`, `r<N>/…`) comptent pour le même texte. `git
  status` signale ce qui est modifié et pas commité (`modified`). Sans git,
  historique vide.
- **Coffre Obsidian** : `notes/.obsidian/app.json` (liens `[[ ]]`,
  pièces jointes dans `images/`) est versionné ; `notes/.gitignore`
  exclut `workspace*.json`, le cache et `.trash/`.

## Décisions et raisons

- **Exécution Python par le serveur local** (sous-processus `-I`, dossier
  temporaire, `main.py` + paquet `briques/` + `_runner.py`), choisie le
  2026-10-01. Tout le front passe par `assets/js/runner.js` (`execute`) :
  une exécution dans le navigateur (Pyodide) pourrait s'y substituer
  sans toucher aux pages.
- **Une erreur du code exécuté est un résultat** : 200 avec `ok: false`
  et `error` (type, message, ligne). Seul l'échec de lancement est une
  erreur d'API (500 `RUNNER_ERROR`).
- **Une brique a un seul code**, commun : la réponse d'une exécution
  liste les briques importées.
- **Garde des requêtes** (`guard.py`, relue par WTF4) : `Host` local pour
  tout (API et fichiers), `Origin` local s'il est présent, JSON exigé pour
  les écritures et `/api/run` (vérifié après le routage : une route
  inconnue reste un 404). L'enfant reçoit un environnement minimal ; au
  dépassement de temps, l'arbre de processus est tué (`taskkill /T`).
  Ce n'est pas un bac à sable : le code a les droits de l'utilisateur.
- **Pas de profil Claude** (décision de Baptiste le 2026-10-06). Les briques
  de départ et deux formules (loi normale, loi de Student), d'abord signées
  « Claude » (CL), sont passées au nom de Baptiste (BD). Ce que Claude écrit
  dans le corpus n'est plus signé Claude.

- **Ouvrable en double-clic (`file://`).** Le navigateur y bloque les
  modules ES et `fetch()` : scripts classiques, données en `.js`, fichiers
  chargés à la demande par injection de `<script>`.
- **Contenu de programme = PDFs, cité.** Exigence de Baptiste. Nos propres
  contenus sont séparés (`notes/` : fiches et corpus). Rédiger un cours à
  partir de rien a été proposé le 2026-10-01 et n'est pas tranché : ne pas
  le faire sans accord.
- **Ordre officiel des livres**, choix de Baptiste.
- **Couleurs des graphiques** validées avec le validateur du skill dataviz
  sur les surfaces du site (`#ffffff`, `#1b2238`), voir l'en-tête de
  `style.css`.
- **Couleurs des types d'entrée** validées de la même façon le
  2026-10-01 : emplacements 1, 2, 3, 7 et 5 de la palette de référence, puis
  le jaune foncé des briques ; le vert `#008300` des produits financiers
  (2026-10-08) ne passe le validateur qu'entre théorème et simulation,
  pastille à côté d'un texte encre (jamais du texte coloré). Une seule
  source : `--etype-*` dans `style.css` (les liens `[[id]]` du site en
  prennent la couleur ; Obsidian garde les siennes).
- **Couleurs des genres d'usage (stats du corpus)** validées le 2026-10-07 :
  une rampe ardoise à 4 crans (`--use-1` à `--use-4`, script dataviz en
  `--ordinal`, surfaces `#ffffff` et `#1b2238`), pour ne jamais se confondre
  avec une couleur de type. Les briques gardent la couleur de leur type
  (hachurée quand elles passent par une autre brique).
- **Profil = simple repère**, pas de comptes. Pour regarder la sauvegarde
  de quelqu'un d'autre : fenêtre de navigation privée.
- **Sauvegarde restée en version 1** malgré les champs ajoutés (profil,
  réponses, marques, séries, questions traitées, questions d'un examen) : les champs absents sont tolérés au
  chargement, un fichier sans profil garde le profil courant.
- **Un examen garde toutes ses questions** (demande de Baptiste le
  2026-11-23) : `sessions[].questions` (`[{q, reading}]`, dans l'ordre, sans
  réponse comprises). « Revoir » les remet à leur place et « Refaire les
  erreurs » les reprend. Les séries plus anciennes n'ont que leurs réponses.
- **Jamais publié en ligne** (droits AnalystPrep), à l'exception du dépôt
  GitHub privé (décision de Baptiste le 2026-10-02, « pour l'instant »).
- **Projet uv indépendant** (`prep-frm`), convention fixée le 2026-10-01,
  voir la Règle n°6 de `.claude/CLAUDE.md`.
- **Serveur local depuis le 2026-10-01** (`Lancer Prep FRM.bat`,
  127.0.0.1:8765) pour les éditeurs et les simulations. La lecture reste
  possible en double-clic, éditer non (sauf dans Obsidian).
- **Conventions d'erreurs et d'API reprises de WorldTradeFinance4** à la
  demande de Baptiste (relu par une session WTF4 le 2026-10-01).
- **Markdown et Obsidian à la place de Typst** (choix de Baptiste le
  2026-11-19) : Obsidian fait déjà ce que le corpus réimplémentait (liens,
  graphe, rétroliens, aperçu) ; KaTeX rend les formules aussi bien. Fiches
  et corpus migrés le 2026-11-19 (1 fiche, 70 entrées ; formules traduites
  à la main). Typst n'était meilleur que pour la mise en page imprimable,
  abandonnée.
- **Le site ne touche qu'aux clés YAML qu'il connaît** (choix de Baptiste
  le 2026-11-19) : `frontmatter.py` (ruamel.yaml en aller-retour) garde
  les autres clés, leur ordre, leurs commentaires et leurs guillemets ;
  sans changement, l'en-tête n'est pas réécrit. Listes écrites comme
  Obsidian (`  - …`), `readings` en ligne.
- **Le front construit les URL `/api/notes/<reading>`,
  `/api/corpus`, `/api/corpus/<id>`, `/api/corpus/<id>/texte`,
  `/api/corpus/<id>/questions/<q>`, `/api/corpus/readings`, `/api/images` et `/api/math-tools`** (le
  reste vient des `links`) : si une route change, changer aussi
  `assets/js/editor/api.js`. Les écritures ne portent plus de profil.
- **Fiches et entrées communes, historique par git** : un texte par fiche
  et par entrée, que chacun modifie (choix de Baptiste le 2026-10-07).
  Qui a créé et modifié quoi venait d'un journal par profil
  (`journal.jsonl`) ; remplacé par git le 2026-11-19 (choix de Baptiste) :
  une modification faite dans Obsidian n'y serait jamais entrée. Les 144
  lignes de journal étaient toutes de Baptiste (BD). Affiché sur chaque
  fiche et entrée (« Créée par … · modifiée par … », « modifiée depuis le
  dernier commit ») et en initiales (le créateur d'abord) ; filtres
  « Contributeur ». Initiales = premières lettres du premier et du dernier
  mot du nom git.
- **Plus de compilation, donc plus de texte invalide** : un Markdown
  s'affiche toujours. Ont disparu avec Typst : `valide/`, `valid`, le
  rapport `rebuild`, la recompilation des dépendants, l'interdiction
  d'insérer dans une entrée (`CORPUS_IMPORT_FORBIDDEN`) et le 422
  `TYPST_COMPILE_ERROR`. Une boucle d'insertions est coupée au rendu
  (`markdown.js` : une entrée insérée n'en insère pas d'autre).
  Rétroliens trouvés par regex : affichage seulement.
- **Entrées enregistrées à la demande** (bouton, Ctrl+S, alerte avant de
  quitter), pas pendant la frappe comme les fiches : un texte enregistré
  remplace celui de tous (choisi le 2026-10-01).
- **Identifiant d'entrée fixé à la création** (proposé depuis le titre) ;
  c'est le nom du fichier (`corpus/<id>.md`), donc `[[id]]` marche aussi
  dans Obsidian. Titre, type et texte modifiables par tous.
- **Readings d'une entrée = ceux saisis à la main, ceux des fiches qui la
  citent ou l'insèrent, et ceux des questions qui lui sont liées.** Fiches
  (choix de Baptiste le 2026-10-01) et questions (2026-10-07) rattachaient
  seules ; la saisie à la main a été ajoutée le 2026-11-19, le corpus devant
  compter beaucoup d'entrées à rattacher. Les trois origines restent
  distinctes (`directReadings`, `noteReadings`, `questionReadings`) ;
  `readings` est leur union, celle que compte
  « Non rattachées ». Une citation par une autre entrée ne rattache pas.
  Les 32 entrées déjà rattachées par une fiche ou une question ont reçu leurs
  readings à la main le 2026-11-19 (migration ponctuelle).
- **Reading direct = axe indépendant de « Rattachement »** (choix de Baptiste
  le 2026-11-19) : filtre Tout / Avec / Sans, même portée que « Rattachement »
  (reading choisi, sinon livres choisis, sinon tout). « Sans reading direct »
  liste les entrées sans reading saisi quelles que soient leurs fiches et
  leurs questions. « Sans reading » (livre) reste : aucun reading, d'où qu'il vienne.
- **Rattacher à plusieurs endroits** : page Corpus (cases à cocher, barre
  d'action, maj + clic), page d'une entrée, page Reading (menu Corpus : « Rattacher
  ici »), éditeur d'entrée (pastilles + sélecteur ; reading de l'URL présélectionné
  en création). Écriture en lot sous un seul verrou, tout ou rien.
  Le service des fiches prévient le corpus après chaque enregistrement,
  même raté (`NotesService.on_saved`, câblé dans `server.py`) : relu par
  la session WTF4 le 2026-10-01.
- **Filtres du corpus** (choix de Baptiste le 2026-10-07) : page Corpus,
  barre `corpus-search.js` (menu Corpus, choix des entrées d'une série),
  portail Fiches pour livre, contributeur et type :
  - type, livre et contributeur à choix multiples (`FRM.toggleChoice` : `null`
    = tout ; un clic quand tout est choisi ne garde que ce bouton, retirer
    le dernier revient à tout). Rattachement et état d'une fiche restent
    à choix unique ;
  - la liste des readings ne propose que ceux des livres choisis ; un
    reading hors de ces livres revient à « Tous les readings » ;
  - « Rattachement » : six options, comptées avec les autres filtres
    (`FRM.attachmentCounts`), dans le reading choisi, sinon les livres
    choisis, sinon tout (`FRM.attachmentScope`). « Fiche ou questions » et
    « Ni fiche ni question » sont grisés quand un reading ou un livre est
    choisi, et absents de la carte d'un reading : ils y vaudraient « Tout »
    et « rien » ;
  - « Entrées liées » : 0 (défaut), N liens de distance ou Max (toute la
    chaîne), citations et imports dans les deux sens (`FRM.linkedTo`, qui
    les recalcule depuis `cites` et `imports` : les entrées de l'API n'ont
    pas `citedBy`). Les ajoutées sont grisées et respectent type et
    contributeur. Un seul réglage pour la liste et le graphe, pas pour les Stats.
- **Le menu « Formules FRM » a été remplacé par le corpus** le 2026-10-01 :
  ses 6 formules sont des entrées créées par BD, sans reading tant
  qu'aucune fiche ni question ne les rattache.
- **Hypothèses et limites : formules seulement, dans l'encadré partout.**
  Choix de Baptiste le 2026-10-02. Deux sections `## Hypothèses` et
  `## Limites` en fin de fichier, deux champs sous le texte dans
  `entree.html`, rendues par `FRM.renderEntryBox` sur la page du corpus et
  dans les fiches qui insèrent l'entrée. Un champ vide retire sa section, un
  champ non envoyé n'est pas touché. Elles comptent comme le texte pour les
  citations.
- **Produits financiers : des variables déclarées, remplies dans le code**
  (choix de Baptiste le 2026-10-08). Ni valeurs ni unités sur la page, ni
  familles imposées, ni scénario de marché : courbes et valeurs se font en
  code. Clé YAML `variables` : `[{nom, note}]`, nom = identifiant Python, 60 au
  plus. Éditeur : tableau dans la carte du haut, avec l'exemple de code ;
  l'aperçu ignore les noms invalides. Encadré : les noms, et un tableau
  quand une note est écrite. Chaque exécution reçoit `produits.py` :
  `produit("id")` rend un objet neuf, variables à `None`, `a_remplir()`,
  `notes()` ; affecter un nom non déclaré lève une erreur (fautes de frappe).
- **Images : dossier commun `notes/images/`, jamais remplacées.** Choix de
  Baptiste le 2026-10-02 (« ça force à bien nommer »). Citées par leur nom de
  fichier, `![[courbe.png|500]]` (largeur en pixels), comme dans Obsidian ;
  le site les cherche dans `notes/images/`. Une image n'est jamais prise pour
  une entrée : les identifiants n'ont pas de point.
  Compressées dans le navigateur (1600 px, PNG ou JPEG), envoyées en base64
  dans du JSON (la garde n'est pas touchée) ; requêtes portées à 6 Mo.
- **Supprimer une entrée retire ses références** (choix de Baptiste le
  2026-10-06) : `[[id]]` devient le titre échappé (ou le texte affiché de
  `[[id|…]]`), `![[id]]` disparaît, avec sa ligne s'il est seul
  (`strip_references`). Fiches puis entrées réécrites avant l'effacement du
  fichier. Une brique importée est refusée (409 `BRICK_IN_USE`). Le
  gestionnaire lit le corps des DELETE (JSON exigé).
- **Questions liées au corpus, dans l'en-tête de l'entrée** (choix de Baptiste le
  2026-10-06) : partagées, écrites par PUT/DELETE
  `/api/corpus/<id>/questions/<q>`, lues par le manifeste. Distinctes de
  « Traitée ». Elles donnent leur reading à l'entrée. La page Questions
  importe le menu Corpus des éditeurs (modules ES) à la demande, serveur seul.
  Séries : portée « entries », « Au moins une » (union) ou « Toutes » (croisement) ;
  entrées choisies par la barre `corpus-search.js`, affichées en blocs qui
  portent les champs cachés du formulaire (une entrée filtrée reste choisie).
  Portée « readings » (demande de Baptiste le 2026-11-22) : readings cochés par
  livre (case de livre à trois états), dans l'ordre officiel ; adresse
  `quiz.html?readings=1,3,12`. La répartition selon les poids reste réservée à « tout ».
- **« À surveiller » des stats du corpus** (choix de Baptiste le 2026-10-07) :
  ce qui flotte, pas l'absence de reading. Isolées : aucun lien avec une
  autre entrée. Non rattachées : groupes (liens de proche en proche) dont
  aucune entrée n'a de reading (ni fiche ni question liée). Liens =
  citations + imports, dans les deux sens, calculés sur tout le corpus
  (pas sur le filtre).
- **Voir une question n'ouvre pas de série** (choix de Baptiste le 2026-10-07) :
  tous les liens mènent à `question.html` (essai libre non enregistré) ; seul
  « S'entraîner » / « refaire » lance une série. Le catalogue
  (`question-catalogue.js`) ne montre que des chiffres par question : les
  totaux sont au dashboard.
- **Graphe du corpus** (choix de Baptiste le 2026-10-07) : sur la page d'un
  reading et en vue de la page Corpus ; entrées liées en pâle (réglage
  « Entrées liées ») ; imports en pointillés ; un clic sur une bulle la
  sélectionne, un clic à côté la relâche. Navigation comme une carte (choix
  de Baptiste le 2026-10-07) : glisser le fond déplace la vue, la molette
  ou un double-clic dans le vide zoome autour du pointeur (15 % à 300 %),
  boutons ＋ － « Tout voir » « 1:1 » ; la vue est le `viewBox` du SVG,
  le cadre ne défile jamais. Flèches « cite » / « citée par » en `--use-1` /
  `--use-3` : le vert, essayé, échoue au validateur contre l'aqua du type
  Propriété (ΔE 11,9 < 15).
- **Aperçu d'une entrée au survol** (`entry-preview.js`, choix de Baptiste
  le 2026-10-07) : bulles du graphe, noms des Stats, puis partout où une
  entrée est nommée (choix de Baptiste le 2026-11-29). Toute l'entrée dans
  une zone qui défile : encadré, code, « Cite », « Citée par » (recalculés
  depuis `cites`), briques, fiches, questions ; initiales des contributeurs
  et bouton « Ouvrir l'entrée ». Les cartes s'empilent (choix de Baptiste le
  2026-11-29) : survoler une entrée nommée dans une carte en ouvre une autre
  par-dessus, et toutes restent tant que la souris est dans une carte. Vient
  après 0,6 s ; sortie des cartes, tout part après 0,15 s (le temps d'en
  atteindre une) ; revenir sur l'élément d'origine garde la première ; Échap
  ferme celle du dessus. Posées sur `body` au-dessus des menus, au-dessus de
  l'élément sans le couvrir (en dessous s'il y a plus de place). La hauteur
  de la zone est fixée à l'ouverture : une image chargée en retard ne
  déplace rien. La molette dans une carte ne fait jamais défiler la page ;
  hors des cartes, molette, appui, défilement ou frappe les ferment.
- **En-tête du site qui se cache au défilement** (choix de Baptiste le
  2026-10-07) : collé en haut (`position: sticky`), il glisse hors de
  l'écran quand on descend et revient dès qu'on remonte (`ui.js`,
  mouvements de moins de 8 px ignorés ; toujours là en haut de page ou
  atteint au clavier). Sous les infobulles, menus et messages (z-index
  30 à 40), au-dessus du contenu ; l'aperçu au survol se place sous lui.
- **Boutons de maths ajoutés depuis les éditeurs, partagés** (choix de
  Baptiste le 2026-10-07) : `notes/_outils-maths.json` (`{label, latex,
  select}`), sans notion d'auteur, tout le monde ajoute et retire. Les
  boutons de base restent dans `toolbar.js` ; `Var` et `Cov` y insèrent
  `\operatorname{…}`.
- **Cinq étapes à degrés** (choix de Baptiste le 2026-11-29) : la simulation
  fait partie du corpus. ①, ③, ⑤ se notent à la main et sont seules
  sauvegardées (`progress`) ; ② (questions tentées, profil) et ④ (questions
  liées à une entrée, commun) se calculent (`FRM.stepState`). 5 seulement si
  tout y est. Anciennes coches : « objectives » devient ① à 5, « sheet » ⑤ à 5,
  « questions » et « simulation » sont ignorées. Couleurs : rampe orange
  `--step-1` à `--step-5`, validée avec `--ordinal`.

## Pièges rencontrés

**Deux fenêtres normales partagent le même stockage.** Charger une
sauvegarde dans l'une resynchronise l'autre (événement `storage`) ; pour
comparer deux sauvegardes, ouvrir la seconde en navigation privée (constaté
le 2026-09-30).

**La rampe bleue du mode sombre ratait le contraste.** La surface sombre du
site (`#1b2238`) est plus claire que celle prévue par le skill dataviz ; la
rampe a été décalée d'un cran (constaté le 2026-09-30).

**Chrome headless lancé depuis Git Bash ne produit pas de capture.**
`--screenshot` n'écrit rien (chemins réécrits par Git Bash) : lancer Chrome
depuis PowerShell. Un téléchargement bloque aussi Chrome headless :
intercepter le clic dans les tests (constaté le 2026-09-30).

**La progression change d'un mode d'ouverture à l'autre.** Le
`localStorage` est propre à chaque origine : `file://` et
`http://127.0.0.1:8765` (ou un autre port) ne partagent rien ; passer
par une sauvegarde JSON (constaté le 2026-10-01).

**Un chemin avec espace casse la sortie d'esbuild.** `new URL(…).pathname`
garde `Prep%20FRM` : le premier regroupement de CodeMirror a été écrit
dans un dossier `Concours/FRM/Prep%20FRM/` ; utiliser `fileURLToPath`
(constaté le 2026-10-01).

**Une méthode HTTP non prévue renvoyait la page HTML 501 de Python.**
`SimpleHTTPRequestHandler` ne gère que GET et HEAD : DELETE et PATCH
passent désormais par l'API pour répondre en problem details (trouvé par
les tests le 2026-10-01).

**`--virtual-time-budget` fausse les tests de l'éditeur.** Chrome
headless accélère les minuteries mais pas le réseau : les délais
d'attente expirent avant les réponses du serveur. Piloter Chrome en
temps réel par le protocole DevTools (constaté le 2026-10-01).

**`"%~dp0"` casse les arguments d'un `.bat`.** `%~dp0` se termine par
`\`, qui échappe le guillemet fermant : `uv run --project "%~dp0" …`
recevait des arguments mélangés et ne trouvait pas `server.py`. Le
lanceur fait d'abord `cd /d "%~dp0"`, puis `uv run python server.py`
(constaté le 2026-10-01).

**CodeMirror lit la saisie de façon asynchrone.** Dans un test CDP,
`execCommand("insertText")` suivi aussitôt d'un clic ailleurs laisse le
curseur de CodeMirror à son ancienne place : attendre ~300 ms avant de
cliquer (constaté le 2026-10-01).

**La première palette des types échouait au validateur.** Formule
`#2a78d6` et Définition `#1c5cab` étaient indiscernables (ΔE 9,8 en
vision normale) et Propriété `#3f7a5c` trop grise ; remplacée par une
palette validée (constaté le 2026-10-01).

**Un lien `#notes-card` ne descendait pas jusqu'à la fiche.** La page
Reading est construite par script, après que le navigateur a cherché
l'ancre : `reading.js` fait défiler lui-même une fois les fiches
affichées (constaté le 2026-10-01).

**Vérifier le type de contenu avant le routage masquait les 404.** Un
DELETE sur une route inconnue répondait 415 ; le contrôle JSON passe
désormais après `resolve` (trouvé par les tests le 2026-10-01).

**Tuer le processus Python laissait vivre ses enfants.** Sous Windows,
`subprocess.run(timeout=…)` ne tue que le premier processus ; un
`Popen` lancé par la simulation continuait. Groupe de processus +
`taskkill /T /F` (trouvé par la revue WTF4, testé le 2026-10-01).

**Les attributs `data-*` d'un menu entraient en collision avec ceux de la page.**
Les pages cherchent `document.querySelector("[data-preview]")` ; le menu Images,
placé avant dans la page, en avait un : l'aperçu de la fiche s'y écrivait, caché.
Les attributs des menus sont préfixés (`data-img-…`) (trouvé en test le 2026-10-02).

**Une écriture échouait par moments avec « [Errno 22] Invalid argument ».**
Sous Windows, un fichier qu'un autre programme garde mappé en mémoire (git,
lancé par l'éditeur après chaque changement) ne peut pas être réécrit à cet
instant. Toutes les écritures et suppressions du projet passent par
`backend/files.py` (écriture atomique, réessais pendant ~3 s) (constaté et
reproduit le 2026-10-07).

**Les minuteries de l'aperçu au survol se gênaient.** `pointermove` arrive
en continu : relancer le délai à chaque mouvement ne montrait l'aperçu
que souris immobile, et fermer l'ancien aperçu annulait l'ouverture du
suivant. `entry-preview.js` garde l'élément en attente et sépare fermeture
et attente (constaté en test le 2026-10-07).

**Le menu Corpus d'une page échoue sans `corpus-search.js`.** `corpusPicker`
appelle `FRM.corpusSearch` : une page qui l'importe doit charger ce script
(`reading.html` ne le faisait pas ; erreur avalée par le message « Menu du
corpus indisponible », trouvée en test le 2026-11-19).

**Les liens `[[ ]]` d'une fiche s'affichaient en rouge, « entrée inconnue ».**
La page Reading rendait la fiche dès `notes/index.js` chargé, avant
`notes/corpus/index.js` : le rendu ne trouvait aucune entrée. Elle attend
désormais les deux manifestes (trouvé en test le 2026-11-19).

**ruamel.yaml réécrivait les listes d'Obsidian autrement.** Réglé par
défaut, il écrit `- revoir` sous `tags:` là où Obsidian écrit `  - revoir`
(deux espaces) : chaque enregistrement du site aurait changé des lignes
qu'il ne touchait pas. `indent(mapping=2, sequence=4, offset=2)`
(constaté le 2026-11-19).

**git n'aide pas à suivre un fichier migré de Typst à Markdown.** Le
contenu change trop pour que git reconnaisse un renommage
(`corpus/<id>/texte.typ` → `corpus/<id>.md`) : `history.py` relit donc
aussi les anciens chemins pour garder le créateur d'origine (constaté le
2026-11-19).

**Un seul en-tête YAML cassé bloquait tout le corpus.** Un titre contenant
« : » sans guillemets, écrit à la main, faisait répondre 500 à la page de
chaque entrée : les parcours de tout le corpus (`importers`,
`brick_sources`, `products`, suppression) s'arrêtaient au premier fichier
illisible. Ils passent désormais par `_readable`, qui l'écarte et
l'écrit dans le journal du serveur ; la protection d'une brique importée
lit alors le texte brut. Après une écriture à la main, ouvrir l'entrée
(constaté le 2026-11-29).

## Ce qui n'est pas en place

- **Bac à sable.** Le code exécuté peut lire les fichiers et accéder au
  réseau comme l'utilisateur ; acceptable tant que seuls les auteurs du
  corpus écrivent du code, à revoir pour un produit multi-utilisateur.
- **Exécution sans serveur.** Pas de Pyodide : en double-clic, le bouton
  est remplacé par l'invitation à lancer le `.bat`.
- **Renommage d'une entrée depuis le site.** L'identifiant est fixé à la
  création. Renommer le fichier dans Obsidian met à jour les `[[liens]]`,
  mais pas le module d'une brique (`briques.x`) ni les imports qui le citent.
- **Fiche ouverte pendant une suppression.** Sa sauvegarde automatique (ou
  Obsidian) remet la référence retirée, qui s'affiche alors en lien rouge.
- **Coloration du code Python.** L'éditeur de code n'a pas de mode
  Python (absent du CodeMirror regroupé).
- **Tests du front.** Seul le serveur a des tests automatisés ; les pages
  et les éditeurs ont été vérifiés à la main (Node, Chrome headless
  piloté par le protocole DevTools, scripts hors dépôt).
- **Autocomplétion LaTeX** (`sig` → `\sigma`). Pas faite : la barre
  « Mode maths » couvre le besoin pour l'instant.
- **Exposants des questions.** Un exposant reste sur la ligne du dessus
  (le « 3 » de (7/10)³) ; les tableaux bordés ont un trait entre chaque ligne.
- **PDF imprimable des fiches.** Perdu avec Typst le 2026-11-19 ; Obsidian
  sait exporter une note en PDF.
- **Rendu identique à Obsidian.** Le site reconnaît `[[ ]]`, `![[ ]]`, les
  callouts, `%% %%` et les maths ; pas les blocs Dataview, les embeds de
  titre (`![[id#section]]`) ni les tags cliquables.
- **Historique de ce qui n'est pas commité.** Une modification n'a d'auteur
  qu'une fois commitée ; avant, seule la mention « modifiée depuis le
  dernier commit » apparaît. Deux personnes sur une même machine sont
  attribuées au compte git de la machine.
- **Hypothèses et limites hors formules.** Propriété et théorème n'en ont pas
  (écarté par Baptiste le 2026-10-02).
- **Repérage des formules sans hypothèses ni limites.** Aucun indicateur ni
  statistique dans le corpus : seul le rendu montre l'absence.
- **Suppression ou renommage d'une image.** Aucune route : à la main dans
  `notes/images/` (Obsidian met à jour les `![[…]]` s'il fait le
  renommage).
- **Suivi des usages d'une image.** Rien n'indique quelles fiches l'utilisent.
- **Aperçu qui évite les bulles voisines.** Large de 500 px, il peut
  couvrir une bulle ; il reste ouvert tant que la souris est dessus (pour
  atteindre son bouton) : en sortir le ferme en 0,15 s.
- **Deux personnes (ou le site et Obsidian) sur le même texte en même
  temps.** Le dernier enregistrement l'emporte, sans alerte (accepté par
  Baptiste le 2026-11-19) ; sur deux machines, git signale un conflit sur le
  fichier. Récupérer les changements de l'autre avant d'écrire.
- **Pincement tactile dans le graphe.** Un doigt déplace la vue ; le zoom
  passe par la molette ou les boutons.
- **Bouton « Valoriser » sur un produit.** La valorisation s'écrit dans
  une simulation ou une brique qui reçoit `produit("id")` rempli.
- **Rattachement depuis le graphe, l'aperçu au survol ou le portail Fiches.**
  Seuls la page Corpus, la page d'une entrée, la page Reading et l'éditeur le proposent.
- **Rattachement en lot depuis la page Reading.** Le menu y agit entrée par entrée.
- **Vue d'ensemble des interactions.** L'historique n'est affiché que
  fiche par fiche et entrée par entrée (choix de Baptiste le 2026-10-07 :
  la vue d'ensemble viendra plus tard).
