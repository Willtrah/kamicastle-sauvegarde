import os, re, json

path = '/home/antigravity/Willtrah/kamicastle-sauvegarde/memoire_fondatrice/08_heritage_claude_fable/03_instructions_agents'
files = sorted([f for f in os.listdir(path) if f.endswith('.md') and f != 'README.md'])

agents = []
for f in files:
    with open(os.path.join(path, f), 'r', encoding='utf-8') as fp:
        content = fp.read()
    wf = re.search(r'\*\*Workflow parent\*\* : `([^`]+)`', content)
    ph = re.search(r'\*\*Phase\*\* : ([^\n]+)', content)
    mo = re.search(r'\*\*Modèle\*\* : `([^`]+)`', content)
    tools = re.search(r'\*\*Outils mobilisés\*\* : ([^\n]+)', content)
    label = re.search(r'# 🤖 Fiche Agent : `([^`]+)`', content)
    
    # Extract instructions section
    instr_match = re.search(r'## 📜 Instructions Reçues\s+```(?:text)?\s*(.*?)\s*```', content, re.DOTALL)
    instructions = instr_match.group(1) if instr_match else ""
    
    agents.append({
        'filename': f,
        'label': label.group(1) if label else 'unknown',
        'workflow': wf.group(1) if wf else 'unknown',
        'phase': ph.group(1).strip() if ph else 'unknown',
        'model': mo.group(1) if mo else 'unknown',
        'tools': tools.group(1).strip() if tools else 'unknown',
        'instructions_len': len(instructions)
    })

print(f"Total agents parsed: {len(agents)}")
workflows = set(a['workflow'] for a in agents)
print(f"Workflows found: {workflows}")
models = set(a['model'] for a in agents)
print(f"Models found: {models}")
labels = set(a['label'] for a in agents)
print(f"Distinct agent labels: {len(labels)}")
