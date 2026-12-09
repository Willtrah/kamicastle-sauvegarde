# ARCHITECTURE TECHNIQUE — OPÉRATION INCARNATION

> Document évolutif consignant les choix d'architecture de Carbon pour **l'Acte I (Renaissance des Planètes Communicantes)** et **l'Acte II (Cinématisation du Château de Papier)**.

---

## 1. Principes Directeurs (Souveraineté & Continuité)

1. **Zéro dépendance fragile** : Le site KAMI doit fonctionner durablement sur son hébergement réel (`jaune.lol` / PHP cPanel + client React/TypeScript/Vite) **sans dépendre** du PC local de développement ni du compte Antigravity.
2. **Zéro secret exposé** : Aucune clé API dans le code client ni dans les dépôts GitHub publics. Si une passerelle serveur PHP optionnelle (`source/client/public/planete/api.php`) est présente sur l'hébergement, elle est exploitée proprement avec timeout court ; lorsqu'elle est absente ou hors-ligne, un **cerveau conversationnel souverain embarqué** assure une intelligence multi-tours riche, contextuelle et fidèle aux deux personnalités, sans jamais retomber dans un automate rigide à 3 mots-clés.
3. **Protection absolue du cœur métier** : Le catalogue des offres, la veille, le Prospecteur, les candidatures et la Chambre de Joanna restent intacts. KAMI ne postule jamais automatiquement.

---

## 2. Acte I — Architecture du Cerveau Conversationnel Dual

### 2.1. Pipeline Cognitif Partagé (Deux Personnalités, Un Patrimoine Commun)
1. **Analyseur NLU & Détecteur d'Intentions (`Intent & Discourse Engine`)** :
   - Distinction stricte entre :
     - **Conversation sociale & relationnelle** (salutations comme *« Yo »*, *« Ça va ? »*, humour, confidences, humeur, fatigue, encouragements, méta-questions sur KAMI/Dark Kami/le Château) → **aucun déclenchement abusif de recherche d'offres**.
     - **Continuité anaphorique & référentielle** (*« et à Lille ? »*, *« plutôt en télétravail »*, *« tu te souviens de ce que je t'ai dit ? »*, *« pourquoi tu dis ça ? »*, *« change de ton »*) → résolution sur l'état du dialogue multi-tours.
     - **Navigation & commandes du Château** (*« emmène-moi dans ma chambre »*, *« ouvre la table lumineuse »*, *« passe chez Dark Kami »*, *« montre le château »*).
     - **Recherche & conseil professionnel ciblé** (studios d'animation 2D, cutout, layout, storyboard, Toon Boom Harmony, Moho, villes, salaires, offres récentes du catalogue réel).
2. **Mémoire Persistante Contrôlable (`KamiMemoryVault`)** :
   - Stockage local structuré (`localStorage` versionné et isolé par compagnon + mémoire partagée du Château) : préférences exprimées par Joanna, sujets marquants récents, humeur/relationnel, derniers studios ou villes évoqués, compteur de rencontres.
   - **Contrôle transparent & souverain par Joanna** : panneau/commandes permettant d'inspecter ce que la planète retient, d'oublier un souvenir précis ou de réinitialiser intégralement la mémoire en un geste.
3. **Moteur d'Incarnation Duale (Persona, Émotion, Voix & Regard)** :
   - **Planète Kami (Lumière)** : féminine, douce, espiègle, kawaii, bienveillante ; prosodie vocale française claire et chaleureuse (banque audio existante `/audio/kami-voix/*` + synthèse vocale française nuancée Web Speech API synchronisée aux états émotionnels + micro-expressions visuelles, regard suivant l'attention, respiration lumineuse).
   - **Dark Kami (Éclipse)** : masculin, blasé, sarcastique, tsundere attachant (fidèle à la Bible PR #97 et à l'esthétique Éclipse Noire PR #137), jamais horrifique, toujours kawaii malgré ses airs supérieurs ; timbre vocal grave/posé distinct, silences expressifs, soupirs, détournement du regard quand il aide Joanna « par pure charité cosmique ».

---

## 3. Acte II — Architecture du Moteur Cinématographique des Passages

1. **Moteur Réutilisable (`PassageCinematiqueEngine`)** :
   - Intercepte l'entrée dans les pièces depuis le Château de papier sans casser la navigation directe ni l'état React.
   - Registre déclaratif des passages par destination (`chambre`, `offres` / observatoire, `table-lumineuse` / atelier, `dark-kami`, `salaires` / constellation...).
   - **Raccord organique (Seamless Dissolve)** : approche visuelle → franchissement du seuil lumineux → fondu croisé géométrique et chromatique direct dans l'interface interactive pré-montée en arrière-plan (zéro écran noir, zéro coupure brutale).
2. **Respect de l'Expérience Utilisateur & Mobile** :
   - **Visite initiale vs visites répétées** : traversée complète lors de la première entrée de session, transition condensée ultra-fluide lors des passages répétés (avec option pour rejouer la traversée complète).
   - **Contrôle total** : bouton **« Passer »** immédiat (`Échap` / tap / clic), annulation propre en cas de changement de destination, respect automatique de `prefers-reduced-motion` et du mode Sobriété, préchargement non-bloquant et repli instantané (< 150 ms) si un média vidéo/séquence est indisponible ou lent sur réseau mobile.

*(Ce document sera enrichi avec les diagrammes de flux précis et les chemins des modules créés au fil des Actes I et II.)*
