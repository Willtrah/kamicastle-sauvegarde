import * as THREE from 'three';
import type { KeyframeData, KeyframeEasing, RigType, AnimationProject } from '../types/animation';

type Vec3 = [number, number, number];
type JointRule = { min: Vec3; max: Vec3; allowPosition?: boolean; maxPosition?: Vec3 };

export const R6_RULES: Record<string, JointRule> = {
  HumanoidRootNode: { min: [-65, -180, -65], max: [65, 180, 65], allowPosition: true, maxPosition: [5, 5, 5] },
  Torso: { min: [-75, -110, -65], max: [65, 110, 65], allowPosition: true, maxPosition: [0.8, 1.5, 1.5] },
  Head: { min: [-60, -90, -50], max: [60, 90, 50] },
  'Right Arm': { min: [-180, -135, -180], max: [180, 135, 180] },
  'Left Arm': { min: [-180, -135, -180], max: [180, 135, 180] },
  'Right Leg': { min: [-110, -65, -60], max: [120, 65, 60] },
  'Left Leg': { min: [-110, -65, -60], max: [120, 65, 60] }
};

export const R15_RULES: Record<string, JointRule> = {
  HumanoidRootNode: { min: [-65, -180, -65], max: [65, 180, 65], allowPosition: true, maxPosition: [5, 5, 5] },
  LowerTorso: { min: [-60, -90, -50], max: [50, 90, 50], allowPosition: true, maxPosition: [0.6, 1.5, 1.5] },
  UpperTorso: { min: [-60, -85, -50], max: [55, 85, 50] },
  Head: { min: [-60, -90, -50], max: [60, 90, 50] },
  RightUpperArm: { min: [-180, -135, -180], max: [180, 135, 180] },
  LeftUpperArm: { min: [-180, -135, -180], max: [180, 135, 180] },
  // Elbows bend forward only (0 to +140 deg)
  RightLowerArm: { min: [0, -35, -35], max: [140, 35, 35] },
  LeftLowerArm: { min: [0, -35, -35], max: [140, 35, 35] },
  RightHand: { min: [-65, -60, -60], max: [65, 60, 60] },
  LeftHand: { min: [-65, -60, -60], max: [65, 60, 60] },
  RightUpperLeg: { min: [-115, -70, -60], max: [120, 70, 60] },
  LeftUpperLeg: { min: [-115, -70, -60], max: [120, 70, 60] },
  // Knees bend backward only (-140 to 0 deg)
  RightLowerLeg: { min: [-140, -20, -20], max: [0, 20, 20] },
  LeftLowerLeg: { min: [-140, -20, -20], max: [0, 20, 20] },
  RightFoot: { min: [-60, -35, -35], max: [60, 35, 35] },
  LeftFoot: { min: [-60, -35, -35], max: [60, 35, 35] }
};

const finite = (value: unknown, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/**
 * High-precision easing curves matching Roblox Animation standard
 */
export function easingAlpha(easing: KeyframeEasing | undefined, t: number): number {
  const x = clamp(t, 0, 1);
  if (!easing || easing === 'linear') return x;
  if (easing === 'easeIn') return x * x * x;
  if (easing === 'easeOut') return 1 - Math.pow(1 - x, 3);
  if (easing === 'easeInOut') {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }
  if (easing === 'sine') {
    return -(Math.cos(Math.PI * x) - 1) / 2;
  }
  if (easing === 'cubic') {
    return x * x * (3 - 2 * x);
  }
  if (easing === 'elastic') {
    const c4 = (2 * Math.PI) / 3;
    return x === 0 ? 0 : x === 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * c4) + 1;
  }
  if (easing === 'bounce') {
    const n1 = 7.5625;
    const d1 = 2.75;
    if (x < 1 / d1) return n1 * x * x;
    if (x < 2 / d1) { const y = x - 1.5 / d1; return n1 * y * y + 0.75; }
    if (x < 2.5 / d1) { const y = x - 2.25 / d1; return n1 * y * y + 0.9375; }
    const y = x - 2.625 / d1;
    return n1 * y * y + 0.984375;
  }
  return x * x * (3 - 2 * x);
}

export function repairKeyframe(
  raw: any,
  jointName: string,
  duration: number,
  rig: RigType
): KeyframeData {
  const rules = rig === 'R15' ? R15_RULES : R6_RULES;
  const rule = rules[jointName] || { min: [-180, -180, -180] as Vec3, max: [180, 180, 180] as Vec3 };
  const rotation = [0, 1, 2].map((axis) => clamp(finite(raw?.rotation?.[axis]), rule.min[axis], rule.max[axis])) as Vec3;
  const maxPos = rule.maxPosition || [0, 0, 0];
  const position = [0, 1, 2].map((axis) => rule.allowPosition
    ? clamp(finite(raw?.position?.[axis]), -maxPos[axis], maxPos[axis])
    : 0) as Vec3;
  const euler = new THREE.Euler(...rotation.map(THREE.MathUtils.degToRad) as Vec3, 'XYZ');
  const quaternion = new THREE.Quaternion().setFromEuler(euler).normalize();
  
  const validEasings: KeyframeEasing[] = ['linear', 'easeIn', 'easeOut', 'easeInOut', 'bounce', 'elastic', 'sine', 'cubic'];
  const validEasing = validEasings.includes(raw?.easing) ? raw.easing as KeyframeEasing : 'easeInOut';

  return {
    time: Number(clamp(finite(raw?.time), 0, duration).toFixed(3)),
    position,
    rotation,
    quaternion: [quaternion.x, quaternion.y, quaternion.z, quaternion.w],
    easing: validEasing
  };
}

export function normalizeKeyframes(keyframes: KeyframeData[]): KeyframeData[] {
  const byTime = new Map<number, KeyframeData>();
  keyframes.forEach((keyframe) => byTime.set(keyframe.time, keyframe));
  return [...byTime.values()].sort((a, b) => a.time - b.time);
}

/**
 * Evaluates the animated pose of a track at an arbitrary time with SLERP & Easing
 */
export function sampleTrackAtTime(
  keyframes: KeyframeData[],
  time: number
): { position: Vec3; rotation: Vec3; quaternion: [number, number, number, number] } {
  if (!keyframes || keyframes.length === 0) {
    return { position: [0, 0, 0], rotation: [0, 0, 0], quaternion: [0, 0, 0, 1] };
  }

  const sorted = [...keyframes].sort((a, b) => a.time - b.time);
  if (time <= sorted[0].time) {
    const k = sorted[0];
    return { position: k.position, rotation: k.rotation, quaternion: k.quaternion || [0, 0, 0, 1] };
  }
  if (time >= sorted[sorted.length - 1].time) {
    const k = sorted[sorted.length - 1];
    return { position: k.position, rotation: k.rotation, quaternion: k.quaternion || [0, 0, 0, 1] };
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

  const span = next.time - prev.time;
  let alpha = span > 0.0001 ? (time - prev.time) / span : 0;
  alpha = easingAlpha(next.easing || prev.easing, alpha);

  const p0 = new THREE.Vector3(...prev.position);
  const p1 = new THREE.Vector3(...next.position);
  const p = new THREE.Vector3().lerpVectors(p0, p1, alpha);

  const q0 = prev.quaternion 
    ? new THREE.Quaternion(...prev.quaternion)
    : new THREE.Quaternion().setFromEuler(new THREE.Euler(...prev.rotation.map(THREE.MathUtils.degToRad) as Vec3, 'XYZ'));
  const q1 = next.quaternion 
    ? new THREE.Quaternion(...next.quaternion)
    : new THREE.Quaternion().setFromEuler(new THREE.Euler(...next.rotation.map(THREE.MathUtils.degToRad) as Vec3, 'XYZ'));

  const q = new THREE.Quaternion().copy(q0).slerp(q1, alpha);
  const euler = new THREE.Euler().setFromQuaternion(q, 'XYZ');

  return {
    position: [p.x, p.y, p.z],
    rotation: [
      THREE.MathUtils.radToDeg(euler.x),
      THREE.MathUtils.radToDeg(euler.y),
      THREE.MathUtils.radToDeg(euler.z)
    ],
    quaternion: [q.x, q.y, q.z, q.w]
  };
}
