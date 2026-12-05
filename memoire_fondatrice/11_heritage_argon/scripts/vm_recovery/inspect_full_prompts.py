import os, glob, json

base = '/home/antigravity/Willtrah/kamicastle-sauvegarde/memoire_fondatrice/08_heritage_claude_fable/02_sous_agents_et_journaux'
wfs = sorted(os.listdir(base))
print("Workflow dirs in 02_sous_agents_et_journaux:", wfs)

total_agents = 0
for wf in wfs:
    wf_dir = os.path.join(base, wf)
    if not os.path.isdir(wf_dir): continue
    agent_files = glob.glob(os.path.join(wf_dir, "agent-*.jsonl"))
    total_agents += len(agent_files)
    print(f"Workflow {wf}: {len(agent_files)} subagents")
print("Total subagent jsonl files:", total_agents)
