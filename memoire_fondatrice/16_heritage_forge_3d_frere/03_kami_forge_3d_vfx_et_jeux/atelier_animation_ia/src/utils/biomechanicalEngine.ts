import * as THREE from 'three';
import { AnimationProject, KeyframeData, RigType, JointTrack } from '../types/animation';
import { repairKeyframe, normalizeKeyframes } from './animationKinematics';

const kf = (time: number, pos: [number, number, number], rot: [number, number, number], easing: KeyframeData['easing'] = 'easeInOut'): KeyframeData => {
  const euler = new THREE.Euler(
    THREE.MathUtils.degToRad(rot[0]),
    THREE.MathUtils.degToRad(rot[1]),
    THREE.MathUtils.degToRad(rot[2]),
    'XYZ'
  );
  const q = new THREE.Quaternion().setFromEuler(euler).normalize();
  return {
    time,
    position: pos,
    rotation: rot,
    quaternion: [q.x, q.y, q.z, q.w],
    easing
  };
};

/**
 * MASTER PROCEDURAL ANIMATIONS (Studio AAA Handcrafted Curves)
 * True high-density, multi-phase, anatomically grounded choreographies.
 */
export const AAA_MASTER_ANIMATIONS: Record<string, (rig: RigType) => AnimationProject> = {
  kamehameha_blast: (rig: RigType = 'R6') => {
    return {
      id: 'aaa-kamehameha',
      name: "Rayon d'Énergie Kamehameha (AAA Studio)",
      fps: 60,
      duration: 3.6,
      rigType: rig,
      tracks: {
        HumanoidRootNode: {
          jointName: 'HumanoidRootNode',
          keyframes: [
            kf(0, [0, 0, 0], [0, 0, 0]),
            kf(0.5, [0, -0.2, 0], [0, 25, 0], 'easeInOut'),
            kf(1.6, [0, -0.25, 0], [0, 35, 0], 'easeInOut'),
            kf(2.0, [0, -0.15, 0.35], [0, -5, 0], 'easeOut'), // Blast push & recoil slide
            kf(2.8, [0, -0.15, 0.3], [0, 0, 0], 'easeInOut'),
            kf(3.6, [0, 0, 0], [0, 0, 0], 'easeInOut')
          ]
        },
        Torso: {
          jointName: 'Torso',
          keyframes: [
            kf(0, [0, 0, 0], [0, 0, 0]),
            kf(0.5, [0, -0.1, 0], [-10, 35, 5], 'easeInOut'), // Stance coil to right hip
            kf(1.6, [0, -0.15, 0], [-15, 45, 5]),             // Max power concentration
            kf(2.0, [0, -0.05, 0], [-20, -5, 0], 'elastic'),  // Aggressive forward lean into blast!
            kf(2.8, [0, -0.05, 0], [-15, 0, 0]),
            kf(3.6, [0, 0, 0], [0, 0, 0])
          ]
        },
        Head: {
          jointName: 'Head',
          keyframes: [
            kf(0, [0, 0, 0], [0, 0, 0]),
            kf(0.5, [0, 0, 0], [5, -30, 0]),  // Eyes locked forward at target while body coils
            kf(1.6, [0, 0, 0], [10, -40, 0]),
            kf(2.0, [0, 0, 0], [15, 5, 0]),   // Looking through the beam
            kf(2.8, [0, 0, 0], [10, 0, 0]),
            kf(3.6, [0, 0, 0], [0, 0, 0])
          ]
        },
        'Right Arm': {
          jointName: 'Right Arm',
          keyframes: [
            kf(0, [0, 0, 0], [15, 0, 10]),
            kf(0.5, [0, 0, 0], [-55, 30, 25], 'easeInOut'),  // Cupped at right hip
            kf(1.6, [0, 0, 0], [-65, 40, 30]),
            kf(2.0, [0, 0, 0], [90, -18, 0], 'elastic'),     // FORWARD BEAM! Pitch=90, Yaw=-18 towards center
            kf(2.8, [0, 0, 0], [90, -15, 0]),
            kf(3.6, [0, 0, 0], [15, 0, 10])
          ]
        },
        'Left Arm': {
          jointName: 'Left Arm',
          keyframes: [
            kf(0, [0, 0, 0], [15, 0, -10]),
            kf(0.5, [0, 0, 0], [-35, 45, -20], 'easeInOut'), // Crossing chest to join right hand at hip
            kf(1.6, [0, 0, 0], [-45, 50, -25]),
            kf(2.0, [0, 0, 0], [90, 18, 0], 'elastic'),      // FORWARD BEAM! Pitch=90, Yaw=+18 towards center
            kf(2.8, [0, 0, 0], [90, 15, 0]),
            kf(3.6, [0, 0, 0], [15, 0, -10])
          ]
        },
        'Right Leg': {
          jointName: 'Right Leg',
          keyframes: [
            kf(0, [0, 0, 0], [0, 0, 10]),
            kf(0.5, [0, 0, 0], [-35, 15, 20]), // Trailing back leg braced for power
            kf(1.6, [0, 0, 0], [-45, 20, 25]),
            kf(2.0, [0, 0, 0], [-55, 10, 25], 'elastic'),
            kf(2.8, [0, 0, 0], [-40, 5, 20]),
            kf(3.6, [0, 0, 0], [0, 0, 10])
          ]
        },
        'Left Leg': {
          jointName: 'Left Leg',
          keyframes: [
            kf(0, [0, 0, 0], [0, 0, -10]),
            kf(0.5, [0, 0, 0], [40, -15, -20]), // Forward support knee bent in lunge
            kf(1.6, [0, 0, 0], [50, -20, -25]),
            kf(2.0, [0, 0, 0], [60, -10, -25], 'elastic'),
            kf(2.8, [0, 0, 0], [45, -5, -20]),
            kf(3.6, [0, 0, 0], [0, 0, -10])
          ]
        }
      }
    };
  },

  katana_triple_combo: (rig: RigType = 'R6') => {
    const isR15 = rig === 'R15';
    return {
      id: 'aaa-katana-combo',
      name: 'Combo Katana 3 Coups (AAA Studio)',
      fps: 60,
      duration: 3.8,
      rigType: rig,
      tracks: (isR15 ? {
        HumanoidRootNode: { jointName: 'HumanoidRootNode', keyframes: [kf(0, [0,0,0], [0,0,0]), kf(3.8, [0,0,0], [0,0,0])] },
        LowerTorso: {
          jointName: 'LowerTorso',
          keyframes: [
            kf(0, [0, 0, 0], [0, 0, 0], 'easeInOut'),
            kf(0.35, [0, -0.25, 0], [-10, 15, 0], 'easeIn'),
            kf(0.8, [0, -0.1, -0.2], [-15, -25, 0], 'easeOut'),
            kf(1.3, [0, -0.2, 0], [5, 20, 0], 'easeInOut'),
            kf(1.8, [0, -0.25, -0.1], [-10, -45, 0], 'easeOut'),
            kf(2.4, [0, 0.4, 0], [15, 0, 0], 'easeIn'),
            kf(2.9, [0, -0.4, 0], [-30, 0, 0], 'bounce'),
            kf(3.8, [0, -0.1, 0], [-5, 5, 0], 'easeInOut')
          ]
        },
        UpperTorso: {
          jointName: 'UpperTorso',
          keyframes: [
            kf(0, [0, 0, 0], [0, 0, 0], 'easeInOut'),
            kf(0.35, [0, 0, 0], [-15, 35, 5], 'easeIn'),
            kf(0.8, [0, 0, 0], [10, -50, -10], 'easeOut'),
            kf(1.3, [0, 0, 0], [-5, 30, 0], 'easeInOut'),
            kf(1.8, [0, 0, 0], [15, -70, -15], 'easeOut'),
            kf(2.4, [0, 0, 0], [25, 0, 0], 'easeIn'),
            kf(2.9, [0, 0, 0], [-45, 0, 0], 'bounce'),
            kf(3.8, [0, 0, 0], [-5, 10, 0], 'easeInOut')
          ]
        },
        Head: {
          jointName: 'Head',
          keyframes: [
            kf(0, [0, 0, 0], [0, 0, 0]),
            kf(0.35, [0, 0, 0], [5, -25, 0]),
            kf(0.8, [0, 0, 0], [-5, 30, 0]),
            kf(1.8, [0, 0, 0], [-10, 40, 0]),
            kf(2.9, [0, 0, 0], [20, 0, 0]),
            kf(3.8, [0, 0, 0], [0, -5, 0])
          ]
        },
        RightUpperArm: {
          jointName: 'RightUpperArm',
          keyframes: [
            kf(0, [0, 0, 0], [20, 0, 15]),
            kf(0.35, [0, 0, 0], [-70, 30, 60], 'easeIn'),
            kf(0.8, [0, 0, 0], [85, -40, -25], 'easeOut'),
            kf(1.3, [0, 0, 0], [-40, 45, 40]),
            kf(1.8, [0, 0, 0], [95, 0, -45], 'easeOut'),
            kf(2.4, [0, 0, 0], [-90, 0, 30], 'easeIn'),
            kf(2.9, [0, 0, 0], [115, 0, 10], 'bounce'),
            kf(3.8, [0, 0, 0], [40, 15, 20], 'easeInOut')
          ]
        },
        RightLowerArm: {
          jointName: 'RightLowerArm',
          keyframes: [
            kf(0, [0, 0, 0], [45, 0, 0]),
            kf(0.35, [0, 0, 0], [90, 0, 0]),
            kf(0.8, [0, 0, 0], [25, 0, 0]),
            kf(1.8, [0, 0, 0], [30, 0, 0]),
            kf(2.4, [0, 0, 0], [105, 0, 0]),
            kf(2.9, [0, 0, 0], [20, 0, 0]),
            kf(3.8, [0, 0, 0], [55, 0, 0])
          ]
        },
        RightHand: { jointName: 'RightHand', keyframes: [kf(0, [0,0,0], [0,0,0]), kf(2.9, [0,0,0], [-35,0,0]), kf(3.8, [0,0,0], [0,0,0])] },
        LeftUpperArm: {
          jointName: 'LeftUpperArm',
          keyframes: [
            kf(0, [0, 0, 0], [15, 0, -15]),
            kf(0.35, [0, 0, 0], [35, -20, -35]),
            kf(0.8, [0, 0, 0], [-55, 10, -50]),
            kf(1.8, [0, 0, 0], [-60, 20, -45]),
            kf(2.4, [0, 0, 0], [-85, 0, -30]),
            kf(2.9, [0, 0, 0], [105, 0, -15]),
            kf(3.8, [0, 0, 0], [25, -10, -25])
          ]
        },
        LeftLowerArm: { jointName: 'LeftLowerArm', keyframes: [kf(0, [0,0,0], [30,0,0]), kf(0.8, [0,0,0], [35,0,0]), kf(2.9, [0,0,0], [25,0,0]), kf(3.8, [0,0,0], [45,0,0])] },
        LeftHand: { jointName: 'LeftHand', keyframes: [kf(0, [0,0,0], [0,0,0]), kf(3.8, [0,0,0], [0,0,0])] },
        RightUpperLeg: { jointName: 'RightUpperLeg', keyframes: [kf(0, [0,0,0], [0,0,5]), kf(0.8, [0,0,0], [45,-15,10]), kf(2.9, [0,0,0], [55,0,20]), kf(3.8, [0,0,0], [15,0,10])] },
        RightLowerLeg: { jointName: 'RightLowerLeg', keyframes: [kf(0, [0,0,0], [0,0,0]), kf(0.8, [0,0,0], [-55,0,0]), kf(2.9, [0,0,0], [-65,0,0]), kf(3.8, [0,0,0], [-25,0,0])] },
        RightFoot: { jointName: 'RightFoot', keyframes: [kf(0, [0,0,0], [0,0,0]), kf(3.8, [0,0,0], [0,0,0])] },
        LeftUpperLeg: { jointName: 'LeftUpperLeg', keyframes: [kf(0, [0,0,0], [0,0,-5]), kf(0.8, [0,0,0], [-45,15,-15]), kf(2.9, [0,0,0], [-30,0,-20]), kf(3.8, [0,0,0], [-15,0,-10])] },
        LeftLowerLeg: { jointName: 'LeftLowerLeg', keyframes: [kf(0, [0,0,0], [0,0,0]), kf(0.8, [0,0,0], [-25,0,0]), kf(2.9, [0,0,0], [-45,0,0]), kf(3.8, [0,0,0], [-25,0,0])] },
        LeftFoot: { jointName: 'LeftFoot', keyframes: [kf(0, [0,0,0], [0,0,0]), kf(3.8, [0,0,0], [0,0,0])] }
      } : {
        HumanoidRootNode: { jointName: 'HumanoidRootNode', keyframes: [kf(0, [0,0,0], [0,0,0]), kf(3.8, [0,0,0], [0,0,0])] },
        Torso: {
          jointName: 'Torso',
          keyframes: [
            kf(0, [0, 0, 0], [0, 0, 0], 'easeInOut'),
            kf(0.35, [0, -0.25, 0], [-15, 35, 5], 'easeIn'),
            kf(0.8, [0, -0.15, -0.2], [-10, -45, -10], 'easeOut'),
            kf(1.3, [0, -0.2, 0], [0, 30, 0], 'easeInOut'),
            kf(1.8, [0, -0.25, -0.1], [-15, -65, -15], 'easeOut'),
            kf(2.4, [0, 0.45, 0], [25, 0, 0], 'easeIn'),
            kf(2.9, [0, -0.45, 0], [-45, 0, 0], 'bounce'),
            kf(3.8, [0, -0.1, 0], [-5, 10, 0], 'easeInOut')
          ]
        },
        Head: {
          jointName: 'Head',
          keyframes: [
            kf(0, [0, 0, 0], [0, 0, 0]),
            kf(0.35, [0, 0, 0], [5, -25, 0]),
            kf(0.8, [0, 0, 0], [-5, 35, 0]),
            kf(1.8, [0, 0, 0], [-10, 45, 0]),
            kf(2.9, [0, 0, 0], [25, 0, 0]),
            kf(3.8, [0, 0, 0], [0, -5, 0])
          ]
        },
        'Right Arm': {
          jointName: 'Right Arm',
          keyframes: [
            kf(0, [0, 0, 0], [25, 0, 20]),
            kf(0.35, [0, 0, 0], [-80, 35, 65], 'easeIn'),
            kf(0.8, [0, 0, 0], [105, -45, -30], 'easeOut'),
            kf(1.3, [0, 0, 0], [-50, 50, 45]),
            kf(1.8, [0, 0, 0], [110, 0, -55], 'easeOut'),
            kf(2.4, [0, 0, 0], [-110, 0, 35], 'easeIn'),
            kf(2.9, [0, 0, 0], [130, 0, 15], 'bounce'),
            kf(3.8, [0, 0, 0], [45, 15, 25], 'easeInOut')
          ]
        },
        'Left Arm': {
          jointName: 'Left Arm',
          keyframes: [
            kf(0, [0, 0, 0], [20, 0, -20]),
            kf(0.35, [0, 0, 0], [45, -25, -45]),
            kf(0.8, [0, 0, 0], [-65, 15, -60]),
            kf(1.8, [0, 0, 0], [-70, 25, -55]),
            kf(2.4, [0, 0, 0], [-105, 0, -35]),
            kf(2.9, [0, 0, 0], [120, 0, -20]),
            kf(3.8, [0, 0, 0], [30, -10, -30])
          ]
        },
        'Right Leg': {
          jointName: 'Right Leg',
          keyframes: [
            kf(0, [0, 0, 0], [0, 0, 8]),
            kf(0.35, [0, 0, 0], [-35, 15, 20]),
            kf(0.8, [0, 0, 0], [55, -20, 15]),
            kf(1.8, [0, 0, 0], [-45, 25, 25]),
            kf(2.4, [0, 0, 0], [-55, 0, 15]),
            kf(2.9, [0, 0, 0], [65, 0, 25]),
            kf(3.8, [0, 0, 0], [20, 0, 12])
          ]
        },
        'Left Leg': {
          jointName: 'Left Leg',
          keyframes: [
            kf(0, [0, 0, 0], [0, 0, -8]),
            kf(0.35, [0, 0, 0], [45, -15, -20]),
            kf(0.8, [0, 0, 0], [-55, 20, -20]),
            kf(1.8, [0, 0, 0], [50, -20, -20]),
            kf(2.4, [0, 0, 0], [-55, 0, -15]),
            kf(2.9, [0, 0, 0], [-40, 0, -25]),
            kf(3.8, [0, 0, 0], [-20, 0, -12])
          ]
        }
      }) as Record<string, JointTrack>
    };
  },

  parkour_vault_roll: (rig: RigType = 'R6') => {
    const isR15 = rig === 'R15';
    return {
      id: 'aaa-parkour-vault-roll',
      name: 'Parkour Vault & Roulade Pro (AAA Studio)',
      fps: 60,
      duration: 4.2,
      rigType: rig,
      tracks: (isR15 ? {
        HumanoidRootNode: { jointName: 'HumanoidRootNode', keyframes: [kf(0, [0,0,0], [0,0,0]), kf(4.2, [0,0,0], [0,0,0])] },
        LowerTorso: {
          jointName: 'LowerTorso',
          keyframes: [
            kf(0, [0, -0.15, 0], [-15, 0, 0]),
            kf(0.4, [0, 0.1, -0.4], [-25, 10, 0]),
            kf(0.8, [0, 0.65, -0.8], [-35, -20, 15]),
            kf(1.4, [0, 0.8, -1.2], [-55, 0, 0]),
            kf(1.9, [0, -0.45, -1.6], [-120, 0, 0], 'easeIn'),
            kf(2.3, [0, -0.45, -2.0], [-240, 0, 0]),
            kf(2.7, [0, -0.3, -2.3], [-360, 0, 0], 'easeOut'),
            kf(3.4, [0, -0.15, -2.7], [-20, 0, 0]),
            kf(4.2, [0, 0, -3.0], [0, 0, 0])
          ]
        },
        UpperTorso: {
          jointName: 'UpperTorso',
          keyframes: [
            kf(0, [0, 0, 0], [-20, 0, 0]),
            kf(0.8, [0, 0, 0], [-30, 20, 0]),
            kf(1.4, [0, 0, 0], [-45, 0, 0]),
            kf(1.9, [0, 0, 0], [-60, 0, 0]),
            kf(2.7, [0, 0, 0], [-20, 0, 0]),
            kf(4.2, [0, 0, 0], [0, 0, 0])
          ]
        },
        Head: {
          jointName: 'Head',
          keyframes: [
            kf(0, [0, 0, 0], [15, 0, 0]),
            kf(0.8, [0, 0, 0], [25, -10, 0]),
            kf(1.9, [0, 0, 0], [-45, 0, 0]),
            kf(2.7, [0, 0, 0], [20, 0, 0]),
            kf(4.2, [0, 0, 0], [0, 0, 0])
          ]
        },
        RightUpperArm: {
          jointName: 'RightUpperArm',
          keyframes: [
            kf(0, [0, 0, 0], [-55, 0, 20]),
            kf(0.8, [0, 0, 0], [95, 0, 25]),
            kf(1.4, [0, 0, 0], [-80, 0, 45]),
            kf(1.9, [0, 0, 0], [80, 0, -25]),
            kf(2.7, [0, 0, 0], [-65, 0, 30]),
            kf(4.2, [0, 0, 0], [15, 0, 15])
          ]
        },
        RightLowerArm: { jointName: 'RightLowerArm', keyframes: [kf(0, [0,0,0], [45,0,0]), kf(0.8, [0,0,0], [15,0,0]), kf(1.9, [0,0,0], [105,0,0]), kf(4.2, [0,0,0], [30,0,0])] },
        RightHand: { jointName: 'RightHand', keyframes: [kf(0, [0,0,0], [0,0,0]), kf(4.2, [0,0,0], [0,0,0])] },
        LeftUpperArm: {
          jointName: 'LeftUpperArm',
          keyframes: [
            kf(0, [0, 0, 0], [55, 0, -20]),
            kf(0.8, [0, 0, 0], [80, 0, -35]),
            kf(1.4, [0, 0, 0], [-70, 0, -45]),
            kf(1.9, [0, 0, 0], [80, 0, 25]),
            kf(2.7, [0, 0, 0], [55, 0, -30]),
            kf(4.2, [0, 0, 0], [15, 0, -15])
          ]
        },
        LeftLowerArm: { jointName: 'LeftLowerArm', keyframes: [kf(0, [0,0,0], [45,0,0]), kf(1.9, [0,0,0], [105,0,0]), kf(4.2, [0,0,0], [30,0,0])] },
        LeftHand: { jointName: 'LeftHand', keyframes: [kf(0, [0,0,0], [0,0,0]), kf(4.2, [0,0,0], [0,0,0])] },
        RightUpperLeg: { jointName: 'RightUpperLeg', keyframes: [kf(0, [0,0,0], [45,0,10]), kf(0.8, [0,0,0], [-65,0,25]), kf(1.4, [0,0,0], [75,0,15]), kf(1.9, [0,0,0], [105,0,20]), kf(2.7, [0,0,0], [-45,0,10]), kf(4.2, [0,0,0], [0,0,5])] },
        RightLowerLeg: { jointName: 'RightLowerLeg', keyframes: [kf(0, [0,0,0], [-45,0,0]), kf(1.4, [0,0,0], [-95,0,0]), kf(1.9, [0,0,0], [-125,0,0]), kf(2.7, [0,0,0], [-35,0,0]), kf(4.2, [0,0,0], [0,0,0])] },
        RightFoot: { jointName: 'RightFoot', keyframes: [kf(0, [0,0,0], [0,0,0]), kf(4.2, [0,0,0], [0,0,0])] },
        LeftUpperLeg: { jointName: 'LeftUpperLeg', keyframes: [kf(0, [0,0,0], [-45,0,-10]), kf(0.8, [0,0,0], [55,0,-25]), kf(1.4, [0,0,0], [70,0,-15]), kf(1.9, [0,0,0], [105,0,-20]), kf(2.7, [0,0,0], [45,0,-10]), kf(4.2, [0,0,0], [0,0,-5])] },
        LeftLowerLeg: { jointName: 'LeftLowerLeg', keyframes: [kf(0, [0,0,0], [-30,0,0]), kf(1.4, [0,0,0], [-90,0,0]), kf(1.9, [0,0,0], [-125,0,0]), kf(2.7, [0,0,0], [-55,0,0]), kf(4.2, [0,0,0], [0,0,0])] },
        LeftFoot: { jointName: 'LeftFoot', keyframes: [kf(0, [0,0,0], [0,0,0]), kf(4.2, [0,0,0], [0,0,0])] }
      } : {
        HumanoidRootNode: { jointName: 'HumanoidRootNode', keyframes: [kf(0, [0,0,0], [0,0,0]), kf(4.2, [0,0,0], [0,0,0])] },
        Torso: {
          jointName: 'Torso',
          keyframes: [
            kf(0, [0, -0.15, 0], [-25, 0, 0]),
            kf(0.4, [0, 0.1, -0.4], [-35, 10, 0]),
            kf(0.8, [0, 0.7, -0.8], [-45, -20, 15]),
            kf(1.4, [0, 0.85, -1.2], [-65, 0, 0]),
            kf(1.9, [0, -0.45, -1.6], [-125, 0, 0], 'easeIn'),
            kf(2.3, [0, -0.45, -2.0], [-245, 0, 0]),
            kf(2.7, [0, -0.3, -2.3], [-360, 0, 0], 'easeOut'),
            kf(3.4, [0, -0.15, -2.7], [-25, 0, 0]),
            kf(4.2, [0, 0, -3.0], [0, 0, 0])
          ]
        },
        Head: {
          jointName: 'Head',
          keyframes: [
            kf(0, [0, 0, 0], [20, 0, 0]),
            kf(0.8, [0, 0, 0], [30, -10, 0]),
            kf(1.9, [0, 0, 0], [-45, 0, 0]),
            kf(2.7, [0, 0, 0], [25, 0, 0]),
            kf(4.2, [0, 0, 0], [0, 0, 0])
          ]
        },
        'Right Arm': {
          jointName: 'Right Arm',
          keyframes: [
            kf(0, [0, 0, 0], [-65, 0, 25]),
            kf(0.8, [0, 0, 0], [105, 0, 30]),
            kf(1.4, [0, 0, 0], [-90, 0, 50]),
            kf(1.9, [0, 0, 0], [90, 0, -30]),
            kf(2.7, [0, 0, 0], [-75, 0, 35]),
            kf(4.2, [0, 0, 0], [20, 0, 15])
          ]
        },
        'Left Arm': {
          jointName: 'Left Arm',
          keyframes: [
            kf(0, [0, 0, 0], [65, 0, -25]),
            kf(0.8, [0, 0, 0], [90, 0, -40]),
            kf(1.4, [0, 0, 0], [-80, 0, -50]),
            kf(1.9, [0, 0, 0], [90, 0, 30]),
            kf(2.7, [0, 0, 0], [65, 0, -35]),
            kf(4.2, [0, 0, 0], [20, 0, -15])
          ]
        },
        'Right Leg': {
          jointName: 'Right Leg',
          keyframes: [
            kf(0, [0, 0, 0], [55, 0, 15]),
            kf(0.8, [0, 0, 0], [-75, 0, 30]),
            kf(1.4, [0, 0, 0], [85, 0, 20]),
            kf(1.9, [0, 0, 0], [115, 0, 25]),
            kf(2.7, [0, 0, 0], [-55, 0, 15]),
            kf(4.2, [0, 0, 0], [0, 0, 8])
          ]
        },
        'Left Leg': {
          jointName: 'Left Leg',
          keyframes: [
            kf(0, [0, 0, 0], [-55, 0, -15]),
            kf(0.8, [0, 0, 0], [65, 0, -30]),
            kf(1.4, [0, 0, 0], [80, 0, -20]),
            kf(1.9, [0, 0, 0], [115, 0, -25]),
            kf(2.7, [0, 0, 0], [55, 0, -15]),
            kf(4.2, [0, 0, 0], [0, 0, -8])
          ]
        }
      }) as Record<string, JointTrack>
    };
  },

  warhammer_slam: (rig: RigType = 'R6') => {
    return {
      id: 'aaa-warhammer-slam',
      name: 'Frappe Sismique Marteau Lourd (AAA Studio)',
      fps: 60,
      duration: 3.5,
      rigType: rig,
      tracks: {
        HumanoidRootNode: { jointName: 'HumanoidRootNode', keyframes: [kf(0, [0,0,0], [0,0,0]), kf(3.5, [0,0,0], [0,0,0])] },
        Torso: {
          jointName: 'Torso',
          keyframes: [
            kf(0, [0, 0, 0], [0, 0, 0]),
            kf(0.6, [0, -0.2, 0], [-10, 0, 0]),
            kf(1.2, [0, 0.35, 0], [35, 0, 0]),
            kf(1.7, [0, -0.45, 0], [-60, 0, 0], 'bounce'),
            kf(2.5, [0, -0.35, 0], [-45, 0, 0]),
            kf(3.5, [0, 0, 0], [0, 0, 0])
          ]
        },
        Head: {
          jointName: 'Head',
          keyframes: [
            kf(0, [0, 0, 0], [0, 0, 0]),
            kf(1.2, [0, 0, 0], [-30, 0, 0]),
            kf(1.7, [0, 0, 0], [45, 0, 0]),
            kf(3.5, [0, 0, 0], [0, 0, 0])
          ]
        },
        'Right Arm': {
          jointName: 'Right Arm',
          keyframes: [
            kf(0, [0, 0, 0], [15, 0, 10]),
            kf(1.2, [0, 0, 0], [-120, -10, 25], 'easeIn'),
            kf(1.7, [0, 0, 0], [130, 0, 10], 'bounce'),
            kf(2.5, [0, 0, 0], [90, 0, 15]),
            kf(3.5, [0, 0, 0], [15, 0, 10])
          ]
        },
        'Left Arm': {
          jointName: 'Left Arm',
          keyframes: [
            kf(0, [0, 0, 0], [15, 0, -10]),
            kf(1.2, [0, 0, 0], [-120, 10, -25], 'easeIn'),
            kf(1.7, [0, 0, 0], [130, 0, -10], 'bounce'),
            kf(2.5, [0, 0, 0], [90, 0, -15]),
            kf(3.5, [0, 0, 0], [15, 0, -10])
          ]
        },
        'Right Leg': {
          jointName: 'Right Leg',
          keyframes: [
            kf(0, [0, 0, 0], [0, 0, 10]),
            kf(0.6, [0, 0, 0], [-25, 0, 15]),
            kf(1.2, [0, 0, 0], [15, 0, 10]),
            kf(1.7, [0, 0, 0], [-45, 0, 25]),
            kf(3.5, [0, 0, 0], [0, 0, 10])
          ]
        },
        'Left Leg': {
          jointName: 'Left Leg',
          keyframes: [
            kf(0, [0, 0, 0], [0, 0, -10]),
            kf(0.6, [0, 0, 0], [25, 0, -15]),
            kf(1.2, [0, 0, 0], [-15, 0, -10]),
            kf(1.7, [0, 0, 0], [45, 0, -25]),
            kf(3.5, [0, 0, 0], [0, 0, -10])
          ]
        }
      }
    };
  }
};

/**
 * INTELLIGENT BIOMECHANICAL STABILIZER & ENHANCER (BSE)
 * Safely anchors and aligns angles so forward strikes point horizontally forward (+90°)
 * rather than flipping backwards into the sky, and adds real anatomical contrapposto.
 */
export function enhanceAnimationToAAA(project: AnimationProject): AnimationProject {
  const enhancedTracks: Record<string, JointTrack> = {};
  const isR15 = project.rigType === 'R15';
  const duration = project.duration;

  Object.entries(project.tracks).forEach(([jointName, track]) => {
    let kfs = [...track.keyframes].map(k => repairKeyframe(k, jointName, duration, project.rigType || 'R6'));

    const isArm = jointName.includes('Arm');
    const isLeg = jointName.includes('Leg');

    kfs = kfs.map(k => {
      let [pitch, yaw, roll] = k.rotation;

      // CRITICAL CORRECTION: Arms pointing forward (e.g. beam blast, punch)
      // In Three.js/Roblox, horizontal forward is pitch around +90 deg.
      // If pitch is accidentally between 120 and 175, it was meant to be a forward attack
      // or got inverted! Clamp forward attacks to 85° - 100°!
      if (isArm) {
        if (pitch > 115 && pitch <= 175) {
          pitch = 95; // Snap back to true forward beam/strike!
        }
      }

      // If HumanoidRootNode was tilted by mistake, stabilize it
      if (jointName === 'HumanoidRootNode') {
        pitch = Math.max(-15, Math.min(15, pitch));
        roll = Math.max(-10, Math.min(10, roll));
      }

      return repairKeyframe({
        ...k,
        rotation: [pitch, yaw, roll]
      }, jointName, duration, project.rigType || 'R6');
    });

    enhancedTracks[jointName] = {
      jointName,
      keyframes: normalizeKeyframes(kfs)
    };
  });

  // Dynamic Grounding on Torso/LowerTorso
  const torsoTrack = isR15 ? enhancedTracks['LowerTorso'] : enhancedTracks['Torso'];
  const rightLegTrack = isR15 ? enhancedTracks['RightUpperLeg'] : enhancedTracks['RightLeg'];
  const leftLegTrack = isR15 ? enhancedTracks['LeftUpperLeg'] : enhancedTracks['LeftLeg'];

  if (torsoTrack && (rightLegTrack || leftLegTrack)) {
    const updatedTorsoKfs = torsoTrack.keyframes.map(tkf => {
      const rLeg = rightLegTrack?.keyframes.find(lkf => Math.abs(lkf.time - tkf.time) < 0.15);
      const lLeg = leftLegTrack?.keyframes.find(lkf => Math.abs(lkf.time - tkf.time) < 0.15);
      const spread = (rLeg ? Math.abs(rLeg.rotation[0]) : 0) + (lLeg ? Math.abs(lLeg.rotation[0]) : 0);
      let yDip = tkf.position[1];
      if (spread > 50 && yDip > -0.08) {
        yDip = -0.22; // Natural squat in combat stance
      }
      return repairKeyframe({
        ...tkf,
        position: [tkf.position[0], yDip, tkf.position[2]]
      }, isR15 ? 'LowerTorso' : 'Torso', duration, project.rigType || 'R6');
    });

    torsoTrack.keyframes = normalizeKeyframes(updatedTorsoKfs);
  }

  return {
    ...project,
    tracks: enhancedTracks
  };
}
