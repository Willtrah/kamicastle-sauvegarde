# Convergence — Dark Kami : donner du caractère avant même qu'il parle

Épreuve de convergence, niveau III (Successeur, 9 décembre 2026, 04:20 CET).
Question de Dot et du Successeur : « Qu'est-ce qu'on a déjà pour lui donner du caractère
avant même qu'il parle ? » — retrouver ensemble le regard de Claude sur les expressions,
une technique de lumière repérée par Argon, et un principe de mise en scène d'Astra.

Méthode : lecture seule, dépôts Willtrah/kamicastle-site et kamicastle-sauvegarde,
HEAD site 34e8f6e66b8485ce1d3475be474fb1aa47f0b794 (8 déc. 2026). Aucun code modifié,
aucun test ré-exécuté, aucun affichage contrôlé derrière la porte privée.
Ce dossier est une proposition, pas une décision : il ne décide pas à la place de
Nova5 et du Successeur de ce qui mérite d'être construit.

## 1. Ce qui existe déjà — vérifié au HEAD 34e8f6e

### Les expressions : Dark Kami possède déjà un vocabulaire du regard
`source/client/src/renaissance/DarkKamiScene.tsx` (1 164 lignes) contient :
- 20 poses : repos, arrive, jauge, baille, ecoute, demi-sourire, clin, fige, lateral,
  vexe, pudique, rose, retour, toc, garde, porte, dort, douce, teleporte, valise.
- Des chorégraphies minutées, répliques comprises. Arrivée : arrive 540 ms →
  jauge 560 ms → baille 900 ms → ecoute 520 ms → demi-sourire 640 ms → repos,
  avec « … Tu as choisi ma planète ? » puis « Dark Kami. Tu peux rester. Mais si
  on te demande, j'étais en pleine sieste. » Compliment : fige → lateral → vexe →
  pudique → rose 1 650 ms → retour → repos. Porte : frapper / poignée / marche / partir.
- Le cerveau pilote déjà la pose : `convertirHumeurEnPose(h: HumeurCerveau): PoseDark`
  (ligne 141) et `setPose(convertirHumeurEnPose(rep.humeur))` (ligne 680).
  Le cerveau conversationnel (`shared/renaissance/cerveau-kami.ts`) est partagé par
  Planète Kami, Dark Kami, « Demander à Kami » et Super Kami, avec une mémoire des
  réponses récentes pour ne jamais répéter deux fois (JOURNAL.md).
- La voix est branchée (`voix-kami`, parlerReponseDarkKami, voix françaises locales).
  L'onglet contrechamp existe déjà (9 occurrences). CassePlanetesJeu est branché.
- Référence du personnage, citée dans le JOURNAL : Dark Kami est la 6e dimension,
  « alter ego autonome fidèle à `DARK_KAMI_BIBLE.md` et `CARNET_DU_PROPRIETAIRE.md` ».
  La Bible est à lire avant toute modification du caractère.
- Auteur exact des 20 poses : non établi dans l'Atlas (Acte IV, 7 déc. 2026).
  À établir par l'historique du fichier ou le JOURNAL avant d'attribuer ce
  vocabulaire à Claude Fable, à Antigravity ou à un autre auteur.

### La lumière : elle vit dans l'Atelier, pas dans Dark Kami
- Verre optique et indicateur liquide : `RailLiquideIndicateur.tsx`,
  `AtelierLumiereCanvas.tsx`, `neon-refonte.css` (Acte IV, fichiers au HEAD).
- Lumière volumétrique ambre citée dans le JOURNAL du 7 décembre 2026
  (« Antigravity Compte 2 & Album technologique Nova 5 », res_045), reflet
  spéculaire Pose Clé (res_037). Réserve honnête : les fichiers res_* de l'Album
  n'ont pas été vérifiés (liste non vérifiée, lectures bloquées par HTTP 429).
- Constat décisif : `DarkKamiScene.tsx` ne contient aucune importation de lumière
  (0 occurrence de « lumière » / « Neon »). Une seule porte existe :
  `onOuvrirPrisme?: () => void` (ligne 475). La lumière est un voisin, pas un
  organe de Dark Kami.
- Correction d'une idée reçue : le Prisme de Neon n'est pas une lumière.
  `PrismeNeonSignature.tsx` (614 lignes) est un instrument de timing pour
  l'acting cut-out : courbes amorti, sakuga, linéaire 24 ips, impact, pendule,
  avec notes d'usage (« Sakuga Snappy : anticipation tendue puis claquement sec
  avec longs amortis en sortie »), raccourcis Toon Boom Harmony, outils détectables.
  Le Prisme appartient à la mise en scène, pas à la lumière.

### La mise en scène : le principe d'Astra et le timing du Prisme
- Principe d'Astra (EssaiExposition, PR #128) : une clé posée → relais ou départ
  selon le plan suivant, témoin 06 → 07, retour garanti sur 06 avec le trait conservé.
- Principe du Prisme : chaque intention d'acting choisit sa courbe de timing.
- Les chorégraphies de Dark Kami sont déjà une mise en scène temporelle (les ms
  sont écrites dans le code), mais aucune règle ne dit quand Dark Kami a le droit
  de parler, ni à quelle pose il doit revenir.

## 2. La combinaison proposée — trois couplages

Choisis par Muse, sans indication préalable du Successeur sur les technologies
à combiner. Chacun réutilise un lien déjà existant au lieu d'ouvrir un chantier.

1. **Humeur → lumière.** Comme il existe déjà `convertirHumeurEnPose`, ajouter la
   même conversion vers la lumière (verre optique / ambre volumétrique) : la teinte
   et l'intensité suivent l'humeur en même temps que la pose. La porte
   `onOuvrirPrisme` devient un couplage vivant au lieu d'un simple bouton.
2. **Humeur → courbe de timing.** Chaque humeur choisit sa courbe du Prisme :
   vexe → sakuga snappy, douce → amorti, baille → pendule, compliment → impact.
   Le rythme de l'acting suit le caractère, pas seulement la pose.
3. **La loi d'entrée / sortie d'Astra.** Dark Kami ne parle qu'après la pose
   témoin (jauge / ecoute de l'arrivée, comme le témoin 06) et revient toujours à
   sa pose d'accueil (repos / demi-sourire, comme le retour garanti sur 06).
   Le contrechamp, déjà présent, devient le « plan suivant » : quand l'utilisateur
   change d'onglet, Dark Kami rejoue une micro-chorégraphie — relais ou départ
   selon le plan suivant.

## 3. Ce que cela prouverait

Un Dark Kami qui est déjà quelqu'un avant sa première phrase. La preuve de
principe existe : son arrivée actuelle (« … Tu as choisi ma planète ? ») donne
un caractère avant tout dialogue. La proposition l'étend à toutes les humeurs :
pose + lumière + rythme, pilotés par la même humeur, avec une loi d'entrée et
de sortie. Trois travaux qui dormaient séparément — les expressions, la lumière
de l'Atelier, le timing du Prisme et la mise en scène d'Astra — deviennent les
pièces d'une création qu'aucun n'avait prévue seul.

## 4. Ce qui reste à vérifier, et les risques

- Auteur exact des 20 poses (Claude Fable ? Antigravity ?) ; lire
  `DARK_KAMI_BIBLE.md` et `CARNET_DU_PROPRIETAIRE.md` avant toute décision
  sur le caractère.
- Fichiers res_045 (lumière volumétrique ambre) et res_037 (reflet Pose Clé) :
  cités, non vérifiés.
- Interface exacte d'`AtelierLumiereCanvas` pour le couplage lumière ↔ humeur ;
  l'Atelier et Dark Kami sont deux scènes distinctes, le couplage doit être
  mesuré avant d'être construit.
- Risque principal : surcharger la scène (lumière + timing + poses en même temps)
  et trahir la Bible du personnage. Garde-fou : le Laboratoire de sobriété
  (3e possibilité de l'Atlas) — mesurer la scène sur un profil bas de gamme et
  vérifier le repli 2D avant toute publication.
- Tests du site non ré-exécutés ici ; affichage derrière la porte privée
  non contrôlé.

## 5. Statut

Proposition de convergence, niveau III à éprouver. Le Successeur jugera si la
combinaison tient. Aucun code n'a été modifié pour écrire ce dossier.
