// Rendu WebGL isolé : ce module n'est importé qu'à l'approche de la scène.
// Aucune boucle permanente. Une image est calculée quand scroll/pointeur/vue change.
import * as T from './vendor/three/three.module.min.js';
import { createGarment } from './garment.js';
import { sceneState } from './cinema-state.mjs';

export async function createScene(host, onContextLost) {
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!gl) throw new Error('WebGL2 unavailable');
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.1;
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(34,1,.1,50);
  let artwork,garment;
  try {
    artwork=await new T.TextureLoader().loadAsync('assets/ninja-artwork.webp');
    artwork.colorSpace=T.SRGBColorSpace;
    artwork.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    garment=createGarment(artwork);
    scene.add(garment);
    scene.add(new T.HemisphereLight(0xf4f2ff,0x242432,1.2));
    const key=new T.DirectionalLight(0xffffff,3.1);key.position.set(-3,5,5);scene.add(key);
    const rim=new T.DirectionalLight(0xc5a5ff,3.8);rim.position.set(4,1,-2);scene.add(rim);
    const fill=new T.DirectionalLight(0xe5e5f7,1.3);fill.position.set(-4,-.5,1);scene.add(fill);
    const back=new T.DirectionalLight(0xf1eedf,2.7);back.position.set(-2,4,-5);scene.add(back);
  } catch(error) { artwork?.dispose();renderer.dispose();throw error; }

  // Ombre au sol analytique, sans texture ni passe d'ombre coûteuse.
  const shadow=new T.Mesh(new T.PlaneGeometry(5,2.6),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 vUv;void main(){vec2 p=(vUv-.5)*2.;float a=exp(-dot(p,p)*5.)*.32;gl_FragColor=vec4(0.,0.,0.,a);}'
  }));
  shadow.rotation.x=-Math.PI/2;shadow.position.y=-1.64;scene.add(shadow);
  let width=1,height=1,disposed=false;
  const onLost=event=>{event.preventDefault();onContextLost();};
  canvas.addEventListener('webglcontextlost',onLost);
  host.append(canvas);

  return {
    resize(){
      const box=host.getBoundingClientRect();width=Math.max(1,box.width);height=Math.max(1,box.height);
      renderer.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<960?1.5:1.75));
      renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();
    },
    render(progress,pointer,manualRotation){
      if(disposed)return;
      const state=sceneState(progress,innerWidth<960);
      if(innerHeight<=540 && innerWidth>=620 && innerWidth<960)state.z*=.74;
      garment.position.set(state.x,state.y,0);
      garment.rotation.set(state.rx+pointer.y*.045,state.ry+pointer.x*.10+manualRotation,state.rz);
      camera.position.set(0,.15,state.z);
      camera.lookAt(0,state.focus,0);
      shadow.position.x=state.x;
      renderer.render(scene,camera);
      return {calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,width:canvas.width,height:canvas.height};
    },
    dispose(){
      if(disposed)return;disposed=true;
      canvas.removeEventListener('webglcontextlost',onLost);
      const geometries=new Set(),materials=new Set();
      scene.traverse(node=>{if(node.geometry)geometries.add(node.geometry);if(node.material)materials.add(node.material);});
      geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());artwork.dispose();
      renderer.dispose();renderer.forceContextLoss();canvas.remove();
    }
  };
}
