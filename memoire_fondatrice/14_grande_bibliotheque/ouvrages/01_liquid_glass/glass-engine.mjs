/**
 * Moteur mathématique & shader optique Liquid Glass — Ouvrage #01 (Mission 002).
 *
 * Contient :
 * 1. Fonctions pures JavaScript (testables sous Node sans DOM/WebGL) :
 *    - sdRoundBox(px, py, hx, hy, r) : distance signée d'un rectangle arrondi
 *    - roundBoxSurfaceNormal(px, py, hx, hy, r, bevelPx, curvature) : normale 3D analytique sur le biseau
 *    - refract2D(ix, iy, iz, nx, ny, nz, eta) : loi de Snell-Descartes vectorielle exacte
 *    - fresnelSchlick(cosTheta, f0) : réflexion de Fresnel selon Schlick
 *    - dispersionEta(ior, dispersion) : indices R/G/B séparés
 * 2. Sources GLSL WebGL2 complètes (vertex + fragment shader avec sdRoundBox + Snell + Fresnel + dispersion).
 */

export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/** Distance signée 2D d'un rectangle centré de demi-tailles (hx, hy) et rayon r. */
export function sdRoundBox(px, py, hx, hy, r) {
  const qx = Math.abs(px) - hx + r;
  const qy = Math.abs(py) - hy + r;
  const ox = Math.max(qx, 0);
  const oy = Math.max(qy, 0);
  return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;
}

/**
 * Calcule la normale 3D (nx, ny, nz) d'une lentille Liquid Glass à biseau arrondi.
 * Au centre plat (dist <= -bevelPx), la normale vaut (0, 0, 1) -> zéro déformation de lecture.
 * Sur le biseau (dist entre -bevelPx et 0), la normale s'incline progressivement vers l'extérieur.
 */
export function roundBoxSurfaceNormal(px, py, hx, hy, r, bevelPx = 22, curvature = 1) {
  const d = sdRoundBox(px, py, hx, hy, r);
  if (d > 0) return { inside: false, dist: d, nx: 0, ny: 0, nz: 1, edgeFactor: 0 };
  if (d <= -bevelPx || bevelPx <= 0) {
    return { inside: true, dist: d, nx: 0, ny: 0, nz: 1, edgeFactor: 0 };
  }
  const eps = 0.75;
  const gx = sdRoundBox(px + eps, py, hx, hy, r) - sdRoundBox(px - eps, py, hx, hy, r);
  const gy = sdRoundBox(px, py + eps, hx, hy, r) - sdRoundBox(px, py - eps, hx, hy, r);
  const gLen = Math.hypot(gx, gy) || 1;
  // u dans [0..1] : 0 au plateau intérieur, 1 sur l'arête extérieure
  const u = clamp(1 + d / bevelPx, 0, 1);
  // profil quart de cercle lissé : sin(u * pi/2)
  const slope = Math.sin(u * Math.PI * 0.5) * clamp(curvature, 0, 1.5);
  const nx = (gx / gLen) * slope;
  const ny = (gy / gLen) * slope;
  const nz = Math.sqrt(Math.max(0.02, 1 - Math.min(0.98, nx * nx + ny * ny)));
  const inv = 1 / Math.hypot(nx, ny, nz);
  return { inside: true, dist: d, nx: nx * inv, ny: ny * inv, nz: nz * inv, edgeFactor: u };
}

/**
 * Loi de Snell-Descartes vectorielle exacte (même formule que GLSL refract(I, N, eta)).
 * I et N doivent être unitaires. Retourne { tir, rx, ry, rz } (tir = réflexion totale interne).
 */
export function refract3D(ix, iy, iz, nx, ny, nz, eta) {
  const cosi = -(ix * nx + iy * ny + iz * nz);
  const k = 1 - eta * eta * (1 - cosi * cosi);
  if (k < 0) {
    // Réflexion totale interne : R = I - 2 * dot(I, N) * N
    const dot2 = 2 * (ix * nx + iy * ny + iz * nz);
    return { tir: true, rx: ix - dot2 * nx, ry: iy - dot2 * ny, rz: iz - dot2 * nz };
  }
  const c = Math.sqrt(k);
  const s = eta * cosi - c;
  return {
    tir: false,
    rx: eta * ix + s * nx,
    ry: eta * iy + s * ny,
    rz: eta * iz + s * nz,
  };
}

/** Approximation de Schlick pour la réflexion de Fresnel. */
export function fresnelSchlick(cosTheta, f0 = 0.04) {
  const c = clamp(cosTheta, 0, 1);
  return f0 + (1 - f0) * Math.pow(1 - c, 5);
}

/** Indices relatifs eta = 1 / IOR séparés R / G / B pour la dispersion chromatique. */
export function dispersionEtas(ior = 1.52, dispersion = 0.25) {
  const safeIor = Math.max(1.0, ior);
  const spread = clamp(dispersion, 0, 1) * 0.065;
  return {
    r: 1 / Math.max(1.0, safeIor - spread),
    g: 1 / safeIor,
    b: 1 / (safeIor + spread),
  };
}

export const VERTEX_SHADER_GL2 = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

export const FRAGMENT_SHADER_GL2 = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uBg;
uniform vec2 uRes;
uniform vec2 uLensPos;   // centre en px
uniform vec2 uLensHalf;  // demi-taille en px
uniform float uRadius;   // rayon arrondi en px
uniform float uBevel;    // épaisseur biseau en px
uniform float uIor;      // indice de réfraction (ex: 1.52)
uniform float uDisp;     // dispersion [0..1]
uniform float uBlur;     // flou [0..1]
uniform float uCalm;     // 1.0 = mouvement réduit / statique
out vec4 outColor;

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec3 sampleBlurred(vec2 uv, float radiusPx) {
  if (radiusPx <= 0.4) return texture(uBg, clamp(uv, 0.002, 0.998)).rgb;
  vec2 texel = radiusPx / uRes;
  vec3 acc = texture(uBg, clamp(uv, 0.002, 0.998)).rgb * 0.24;
  acc += texture(uBg, clamp(uv + vec2( texel.x,  texel.y), 0.002, 0.998)).rgb * 0.14;
  acc += texture(uBg, clamp(uv + vec2(-texel.x,  texel.y), 0.002, 0.998)).rgb * 0.14;
  acc += texture(uBg, clamp(uv + vec2( texel.x, -texel.y), 0.002, 0.998)).rgb * 0.14;
  acc += texture(uBg, clamp(uv + vec2(-texel.x, -texel.y), 0.002, 0.998)).rgb * 0.14;
  acc += texture(uBg, clamp(uv + vec2( texel.x * 1.6, 0.0), 0.002, 0.998)).rgb * 0.05;
  acc += texture(uBg, clamp(uv - vec2( texel.x * 1.6, 0.0), 0.002, 0.998)).rgb * 0.05;
  acc += texture(uBg, clamp(uv + vec2(0.0,  texel.y * 1.6), 0.002, 0.998)).rgb * 0.05;
  acc += texture(uBg, clamp(uv + vec2(0.0, -texel.y * 1.6), 0.002, 0.998)).rgb * 0.05;
  return acc;
}

void main() {
  vec2 px = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);
  vec2 bgUv = vec2(vUv.x, 1.0 - vUv.y);
  vec3 bg = texture(uBg, bgUv).rgb;

  vec2 p = px - uLensPos;
  float d = sdRoundBox(p, uLensHalf, uRadius);
  if (d > 1.5) {
    outColor = vec4(bg, 1.0);
    return;
  }

  float e = 0.8;
  float gx = sdRoundBox(p + vec2(e, 0.0), uLensHalf, uRadius) - sdRoundBox(p - vec2(e, 0.0), uLensHalf, uRadius);
  float gy = sdRoundBox(p + vec2(0.0, e), uLensHalf, uRadius) - sdRoundBox(p - vec2(0.0, e), uLensHalf, uRadius);
  vec2 grad = normalize(vec2(gx, gy) + vec2(1e-5));

  float edgeU = clamp(1.0 + d / max(1.0, uBevel), 0.0, 1.0);
  float slope = smoothstep(0.0, 1.0, edgeU) * 0.82 * (1.0 - uCalm * 0.35);
  vec3 N = normalize(vec3(grad * slope, sqrt(max(0.04, 1.0 - slope * slope))));
  vec3 I = vec3(0.0, 0.0, -1.0);

  float spread = uDisp * 0.065;
  float etaR = 1.0 / max(1.0, uIor - spread);
  float etaG = 1.0 / max(1.0, uIor);
  float etaB = 1.0 / max(1.0, uIor + spread);

  vec3 rR = refract(I, N, etaR);
  vec3 rG = refract(I, N, etaG);
  vec3 rB = refract(I, N, etaB);

  float dispPx = (1.0 - uCalm * 0.5) * max(8.0, uBevel * 1.45);
  float blurPx = uBlur * 6.5;

  float cr = sampleBlurred(bgUv + (rR.xy * dispPx) / uRes, blurPx).r;
  float cg = sampleBlurred(bgUv + (rG.xy * dispPx) / uRes, blurPx).g;
  float cb = sampleBlurred(bgUv + (rB.xy * dispPx) / uRes, blurPx).b;
  vec3 glassCol = vec3(cr, cg, cb);

  // Fresnel de Schlick + reflet spéculaire directionnel haut-gauche
  float f0 = pow((1.0 - uIor) / (1.0 + uIor), 2.0);
  float fresnel = f0 + (1.0 - f0) * pow(1.0 - clamp(dot(-I, N), 0.0, 1.0), 5.0);
  float spec = pow(max(0.0, dot(N, normalize(vec3(-0.45, -0.65, 0.6)))), 18.0) * 0.45;
  vec3 rimTint = vec3(0.75, 0.90, 1.0);

  vec3 finalGlass = mix(glassCol, rimTint, clamp(fresnel * 1.35 + spec, 0.0, 0.78));
  finalGlass = mix(finalGlass, vec3(0.95, 0.97, 1.0), smoothstep(-1.5, 0.0, d) * 0.32);

  float aa = 1.0 - smoothstep(-0.8, 1.2, d);
  outColor = vec4(mix(bg, finalGlass, aa), 1.0);
}`;
