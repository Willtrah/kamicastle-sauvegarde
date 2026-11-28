# 🏛️ Architecture de l'Orchestration Universelle KAMI

## 1. Principes Fondateurs
L'Orchestrateur Universel KAMI est conçu pour affranchir le projet KAMI BÊTA et Dark Kami de toute dépendance exclusive envers un fournisseur d'intelligence artificielle particulier.
Que le système soit piloté par Claude, Gemini, Astra, Codex, Neon ou Argon, l'organisation agentique, les règles de préservation, les contrats d'interface et le patrimoine technique demeurent identiques et directement exécutables.

## 2. Diagramme Architectural

```mermaid
graph TD
    User([Utilisateur / Mission]) --> Orchestrator[Orchestrateur Universel Kami]
    Orchestrator --> Planner[AgentPlanner - Appariement de Compétences]
    Orchestrator --> State[MissionState - Checkpoints & Reprise]
    Orchestrator --> Budget[BudgetManager - Quotas & Sobriété]
    
    Planner --> Registry[(Registre des 64 Agents)]
    
    Orchestrator --> PhaseEngine[Moteur de Phases DAG]
    
    subgraph "Assemblée Créative du Petit Déjeuner Royal"
        PhaseEngine --> Lecteurs[Lecteurs & Chercheurs - 22 agents]
        Lecteurs --> Condense[Condensé de Synthèse - 1 agent]
        Condense --> Inventeurs[5 Inventeurs : Magicien, Poète, Alliée, Animatrice, Ingénieur]
        Inventeurs --> Juges[3 Juges Sévères : Éblouissement, Utilité, Faisabilité]
        Juges --> Redacteurs[2 Rédacteurs : Carnet & Contre-Épreuve]
    end
    
    subgraph "Chantier KAMI BÊTA & Dark Kami"
        PhaseEngine --> Coque[Coque & Feuilles CSS - Tokens --b-*]
        PhaseEngine --> Three3D[Scène 3D Three.js Pop-up]
        PhaseEngine --> Recette[Recette & Contrôle Qualité]
    end
    
    PhaseEngine --> ToolBridge[Pont d'Outils & Sandbox Antigravity]
    ToolBridge --> Output[(Livrables, Artefacts & Code BÊTA)]
```

## 3. Reprise & Tolérance aux Pannes
Chaque phase validée génère un **point de reprise (`checkpoint`)** enregistré dans `scratchpad/missions/<mission_id>_state.json`.
En cas de coupure réseau, d'interruption de session ou de quota atteint, l'orchestrateur peut reprendre exactement à la phase interrompue sans relancer les étapes antérieures (`kami-orchestrator resume <mission_id>`).
