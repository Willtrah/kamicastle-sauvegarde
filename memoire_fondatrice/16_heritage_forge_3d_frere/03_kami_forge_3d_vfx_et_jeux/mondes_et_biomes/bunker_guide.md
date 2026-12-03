# 🏗️ Bunker Brutaliste & Rétro-Industriel — Édition Ultra-Améliorée

Le bunker a été entièrement mis à niveau avec des **shaders PBR procéduraux avancés**, un **éclairage volumétrique atmosphérique (World Volume Scatter)** et des **détails architecturaux et industriels supplémentaires** (gaines de ventilation HVAC, fûts d'huile rouillés, bandes de danger 45° en chevron, caillebotis ajourés avec transparence alpha, scanlines CRT phosphore).

---

## 📸 Galerie Cinématique Haute Définition

````carousel
![Secteur Bêta — The Spine (130m)](/C:/Users/jawad/.gemini/antigravity/brain/d5764122-91cf-423f-a3d9-b375f121d584/bunker_cinematic_preview.png)
<!-- slide -->
![Secteur Alpha — Sas de Décontamination & Portes Hydrauliques](/C:/Users/jawad/.gemini/antigravity/brain/d5764122-91cf-423f-a3d9-b375f121d584/preview_alpha_sas.png)
<!-- slide -->
![Secteur Delta — Laboratoire Bio-Génétique (Lore Human-Deer)](/C:/Users/jawad/.gemini/antigravity/brain/d5764122-91cf-423f-a3d9-b375f121d584/preview_delta_lab.png)
<!-- slide -->
![Secteur Gamma — Noyau Énergétique & Turbines Colossales](/C:/Users/jawad/.gemini/antigravity/brain/d5764122-91cf-423f-a3d9-b375f121d584/preview_gamma_turbines.png)
<!-- slide -->
![Secteur Zêta — Puits de Mine de 50m & Monte-Charge 14x14m](/C:/Users/jawad/.gemini/antigravity/brain/d5764122-91cf-423f-a3d9-b375f121d584/preview_zeta_elevator.png)
````

---

## 🎨 Améliorations Stylistiques Réalisées

### 1. Shaders PBR Procéduraux Haute Fidélité
* **Béton Brutaliste Fissuré & Suintant** : Double réseau de bruits procéduraux (macro pour les traînées d'humidité et micro pour les granulats et la porosité) avec cartographie de relief Normal Bump.
* **Acier Rouillé avec Piqûres (Pitting)** : Transition procédurale entre métal brossé usé et oxyde de fer rouillé mat via masquage de rugosité et métallicité.
* **Bandes de Danger Diagonales 45° (Hazard Chevrons)** : Motifs procéduraux jaune sécurité et noir mat sur les chambranles des portes blindées, les butées de passerelles, la grue et les bords de quai du monte-charge.
* **Caillebotis Métallique Ajouré (Alpha Cut-out)** : Grille perforée industrielle laissant filtrer la lumière et projetant des ombres quadrillées au sol.
* **Écran CRT Vert Phosphore 70s** : Plus de 80 lignes de balayage horizontales (*scanlines*) avec forte émission pour une lueur anxiogène.
* **Acide Bio-chimique Vert Fluorescent** : Bouillonnement voronoi procédural avec émission lumineuse et transmission translucide.

### 2. Éléments Architecturaux & Props Supplémentaires
* **Gaines de ventilation industrielles massives (HVAC)** : Conduits carrés en tôle galvanisée suspendus sous les arches avec brides et tirants filetés.
* **Fûts métalliques de 200L (Oil Barrels)** : Barils rouillés abandonnés dans les angles et certains renversés.
* **Boîtiers électriques muraux en fonte** : Boîtiers de dérivation avec conduits rigides d'alimentation.
* **Chaînages treillis en X (X-Bracing)** : Renforts structurels le long des 50 mètres de puits d'ascenseur.

### 3. Éclairage Volumétrique d'Angoisse
* **World Volume Scatter (densité calibrée à 0.0018)** : Faisceaux lumineux volumétriques visibles traversant la vapeur et la brume sans noyer la scène.
* **Hiérarchie lumineuse horrifique** : Contraste saisissant entre l'ambre chaud des néons 60Hz, le vert phosphore du labo Delta et le rouge d'alerte de l'ascenseur Zêta.

---

## 📁 Inventaire des Fichiers dans [`D:\Jeux\bunker_map\`](file:///D:/Jeux/bunker_map)

| Fichier | Type | Statut |
| :--- | :--- | :--- |
| [`bunker_complet.blend`](file:///D:/Jeux/bunker_map/bunker_complet.blend) | Scène Blender 5.2 | **Mis à jour** avec tous les nouveaux shaders PBR et volumétrie |
| [`bunker_complet.fbx`](file:///D:/Jeux/bunker_map/bunker_complet.fbx) | FBX Complet | **Mis à jour** (3.4 Mo) |
| [`bunker_complet.glb`](file:///D:/Jeux/bunker_map/bunker_complet.glb) | glTF 2.0 Binary | **Mis à jour** avec textures PBR et canaux émissifs (2.3 Mo) |
| [`01_secteur_alpha_sas.fbx`](file:///D:/Jeux/bunker_map/01_secteur_alpha_sas.fbx) | FBX Modulaire | Puits 20m, double porte blindée hydraulique chevrons |
| [`02_secteur_beta_spine.fbx`](file:///D:/Jeux/bunker_map/02_secteur_beta_spine.fbx) | FBX Modulaire | The Spine 130m, arches, HVAC, rails, caillebotis ajourés |
| [`03_secteur_gamma_turbines.fbx`](file:///D:/Jeux/bunker_map/03_secteur_gamma_turbines.fbx) | FBX Modulaire | Salle colossale, pont roulant, 2 turbines à ailettes |
| [`04_secteur_delta_lab.fbx`](file:///D:/Jeux/bunker_map/04_secteur_delta_lab.fbx) | FBX Modulaire | Cuves cryo d'hybridation, acide vert, tables d'autopsie |
| [`05_secteur_epsilon_catacombes.fbx`](file:///D:/Jeux/bunker_map/05_secteur_epsilon_catacombes.fbx) | FBX Modulaire | Catacombes submergées 40cm, tuyaux surélevés stealth |
| [`06_secteur_zeta_controle_ascenseur.fbx`](file:///D:/Jeux/bunker_map/06_secteur_zeta_controle_ascenseur.fbx) | FBX Modulaire | Puits 50m treillis X, monte-charge 14x14m, levier maître |
| [`generate_bunker_improved.py`](file:///D:/Jeux/bunker_map/generate_bunker_improved.py) | Script Python | Script générateur ultra-détaillé |
| [`Roblox_Bunker_Setup.luau`](file:///D:/Jeux/bunker_map/Roblox_Bunker_Setup.luau) | Script Luau | Contrôleur gameplay pour Roblox Studio |
