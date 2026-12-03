import { AnimationProject, R6_PARTS } from '../types/animation';

export interface AnimationDiagnosticReport {
  timestamp: string;
  project: AnimationProject;
  summary: {
    name: string;
    duration: number;
    fps: number;
    totalKeyframes: number;
    partKeyframeCounts: Record<string, number>;
  };
  limbAnalysis: {
    rightArmFacing: string;
    leftArmFacing: string;
    torsoLean: string;
    headDirection: string;
  };
}

export function generateDiagnosticReport(project: AnimationProject): AnimationDiagnosticReport {
  let totalKfs = 0;
  const partCounts: Record<string, number> = {};

  R6_PARTS.forEach((part) => {
    const kfs = project.tracks[part]?.keyframes || [];
    partCounts[part] = kfs.length;
    totalKfs += kfs.length;
  });

  // Analyze limb behavior at peak attack/action timestamp
  const peakTime = project.duration * 0.5;
  const rightArmKfs = project.tracks['Right Arm']?.keyframes || [];
  const leftArmKfs = project.tracks['Left Arm']?.keyframes || [];
  const torsoKfs = project.tracks['Torso']?.keyframes || [];
  const headKfs = project.tracks['Head']?.keyframes || [];

  const findNearest = (kfs: any[]) => {
    if (kfs.length === 0) return null;
    return kfs.reduce((prev, curr) => Math.abs(curr.time - peakTime) < Math.abs(prev.time - peakTime) ? curr : prev);
  };

  const rArmPeak = findNearest(rightArmKfs);
  const lArmPeak = findNearest(leftArmKfs);
  const torsoPeak = findNearest(torsoKfs);
  const headPeak = findNearest(headKfs);

  const getArmFacing = (kf: any) => {
    if (!kf) return 'Neutre';
    const rx = kf.rotation?.[0] || 0;
    if (rx > 30) return `Orienté vers l'AVANT (Écran) [${rx}°]`;
    if (rx < -30) return `Orienté vers l'ARRIÈRE (Dos) [${rx}°]`;
    return `Latéral/Neutre [${rx}°]`;
  };

  const getTorsoFacing = (kf: any) => {
    if (!kf) return 'Neutre';
    const rx = kf.rotation?.[0] || 0;
    if (rx < -10) return `Penché vers l'AVANT [${rx}°]`;
    if (rx > 10) return `Arqué vers l'ARRIÈRE [${rx}°]`;
    return `Droit [${rx}°]`;
  };

  const getHeadFacing = (kf: any) => {
    if (!kf) return 'Neutre';
    const rx = kf.rotation?.[0] || 0;
    if (rx < -10) return `Regarde vers le BAS / Route [${rx}°]`;
    if (rx > 10) return `Regarde vers le HAUT / Ciel [${rx}°]`;
    return `Regard droit [${rx}°]`;
  };

  return {
    timestamp: new Date().toISOString(),
    project,
    summary: {
      name: project.name,
      duration: project.duration,
      fps: project.fps,
      totalKeyframes: totalKfs,
      partKeyframeCounts: partCounts
    },
    limbAnalysis: {
      rightArmFacing: getArmFacing(rArmPeak),
      leftArmFacing: getArmFacing(lArmPeak),
      torsoLean: getTorsoFacing(torsoPeak),
      headDirection: getHeadFacing(headPeak)
    }
  };
}

export async function syncAnimationTelemetry(project: AnimationProject): Promise<void> {
  try {
    const report = generateDiagnosticReport(project);
    const payload = JSON.stringify(report, null, 2);

    // 1. LocalStorage cache
    localStorage.setItem('roblox_current_animation_telemetry', payload);

    // 2. Dev server disk sync
    await fetch('/api/sync-animation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload
    }).catch(() => {
      // Ignore if dev server endpoint not responding in static build
    });
  } catch (err) {
    console.warn('Telemetry sync error:', err);
  }
}
