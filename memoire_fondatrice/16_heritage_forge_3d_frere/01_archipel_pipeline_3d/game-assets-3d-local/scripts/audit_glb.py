"""Lightweight GLB 2.0 container and reference audit. Not Khronos validator."""
import argparse, json, struct
from pathlib import Path


def audit(path):
    errors=[]; report={'file':str(path),'errors':errors,'scope':'container, references and declared counts; not full glTF validation'}
    def fail(msg): errors.append(msg)
    try:
        raw=Path(path).read_bytes()
        if len(raw)<20: raise ValueError('truncated header')
        magic,version,length=struct.unpack_from('<4sII',raw)
        if magic!=b'glTF' or version!=2 or length!=len(raw): raise ValueError('invalid GLB 2 header/length')
        offset=12; chunks=[]
        while offset<len(raw):
            if offset+8>len(raw): raise ValueError('truncated chunk header')
            size,kind=struct.unpack_from('<I4s',raw,offset); offset+=8
            if size%4 or offset+size>len(raw): raise ValueError('invalid chunk length/alignment')
            chunks.append((kind,raw[offset:offset+size])); offset+=size
        if not chunks or chunks[0][0]!=b'JSON': raise ValueError('missing first JSON chunk')
        doc=json.loads(chunks[0][1].decode('utf-8')); bin_chunks=[d for k,d in chunks if k==b'BIN\0']
        if len(bin_chunks)>1: fail('multiple BIN chunks')
        if doc.get('asset',{}).get('version')!='2.0': fail('asset version not 2.0')
        def ref(kind,index,label):
            if type(index) is not int or not 0<=index<len(doc.get(kind,[])):
                fail(f'{label}: invalid {kind} reference {index}'); return None
            return doc[kind][index]
        for i,b in enumerate(doc.get('buffers',[])):
            if 'uri' in b: fail(f'buffer {i}: external/data URI not accepted in self-contained workflow')
            elif i!=0 or not bin_chunks or not 0<=len(bin_chunks[0])-b['byteLength']<=3: fail(f'buffer {i}: BIN size mismatch')
        for i,v in enumerate(doc.get('bufferViews',[])):
            b=ref('buffers',v.get('buffer'),f'view {i}')
            start=v.get('byteOffset',0); size=v.get('byteLength',-1)
            if b and (start<0 or size<0 or start+size>b['byteLength']): fail(f'view {i}: out of bounds')
        for i,a in enumerate(doc.get('accessors',[])):
            if 'bufferView' in a: ref('bufferViews',a['bufferView'],f'accessor {i}')
            if type(a.get('count')) is not int or a['count']<=0: fail(f'accessor {i}: invalid count')
        triangles=0; prims=0
        for i,m in enumerate(doc.get('meshes',[])):
            for p in m.get('primitives',[]):
                prims+=1; attrs=p.get('attributes',{})
                pos=ref('accessors',attrs.get('POSITION'),f'mesh {i} POSITION')
                for key,val in attrs.items():
                    if key!='POSITION': ref('accessors',val,f'mesh {i} {key}')
                count=ref('accessors',p['indices'],f'mesh {i} indices') if 'indices' in p else pos
                if 'material' in p: ref('materials',p['material'],f'mesh {i}')
                if count and p.get('mode',4)==4:
                    n=count.get('count',0)
                    if n%3: fail(f'mesh {i}: non-multiple-of-three triangle count')
                    triangles+=n//3
        for i,n in enumerate(doc.get('nodes',[])):
            if 'mesh' in n: ref('meshes',n['mesh'],f'node {i}')
            for c in n.get('children',[]): ref('nodes',c,f'node {i} child')
        for i,im in enumerate(doc.get('images',[])):
            if 'bufferView' in im: ref('bufferViews',im['bufferView'],f'image {i}')
            else: fail(f'image {i}: not embedded as bufferView')
        for i,t in enumerate(doc.get('textures',[])):
            if 'source' in t: ref('images',t['source'],f'texture {i}')
        if not prims: fail('no mesh primitives')
        report.update(meshes=len(doc.get('meshes',[])),nodes=len(doc.get('nodes',[])),materials=len(doc.get('materials',[])),images=len(doc.get('images',[])),primitives=prims,declared_unique_mesh_triangles=triangles,bytes=len(raw))
    except (OSError,ValueError,TypeError,KeyError,AttributeError,struct.error,UnicodeError) as e: fail(str(e))
    report['status']='FAIL' if errors else 'STRUCTURAL_CHECKS_PASS'
    return report

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__); p.add_argument('file',type=Path); p.add_argument('--report',type=Path); args=p.parse_args()
    r=audit(args.file); out=json.dumps(r,indent=2)
    if args.report: args.report.write_text(out+'\n',encoding='utf-8')
    print(out); raise SystemExit(1 if r['errors'] else 0)
