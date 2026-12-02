/**
 * Moteur mathématique, cinématique et d'orchestration — Ouvrage #02 (Sélection 99 Inter-Intelligences).
 * Regroupe les algorithmes purs extraits des vidéos techniques (testables sous Node et en navigateur sans dépendance) :
 *  1. Carrousel orbital à ressort amorti & vecteur lumière dynamique (sel99_44 · dev3.tech Orbitwell)
 *  2. Partition de verre brisé en 16 facettes (sel99_73 · BrokenByDesign & res_102)
 *  3. Cinématique de colonne vertébrale « Ink Dragon » contrainte en distance (sel99_65)
 *  4. Double attracteur particulaire Galaxie logarithmique <-> Lotus phyllotactique (sel99_96)
 *  5. Pliage origami progressif vers avion en papier (sel99_86 · Foldwell / Joanna Paper)
 *  6. Modèle de mémoire d'agents hibernés sur disque & routage en cascade (sel99_03 Infinity & sel99_59)
 */

export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0 || 1), 0, 1);
  return t * t * (3 - 2 * t);
};

// ---------------------------------------------------------------------------
// 1. Carrousel orbital 3D à ressort indépendant du framerate (sel99_44)
// ---------------------------------------------------------------------------
export function clampDt(dt) {
  if (!Number.isFinite(dt) || dt <= 0) return 1 / 60;
  return Math.min(0.05, Math.max(1 / 240, dt));
}

export function wrapAngularDistance(index, pos, count) {
  if (count <= 0) return 0;
  let d = (((index - pos) % count) + count) % count;
  if (d > count * 0.5) d -= count;
  return d;
}

export function orbitLightVector(px = 0, py = 0) {
  const lx = -0.6 + px * 1.6;
  const ly = 0.5 - py * 1.2;
  const lz = 0.9;
  const inv = 1 / Math.hypot(lx, ly, lz);
  return { x: lx * inv, y: ly * inv, z: lz * inv };
}

export function stepSpringOrbit(state, rawDt, count = 5) {
  const dt = clampDt(rawDt);
  const s = {
    pos: state.pos ?? 0,
    vel: state.vel ?? 0,
    target: state.target ?? 0,
    dragging: Boolean(state.dragging),
    punch: state.punch ?? 0,
    shake: state.shake ?? 0,
    activeIndex: state.activeIndex ?? 0,
    ptX: state.ptX ?? 0,
    ptY: state.ptY ?? 0,
    pointerTargetX: state.pointerTargetX ?? 0,
    pointerTargetY: state.pointerTargetY ?? 0,
  };

  if (!s.dragging) {
    const acc = (s.target - s.pos) * 42 - s.vel * 9;
    s.vel += acc * dt;
    s.pos += s.vel * dt;
  }

  const idx = ((Math.round(s.pos) % count) + count) % count;
  if (idx !== s.activeIndex) {
    s.activeIndex = idx;
    s.punch = 1;
    s.shake = 1;
  }

  s.ptX += (s.pointerTargetX - s.ptX) * 0.06;
  s.ptY += (s.pointerTargetY - s.ptY) * 0.06;
  s.punch *= Math.pow(0.02, dt);
  s.shake *= Math.pow(0.01, dt);

  return {
    ...s,
    light: orbitLightVector(s.ptX, s.ptY),
  };
}

export function projectOrbitPlanet(wrappedDist, count = 5, tiltRad = 0.42, rx = 185, ry = 70, rz = 175) {
  const angle = (wrappedDist / Math.max(1, count)) * Math.PI * 2;
  const x = Math.sin(angle) * rx;
  const zRaw = Math.cos(angle) * rz;
  const y = Math.sin(angle) * ry * Math.sin(tiltRad) - Math.cos(angle) * ry * Math.cos(tiltRad);
  const depthFactor = (zRaw + rz) / (2 * rz || 1); // 0 = fond, 1 = premier plan
  return {
    x,
    y,
    z: zRaw,
    scale: lerp(0.32, 1.0, depthFactor),
    alpha: lerp(0.28, 1.0, depthFactor),
    isForeground: depthFactor > 0.72,
  };
}

// ---------------------------------------------------------------------------
// 2. Géométrie 16 éclats de verre brisé (sel99_73 · BrokenByDesign)
// ---------------------------------------------------------------------------
function seededUnit(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function generateRadialShards(count = 16, width = 460, height = 220, seed = 7) {
  const shards = [];
  const halfW = width * 0.5;
  const halfH = height * 0.5;
  const rings = 2;
  const sectorsPerRing = Math.max(4, Math.ceil(count / rings));
  let id = 0;

  for (let r = 0; r < rings && id < count; r++) {
    const rIn = r === 0 ? 0.06 : 0.48;
    const rOut = r === 0 ? 0.50 : 1.0;
    for (let s = 0; s < sectorsPerRing && id < count; s++) {
      const jitter0 = (seededUnit(seed + id * 3 + 1) - 0.5) * 0.14;
      const jitter1 = (seededUnit(seed + id * 3 + 2) - 0.5) * 0.14;
      const a0 = (s / sectorsPerRing) * Math.PI * 2 + jitter0;
      const a1 = ((s + 1) / sectorsPerRing) * Math.PI * 2 + jitter1;

      const pts = [
        { x: Math.cos(a0) * halfW * rIn, y: Math.sin(a0) * halfH * rIn },
        { x: Math.cos(a0) * halfW * rOut, y: Math.sin(a0) * halfH * rOut },
        { x: Math.cos(a1) * halfW * rOut, y: Math.sin(a1) * halfH * rOut },
        { x: Math.cos(a1) * halfW * rIn, y: Math.sin(a1) * halfH * rIn },
      ];
      const cx = pts.reduce((acc, p) => acc + p.x, 0) / pts.length;
      const cy = pts.reduce((acc, p) => acc + p.y, 0) / pts.length;
      shards.push({
        id: id++,
        ring: r,
        cx,
        cy,
        points: pts,
        jitterTilt: (seededUnit(seed + id * 11) - 0.5) * 0.45,
      });
    }
  }
  return shards;
}

export function computeShardDispersion(shard, pointerNx = 0, pointerNy = 0, shatterAmount = 0.5) {
  const dx = shard.cx - pointerNx * 190;
  const dy = shard.cy - pointerNy * 90;
  const dist = Math.hypot(dx, dy) || 1;
  const proximity = clamp(1 - dist / 260, 0, 1);
  const spread = (8 + proximity * 26) * clamp(shatterAmount, 0, 1.5);
  return {
    tx: (dx / dist) * spread,
    ty: (dy / dist) * spread,
    rotDeg: (dx * 0.06 - dy * 0.04) * shatterAmount + shard.jitterTilt * 18 * shatterAmount,
    glint: clamp(0.25 + proximity * 0.75, 0, 1),
  };
}

// ---------------------------------------------------------------------------
// 3. Cinématique de colonne vertébrale « Ink Dragon » (sel99_65)
// ---------------------------------------------------------------------------
export function createInkSpine(segments = 22, spacing = 11, originX = 0, originY = 0) {
  return Array.from({ length: segments }, (_, i) => ({
    x: originX - i * spacing,
    y: originY,
    angle: 0,
    radius: spineRadiusAt(i, segments),
  }));
}

export function spineRadiusAt(index, total) {
  const u = clamp(index / Math.max(1, total - 1), 0, 1);
  if (u < 0.14) return lerp(7.5, 11.0, u / 0.14); // tête -> nuque
  return lerp(11.0, 1.6, Math.pow((u - 0.14) / 0.86, 0.82)); // corps effilé vers la queue
}

export function stepInkSpine(spine, targetX, targetY, timeSec = 0, spacing = 11) {
  if (!spine.length) return [];
  const next = spine.map((seg) => ({ ...seg }));
  const head = next[0];
  head.x = lerp(head.x, targetX, 0.28);
  head.y = lerp(head.y, targetY, 0.28);
  head.angle = Math.atan2(targetY - head.y, targetX - head.x);

  for (let i = 1; i < next.length; i++) {
    const prev = next[i - 1];
    const cur = next[i];
    const flutter = Math.sin(timeSec * 6.4 - i * 0.55) * 0.14 * (i / next.length);
    const baseAngle = Math.atan2(cur.y - prev.y, cur.x - prev.x) + flutter;
    cur.x = prev.x + Math.cos(baseAngle) * spacing;
    cur.y = prev.y + Math.sin(baseAngle) * spacing;
    cur.angle = baseAngle + Math.PI;
    cur.radius = spineRadiusAt(i, next.length);
  }
  return next;
}

// ---------------------------------------------------------------------------
// 4. Solveur particulaire Galaxie Spirale <-> Lotus Phyllotactique (sel99_96)
// ---------------------------------------------------------------------------
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export function sampleBloomParticle(index, total = 360, phase = 0, morph = 0) {
  const u = (index + 0.5) / Math.max(1, total);

  // État A (morph=0) : galaxie logarithmique à 2 bras
  const arm = index % 2;
  const rGal = Math.sqrt(u) * 145;
  const angGal = u * 8.2 + arm * Math.PI + phase * 0.35;
  const gx = Math.cos(angGal) * rGal;
  const gy = Math.sin(angGal) * rGal * 0.62;

  // État B (morph=1) : rosace lotus / tournesol à cœur brillant + pétales
  const isStem = index >= Math.floor(total * 0.86);
  let lx;
  let ly;
  if (isStem) {
    const su = (index - total * 0.86) / Math.max(1, total * 0.14);
    lx = Math.sin(su * Math.PI + phase * 0.2) * 10;
    ly = 42 + su * 108;
  } else {
    const theta = index * GOLDEN_ANGLE + phase * 0.18;
    const petalWave = 0.72 + 0.36 * Math.abs(Math.cos(theta * 4));
    const rLotus = Math.sqrt(u) * 124 * petalWave;
    lx = Math.cos(theta) * rLotus;
    ly = Math.sin(theta) * rLotus - 22;
  }

  const m = smoothstep(0, 1, morph);
  return {
    x: lerp(gx, lx, m),
    y: lerp(gy, ly, m),
    energy: clamp((1 - Math.sqrt(u)) * 0.75 + 0.25, 0.2, 1),
  };
}

// ---------------------------------------------------------------------------
// 5. Origami Foldwell : Feuille -> Avion en Papier (sel99_86)
// ---------------------------------------------------------------------------
export function computePaperFoldState(progress = 0) {
  const p = clamp(progress, 0, 1);
  const topCornerFold = smoothstep(0.05, 0.45, p);
  const centerCrease = smoothstep(0.35, 0.72, p);
  const wingsSweep = smoothstep(0.62, 0.92, p);
  const launchLift = smoothstep(0.85, 1.0, p);
  const wingSpread = lerp(1.0, 0.42, centerCrease) + wingsSweep * 0.08;
  const noseLength = lerp(0.5, 1.18, wingsSweep);
  const pitchRad = lerp(0, -0.34, launchLift);

  return {
    progress: p,
    topCornerFold,
    centerCrease,
    wingsSweep,
    launchLift,
    wingSpread,
    noseLength,
    pitchRad,
  };
}

// ---------------------------------------------------------------------------
// 6. Modèles mathématiques d'orchestration IA (sel99_03 Infinity & sel99_59)
// ---------------------------------------------------------------------------
export function estimateInfinityRamMB(totalAgents = 75000, activeRatio = 0.1, { activeRamMb = 24, sliceKb = 100 } = {}) {
  const activeCount = Math.max(0, Math.round(totalAgents * clamp(activeRatio, 0, 1)));
  const hibernatedCount = Math.max(0, totalAgents - activeCount);
  const naiveRamMb = totalAgents * activeRamMb;
  const runtimeIndexMb = (hibernatedCount * 8) / 1024; // ~8 Ko pointeur état par tranche
  const hibernatedDiskMb = (hibernatedCount * sliceKb) / 1024;
  const activeFootprintMb = activeCount * activeRamMb + runtimeIndexMb;
  return {
    totalAgents,
    activeCount,
    hibernatedCount,
    naiveRamMb: Math.round(naiveRamMb),
    activeFootprintMb: Math.round(activeFootprintMb),
    hibernatedDiskMb: Math.round(hibernatedDiskMb),
    ramReductionRatio: activeFootprintMb > 0 ? Number((naiveRamMb / activeFootprintMb).toFixed(1)) : 0,
  };
}

export function estimateCascadeCost(totalTasks = 1000, {
  handledByRulesRatio = 0.7,
  handledByClassifierRatio = 0.25,
  frontierUnitCost = 0.03,
  classifierUnitCost = 0.00015,
} = {}) {
  const rulesTasks = Math.round(totalTasks * clamp(handledByRulesRatio, 0, 1));
  const rem = Math.max(0, totalTasks - rulesTasks);
  const classTasks = Math.min(rem, Math.round(totalTasks * clamp(handledByClassifierRatio, 0, 1)));
  const frontierTasks = Math.max(0, totalTasks - rulesTasks - classTasks);
  const baselineCost = totalTasks * frontierUnitCost;
  const cascadeCost = classTasks * classifierUnitCost + frontierTasks * frontierUnitCost;
  return {
    totalTasks,
    rulesTasks,
    classifierTasks: classTasks,
    frontierTasks,
    baselineCostUsd: Number(baselineCost.toFixed(4)),
    cascadeCostUsd: Number(cascadeCost.toFixed(4)),
    savingsFactor: cascadeCost > 0 ? Number((baselineCost / cascadeCost).toFixed(1)) : Infinity,
  };
}
