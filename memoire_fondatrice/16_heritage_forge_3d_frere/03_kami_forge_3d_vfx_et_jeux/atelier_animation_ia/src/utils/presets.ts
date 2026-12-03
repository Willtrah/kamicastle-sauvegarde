import { AnimationProject } from '../types/animation';

// Helper to create keyframe
const kf = (time: number, pos: [number, number, number], rot: [number, number, number]): any => ({
  time,
  position: pos,
  rotation: rot,
  easing: 'easeInOut'
});

export const PRESET_ANIMATIONS: Record<string, AnimationProject> = {
  tpose: {
    id: 'preset-tpose',
    name: 'Pose T (Neutre / Fixe)',
    fps: 60,
    duration: 2.0,
    tracks: {
      HumanoidRootNode: { jointName: 'HumanoidRootNode', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(2.0, [0, 0, 0], [0, 0, 0])] },
      Torso: { jointName: 'Torso', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(2.0, [0, 0, 0], [0, 0, 0])] },
      Head: { jointName: 'Head', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(2.0, [0, 0, 0], [0, 0, 0])] },
      'Right Arm': { jointName: 'Right Arm', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(2.0, [0, 0, 0], [0, 0, 0])] },
      'Left Arm': { jointName: 'Left Arm', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(2.0, [0, 0, 0], [0, 0, 0])] },
      'Right Leg': { jointName: 'Right Leg', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(2.0, [0, 0, 0], [0, 0, 0])] },
      'Left Leg': { jointName: 'Left Leg', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(2.0, [0, 0, 0], [0, 0, 0])] }
    }
  },
  idle: {
    id: 'preset-idle',
    name: 'R6 Idle (Respiration)',
    fps: 60,
    duration: 2.0,
    tracks: {
      HumanoidRootNode: { jointName: 'HumanoidRootNode', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(1.0, [0, -0.05, 0], [0, 0, 0]), kf(2.0, [0, 0, 0], [0, 0, 0])] },
      Torso: { jointName: 'Torso', keyframes: [kf(0, [0, 0, 0], [2, 0, 0]), kf(1.0, [0, 0, 0], [-2, 0, 0]), kf(2.0, [0, 0, 0], [2, 0, 0])] },
      Head: { jointName: 'Head', keyframes: [kf(0, [0, 0, 0], [-2, 0, 0]), kf(1.0, [0, 0, 0], [3, 0, 0]), kf(2.0, [0, 0, 0], [-2, 0, 0])] },
      'Right Arm': { jointName: 'Right Arm', keyframes: [kf(0, [0, 0, 0], [0, 0, 8]), kf(1.0, [0, 0, 0], [0, 0, 12]), kf(2.0, [0, 0, 0], [0, 0, 8])] },
      'Left Arm': { jointName: 'Left Arm', keyframes: [kf(0, [0, 0, 0], [0, 0, -8]), kf(1.0, [0, 0, 0], [0, 0, -12]), kf(2.0, [0, 0, 0], [0, 0, -8])] },
      'Right Leg': { jointName: 'Right Leg', keyframes: [kf(0, [0, 0, 0], [0, 0, 2]), kf(2.0, [0, 0, 0], [0, 0, 2])] },
      'Left Leg': { jointName: 'Left Leg', keyframes: [kf(0, [0, 0, 0], [0, 0, -2]), kf(2.0, [0, 0, 0], [0, 0, -2])] }
    }
  },
  walk: {
    id: 'preset-walk',
    name: 'R6 Marche Classique',
    fps: 60,
    duration: 1.2,
    tracks: {
      HumanoidRootNode: { jointName: 'HumanoidRootNode', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(0.3, [0, 0.08, 0], [0, 0, 0]), kf(0.6, [0, 0, 0], [0, 0, 0]), kf(0.9, [0, 0.08, 0], [0, 0, 0]), kf(1.2, [0, 0, 0], [0, 0, 0])] },
      Torso: { jointName: 'Torso', keyframes: [kf(0, [0, 0, 0], [5, 0, 0]), kf(0.6, [0, 0, 0], [5, 0, 0]), kf(1.2, [0, 0, 0], [5, 0, 0])] },
      Head: { jointName: 'Head', keyframes: [kf(0, [0, 0, 0], [-5, 0, 0]), kf(1.2, [0, 0, 0], [-5, 0, 0])] },
      'Right Arm': { jointName: 'Right Arm', keyframes: [kf(0, [0, 0, 0], [-35, 0, 0]), kf(0.6, [0, 0, 0], [35, 0, 0]), kf(1.2, [0, 0, 0], [-35, 0, 0])] },
      'Left Arm': { jointName: 'Left Arm', keyframes: [kf(0, [0, 0, 0], [35, 0, 0]), kf(0.6, [0, 0, 0], [-35, 0, 0]), kf(1.2, [0, 0, 0], [35, 0, 0])] },
      'Right Leg': { jointName: 'Right Leg', keyframes: [kf(0, [0, 0, 0], [40, 0, 0]), kf(0.6, [0, 0, 0], [-40, 0, 0]), kf(1.2, [0, 0, 0], [40, 0, 0])] },
      'Left Leg': { jointName: 'Left Leg', keyframes: [kf(0, [0, 0, 0], [-40, 0, 0]), kf(0.6, [0, 0, 0], [40, 0, 0]), kf(1.2, [0, 0, 0], [-40, 0, 0])] }
    }
  },
  wave: {
    id: 'preset-wave',
    name: 'R6 Salut (Coucou)',
    fps: 60,
    duration: 1.5,
    tracks: {
      HumanoidRootNode: { jointName: 'HumanoidRootNode', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(1.5, [0, 0, 0], [0, 0, 0])] },
      Torso: { jointName: 'Torso', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(1.5, [0, 0, 0], [0, 0, 0])] },
      Head: { jointName: 'Head', keyframes: [kf(0, [0, 0, 0], [0, -10, 0]), kf(0.75, [0, 0, 0], [0, 10, 0]), kf(1.5, [0, 0, 0], [0, -10, 0])] },
      'Right Arm': { jointName: 'Right Arm', keyframes: [kf(0, [0, 0, 0], [0, 0, 140]), kf(0.35, [0, 0, 0], [0, 20, 160]), kf(0.7, [0, 0, 0], [0, -20, 130]), kf(1.05, [0, 0, 0], [0, 20, 160]), kf(1.5, [0, 0, 0], [0, 0, 0])] },
      'Left Arm': { jointName: 'Left Arm', keyframes: [kf(0, [0, 0, 0], [0, 0, -10]), kf(1.5, [0, 0, 0], [0, 0, -10])] },
      'Right Leg': { jointName: 'Right Leg', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(1.5, [0, 0, 0], [0, 0, 0])] },
      'Left Leg': { jointName: 'Left Leg', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(1.5, [0, 0, 0], [0, 0, 0])] }
    }
  },
  zombie: {
    id: 'preset-zombie',
    name: 'R6 Marche Zombie',
    fps: 60,
    duration: 1.6,
    tracks: {
      HumanoidRootNode: { jointName: 'HumanoidRootNode', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(0.8, [0, -0.06, 0], [0, 0, 0]), kf(1.6, [0, 0, 0], [0, 0, 0])] },
      Torso: { jointName: 'Torso', keyframes: [kf(0, [0, 0, 0], [20, 5, 0]), kf(0.8, [0, 0, 0], [20, -5, 0]), kf(1.6, [0, 0, 0], [20, 5, 0])] },
      Head: { jointName: 'Head', keyframes: [kf(0, [0, 0, 0], [10, 0, 15]), kf(0.8, [0, 0, 0], [10, 0, -15]), kf(1.6, [0, 0, 0], [10, 0, 15])] },
      'Right Arm': { jointName: 'Right Arm', keyframes: [kf(0, [0, 0, 0], [-90, -10, 0]), kf(0.8, [0, 0, 0], [-85, 10, 0]), kf(1.6, [0, 0, 0], [-90, -10, 0])] },
      'Left Arm': { jointName: 'Left Arm', keyframes: [kf(0, [0, 0, 0], [-85, 10, 0]), kf(0.8, [0, 0, 0], [-90, -10, 0]), kf(1.6, [0, 0, 0], [-85, 10, 0])] },
      'Right Leg': { jointName: 'Right Leg', keyframes: [kf(0, [0, 0, 0], [25, 0, 0]), kf(0.8, [0, 0, 0], [-25, 0, 0]), kf(1.6, [0, 0, 0], [25, 0, 0])] },
      'Left Leg': { jointName: 'Left Leg', keyframes: [kf(0, [0, 0, 0], [-25, 0, 0]), kf(0.8, [0, 0, 0], [25, 0, 0]), kf(1.6, [0, 0, 0], [-25, 0, 0])] }
    }
  },
  dance: {
    id: 'preset-dance',
    name: 'R6 Danse Épique',
    fps: 60,
    duration: 1.6,
    tracks: {
      HumanoidRootNode: { jointName: 'HumanoidRootNode', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(0.4, [0, 0.2, 0], [0, 15, 0]), kf(0.8, [0, 0, 0], [0, 0, 0]), kf(1.2, [0, 0.2, 0], [0, -15, 0]), kf(1.6, [0, 0, 0], [0, 0, 0])] },
      Torso: { jointName: 'Torso', keyframes: [kf(0, [0, 0, 0], [0, 0, -10]), kf(0.4, [0, 0, 0], [0, 0, 10]), kf(0.8, [0, 0, 0], [0, 0, -10]), kf(1.2, [0, 0, 0], [0, 0, 10]), kf(1.6, [0, 0, 0], [0, 0, -10])] },
      Head: { jointName: 'Head', keyframes: [kf(0, [0, 0, 0], [0, 0, 15]), kf(0.4, [0, 0, 0], [0, 0, -15]), kf(0.8, [0, 0, 0], [0, 0, 15]), kf(1.2, [0, 0, 0], [0, 0, -15]), kf(1.6, [0, 0, 0], [0, 0, 15])] },
      'Right Arm': { jointName: 'Right Arm', keyframes: [kf(0, [0, 0, 0], [0, 0, 120]), kf(0.4, [0, 0, 0], [45, 0, 60]), kf(0.8, [0, 0, 0], [0, 0, 120]), kf(1.2, [0, 0, 0], [45, 0, 60]), kf(1.6, [0, 0, 0], [0, 0, 120])] },
      'Left Arm': { jointName: 'Left Arm', keyframes: [kf(0, [0, 0, 0], [45, 0, -60]), kf(0.4, [0, 0, 0], [0, 0, -120]), kf(0.8, [0, 0, 0], [45, 0, -60]), kf(1.2, [0, 0, 0], [0, 0, -120]), kf(1.6, [0, 0, 0], [45, 0, -60])] },
      'Right Leg': { jointName: 'Right Leg', keyframes: [kf(0, [0, 0, 0], [0, 0, 15]), kf(0.4, [0, 0, 0], [-20, 0, 0]), kf(0.8, [0, 0, 0], [0, 0, 15]), kf(1.2, [0, 0, 0], [-20, 0, 0]), kf(1.6, [0, 0, 0], [0, 0, 15])] },
      'Left Leg': { jointName: 'Left Leg', keyframes: [kf(0, [0, 0, 0], [-20, 0, 0]), kf(0.4, [0, 0, 0], [0, 0, -15]), kf(0.8, [0, 0, 0], [-20, 0, 0]), kf(1.2, [0, 0, 0], [0, 0, -15]), kf(1.6, [0, 0, 0], [-20, 0, 0])] }
    }
  },
  sword: {
    id: 'preset-sword',
    name: 'R6 Coup d\'Épée',
    fps: 60,
    duration: 1.0,
    tracks: {
      HumanoidRootNode: { jointName: 'HumanoidRootNode', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(0.3, [0, -0.1, 0.2], [0, -30, 0]), kf(0.6, [0, 0, -0.2], [0, 45, 0]), kf(1.0, [0, 0, 0], [0, 0, 0])] },
      Torso: { jointName: 'Torso', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(0.3, [0, 0, 0], [15, -40, 0]), kf(0.6, [0, 0, 0], [20, 60, 0]), kf(1.0, [0, 0, 0], [0, 0, 0])] },
      Head: { jointName: 'Head', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(0.3, [0, 0, 0], [0, 30, 0]), kf(0.6, [0, 0, 0], [0, -45, 0]), kf(1.0, [0, 0, 0], [0, 0, 0])] },
      'Right Arm': { jointName: 'Right Arm', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(0.3, [0, 0, 0], [-120, -40, 45]), kf(0.6, [0, 0, 0], [45, 90, -30]), kf(1.0, [0, 0, 0], [0, 0, 0])] },
      'Left Arm': { jointName: 'Left Arm', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(0.3, [0, 0, 0], [-30, 0, -30]), kf(0.6, [0, 0, 0], [-60, 0, -20]), kf(1.0, [0, 0, 0], [0, 0, 0])] },
      'Right Leg': { jointName: 'Right Leg', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(0.3, [0, 0, 0], [-20, 0, 0]), kf(0.6, [0, 0, 0], [40, 0, 0]), kf(1.0, [0, 0, 0], [0, 0, 0])] },
      'Left Leg': { jointName: 'Left Leg', keyframes: [kf(0, [0, 0, 0], [0, 0, 0]), kf(0.3, [0, 0, 0], [30, 0, 0]), kf(0.6, [0, 0, 0], [-30, 0, 0]), kf(1.0, [0, 0, 0], [0, 0, 0])] }
    }
  }
};
