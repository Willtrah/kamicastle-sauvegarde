# Notes de recherche vérifiées — projet Kami (7 oct. 2026)

- Antigravity, compétences : `<workspace>/.agents/skills/<nom>/SKILL.md` pour le projet ; `~/.gemini/config/skills/` en global. Front-matter : `description` obligatoire. Appel manuel avec `/nom-de-la-competence`. Source : https://antigravity.google/docs/skills/
- Antigravity, plugins : `.agents/plugins/<nom>/plugin.json` pour le projet. Source : https://antigravity.google/docs/plugins/
- Antigravity, permissions sous Windows : ancien système. Les listes Allow, Deny et Ask utilisent `command(prefix)`, `write_file(path)`, `read_url(domain)`, `execute_url(domain)` et `unsandboxed(prefix)`. Le préréglage Turbo donne accès à tout le disque. Source : https://antigravity.google/docs/permissions/
- Codex, compétences : scanne `.agents/skills` du dossier courant jusqu’à la racine du dépôt ; `name` et `description` sont obligatoires. Appel avec `$nom`. Source : https://learn.chatgpt.com/codex/skills
- Codex, AGENTS.md : lit `~/.codex/AGENTS.md`, puis chaque `AGENTS.md` de la racine du dépôt jusqu’au dossier courant ; limite de 32 Kio. Source : https://learn.chatgpt.com/codex/agent-configuration/agents-md
- Compétence officielle Anthropic `frontend-design`, sous licence Apache-2.0 : https://github.com/anthropics/skills/tree/main/skills/frontend-design
- Adzuna : description d’offre tronquée dans l’API. Source : https://developer.adzuna.com/docs/search
- LinkedIn interdit les robots et le scraping ; les alertes e-mail quotidiennes sont officielles. Sources : https://www.linkedin.com/help/linkedin/answer/a1341387 et https://www.linkedin.com/help/linkedin/answer/a511279
- Cloudflare Zero Trust : gratuit jusqu’à 50 utilisateurs, avec code à usage unique (OTP) par e-mail. Source : https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/
- joanna-albert.com : enregistré chez GoDaddy depuis le 29/05/2016, expire le 29/05/2027. Il héberge le portfolio d’une Joanna Albert, « Associate Creative Director / Art », dont l’adresse est joannapalbert@gmail.com : probablement une autre personne. Vérifié par RDAP Verisign et HTTP le 5 oct. 2026.
- État du PC au 7 oct. 2026 à 00 h 14 : kit remonté dans `C:\Users\jawad\Documents\joanna-albert-site` (avant, il était imbriqué une fois de trop). Le CV est en place, Git n’est pas initialisé et Codex n’a pas encore lancé l’étape 01.
