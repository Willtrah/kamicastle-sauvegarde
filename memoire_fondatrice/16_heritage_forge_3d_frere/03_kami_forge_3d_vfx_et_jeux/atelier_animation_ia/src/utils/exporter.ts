import * as THREE from 'three';
import { GLTFExporter } from 'three-stdlib';
import { AnimationProject } from '../types/animation';
import { easingAlpha } from './animationKinematics';

// Export GLB file with actual THREE scene meshes & animations
export function exportToGLB(scene: THREE.Scene, animationProject: AnimationProject) {
  const exporter = new GLTFExporter();

  // Create skeleton & tracks for Three.js AnimationClip export
  const tracks: THREE.KeyframeTrack[] = [];

  Object.entries(animationProject.tracks).forEach(([jointName, track]) => {
    if (track.keyframes.length > 0) {
      const times = track.keyframes.map(k => k.time);
      const rotations: number[] = [];
      const positions: number[] = [];

      track.keyframes.forEach(kf => {
        const euler = new THREE.Euler(
          THREE.MathUtils.degToRad(kf.rotation[0]),
          THREE.MathUtils.degToRad(kf.rotation[1]),
          THREE.MathUtils.degToRad(kf.rotation[2]),
          'XYZ'
        );
        const q = new THREE.Quaternion().setFromEuler(euler);
        rotations.push(q.x, q.y, q.z, q.w);
        positions.push(kf.position[0], kf.position[1], kf.position[2]);
      });

      const sanitizeName = jointName.replace(/\s+/g, '');
      tracks.push(new THREE.QuaternionKeyframeTrack(`${sanitizeName}.quaternion`, times, rotations));
      tracks.push(new THREE.VectorKeyframeTrack(`${sanitizeName}.position`, times, positions));
    }
  });

  const clip = new THREE.AnimationClip(animationProject.name, animationProject.duration, tracks);
  const exportScene = scene.clone();

  exporter.parse(
    exportScene,
    (gltf) => {
      let blob: Blob;
      if (gltf instanceof ArrayBuffer) {
        blob = new Blob([gltf], { type: 'application/octet-stream' });
      } else {
        const output = JSON.stringify(gltf, null, 2);
        blob = new Blob([output], { type: 'application/json' });
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${animationProject.name.replace(/[^a-z0-9_-]+/gi, '_')}_${animationProject.rigType || 'R6'}.glb`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    (error) => {
      console.error('Erreur export GLB:', error);
    },
    { binary: true, animations: [clip] }
  );
}

// Helper to construct exact quaternion
function getQuatFromKf(k: any): THREE.Quaternion {
  if (k.quaternion && Array.isArray(k.quaternion) && k.quaternion.length === 4) {
    return new THREE.Quaternion(k.quaternion[0], k.quaternion[1], k.quaternion[2], k.quaternion[3]);
  }
  return new THREE.Quaternion().setFromEuler(new THREE.Euler(
    THREE.MathUtils.degToRad(k.rotation ? k.rotation[0] || 0 : 0),
    THREE.MathUtils.degToRad(k.rotation ? k.rotation[1] || 0 : 0),
    THREE.MathUtils.degToRad(k.rotation ? k.rotation[2] || 0 : 0),
    'XYZ'
  ));
}

// Evaluate exact pose at any timestamp with SLERP
function evaluatePoseAtTime(track: any, time: number) {
  if (!track || !track.keyframes || track.keyframes.length === 0) {
    return { pos: [0, 0, 0], rot: [0, 0, 0] };
  }

  const sorted = [...track.keyframes].sort((a: any, b: any) => a.time - b.time);
  if (time <= sorted[0].time) {
    const k = sorted[0];
    const q = getQuatFromKf(k);
    const e = new THREE.Euler().setFromQuaternion(q, 'XYZ');
    return { pos: k.position || [0, 0, 0], rot: [e.x, e.y, e.z] };
  }

  if (time >= sorted[sorted.length - 1].time) {
    const k = sorted[sorted.length - 1];
    const q = getQuatFromKf(k);
    const e = new THREE.Euler().setFromQuaternion(q, 'XYZ');
    return { pos: k.position || [0, 0, 0], rot: [e.x, e.y, e.z] };
  }

  let prev = sorted[0];
  let next = sorted[sorted.length - 1];
  for (let i = 0; i < sorted.length - 1; i++) {
    if (time >= sorted[i].time && time <= sorted[i + 1].time) {
      prev = sorted[i];
      next = sorted[i + 1];
      break;
    }
  }

  let alpha = 0;
  if (next.time > prev.time) {
    alpha = (time - prev.time) / (next.time - prev.time);
  }

  const qPrev = getQuatFromKf(prev);
  const qNext = getQuatFromKf(next);
  alpha = easingAlpha(next.easing || prev.easing, alpha);
  const qFinal = new THREE.Quaternion().slerpQuaternions(qPrev, qNext, alpha);

  const posFinal: [number, number, number] = [
    THREE.MathUtils.lerp(prev.position ? prev.position[0] : 0, next.position ? next.position[0] : 0, alpha),
    THREE.MathUtils.lerp(prev.position ? prev.position[1] : 0, next.position ? next.position[1] : 0, alpha),
    THREE.MathUtils.lerp(prev.position ? prev.position[2] : 0, next.position ? next.position[2] : 0, alpha)
  ];

  const euler = new THREE.Euler().setFromQuaternion(qFinal, 'XYZ');
  return { pos: posFinal, rot: [euler.x, euler.y, euler.z] };
}

// Export Roblox Lua Script KeyframeSequence compatible with Roblox Studio
export function exportToRobloxLuaScript(animationProject: AnimationProject): string {
  const rig = animationProject.rigType || 'R6';
  const safeName = animationProject.name.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/[\r\n]/g, ' ');
  let lua = `-- Script Générateur de KeyframeSequence Roblox ${rig} Pro
-- Copier et Coller dans la Command Bar de Roblox Studio (en bas de l'écran dans Roblox Studio)

local existingKfs = workspace:FindFirstChild("${safeName}")
if existingKfs then existingKfs:Destroy() end

local kfs = Instance.new("KeyframeSequence")
kfs.Name = "${safeName}"
kfs.Loop = true
kfs.Priority = Enum.AnimationPriority.Action

-- Pose.CFrame is already the local Motor6D transform: identity is the bind pose.
local function toMotorTransform(rx, ry, rz, px, py, pz)
	return CFrame.new(px, py, pz) * CFrame.Angles(rx, ry, rz)
end

`;

  const frameTimes = new Set<number>();
  frameTimes.add(0);
  frameTimes.add(animationProject.duration);
  Object.values(animationProject.tracks).forEach(track => {
    track.keyframes.forEach(kf => frameTimes.add(Number(kf.time.toFixed(3))));
  });

  const sortedTimes = Array.from(frameTimes).sort((a, b) => a - b);

  sortedTimes.forEach((time, index) => {
    const kfVar = `kf_${index}`;
    lua += `local ${kfVar} = Instance.new("Keyframe")\n`;
    lua += `${kfVar}.Time = ${time.toFixed(3)}\n`;
    lua += `${kfVar}.Parent = kfs\n\n`;

    const hierarchy: Record<string, string[]> = rig === 'R15' ? {
      HumanoidRootNode: ['LowerTorso'],
      LowerTorso: ['UpperTorso', 'RightUpperLeg', 'LeftUpperLeg'],
      UpperTorso: ['Head', 'RightUpperArm', 'LeftUpperArm'],
      RightUpperArm: ['RightLowerArm'], RightLowerArm: ['RightHand'],
      LeftUpperArm: ['LeftLowerArm'], LeftLowerArm: ['LeftHand'],
      RightUpperLeg: ['RightLowerLeg'], RightLowerLeg: ['RightFoot'],
      LeftUpperLeg: ['LeftLowerLeg'], LeftLowerLeg: ['LeftFoot']
    } : {
      HumanoidRootNode: ['Torso'],
      Torso: ['Head', 'Right Arm', 'Left Arm', 'Right Leg', 'Left Leg']
    };

    const writePose = (jointName: string, parentVar: string, path: string) => {
      const varName = `pose_${index}_${path.replace(/[^a-zA-Z0-9]/g, '')}`;
      const poseData = evaluatePoseAtTime(animationProject.tracks[jointName], time);
      lua += `local ${varName} = Instance.new("Pose")\n`;
      lua += `${varName}.Name = "${jointName}"\n`;
      lua += `${varName}.Weight = 1\n`;
      lua += `${varName}.EasingStyle = Enum.PoseEasingStyle.Cubic\n`;
      lua += `${varName}.EasingDirection = Enum.PoseEasingDirection.InOut\n`;
      lua += `${varName}.CFrame = toMotorTransform(${poseData.rot[0].toFixed(4)}, ${poseData.rot[1].toFixed(4)}, ${poseData.rot[2].toFixed(4)}, ${poseData.pos[0].toFixed(3)}, ${poseData.pos[1].toFixed(3)}, ${poseData.pos[2].toFixed(3)})\n`;
      lua += `${varName}.Parent = ${parentVar}\n\n`;
      (hierarchy[jointName] || []).forEach((child, childIndex) => writePose(child, varName, `${path}_${childIndex}`));
    };

    writePose('HumanoidRootNode', kfVar, 'root');
  });

  lua += `
-- Placer la KeyframeSequence dans le Workspace de Roblox Studio
kfs.Parent = workspace
print("✅ KeyframeSequence '" .. kfs.Name .. "' importée avec succès dans le Workspace !")
print("👉 Pour l'ouvrir dans l'Animation Editor : Sélectionnez votre Dummy ${rig} -> Ouvrez Animation Editor -> Import -> From Workspace -> Choisir '${safeName}' !")
`;

  return lua;
}
