# 👥 Registre Opérationnel des 72 Agents Gemini Reconstruits (Claude Fable & Astra)

Ce répertoire contient l'intégralité des **72 fiches d'agents** de Claude Fable, Codex et Astra, intégralement transposées pour l'environnement **Google Antigravity & Gemini**.

## 📊 Répartition par Archétype
- **`extracteur_reels_ocr`** : 24 agents
- **`artisan_visuel`** : 9 agents
- **`inventeur_creatif`** : 9 agents
- **`ingenieur_3d`** : 5 agents
- **`auditeur_qualite`** : 5 agents
- **`architecte_ui_css`** : 4 agents
- **`realisateur_ia_video`** : 4 agents
- **`chercheur_web_metier`** : 4 agents
- **`critique_arbitre`** : 3 agents
- **`cartographe_code`** : 3 agents
- **`synthetiseur_strategique`** : 2 agents

## 📋 Inventaire Complet des 72 Agents

| # | ID Matricule | Label Historique | Archétype | Workflow | Modèle Gemini | Outils Principaux |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 01 | [`AG-01_coque-et-feuilles_adde69b4`](./AG-01_coque-et-feuilles_adde69b4.md) | `coque-et-feuilles` | `architecte_ui_css` | `wf_09179514-cfe` | `pro` | `run_command, replace_file_content, run_command (rg)` |
| 02 | [`AG-02_scene-3d_a5130082`](./AG-02_scene-3d_a5130082.md) | `scene-3d` | `ingenieur_3d` | `wf_09179514-cfe` | `pro` | `run_command, run_command (rg), view_file` |
| 03 | [`AG-03_higgsfield_a3305768`](./AG-03_higgsfield_a3305768.md) | `higgsfield` | `realisateur_ia_video` | `wf_238e2d9f-24b` | `flash` | `view_file, orchestrator_schema_validator, lookup_skill` |
| 04 | [`AG-04_visuels_chateau_a8b860d3`](./AG-04_visuels_chateau_a8b860d3.md) | `visuels:chateau` | `artisan_visuel` | `wf_4f65bef4-0f0` | `pro` | `run_command (find/glob), run_command, view_file` |
| 05 | [`AG-05_visuels_ciels_a5128f7e`](./AG-05_visuels_ciels_a5128f7e.md) | `visuels:ciels` | `artisan_visuel` | `wf_4f65bef4-0f0` | `pro` | `run_command, view_file, lookup_skill` |
| 06 | [`AG-06_carnet_a7b7649c`](./AG-06_carnet_a7b7649c.md) | `carnet` | `synthetiseur_strategique` | `wf_6be35709-847` | `pro` | `run_command, replace_file_content, view_file` |
| 07 | [`AG-07_condense_ac9d4862`](./AG-07_condense_ac9d4862.md) | `condense` | `synthetiseur_strategique` | `wf_6be35709-847` | `pro` | `run_command (find/glob), run_command (rg), run_command` |
| 08 | [`AG-08_contre-epreuve_a6ec84ad`](./AG-08_contre-epreuve_a6ec84ad.md) | `contre-epreuve` | `auditeur_qualite` | `wf_6be35709-847` | `pro` | `run_command, replace_file_content, view_file` |
| 09 | [`AG-09_higgsfield_revue_a358e351`](./AG-09_higgsfield_revue_a358e351.md) | `higgsfield:revue` | `realisateur_ia_video` | `wf_6be35709-847` | `pro` | `run_command, run_command (find/glob), run_command (rg)` |
| 10 | [`AG-10_higgsfield_revue_a86ac2ca`](./AG-10_higgsfield_revue_a86ac2ca.md) | `higgsfield:revue` | `realisateur_ia_video` | `wf_6be35709-847` | `pro` | `run_command, run_command (rg), view_file` |
| 11 | [`AG-11_idees_alliee_a22d655f`](./AG-11_idees_alliee_a22d655f.md) | `idees:alliee` | `inventeur_creatif` | `wf_6be35709-847` | `pro` | `run_command, view_file, orchestrator_schema_validator` |
| 12 | [`AG-12_idees_alliee_a6b141e2`](./AG-12_idees_alliee_a6b141e2.md) | `idees:alliee` | `inventeur_creatif` | `wf_6be35709-847` | `pro` | `view_file, run_command` |
| 13 | [`AG-13_idees_animatrice_a76e42cc`](./AG-13_idees_animatrice_a76e42cc.md) | `idees:animatrice` | `inventeur_creatif` | `wf_6be35709-847` | `pro` | `view_file, orchestrator_schema_validator, run_command` |
| 14 | [`AG-14_idees_animatrice_a943b8d2`](./AG-14_idees_animatrice_a943b8d2.md) | `idees:animatrice` | `inventeur_creatif` | `wf_6be35709-847` | `pro` | `run_command (find/glob), view_file, run_command` |
| 15 | [`AG-15_idees_ingenieur_a4fe8f84`](./AG-15_idees_ingenieur_a4fe8f84.md) | `idees:ingenieur` | `inventeur_creatif` | `wf_6be35709-847` | `pro` | `view_file, orchestrator_schema_validator, run_command` |
| 16 | [`AG-16_idees_magicien_a476b8fd`](./AG-16_idees_magicien_a476b8fd.md) | `idees:magicien` | `inventeur_creatif` | `wf_6be35709-847` | `pro` | `run_command (find/glob), run_command (rg), view_file` |
| 17 | [`AG-17_idees_magicien_aa790170`](./AG-17_idees_magicien_aa790170.md) | `idees:magicien` | `inventeur_creatif` | `wf_6be35709-847` | `pro` | `run_command (find/glob), run_command (rg), view_file` |
| 18 | [`AG-18_idees_poete_abd255d3`](./AG-18_idees_poete_abd255d3.md) | `idees:poete` | `inventeur_creatif` | `wf_6be35709-847` | `pro` | `view_file, orchestrator_schema_validator, run_command` |
| 19 | [`AG-19_juge_eblouissement_af22894d`](./AG-19_juge_eblouissement_af22894d.md) | `juge:eblouissement` | `critique_arbitre` | `wf_6be35709-847` | `pro` | `run_command, orchestrator_schema_validator, view_file` |
| 20 | [`AG-20_juge_faisabilite_ae9bb303`](./AG-20_juge_faisabilite_ae9bb303.md) | `juge:faisabilite` | `critique_arbitre` | `wf_6be35709-847` | `pro` | `view_file, orchestrator_schema_validator, run_command` |
| 21 | [`AG-21_juge_utilite_a82cf057`](./AG-21_juge_utilite_a82cf057.md) | `juge:utilite` | `critique_arbitre` | `wf_6be35709-847` | `pro` | `view_file, orchestrator_schema_validator, run_command` |
| 22 | [`AG-22_kami_style_a232bb52`](./AG-22_kami_style_a232bb52.md) | `kami:style` | `architecte_ui_css` | `wf_6be35709-847` | `flash` | `run_command, lookup_skill, orchestrator_schema_validator` |
| 23 | [`AG-23_legendes_1_a1ea5db3`](./AG-23_legendes_1_a1ea5db3.md) | `legendes:1` | `artisan_visuel` | `wf_6be35709-847` | `flash` | `run_command, view_file, orchestrator_schema_validator` |
| 24 | [`AG-24_legendes_2_a8307f9e`](./AG-24_legendes_2_a8307f9e.md) | `legendes:2` | `artisan_visuel` | `wf_6be35709-847` | `flash` | `view_file, orchestrator_schema_validator, write_to_file` |
| 25 | [`AG-25_lot_001_ad1dd0d5`](./AG-25_lot_001_ad1dd0d5.md) | `lot:001` | `extracteur_reels_ocr` | `wf_6be35709-847` | `flash` | `run_command, view_file, orchestrator_schema_validator` |
| 26 | [`AG-26_lot_002_a53e2e18`](./AG-26_lot_002_a53e2e18.md) | `lot:002` | `extracteur_reels_ocr` | `wf_6be35709-847` | `flash` | `run_command, view_file, orchestrator_schema_validator` |
| 27 | [`AG-27_lot_003_a3e0a034`](./AG-27_lot_003_a3e0a034.md) | `lot:003` | `extracteur_reels_ocr` | `wf_6be35709-847` | `flash` | `run_command, view_file, orchestrator_schema_validator` |
| 28 | [`AG-28_lot_004_a774bf51`](./AG-28_lot_004_a774bf51.md) | `lot:004` | `extracteur_reels_ocr` | `wf_6be35709-847` | `flash` | `run_command, view_file, orchestrator_schema_validator` |
| 29 | [`AG-29_lot_005_a708e16c`](./AG-29_lot_005_a708e16c.md) | `lot:005` | `extracteur_reels_ocr` | `wf_6be35709-847` | `flash` | `run_command, view_file, orchestrator_schema_validator` |
| 30 | [`AG-30_lot_006_a60f62ec`](./AG-30_lot_006_a60f62ec.md) | `lot:006` | `extracteur_reels_ocr` | `wf_6be35709-847` | `flash` | `run_command, replace_file_content, view_file` |
| 31 | [`AG-31_lot_007_a6b5055a`](./AG-31_lot_007_a6b5055a.md) | `lot:007` | `extracteur_reels_ocr` | `wf_6be35709-847` | `flash` | `run_command, view_file, orchestrator_schema_validator` |
| 32 | [`AG-32_lot_008_ab2d85a0`](./AG-32_lot_008_ab2d85a0.md) | `lot:008` | `extracteur_reels_ocr` | `wf_6be35709-847` | `flash` | `run_command, view_file, orchestrator_schema_validator` |
| 33 | [`AG-33_lot_009_aef7cea2`](./AG-33_lot_009_aef7cea2.md) | `lot:009` | `extracteur_reels_ocr` | `wf_6be35709-847` | `flash` | `run_command, view_file, orchestrator_schema_validator` |
| 34 | [`AG-34_lot_010_a16d941a`](./AG-34_lot_010_a16d941a.md) | `lot:010` | `extracteur_reels_ocr` | `wf_6be35709-847` | `flash` | `run_command, view_file, orchestrator_schema_validator` |
| 35 | [`AG-35_lot_011_ae534a80`](./AG-35_lot_011_ae534a80.md) | `lot:011` | `extracteur_reels_ocr` | `wf_6be35709-847` | `flash` | `run_command, view_file, orchestrator_schema_validator` |
| 36 | [`AG-36_lot_012_a49da6fc`](./AG-36_lot_012_a49da6fc.md) | `lot:012` | `extracteur_reels_ocr` | `wf_6be35709-847` | `flash` | `run_command, view_file, orchestrator_schema_validator` |
| 37 | [`AG-37_proprietaire_souhaits_a64a672a`](./AG-37_proprietaire_souhaits_a64a672a.md) | `proprietaire:souhaits` | `artisan_visuel` | `wf_6be35709-847` | `flash` | `run_command, view_file, write_to_file` |
| 38 | [`AG-38_proprietaire_souhaits_af3e2b7a`](./AG-38_proprietaire_souhaits_af3e2b7a.md) | `proprietaire:souhaits` | `artisan_visuel` | `wf_6be35709-847` | `flash` | `run_command, replace_file_content, view_file` |
| 39 | [`AG-39_recherche_metier-papier_aa6a53a1`](./AG-39_recherche_metier-papier_aa6a53a1.md) | `recherche:metier-papier` | `chercheur_web_metier` | `wf_6be35709-847` | `pro` | `run_command, replace_file_content, orchestrator_schema_validator` |
| 40 | [`AG-40_recherche_recruteurs_aa519003`](./AG-40_recherche_recruteurs_aa519003.md) | `recherche:recruteurs` | `chercheur_web_metier` | `wf_6be35709-847` | `pro` | `run_command, run_command (rg), orchestrator_schema_validator` |
| 41 | [`AG-41_recherche_sites-primes_a16c0721`](./AG-41_recherche_sites-primes_a16c0721.md) | `recherche:sites-primes` | `chercheur_web_metier` | `wf_6be35709-847` | `pro` | `run_command, orchestrator_schema_validator, lookup_skill` |
| 42 | [`AG-42_recherche_techniques-3d_a96838fd`](./AG-42_recherche_techniques-3d_a96838fd.md) | `recherche:techniques-3d` | `ingenieur_3d` | `wf_6be35709-847` | `pro` | `run_command, replace_file_content, run_command (rg)` |
| 43 | [`AG-43_recherche_transformations_a779024e`](./AG-43_recherche_transformations_a779024e.md) | `recherche:transformations` | `chercheur_web_metier` | `wf_6be35709-847` | `pro` | `run_command, replace_file_content, run_command (rg)` |
| 44 | [`AG-44_carte_coque_a3398023`](./AG-44_carte_coque_a3398023.md) | `carte:coque` | `architecte_ui_css` | `wf_88ff0199-cd7` | `pro` | `run_command, view_file` |
| 45 | [`AG-45_carte_veille_ae7e3362`](./AG-45_carte_veille_ae7e3362.md) | `carte:veille` | `cartographe_code` | `wf_88ff0199-cd7` | `pro` | `run_command, run_command (rg), view_file` |
| 46 | [`AG-46_ressources-createurs_ac9de629`](./AG-46_ressources-createurs_ac9de629.md) | `ressources-createurs` | `artisan_visuel` | `wf_a611d28e-aff` | `pro` | `run_command (rg), run_command, view_file` |
| 47 | [`AG-47_lot_001_afa4195b`](./AG-47_lot_001_afa4195b.md) | `lot:001` | `extracteur_reels_ocr` | `wf_b3e09533-133` | `pro` | `run_command (find/glob), view_file, orchestrator_schema_validator` |
| 48 | [`AG-48_lot_002_a2ae1acf`](./AG-48_lot_002_a2ae1acf.md) | `lot:002` | `extracteur_reels_ocr` | `wf_b3e09533-133` | `pro` | `run_command (find/glob), view_file, orchestrator_schema_validator` |
| 49 | [`AG-49_lot_003_a8614771`](./AG-49_lot_003_a8614771.md) | `lot:003` | `extracteur_reels_ocr` | `wf_b3e09533-133` | `pro` | `run_command (find/glob), view_file, orchestrator_schema_validator` |
| 50 | [`AG-50_lot_004_acf6635e`](./AG-50_lot_004_acf6635e.md) | `lot:004` | `extracteur_reels_ocr` | `wf_b3e09533-133` | `pro` | `run_command (find/glob), view_file, orchestrator_schema_validator` |
| 51 | [`AG-51_lot_005_a61df527`](./AG-51_lot_005_a61df527.md) | `lot:005` | `extracteur_reels_ocr` | `wf_b3e09533-133` | `pro` | `run_command (find/glob), view_file, orchestrator_schema_validator` |
| 52 | [`AG-52_lot_006_a4e8b4a7`](./AG-52_lot_006_a4e8b4a7.md) | `lot:006` | `extracteur_reels_ocr` | `wf_b3e09533-133` | `pro` | `run_command (find/glob), view_file, orchestrator_schema_validator` |
| 53 | [`AG-53_lot_007_a62ceec4`](./AG-53_lot_007_a62ceec4.md) | `lot:007` | `extracteur_reels_ocr` | `wf_b3e09533-133` | `pro` | `run_command (find/glob), view_file, orchestrator_schema_validator` |
| 54 | [`AG-54_lot_008_adccc437`](./AG-54_lot_008_adccc437.md) | `lot:008` | `extracteur_reels_ocr` | `wf_b3e09533-133` | `pro` | `run_command (find/glob), view_file, orchestrator_schema_validator` |
| 55 | [`AG-55_lot_009_a54d94d5`](./AG-55_lot_009_a54d94d5.md) | `lot:009` | `extracteur_reels_ocr` | `wf_b3e09533-133` | `pro` | `run_command (find/glob), view_file, orchestrator_schema_validator` |
| 56 | [`AG-56_lot_010_ad570335`](./AG-56_lot_010_ad570335.md) | `lot:010` | `extracteur_reels_ocr` | `wf_b3e09533-133` | `pro` | `run_command (find/glob), view_file, orchestrator_schema_validator` |
| 57 | [`AG-57_lot_011_a9a353c1`](./AG-57_lot_011_a9a353c1.md) | `lot:011` | `extracteur_reels_ocr` | `wf_b3e09533-133` | `pro` | `run_command (find/glob), view_file, orchestrator_schema_validator` |
| 58 | [`AG-58_lot_012_a108ed59`](./AG-58_lot_012_a108ed59.md) | `lot:012` | `extracteur_reels_ocr` | `wf_b3e09533-133` | `pro` | `run_command (find/glob), view_file, orchestrator_schema_validator` |
| 59 | [`AG-59_verif_1_6_a76ae7f6`](./AG-59_verif_1_6_a76ae7f6.md) | `verif:1/6` | `auditeur_qualite` | `wf_b3e09533-133` | `pro` | `lookup_skill, browse, google_search` |
| 60 | [`AG-60_verif_2_6_a92e5c4b`](./AG-60_verif_2_6_a92e5c4b.md) | `verif:2/6` | `auditeur_qualite` | `wf_b3e09533-133` | `pro` | `lookup_skill, browse, google_search` |
| 61 | [`AG-61_ressources-messages_a64c2aee`](./AG-61_ressources-messages_a64c2aee.md) | `ressources-messages` | `artisan_visuel` | `wf_b7a1d352-86d` | `pro` | `view_file, lookup_skill, browse` |
| 62 | [`AG-62_carte_atelier_ad59dca8`](./AG-62_carte_atelier_ad59dca8.md) | `carte:atelier` | `cartographe_code` | `wf_becc4818-1a1` | `pro` | `run_command, view_file` |
| 63 | [`AG-63_carte_coque_a862f46c`](./AG-63_carte_coque_a862f46c.md) | `carte:coque` | `architecte_ui_css` | `wf_becc4818-1a1` | `pro` | `run_command, view_file, orchestrator_schema_validator` |
| 64 | [`AG-64_carte_veille_a06f6ce7`](./AG-64_carte_veille_a06f6ce7.md) | `carte:veille` | `cartographe_code` | `wf_becc4818-1a1` | `pro` | `run_command, view_file, orchestrator_schema_validator` |
| 65 | [`AG-ASTRA-01_galerie_des_allures`](./AG-ASTRA-01_galerie_des_allures.md) | `astra:galerie-des-allures` | `ingenieur_3d` | `wf_astra_galerie_allures` | `pro` | `run_command, view_file, replace_file_content` |
| 66 | [`AG-ASTRA-02_chambre_emeraude`](./AG-ASTRA-02_chambre_emeraude.md) | `astra:chambre-emeraude` | `artisan_visuel` | `wf_astra_chambre_emeraude` | `pro` | `run_command, view_file, replace_file_content` |
| 67 | [`AG-ASTRA-03_incarnation_voix_emotions`](./AG-ASTRA-03_incarnation_voix_emotions.md) | `astra:voix-emotions` | `inventeur_creatif` | `wf_astra_incarnation_duale` | `pro` | `view_file, replace_file_content, write_to_file` |
| 68 | [`AG-ASTRA-04_godot_web_bridge`](./AG-ASTRA-04_godot_web_bridge.md) | `astra:godot-web-bridge` | `ingenieur_3d` | `wf_astra_atelier_3d_godot` | `pro` | `run_command, view_file, replace_file_content` |
| 69 | [`AG-ASTRA-05_procedural_avatar_blender`](./AG-ASTRA-05_procedural_avatar_blender.md) | `astra:procedural-avatar-blender` | `ingenieur_3d` | `wf_astra_atelier_3d_godot` | `pro` | `run_command, view_file, replace_file_content` |
| 70 | [`AG-ASTRA-06_astrolabe_gardien`](./AG-ASTRA-06_astrolabe_gardien.md) | `astra:astrolabe-gardien` | `auditeur_qualite` | `wf_astra_chambre_emeraude` | `pro` | `run_command, view_file, replace_file_content` |
| 71 | [`AG-ASTRA-07_media_production_higgsfield`](./AG-ASTRA-07_media_production_higgsfield.md) | `astra:media-production-higgsfield` | `realisateur_ia_video` | `wf_astra_medias_higgsfield` | `flash` | `run_command, view_file, write_to_file` |
| 72 | [`AG-ASTRA-08_protecteur_catalogue_chateau`](./AG-ASTRA-08_protecteur_catalogue_chateau.md) | `astra:protecteur-catalogue-chateau` | `auditeur_qualite` | `wf_astra_protection_patrimoine` | `pro` | `run_command, view_file` |
