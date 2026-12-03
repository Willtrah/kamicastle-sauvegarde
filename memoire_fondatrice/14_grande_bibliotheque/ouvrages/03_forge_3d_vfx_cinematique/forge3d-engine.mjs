/**
 * Moteur mathématique, PBR, VFX & Cinématique — Ouvrage #03 (Héritage Forge 3D).
 * Algorithmes purs extraits des implémentations vérifiées du Secteur 16 (testables sous Node et navigateur) :
 *  1. Relief FBM, crêtes & lit de rivière smoothstep (britannia_endless_plains_v2/terrain_math.py)
 *  2. Dérivation PBR Height → Normale tangente Sobel & Roughness (Veilleur/build_surface_maps.py)
 *  3. Flipbook 4×4 UV & Retiming 24 i/s → 120 i/s (AnimeVFXPack/animate_vfx_pack.py)
 *  4. Extension non-uniforme d'os & hitbox capsule Godot 4 (goku_nyoibo/NyoiboController.gd)
 *  5. Cône lampe torche, collision Cercle-vs-AABB & souffle horreur (la_chambre_des_marees_3d/game.js)
 *  6. Courbe biomécanique marche horreur + pré-validateur binaire GLB 2.0 (plan_marche + audit_glb.py)
 */

export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (e0, e1, x) => {
  const span = Math.abs(e1 - e0) < 1e-9 ? 1 : (e1 - e0);
  const t = clamp((x - e0) / span, 0, 1);
  return t * t * (3 - 2 * t);
};

// ---------------------------------------------------------------------------
// 1. Relief FBM déterministe & lit de rivière (britannia/terrain_math.py)
// ---------------------------------------------------------------------------
export function hash2D(ix, iy, seed = 7319) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export function valueNoise2D(x, y, seedOffset = 0, seed = 7319) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const s = (seed + Math.trunc(seedOffset * 7919)) | 0;
  const a = hash2D(ix, iy, s);
  const b = hash2D(ix + 1, iy, s);
  const c = hash2D(ix, iy + 1, s);
  const d = hash2D(ix + 1, iy + 1, s);
  return lerp(lerp(a, b, sx), lerp(c, d, sx), sy) * 2 - 1;
}

export function fbm2D(x, y, octaves = 5, seedOffset = 0, seed = 7319) {
  let total = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    total += valueNoise2D(x * freq, y * freq, seedOffset + i * 11.31, seed) * amp;
    norm += amp;
    freq *= 2.03;
    amp *= 0.5;
  }
  return total / (norm || 1e-9);
}

export function terrainHeight2D(x, y, seed = 7319) {
  let h = 4.2;
  h += fbm2D((x + 30) * 0.0065, (y - 10) * 0.005, 5, 1.1, seed) * 10.0;
  h += fbm2D((x - y) * 0.013, (x + y) * 0.008, 3, 6.7, seed) * 2.2;
  h += Math.sin((x + 35) * 0.018) * 1.8;

  const ar = Math.hypot((x + 8) / 1.1, (y - 24) / 0.9);
  const arena = 1 - smoothstep(27, 47, ar);
  const crown = 5.8 + fbm2D(x * 0.026, y * 0.026, 2, 17, seed) * 0.55;
  h = lerp(h, crown, arena * 0.82);

  const ry = -12 + Math.sin((x + 42) * 0.023) * 17 + Math.sin((x - 20) * 0.057) * 4.5;
  const d = Math.abs(y - ry);
  const rw = 4.8 + 1.15 * Math.sin(x * 0.031 + 0.7);
  const bank = 1 - smoothstep(rw * 0.65, rw * 2.8, d);
  const bed = 1 - smoothstep(rw * 0.15, rw * 0.95, d);
  const flow = 1.4 - ((x + 125) / 250) * 2.4;
  h -= bank * 1.9;
  h = lerp(h, flow, bed * 0.88);
  return h;
}

// ---------------------------------------------------------------------------
// 2. Dérivation PBR Height → Normale Tangente Sobel & Roughness (Veilleur)
// ---------------------------------------------------------------------------
export function deriveNormalFromHeight(hLeft, hRight, hUp, hDown, strength = 8.0) {
  const dx = hRight - hLeft;
  const dy = hDown - hUp;
  const nx = -dx * strength;
  const ny = -dy * strength;
  const nz = 1.0;
  const len = Math.hypot(nx, ny, nz) || 1;
  return {
    nx: nx / len,
    ny: ny / len,
    nz: nz / len,
    rgb: [
      Math.round(clamp((nx / len) * 0.5 + 0.5, 0, 1) * 255),
      Math.round(clamp((ny / len) * 0.5 + 0.5, 0, 1) * 255),
      Math.round(clamp((nz / len) * 0.5 + 0.5, 0, 1) * 255),
    ],
  };
}

export function deriveRoughnessFromHeight(height01, base = 0.82, gain = 0.22) {
  return clamp(base + (clamp(height01, 0, 1) - 0.5) * gain, 0.68, 0.96);
}

// ---------------------------------------------------------------------------
// 3. Flipbook 4×4 Atlas & Retiming 24 i/s → 120 i/s (AnimeVFXPack)
// ---------------------------------------------------------------------------
export function retimeFrame24To120(sourceFrame, sourceFps = 24, targetFps = 120) {
  const ratio = Math.max(1, Math.trunc(targetFps / sourceFps));
  return 1 + (sourceFrame - 1) * ratio;
}

export function flipbookCellUV(frameIndex, cols = 4, rows = 4) {
  const total = Math.max(1, cols * rows);
  const idx = ((Math.trunc(frameIndex) % total) + total) % total;
  const col = idx % cols;
  const row = Math.floor(idx / cols);
  const du = 1 / cols;
  const dv = 1 / rows;
  return {
    index: idx,
    col,
    row,
    u0: col * du,
    v0: row * dv,
    u1: (col + 1) * du,
    v1: (row + 1) * dv,
  };
}

// ---------------------------------------------------------------------------
// 4. Extension d'os non-uniforme & Hitbox Capsule (NyoiboController.gd)
// ---------------------------------------------------------------------------
export function stepNyoiboExtension(state, dt = 1 / 60, params = {}) {
  const baseLength = params.baseLength ?? 1.45;
  const maxExt = params.maxExtension ?? 15.0;
  const extSpeed = params.extendSpeed ?? 25.0;
  const retSpeed = params.retractSpeed ?? 35.0;

  const targetTop = clamp(state.targetTopExt ?? 0, 0, maxExt);
  const targetBot = clamp(state.targetBotExt ?? 0, 0, maxExt);
  const curTop = state.currentTopExt ?? 0;
  const curBot = state.currentBotExt ?? 0;

  const moveToward = (cur, target, maxDelta) => {
    if (Math.abs(target - cur) <= maxDelta) return target;
    return cur + Math.sign(target - cur) * maxDelta;
  };

  const spdTop = targetTop > curTop ? extSpeed : retSpeed;
  const spdBot = targetBot > curBot ? extSpeed : retSpeed;
  const nextTop = moveToward(curTop, targetTop, spdTop * dt);
  const nextBot = moveToward(curBot, targetBot, spdBot * dt);

  return {
    currentTopExt: nextTop,
    currentBotExt: nextBot,
    targetTopExt: targetTop,
    targetBotExt: targetBot,
    capsuleHeight: baseLength + nextTop + nextBot,
    capsuleCenterY: (nextTop - nextBot) * 0.5,
  };
}

// ---------------------------------------------------------------------------
// 5. Cône Lampe Torche, Collision Cercle-vs-AABB & Souffle (Chambre des Marées)
// ---------------------------------------------------------------------------
export function resolveCircleAabb(px, pz, radius, box) {
  const cx = clamp(px, box.minX, box.maxX);
  const cz = clamp(pz, box.minZ, box.maxZ);
  const dx = px - cx;
  const dz = pz - cz;
  const distSq = dx * dx + dz * dz;
  if (distSq >= radius * radius) return { x: px, z: pz, collided: false };

  if (distSq > 1e-8) {
    const dist = Math.sqrt(distSq);
    const push = radius - dist;
    return { x: px + (dx / dist) * push, z: pz + (dz / dist) * push, collided: true };
  }
  const left = Math.abs(px - box.minX);
  const right = Math.abs(box.maxX - px);
  const top = Math.abs(pz - box.minZ);
  const bot = Math.abs(box.maxZ - pz);
  const m = Math.min(left, right, top, bot);
  if (m === left) return { x: box.minX - radius, z: pz, collided: true };
  if (m === right) return { x: box.maxX + radius, z: pz, collided: true };
  if (m === top) return { x: px, z: box.minZ - radius, collided: true };
  return { x: px, z: box.maxZ + radius, collided: true };
}

export function spotlightAttenuation(dx, dz, dirX, dirZ, maxDist = 24, halfAngleRad = Math.PI / 7.5) {
  const dist = Math.hypot(dx, dz);
  if (dist <= 1e-6) return 1;
  if (dist >= maxDist) return 0;
  const cosAngle = (dx * dirX + dz * dirZ) / dist;
  const cosLimit = Math.cos(halfAngleRad);
  if (cosAngle <= cosLimit) return 0;
  const angular = smoothstep(cosLimit, Math.cos(halfAngleRad * 0.45), cosAngle);
  const radial = Math.pow(1 - dist / maxDist, 1.35);
  return clamp(angular * radial, 0, 1);
}

export function stepBreathStamina(state, dt = 1 / 60, holding = false) {
  let breath = state.breath ?? 4;
  let cooldown = Math.max(0, (state.cooldown ?? 0) - dt);
  if (holding && cooldown <= 0 && breath > 0) {
    breath = Math.max(0, breath - dt);
    if (breath === 0) cooldown = 2.6;
  } else {
    breath = Math.min(4, breath + dt * 0.72);
  }
  return { breath, cooldown, exhausted: cooldown > 0 };
}

// ---------------------------------------------------------------------------
// 6. Cinématique Marche Horreur & Validateur Header GLB 2.0
// ---------------------------------------------------------------------------
export function sampleHorrorWalkBob(phase01) {
  const p = ((phase01 % 1) + 1) % 1;
  const angle = p * Math.PI * 2;
  return {
    torsoPitchDeg: 7.0 + Math.sin(angle * 2) * 0.8,
    torsoBobStuds: -0.06 + Math.cos(angle * 2) * 0.06,
    headScanYawDeg: Math.sin(angle) * 4.0,
    flashlightArmPitchDeg: 75.0 - Math.cos(angle * 2) * 1.5,
  };
}

export function validateGlbContainerHeader(bytes) {
  if (!bytes || bytes.length < 20) return { ok: false, reason: 'truncated header' };
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  const version = view.getUint32(4, true);
  const totalLen = view.getUint32(8, true);
  if (magic !== 'glTF' || version !== 2 || totalLen !== bytes.length) {
    return { ok: false, reason: 'invalid GLB 2.0 header/length' };
  }
  const chunk0Len = view.getUint32(12, true);
  const chunk0Kind = String.fromCharCode(bytes[16], bytes[17], bytes[18], bytes[19]);
  if (chunk0Kind !== 'JSON' || 20 + chunk0Len > bytes.length) {
    return { ok: false, reason: 'missing JSON chunk' };
  }
  return { ok: true, version, totalLen, jsonChunkLen: chunk0Len };
}
