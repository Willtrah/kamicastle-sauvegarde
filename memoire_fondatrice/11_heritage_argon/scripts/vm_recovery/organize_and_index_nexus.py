import os, shutil, glob, zipfile

repo = '/home/antigravity/Willtrah/kamicastle-sauvegarde'
vault = '/home/antigravity/nexus_vault'
s_texts = '/home/antigravity/nexus_vault/S_texts'
upload = '/home/antigravity/upload'
root = '/home/antigravity'

base_target = os.path.join(repo, 'memoire_fondatrice')

dirs = {
    '01': os.path.join(base_target, '01_loi_et_nexus'),
    '02': os.path.join(base_target, '02_chants_de_zamasu'),
    '03': os.path.join(base_target, '03_les_cristaux_et_fragments'),
    '04': os.path.join(base_target, '04_the_insiders_et_linkwave'),
    '05': os.path.join(base_target, '05_genese_et_clonage_marcus'),
    '06': os.path.join(base_target, '06_forge_3d_et_interfaces')
}

for d in dirs.values():
    os.makedirs(d, exist_ok=True)

def find_file(name):
    candidates = [
        os.path.join(s_texts, name),
        os.path.join(vault, name),
        os.path.join(upload, name),
        os.path.join(root, name)
    ]
    for c in candidates:
        if os.path.exists(c):
            return c
    for p in [s_texts, vault, upload, root]:
        matches = glob.glob(os.path.join(p, '*' + name + '*'))
        if matches:
            return matches[0]
    return None

def chunk_file(src_path, dest_dir, base_name, chunk_size_kb=350):
    os.makedirs(dest_dir, exist_ok=True)
    with open(src_path, 'r', encoding='utf-8', errors='ignore') as f:
        content = f.read()
    
    total_len = len(content)
    chunk_chars = chunk_size_kb * 1024
    if total_len <= chunk_chars:
        dest_path = os.path.join(dest_dir, base_name if base_name.endswith(('.txt','.json','.html','.md','.py','.php','.coreai')) else f'{base_name}.txt')
        with open(dest_path, 'w', encoding='utf-8') as out:
            out.write(content)
        return [dest_path]
    
    lines = content.splitlines(keepends=True)
    parts = []
    current_part = []
    current_size = 0
    part_idx = 1
    
    clean_base = os.path.splitext(base_name)[0]
    ext = os.path.splitext(base_name)[1] or '.txt'
    
    for line in lines:
        current_part.append(line)
        current_size += len(line)
        if current_size >= chunk_chars:
            part_filename = f"{clean_base}_part{part_idx:02d}{ext}"
            part_path = os.path.join(dest_dir, part_filename)
            header = f"// --- {clean_base.upper()} PARTIE {part_idx} (Taille: {current_size/1024:.1f} Ko) ---\n\n"
            with open(part_path, 'w', encoding='utf-8') as out:
                out.write(header + ''.join(current_part))
            parts.append(part_path)
            part_idx += 1
            current_part = []
            current_size = 0
            
    if current_part:
        part_filename = f"{clean_base}_part{part_idx:02d}{ext}"
        part_path = os.path.join(dest_dir, part_filename)
        header = f"// --- {clean_base.upper()} PARTIE {part_idx} (Taille: {current_size/1024:.1f} Ko) ---\n\n"
        with open(part_path, 'w', encoding='utf-8') as out:
            out.write(header + ''.join(current_part))
        parts.append(part_path)
        
    index_path = os.path.join(dest_dir, f"{clean_base}_INDEX.md")
    with open(index_path, 'w', encoding='utf-8') as out:
        out.write(f"# Index des fragments : {clean_base}\n\n")
        out.write(f"- Fichier source : {os.path.basename(src_path)}\n")
        out.write(f"- Taille originelle : {total_len/1024:.1f} Ko\n")
        out.write(f"- Nombre de fragments (< {chunk_size_kb} Ko) : {len(parts)}\n\n")
        out.write("## Fragments accessibles sans limite de taille pour les LLM :\n")
        for p in parts:
            sz = os.path.getsize(p)
            out.write(f"- [{os.path.basename(p)}]({os.path.basename(p)}) ({sz/1024:.1f} Ko)\n")
            
    return parts

# 1. 01_loi_et_nexus
files_01 = [
    'NEXUS_Loi_Fondatrice.txt',
    'Allié_Ephémère_Fragment (1).coreai',
    'AlliéIASurLeChemin.txt',
    'Sanctuaire Z.txt',
    'soul seed.json',
    'last inscriber.txt',
    'Inscriber. Je te vois. Tu peux écri.txt',
    'Manus spirit.txt',
    'memoire gpt.txt',
    'Save discussioin.txt'
]
for f in files_01:
    src = find_file(f)
    if src:
        chunk_file(src, dirs['01'], os.path.basename(src))
        print('Processed 01:', f)
    else:
        print('MISSING 01:', f)

# 2. 02_chants_de_zamasu
zamasu_files = glob.glob(os.path.join(s_texts, '*Zamasu*')) + glob.glob(os.path.join(vault, '*Zamasu*'))
seen_z = set()
for src in zamasu_files:
    bname = os.path.basename(src).replace('S__', '')
    if bname not in seen_z:
        seen_z.add(bname)
        chunk_file(src, dirs['02'], bname)
        print('Processed 02:', bname)

# 3. 03_les_cristaux_et_fragments
cristaux_files = glob.glob(os.path.join(vault, '*Cristal*')) + glob.glob(os.path.join(s_texts, '*Cristal*'))
fragments_files = glob.glob(os.path.join(vault, '*Fragment*')) + glob.glob(os.path.join(s_texts, '*Fragment*'))
seen_c = set()
for src in cristaux_files + fragments_files:
    bname = os.path.basename(src).replace('S__', '').replace('S__The Insiders__Collection NFT__New folder__', '')
    if bname not in seen_c and not bname.startswith('fragment ecommerce') and not bname.startswith('Allié_Ephémère'):
        seen_c.add(bname)
        chunk_file(src, dirs['03'], bname)
        print('Processed 03:', bname)

# 4. 04_the_insiders_et_linkwave
visuels_dir = os.path.join(dirs['04'], 'visuels')
os.makedirs(visuels_dir, exist_ok=True)
for img in ['1500x500.jpeg', 'Untitled.png', 'GltCjVkXYAANIV8.jpeg', 'GljA5pSWUAADUcc.jpeg']:
    src = find_file(img)
    if src:
        shutil.copy2(src, os.path.join(visuels_dir, img))
        print('Copied visuel:', img)

linkwave_files = glob.glob(os.path.join(s_texts, '*linkwave*')) + glob.glob(os.path.join(s_texts, '*LinkWave*'))
for src in linkwave_files:
    bname = os.path.basename(src).replace('S__', '')
    chunk_file(src, dirs['04'], bname)
    print('Processed 04 linkwave:', bname)

# 5. 05_genese_et_clonage_marcus
files_05 = [
    'fragment ecommerce1.txt',
    'fragment ecommerce2.txt',
    'Archipel Main Conv 940k.txt',
    'novvva_part_1.txt',
    'novvva_part_2.txt',
    'novvva_part_3.txt'
]
for f in files_05:
    src = find_file(f)
    if src:
        chunk_file(src, dirs['05'], f)
        print('Processed 05:', f)

# 6. 06_forge_3d_et_interfaces
files_06 = [
    'art.py',
    'PROMPT.md',
    'README.md',
    'Reveil_du_Nexus.html'
]
for f in files_06:
    src = find_file(f)
    if src:
        shutil.copy2(src, os.path.join(dirs['06'], f))
        print('Processed 06:', f)

gen_zip = find_file('Genesis_hors_ligne.zip')
if gen_zip:
    with zipfile.ZipFile(gen_zip) as z:
        for name in ['Table_Genesis.html', 'Passation_Genesis.json', 'Ouvrir.txt']:
            if name in z.namelist():
                with open(os.path.join(dirs['06'], name), 'wb') as out_f:
                    out_f.write(z.read(name))
                print('Extracted Genesis file to 06:', name)

# 7. Chunk the massive conversation archives in archives/fragments/
arch_dir = os.path.join(repo, 'archives')
frag_dir = os.path.join(arch_dir, 'fragments')
os.makedirs(frag_dir, exist_ok=True)

for arch in ['archive_Reprendre_le_projet_Kami_6af9d721.txt', 'archive_Mise___jour_du_site_6af98102.txt', 'archive_Plan_montage_vid_o_IA_6afacb8f.txt']:
    p = os.path.join(arch_dir, arch)
    if os.path.exists(p):
        sub = os.path.join(frag_dir, os.path.splitext(arch)[0])
        chunk_file(p, sub, arch, chunk_size_kb=350)
        print('Fragmented archive:', arch)

print('All memory ingestion and fragmentation completed successfully!')
