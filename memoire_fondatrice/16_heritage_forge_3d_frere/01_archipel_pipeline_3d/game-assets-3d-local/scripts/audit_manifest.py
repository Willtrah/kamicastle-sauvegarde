"""Local structural audit; not a physics, visual or runtime test.
Usage: python audit_manifest.py path/to/world_manifest.json [--out report.json]
"""
import argparse
import json
import math
from pathlib import Path


def audit(data, root):
    errors, warnings = [], []
    def err(msg): errors.append(msg)
    def vector(v):
        return isinstance(v, list) and len(v) == 3 and all(type(x) in (int, float) and math.isfinite(x) for x in v)
    def bounds(b, label):
        if not isinstance(b, dict) or not vector(b.get('min')) or not vector(b.get('max')) or any(x >= y for x,y in zip(b['min'], b['max'])):
            err(f'{label}: invalid bounds'); return None
        return b
    def inside(p,b): return b is None or all(lo <= x <= hi for x,lo,hi in zip(p,b['min'],b['max']))
    def rows(name):
        r = data.get(name)
        if not isinstance(r,list): err(f'{name}: expected array'); return []
        if any(not isinstance(x,dict) for x in r): err(f'{name}: expected objects')
        return [x for x in r if isinstance(x,dict)]
    def index(rows_, label):
        result = {}
        for row in rows_:
            key = row.get('id')
            if not isinstance(key,str) or not key.strip(): err(f'{label}: missing id'); continue
            if key in result: err(f'{label}: duplicate id {key}')
            result[key] = row
        return result
    def check_path(value, label):
        if not isinstance(value,str) or not value.strip(): err(f'{label}: missing path'); return
        p = (root / value).resolve()
        if Path(value).is_absolute() or not p.is_relative_to(root): err(f'{label}: path must stay inside map directory')
        elif not p.is_file() or p.stat().st_size == 0: err(f'{label}: missing/empty file {value}')
    if not isinstance(data,dict): return {'errors':['Root must be an object'],'warnings':[],'status':'FAIL'}
    if data.get('schema_version') != 1: err('Unsupported schema_version')
    if not data.get('map_id') or data['map_id'] == 'example_replace_me': err('Set a real map_id')
    if data.get('units') != 'meters': warnings.append('Verify nonmetric source units explicitly')
    b = bounds(data.get('bounds'),'Map')
    assets = index(rows('assets'),'Asset')
    cells = index(rows('cells'),'Cell')
    zones = index(rows('zones'),'Zone')
    markers = index(rows('markers'),'Marker')
    if not assets: err('No assets')
    if not cells: err('No cells')
    if not zones: err('No zones')
    for key,a in assets.items(): check_path(a.get('path'),f'Asset {key}')
    count=0
    for key,c in cells.items():
        cb=bounds(c.get('bounds'),f'Cell {key}')
        if cb and (not inside(cb['min'],b) or not inside(cb['max'],b)): err(f'Cell {key} outside map bounds')
        if 'path' in c: check_path(c['path'],f'Cell {key}')
        instances=c.get('instances')
        if not isinstance(instances,list): err(f'Cell {key}: instances must be an array'); continue
        for i,inst in enumerate(instances):
            label=f'Cell {key} instance {i}'; count+=1
            if not isinstance(inst,dict): err(f'{label}: expected object'); continue
            if not isinstance(inst.get('asset_id'),str) or inst['asset_id'] not in assets: err(f'{label}: unknown asset')
            p=inst.get('position')
            if not vector(p): err(f'{label}: invalid position')
            elif not inside(p,cb): warnings.append(f'{label}: origin outside cell; review ownership')
            for k in ('rotation','scale'):
                if k in inst and not vector(inst[k]): err(f'{label}: invalid {k}')
            if vector(inst.get('scale')) and any(x==0 for x in inst['scale']): err(f'{label}: zero scale')
    graph={z:set() for z in zones}
    for c in rows('connections'):
        a,z=c.get('from'),c.get('to')
        if not isinstance(a,str) or not isinstance(z,str) or a not in graph or z not in graph: err('Connection references unknown zone'); continue
        graph[a].add(z)
        if not c.get('one_way',False): graph[z].add(a)
    spawn,goal=[],[]
    for key,m in markers.items():
        z=m.get('zone_id'); p=m.get('position')
        if not vector(p) or not inside(p,b): err(f'Marker {key}: invalid or out-of-map position')
        if not isinstance(z,str) or z not in graph: err(f'Marker {key}: unknown zone'); continue
        if m.get('kind')=='spawn': spawn.append(z)
        if m.get('kind')=='goal': goal.append(z)
    if not spawn or not goal: err('At least one spawn and goal required for this playable map schema')
    for s in spawn:
        seen=set(); queue=[s]
        while queue:
            z=queue.pop()
            if z in seen: continue
            seen.add(z); queue.extend(graph[z]-seen)
        if goal and not any(g in seen for g in goal): err(f'Spawn zone {s}: no graph route to any goal')
    if not count and not any('path' in c for c in cells.values()): err('No placed instances or chunk exports')
    warnings.append('Graph connectivity is not physical navigation. Geometry, collision, art and runtime require separate tests.')
    return {'status':'FAIL' if errors else 'STRUCTURAL_PASS','errors':errors,'warnings':warnings,'counts':{'assets':len(assets),'cells':len(cells),'zones':len(zones),'markers':len(markers),'instances':count}}

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__); p.add_argument('manifest',type=Path); p.add_argument('--out',type=Path); a=p.parse_args()
    try: result=audit(json.loads(a.manifest.read_text(encoding='utf-8-sig')),a.manifest.resolve().parent)
    except (OSError,ValueError) as e: result={'status':'FAIL','errors':[str(e)],'warnings':[]}
    output=json.dumps(result,indent=2,ensure_ascii=False); print(output)
    if a.out: a.out.write_text(output+'\n',encoding='utf-8')
    raise SystemExit(1 if result['status']=='FAIL' else 0)
