export type KeyframeEasing = 'linear' | 'easeIn' | 'easeOut' | 'easeInOut' | 'bounce' | 'elastic' | 'sine' | 'cubic';

export interface KeyframeData {
  time: number; // in seconds
  position: [number, number, number];
  rotation: [number, number, number]; // Euler in degrees (X, Y, Z)
  quaternion?: [number, number, number, number]; // [x, y, z, w] exact quaternion
  easing?: KeyframeEasing;
}

export interface JointTrack {
  jointName: string;
  keyframes: KeyframeData[];
}

export type RigType = 'R6' | 'R15';

export interface AnimationProject {
  id: string;
  name: string;
  fps: number;
  duration: number; // in seconds
  rigType?: RigType;
  tracks: Record<string, JointTrack>;
}

export const R6_PARTS = [
  'HumanoidRootNode',
  'Torso',
  'Head',
  'Left Arm',
  'Right Arm',
  'Left Leg',
  'Right Leg'
] as const;

export const R15_PARTS = [
  'HumanoidRootNode',
  'Head',
  'UpperTorso',
  'LowerTorso',
  'RightUpperArm',
  'RightLowerArm',
  'RightHand',
  'LeftUpperArm',
  'LeftLowerArm',
  'LeftHand',
  'RightUpperLeg',
  'RightLowerLeg',
  'RightFoot',
  'LeftUpperLeg',
  'LeftLowerLeg',
  'LeftFoot'
] as const;

export type R6PartName = typeof R6_PARTS[number];
export type R15PartName = typeof R15_PARTS[number];
export type RigPartName = R6PartName | R15PartName;

// Default initial tracks structure
export function createEmptyProject(name = "Nouvelle Animation", rig: RigType = 'R6'): AnimationProject {
  const parts = rig === 'R15' ? R15_PARTS : R6_PARTS;
  const tracks: Record<string, JointTrack> = {};
  
  parts.forEach(part => {
    tracks[part] = {
      jointName: part,
      keyframes: [
        {
          time: 0,
          position: [0, 0, 0],
          rotation: [0, 0, 0],
          easing: 'easeInOut'
        }
      ]
    };
  });

  return {
    id: Date.now().toString(),
    name,
    fps: 60,
    duration: 2.0,
    rigType: rig,
    tracks
  };
}
