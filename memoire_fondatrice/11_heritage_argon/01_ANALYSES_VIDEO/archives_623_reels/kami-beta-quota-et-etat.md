---
name: kami-beta-quota-et-etat
description: Kami BETA — usage-limit reality on the owner's Pro plan and where the build stood on 2026-11-11 08:15
metadata:
  type: project
---
**Quota is the real bottleneck.** Owner is on Claude Pro, extra usage off. With Fable 5.2 a 5-hour window dies in ~15 minutes of multi-agent work; a single cold request on a 480k-token conversation cost 30 % of a window. The first night (2026-11-10/11) was cut twice by the limit before any 3D asset or map survived.

**How to apply:** keep the main loop to a handful of round trips; put implementation in Workflow agents with `model: 'opus'` (Opus 5.5) and precise briefs; run stages sequentially (PC has ~1 GB free RAM, two heavy tools at once time out); prefer a fresh session over a huge one; check `get_usage` before launching anything large. Finished workflow stages are cached: relaunch with `resumeFromRunId`.

**State at 08:15 on 2026-11-11** (branch `claude/beta-fable`, pushed up to 21a93c4):
- Overnight another agent (Antigravity) committed `beta/ChateauPapier.tsx` (SVG castle, 5 doors), `beta/SablierNexus.tsx`, a thin `docs/BIBLIOTHEQUE_SKILLS.md`, vitest `testTimeout` 20 s, and patched App.tsx / studio/Atelier.tsx. Codex added `docs/PASSATION_FABLE_NEXUS_BLENDER_2026-11-11.md` (119c531).
- Running: workflow `kami-beta-construction` run `wf_09179514-cfe` — coque + paper-sheet skin, then real-time three.js castle built in code (no Blender model), then adversarial review + full checks. Dev server for QA: `node node_modules/vite/bin/vite.js --config vite.recette.config.ts` (port 5174, PHP calls answered 503).
- Decisions: the five "gélatines" are the five existing dimensions (nuit, glace, sakura, nexus, bureau); doors → vigie #offres, atelier #atelier/table, mur #atelier, observatoire = existing scenes, chambre #chambre, pont = back to original. Blender and Higgsfield are connected but have NOT yet produced anything for the BETA.
- Cached and resumable: reel lots 1–12 read (run `wf_b3e09533-133`, verification + writing left); site maps 01 and 02 written, 6 more left (run `wf_becc4818-1a1`).
- Screenshot tool: session scratchpad `outils/capture.mjs` (Playwright + system Chrome, JSON spec).
Related: [[kami-beta-mission]], [[kami-owner-working-style]], [[blender-setup-pc]].
