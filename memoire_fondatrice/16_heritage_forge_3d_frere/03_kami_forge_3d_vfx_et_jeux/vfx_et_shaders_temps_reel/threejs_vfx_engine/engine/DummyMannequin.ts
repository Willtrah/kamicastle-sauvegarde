import * as THREE from 'three';

export function createRobloxDummy(): THREE.Group {
  const dummy = new THREE.Group();
  dummy.name = 'RobloxDummy';

  const yellowMat = new THREE.MeshStandardMaterial({
    color: 0xf3c448, // Roblox Classic Yellow
    roughness: 0.35,
    metalness: 0.05
  });

  const blueMat = new THREE.MeshStandardMaterial({
    color: 0x00a2ff, // Roblox Classic Blue Shirt
    roughness: 0.35,
    metalness: 0.05
  });

  const navyMat = new THREE.MeshStandardMaterial({
    color: 0x1c2536, // Classic Navy Pants
    roughness: 0.35,
    metalness: 0.05
  });

  // Torso (2 x 2 x 1)
  const torsoGeo = new THREE.BoxGeometry(2.0, 2.0, 1.0);
  const torso = new THREE.Mesh(torsoGeo, blueMat);
  torso.position.set(0, 3.0, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  dummy.add(torso);

  // Head (1.2 x 1.2 x 1.2)
  const headGeo = new THREE.BoxGeometry(1.2, 1.2, 1.2);
  const head = new THREE.Mesh(headGeo, yellowMat);
  head.position.set(0, 4.6, 0);
  head.castShadow = true;
  head.receiveShadow = true;
  dummy.add(head);

  // Simple smiling face on front (-Z)
  const faceCanvas = document.createElement('canvas');
  faceCanvas.width = 128;
  faceCanvas.height = 128;
  const ctx = faceCanvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);
    ctx.fillStyle = '#000000';
    // Eyes
    ctx.beginPath();
    ctx.arc(38, 52, 6, 0, Math.PI * 2);
    ctx.arc(90, 52, 6, 0, Math.PI * 2);
    ctx.fill();
    // Smile
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(64, 68, 22, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  const faceTex = new THREE.CanvasTexture(faceCanvas);
  const faceMat = new THREE.MeshBasicMaterial({ map: faceTex, transparent: true });
  const faceMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), faceMat);
  faceMesh.position.set(0, 4.6, -0.61);
  faceMesh.rotation.set(0, Math.PI, 0);
  dummy.add(faceMesh);

  // Right Arm (1 x 2 x 1)
  const armGeo = new THREE.BoxGeometry(1.0, 2.0, 1.0);
  const rArm = new THREE.Mesh(armGeo, yellowMat);
  rArm.position.set(1.55, 3.0, 0);
  rArm.castShadow = true;
  dummy.add(rArm);

  // Left Arm (1 x 2 x 1)
  const lArm = new THREE.Mesh(armGeo, yellowMat);
  lArm.position.set(-1.55, 3.0, 0);
  lArm.castShadow = true;
  dummy.add(lArm);

  // Right Leg (1 x 2 x 1)
  const legGeo = new THREE.BoxGeometry(1.0, 2.0, 1.0);
  const rLeg = new THREE.Mesh(legGeo, navyMat);
  rLeg.position.set(0.55, 1.0, 0);
  rLeg.castShadow = true;
  dummy.add(rLeg);

  // Left Leg (1 x 2 x 1)
  const lLeg = new THREE.Mesh(legGeo, navyMat);
  lLeg.position.set(-0.55, 1.0, 0);
  lLeg.castShadow = true;
  dummy.add(lLeg);

  return dummy;
}
