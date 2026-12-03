import * as THREE from 'three';
import { TextureType } from '../types/vfx';

const textureCache = new Map<string, THREE.CanvasTexture>();

export function getOrCreateVFXTexture(type: TextureType): THREE.CanvasTexture {
  if (textureCache.has(type)) {
    return textureCache.get(type)!;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    const fallback = new THREE.CanvasTexture(canvas);
    return fallback;
  }

  const cx = 64;
  const cy = 64;

  ctx.clearRect(0, 0, 128, 128);

  switch (type) {
    case 'glow_circle': {
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 60);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.25, 'rgba(255, 255, 255, 0.85)');
      grad.addColorStop(0.6, 'rgba(255, 255, 255, 0.3)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 60, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'spark': {
      // 4-point star flare
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 32);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.4, 'rgba(255, 255, 255, 0.6)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 32, 0, Math.PI * 2);
      ctx.fill();

      // Sharp horizontal & vertical needles
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fillRect(cx - 2, 4, 4, 120);
      ctx.fillRect(4, cy - 2, 120, 4);
      break;
    }

    case 'smoke': {
      // Soft organic puffs
      const puffs = [
        { x: 64, y: 64, r: 40 },
        { x: 50, y: 55, r: 30 },
        { x: 78, y: 55, r: 32 },
        { x: 54, y: 75, r: 28 },
        { x: 74, y: 75, r: 30 },
      ];
      puffs.forEach((p) => {
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
        grad.addColorStop(0.6, 'rgba(255, 255, 255, 0.15)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case 'fire': {
      // Flame droplet contour
      ctx.save();
      ctx.translate(cx, cy + 20);
      const grad = ctx.createRadialGradient(0, -25, 0, 0, -25, 45);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.3, 'rgba(255, 230, 150, 0.9)');
      grad.addColorStop(0.7, 'rgba(255, 100, 20, 0.4)');
      grad.addColorStop(1, 'rgba(255, 40, 0, 0)');
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.moveTo(0, -65);
      ctx.bezierCurveTo(35, -30, 40, 15, 0, 25);
      ctx.bezierCurveTo(-40, 15, -35, -30, 0, -65);
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'lightning': {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'miter';
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 12;

      ctx.beginPath();
      ctx.moveTo(cx - 30, 10);
      ctx.lineTo(cx + 10, 45);
      ctx.lineTo(cx - 15, 65);
      ctx.lineTo(cx + 25, 115);
      ctx.stroke();
      break;
    }

    case 'magic_rune': {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 8;

      // Outer & inner rings
      ctx.beginPath();
      ctx.arc(cx, cy, 54, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 42, 0, Math.PI * 2);
      ctx.stroke();

      // Octagram star
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4;
        const x1 = cx + Math.cos(angle) * 42;
        const y1 = cy + Math.sin(angle) * 42;
        const x2 = cx + Math.cos(angle + Math.PI * 0.75) * 42;
        const y2 = cy + Math.sin(angle + Math.PI * 0.75) * 42;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      break;
    }

    case 'slash_arc': {
      // Curved blade streak
      ctx.save();
      const grad = ctx.createLinearGradient(10, 10, 118, 118);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      grad.addColorStop(0.4, 'rgba(255, 255, 255, 0.95)');
      grad.addColorStop(0.8, 'rgba(255, 255, 255, 0.6)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.strokeStyle = grad;
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx - 20, cy - 20, 50, 0.2, Math.PI * 0.65);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'star': {
      ctx.fillStyle = 'rgba(255, 255, 255, 1)';
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle) * 55, cy + Math.sin(angle) * 55);
        ctx.lineTo(cx + Math.cos(angle + 0.1) * 12, cy + Math.sin(angle + 0.1) * 12);
      }
      ctx.fill();
      break;
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  textureCache.set(type, texture);
  return texture;
}
