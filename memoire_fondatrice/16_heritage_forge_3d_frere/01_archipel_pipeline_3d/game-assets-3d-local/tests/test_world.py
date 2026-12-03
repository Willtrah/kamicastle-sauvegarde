import sys, unittest, math, collections, tempfile, struct, json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from world_geometry import terrain, height, mesa, landmarks
from audit_glb import audit

class GeometryTests(unittest.TestCase):
    def test_terrain_counts_and_reproducibility(self):
        v,f=terrain(240,32,41)
        self.assertEqual(len(v),33**2); self.assertEqual(len(f),32**2)
        self.assertEqual((v,f),terrain(240,32,41)); self.assertNotEqual(v,terrain(240,32,42)[0])
    def test_arena_mask(self):
        self.assertLess(max(abs(height(x,y,240,41)) for x in range(-25,26,5) for y in range(-25,26,5)),.5)
    def test_bounded_input(self):
        for s,n in [(0,32),(240,0),(240,500),(2000,128)]:
            with self.assertRaises(ValueError): terrain(s,n,0)
    def test_closed_rocks(self):
        for kind in ('mesa','spire','slab','boulder'):
            for seed in range(8):
                v,f,b=mesa(5,12,seed,kind)
                self.assertEqual(len(f),len(b)); edges=collections.Counter(); directed=collections.Counter()
                for face in f:
                    self.assertEqual(len(set(face)),len(face))
                    for i,j in zip(face,face[1:]+face[:1]):
                        self.assertTrue(0<=i<len(v)); edges[tuple(sorted((i,j)))]+=1; directed[i,j]+=1
                self.assertTrue(all(n==2 for n in edges.values()))
                self.assertTrue(all(directed[j,i]==n for (i,j),n in directed.items()))
                self.assertTrue(all(math.isfinite(x) for pt in v for x in pt))
    def test_anchors_clear_center(self):
        for a in landmarks(240,41): self.assertGreater(math.hypot(a['x'],a['y'])-1.6*a['radius'],.17*240)

class GlbTests(unittest.TestCase):
    def test_bad_header(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/'bad.glb'; p.write_bytes(b'bad'); self.assertEqual(audit(p)['status'],'FAIL')
    def test_synthetic_glb(self):
        # Valid container with one non-indexed triangle. Not an engine import test.
        doc={'asset':{'version':'2.0'},'buffers':[{'byteLength':36}], 'bufferViews':[{'buffer':0,'byteLength':36}], 'accessors':[{'bufferView':0,'componentType':5126,'count':3,'type':'VEC3','min':[0,0,0],'max':[1,1,0]}], 'meshes':[{'primitives':[{'attributes':{'POSITION':0}}]}], 'nodes':[{'mesh':0}],'scenes':[{'nodes':[0]}],'scene':0}
        def blob(d):
            j=json.dumps(d).encode(); j+=b' '*(-len(j)%4); b=struct.pack('<9f',0,0,0,1,0,0,0,1,0)
            chunks=struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(b),b'BIN\0')+b
            return struct.pack('<4sII',b'glTF',2,len(chunks)+12)+chunks
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/'test.glb'; p.write_bytes(blob(doc)); self.assertEqual(audit(p)['declared_unique_mesh_triangles'],1); self.assertFalse(audit(p)['errors'])
            doc['bufferViews'][0]['byteLength']=99; p.write_bytes(blob(doc)); self.assertTrue(audit(p)['errors'])

if __name__=='__main__': unittest.main()
