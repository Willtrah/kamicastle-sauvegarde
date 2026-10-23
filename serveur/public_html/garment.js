// Géométrie originale de présentation, pas un patron industriel.
// Deux panneaux drapés, manches creuses, col et surpiqûres : le volume est réel.
// Les cotes sont artistiques et n'indiquent pas les mesures d'un futur produit.
import * as T from './vendor/three/three.module.min.js';

const TAU = Math.PI * 2;
const mix = T.MathUtils.lerp;

function surface(fn, cols, rows) {
  const points = [], uv = [], indices = [];
  for (let row = 0; row <= rows; row++) {
    for (let col = 0; col <= cols; col++) {
      const u = col / cols, v = row / rows;
      points.push(...fn(u, v)); uv.push(u, v);
      if (row < rows && col < cols) {
        const a = row * (cols + 1) + col, b = a + cols + 1;
        indices.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// Panneau en volume. La même fonction porte le textile, ses coutures et le motif.
function panel(u, v, side) {
  const across = u * 2 - 1;
  const width = .94 + .06 * Math.sin(v * Math.PI * .8);
  const x = across * width;
  const neck = Math.sqrt(Math.max(0, 1 - (across / .34) ** 2));
  const top = 1.18 - .055 * Math.abs(across) - neck * (side > 0 ? .33 : .085);
  const hem = .018 * Math.sin(across * 8) + .015 * Math.cos(across * 17);
  const y = mix(-1.32 + hem, top, v);
  const arc = Math.sqrt(Math.max(0, 1 - across ** 2));
  const folds = .027 * Math.sin(across * 17 + v * 4) * (1 - v * .72)
    + .014 * Math.cos(across * 29 - v * 2) * (1 - v)
    + .027 * Math.sin(across * 8 - v * 8) * Math.sin(v * Math.PI);
  const shoulder = T.MathUtils.smoothstep(v,.78,1);
  const z = side * (mix(.022 + .245 * arc,.247 * neck,shoulder) + folds * arc * (1-shoulder));
  return [x, y, z];
}

function sleeve(u, v, side) {
  const theta = u * TAU;
  const centerX = side * mix(.84, 1.63, v), centerY = mix(.84, .40, v);
  const radius = mix(.34, .315, v);
  const ripple = .014 * Math.sin(theta * 7 + v * 5) * Math.sin(v * Math.PI);
  return [centerX + side * Math.cos(theta) * radius * .48,
    centerY + Math.cos(theta) * radius * .88,
    Math.sin(theta) * (radius * .76 + ripple)];
}

function thread(points, radius, material) {
  const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
  return new T.Mesh(new T.TubeGeometry(curve, points.length * 2, radius, 5, false), material);
}

function cotton(artwork, front = false) {
  const material = new T.MeshStandardMaterial({
    color: 0x282a2e, roughness: .96, metalness: 0,
    side: T.DoubleSide,
  });
  // Le shader projette le PNG original sans le redessiner. La trame et le délavage
  // sont procéduraux, stables et sans animation : aucune texture réseau supplémentaire.
  material.onBeforeCompile = shader => {
    shader.uniforms.uArtwork = { value: artwork };
    shader.vertexShader = 'varying vec2 vClothUV;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\nvClothUV = ${front ? 'vec2((position.x + 1.) / 2., (position.y + 1.32) / 2.5)' : 'uv'};`);
    shader.fragmentShader = `varying vec2 vClothUV;
      uniform sampler2D uArtwork;
      float hashCloth(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noiseCloth(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(hashCloth(i), hashCloth(i+vec2(1.,0.)), f.x),
          mix(hashCloth(i+vec2(0.,1.)), hashCloth(i+vec2(1.,1.)), f.x), f.y);
      }
    ` + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      float wash = noiseCloth(vClothUV*9.)*.11 + noiseCloth(vClothUV*60.)*.16 + noiseCloth(vClothUV*300.)*.18;
      float weave = sin(vClothUV.x*1900.)*sin(vClothUV.y*2200.);
      float weaveFade = 1. - smoothstep(.001,.004,max(fwidth(vClothUV.x),fwidth(vClothUV.y)));
      diffuseColor.rgb *= .76 + wash + weave*.07*weaveFade;
      ${front ? `vec2 inkUV = (vClothUV-vec2(.085,.065))/vec2(.83,.84);
      vec4 ink = texture2D(uArtwork, clamp(inkUV,0.,1.));
      float bounds = step(0.,inkUV.x)*step(inkUV.x,1.)*step(0.,inkUV.y)*step(inkUV.y,1.);
      diffuseColor.rgb = mix(diffuseColor.rgb,ink.rgb * (.88 + wash*.18),ink.a*bounds);` : ''}
    `);
  };
  material.customProgramCacheKey = () => front ? 'jaune-cotton-print-v1' : 'jaune-cotton-v1';
  return material;
}

export function createGarment(artwork) {
  const group = new T.Group();
  const cloth = cotton(artwork), printed = cotton(artwork, true);
  const seam = new T.MeshStandardMaterial({color: 0x393b40, roughness: 1});
  const rib = new T.MeshStandardMaterial({color: 0x222428, roughness: 1, side: T.DoubleSide});
  const add = (geo, mat) => { const mesh = new T.Mesh(geo, mat); group.add(mesh); return mesh; };

  for (const side of [1, -1]) {
    const geo = surface((u,v) => panel(u,v,side), 72, 76);
    // Les normales du panneau arrière doivent regarder vers l'extérieur.
    if (side < 0) {
      const idx = geo.index.array;
      for (let i = 0; i < idx.length; i += 3) [idx[i+1],idx[i+2]] = [idx[i+2],idx[i+1]];
      geo.computeVertexNormals();
    }
    add(geo, side > 0 ? printed : cloth);
    for (const v of [.017, .03]) {
      group.add(thread(Array.from({length: 71},(_,i) => {
        const p = panel(i/70,v,side); p[2] += side*.004; return p;
      }),.0022,seam));
    }
  }

  // Coutures latérales, fermeture des épaules, manches ouvertes à leur extrémité.
  for (const sign of [-1,1]) {
    add(surface((u,v) => {
      const a=panel(sign<0?0:1,v,1), b=panel(sign<0?0:1,v,-1);
      return a.map((x,i)=>mix(x,b[i],u));
    },6,60),cloth);
    add(surface((u,v) => {
      const pu = sign<0?u*.33:.67+u*.33;
      const a=panel(pu,1,1),b=panel(pu,1,-1);
      return a.map((x,i)=>mix(x,b[i],v));
    },24,12),cloth);
    add(surface((u,v)=>sleeve(u,v,sign),64,34),cloth);
    for(const v of [.95,.98]) group.add(thread(Array.from({length:65},(_,i)=>sleeve(i/64,v,sign)),.0025,seam));
    group.add(thread(Array.from({length:65},(_,i)=>sleeve(i/64,.14,sign)),.003,seam));
  }

  // Col ovale creux : les bords avant/arrière suivent la découpe des deux panneaux.
  add(surface((u,v)=>{
    const angle=u*TAU;
    const x=Math.cos(angle)*.337;
    const side=Math.sin(angle)>=0?1:-1;
    const p=panel((x+1)/2,1,side);
    const width=1+v*.17;
    return [x*width,p[1]-v*.042,Math.sin(angle)*(.247+v*.02)+side*.003];
  },128,8),rib);
  group.add(thread(Array.from({length:129},(_,i)=>{
    const a=i/128*TAU, x=Math.cos(a)*.34, side=Math.sin(a)>=0?1:-1;
    const p=panel((x+1)/2,1,side);
    return [x*1.17,p[1]-.047,Math.sin(a)*.268];
  }),.003,seam));
  // Petite étiquette neutre visible dans le col, sans allégation de fabrication.
  const tag=add(new T.PlaneGeometry(.11,.13),new T.MeshStandardMaterial({color:0xddddc8,roughness:1,side:T.DoubleSide}));
  tag.position.set(0,.98,-.22);

  return group;
}
