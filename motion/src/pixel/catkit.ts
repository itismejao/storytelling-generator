// catkit.ts — the cinematic composition KIT for GatoPretoPixel.
// Procedural texture/graphics builders used across all 9 beats: brick wall,
// volumetric fog, radial light-pools with real falloff, darkness-multiply maps,
// film grain, the Victorian MAN silhouette, candle/lantern flame, fire.
//
// Everything here draws to an offscreen canvas -> Pixi Texture (crisp, NEAREST)
// or returns a configured Graphics. The look is UNIFIED by: a cold blue-grey
// shadow base, one warm amber key with soft falloff, and fog layers that bind
// foreground/subject/background into one atmospheric image.
import { Texture, Graphics, Container, Sprite } from 'pixi.js';

export const COLD: [number, number, number] = [0.11, 0.13, 0.19];
export const AMBER: [number, number, number] = [1.0, 0.62, 0.24];
export const FIRE: [number, number, number] = [1.0, 0.42, 0.14];

export function rgbTint(r: number, g: number, b: number): number {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255)));
  return (c(r) << 16) | (c(g) << 8) | c(b);
}

function mkCanvas(w: number, h: number) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  return cv;
}

export function nearest(tex: Texture): Texture {
  tex.source.scaleMode = 'nearest';
  return tex;
}

// ---- Radial light-pool: a soft gradient with real gamma falloff (additive) ----
export function radialLight(size: number, inner: [number, number, number], soft = 0.32): Texture {
  const cv = mkCanvas(size, size);
  const ctx = cv.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  const [r, gg, b] = inner;
  const R = Math.round(r * 255), G = Math.round(gg * 255), B = Math.round(b * 255);
  // Keep the mid-falloff WARM (same hue, lower value) so the additive light
  // doesn't quantize into an olive/green fringe over the cold base.
  g.addColorStop(0, `rgba(${R},${G},${B},1)`);
  g.addColorStop(soft, `rgba(${R},${G},${B},0.7)`);
  g.addColorStop(0.58, `rgba(${Math.round(R * 0.62)},${Math.round(G * 0.4)},${Math.round(B * 0.22)},0.18)`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return Texture.from(cv);
}

// ---- Darkness MULTIPLY map: bright center -> dark (non-zero) edges ----
export function darknessMap(
  size: number,
  floor: number,
  cx = 0.5,
  cy = 0.5,
  radius = 0.55,
  tintEdge: [number, number, number] = [0.82, 0.86, 1.08]
): Texture {
  const cv = mkCanvas(size, size);
  const ctx = cv.getContext('2d')!;
  const g = ctx.createRadialGradient(size * cx, size * cy, 0, size * cx, size * cy, size * radius);
  const hi = 255;
  const lo = floor * 255;
  g.addColorStop(0, `rgb(${hi},${hi},${hi})`);
  g.addColorStop(0.45, `rgb(${Math.round(0.8 * hi)},${Math.round(0.79 * hi)},${Math.round(0.78 * hi)})`);
  g.addColorStop(1, `rgb(${Math.round(lo * tintEdge[0])},${Math.round(lo * tintEdge[1])},${Math.round(lo * tintEdge[2])})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return Texture.from(cv);
}

// ---- Procedural BRICK wall texture (dry, cold, Victorian cellar) ----
// variant: 'dry' (clip1/8/9 sealed), 'wet' (clip7 fresh mortar). seed varies.
export function brickTexture(
  w: number,
  h: number,
  opts: { wet?: boolean; seed?: number; base?: [number, number, number] } = {}
): Texture {
  const cv = mkCanvas(w, h);
  const ctx = cv.getContext('2d')!;
  let s = (opts.seed ?? 7) * 2654435761;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return ((s >>> 8) & 0xffff) / 0xffff;
  };
  const base = opts.base ?? [0.2, 0.19, 0.22];
  const [br, bg, bb] = base;
  // mortar background
  const mortar = opts.wet ? 'rgb(66,64,60)' : 'rgb(40,40,46)';
  ctx.fillStyle = mortar;
  ctx.fillRect(0, 0, w, h);
  const bh = 7; // brick height px
  const bw = 15; // brick width px
  for (let y = 0; y < h; y += bh) {
    const row = Math.floor(y / bh);
    const off = row % 2 ? -bw / 2 : 0;
    for (let x = -bw; x < w + bw; x += bw) {
      const jx = x + off + 1;
      const jy = y + 1;
      const v = 0.78 + 0.35 * rnd();
      let r = br * v, g = bg * v, b = bb * v;
      if (opts.wet) {
        // damp bricks: darker, slightly warmer where moist
        r *= 0.9; g *= 0.86; b *= 0.82;
      }
      ctx.fillStyle = `rgb(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)})`;
      ctx.fillRect(jx, jy, bw - 2, bh - 2);
      // a darker speckle for texture
      if (rnd() > 0.6) {
        ctx.fillStyle = `rgba(0,0,0,${0.18 + 0.2 * rnd()})`;
        ctx.fillRect(jx + Math.floor(rnd() * (bw - 3)), jy + Math.floor(rnd() * (bh - 3)), 2, 1);
      }
    }
  }
  return nearest(Texture.from(cv));
}

// ---- Volumetric FOG layer texture (soft noisy clouds, tileable-ish) ----
export function fogTexture(size = 256, density = 0.5, tint: [number, number, number] = [0.5, 0.55, 0.66]): Texture {
  const cv = mkCanvas(size, size);
  const ctx = cv.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);
  let s = 99173;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return ((s >>> 8) & 0xffff) / 0xffff;
  };
  const [tr, tg, tb] = tint;
  const R = Math.round(tr * 255), G = Math.round(tg * 255), B = Math.round(tb * 255);
  // scatter soft radial blobs
  const n = 26;
  for (let i = 0; i < n; i++) {
    const x = rnd() * size;
    const y = rnd() * size;
    const r = size * (0.12 + 0.28 * rnd());
    const a = density * (0.08 + 0.14 * rnd());
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${R},${G},${B},${a})`);
    g.addColorStop(1, `rgba(${R},${G},${B},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = Texture.from(cv);
  tex.source.addressMode = 'repeat';
  return tex;
}

// ---- Film grain tile ----
export function grainTexture(size = 256): Texture {
  const cv = mkCanvas(size, size);
  const ctx = cv.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  let seed = 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) & 0xffffffff;
    return ((seed >>> 8) & 0xff) / 255;
  };
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.round(rand() * 255);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = Texture.from(cv);
  tex.source.addressMode = 'repeat';
  return tex;
}

// ---- Candle / lantern FLAME: a tiny bright teardrop (drawn as Graphics each build) ----
export function flameTexture(): Texture {
  const w = 10, h = 16;
  const cv = mkCanvas(w, h);
  const ctx = cv.getContext('2d')!;
  // outer amber
  let g = ctx.createRadialGradient(w / 2, h * 0.62, 0, w / 2, h * 0.62, 7);
  g.addColorStop(0, 'rgba(255,220,120,1)');
  g.addColorStop(0.5, 'rgba(255,150,40,0.9)');
  g.addColorStop(1, 'rgba(255,90,20,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.quadraticCurveTo(w, h * 0.55, w / 2, h);
  ctx.quadraticCurveTo(0, h * 0.55, w / 2, 0);
  ctx.fill();
  // hot white core
  ctx.fillStyle = 'rgba(255,245,210,0.95)';
  ctx.beginPath();
  ctx.ellipse(w / 2, h * 0.6, 2, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  return nearest(Texture.from(cv));
}

// ---- The MAN: Victorian silhouette (top hat + frock coat). Drawn as a crisp
//      near-black shape so he reads as a backlit figure, never a lit doll.
//      Returns a Graphics positioned at origin (feet at y=0, facing `dir`).
//      pose: 'stand' | 'raiseAxe' | 'lay' (laying bricks, bent)
export function drawMan(
  g: Graphics,
  pose: 'stand' | 'raiseAxe' | 'lay' | 'cower',
  dir: 1 | -1,
  col = 0x0a0b12,
  scale = 1
): void {
  g.clear();
  const S = scale;
  const col2 = col;
  // body as stacked rounded rects (silhouette). Coordinates: feet at (0,0),
  // figure rises in -y. Width ~ 22 units, height ~ 64 units.
  // legs
  g.rect(-7 * S, -18 * S, 5 * S, 18 * S).fill(col2);
  g.rect(2 * S, -18 * S, 5 * S, 18 * S).fill(col2);
  // frock coat (flared torso)
  g.moveTo(-10 * S, -18 * S);
  g.lineTo(10 * S, -18 * S);
  g.lineTo(7 * S, -44 * S);
  g.lineTo(-7 * S, -44 * S);
  g.closePath();
  g.fill(col2);
  // shoulders
  g.rect(-9 * S, -46 * S, 18 * S, 6 * S).fill(col2);
  // head
  g.circle(0, -52 * S, 5.5 * S).fill(col2);
  // top hat
  g.rect(-5 * S, -64 * S, 10 * S, 9 * S).fill(col2);
  g.rect(-8 * S, -56 * S, 16 * S, 2.5 * S).fill(col2); // brim
  // arms by pose
  if (pose === 'raiseAxe') {
    // both arms up holding axe (silhouette) on the facing side
    g.rect(dir * 2 * S, -60 * S, 4 * S, 18 * S).fill(col2);
    g.rect(dir * 4 * S, -66 * S, 3 * S, 10 * S).fill(col2);
    // axe handle up and head
    g.rect(dir * 5 * S, -78 * S, 2.4 * S, 20 * S).fill(col2);
    g.moveTo(dir * 4 * S, -78 * S);
    g.lineTo(dir * 12 * S, -82 * S);
    g.lineTo(dir * 12 * S, -72 * S);
    g.lineTo(dir * 6 * S, -74 * S);
    g.closePath();
    g.fill(col2);
  } else if (pose === 'lay') {
    // bent forward, one arm extended toward wall (dir)
    g.rect(0, -44 * S, dir * 16 * S, 4.5 * S).fill(col2);
  } else if (pose === 'cower') {
    // arms drawn in close
    g.rect(-dir * 8 * S, -42 * S, 4 * S, 12 * S).fill(col2);
  } else {
    // stand: arms at sides
    g.rect(-10 * S, -42 * S, 3.5 * S, 20 * S).fill(col2);
    g.rect(6.5 * S, -42 * S, 3.5 * S, 20 * S).fill(col2);
  }
}
