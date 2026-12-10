import React, { useEffect, useRef, useState } from 'react';
import { useCurrentFrame, delayRender, continueRender, staticFile } from 'remotion';
import {
  Application,
  Container,
  Sprite,
  Texture,
  Assets,
  Graphics,
  TextureSource,
  Rectangle,
  BLEND_MODES,
} from 'pixi.js';
import { DitherFilter } from './dither';

// ===========================================================================
// PixelScene — a dim dungeon/hotel corridor rendered with REAL CC0 pixel
// sprites (Kenney Tiny Dungeon, CC0). PixiJS v8 composites:
//   tiled floor + brick back wall -> door -> torch brazier -> hooded figure
//   -> warm torch light-pool (radial additive) -> ghost -> Bayer dither +
//   palette quantize -> vignette + grain.
// Rendered at a low internal resolution and integer-scaled x4 to 1080x1920
// with NEAREST sampling (crisp pixels).
// ===========================================================================

// DEBUG toggle: when true, skip dither filter + darkness multiply to inspect
// the raw composite. Set to false for the final look.
(globalThis as any).__PIXEL_DEBUG__ = false;

// Internal low-res canvas. 270x480 * 4 = 1080x1920.
const LOW_W = 270;
const LOW_H = 480;
const SCALE = 4;
const TILE = 16;

// Make every texture nearest-neighbor (crisp pixels, no blur).
function nearest(tex: Texture) {
  tex.source.scaleMode = 'nearest';
  return tex;
}

type Tiles = Record<string, Texture>;

const TILE_FILES: Record<string, string> = {
  wallBrick: 'tile_0014.png', // gray brick wall
  wallRows: 'tile_0036.png', // horizontal brick courses
  wallPlain: 'tile_0001.png', // dark plain wall
  floor: 'tile_0048.png',
  floorA: 'tile_0049.png',
  floorB: 'tile_0050.png',
  door: 'tile_0045.png', // closed wooden door in stone frame
  torch: 'tile_0029.png', // brazier with flame
  knight: 'tile_0096.png',
  hooded: 'tile_0098.png', // lone hooded adventurer (our protagonist)
  ghost: 'tile_0121.png',
  goblinWall: 'tile_0019.png',
};

// Build a soft radial light-pool texture procedurally (this is a gradient
// MASK/light, not game art — the plan explicitly calls for a radial gradient
// light sprite with additive/multiply blend).
function makeRadialTexture(
  app: Application,
  size: number,
  inner: [number, number, number],
  stops: number
): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  const [r, gg, b] = inner;
  g.addColorStop(0, `rgba(${r},${gg},${b},1)`);
  g.addColorStop(0.35, `rgba(${r},${gg},${b},0.6)`);
  g.addColorStop(0.7, `rgba(${Math.round(r * 0.5)},${Math.round(gg * 0.4)},${Math.round(b * 0.3)},0.18)`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return Texture.from(canvas);
}

// A MULTIPLY darkness map: bright (visible) in the center, dimming to a dark
// but NON-ZERO floor at the edges. Alpha is fully opaque everywhere so the
// multiply reads cleanly (never crushes to pure black).
function makeDarknessTexture(
  size: number,
  floor: number,
  cx = 0.5,
  cy = 0.5,
  radius = 0.5
): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(
    size * cx,
    size * cy,
    0,
    size * cx,
    size * cy,
    size * radius
  );
  const hi = 255;
  const lo = Math.round(floor * 255);
  g.addColorStop(0, `rgb(${hi},${hi},${hi})`);
  g.addColorStop(0.45, `rgb(${Math.round(0.85 * hi)},${Math.round(0.82 * hi)},${Math.round(0.8 * hi)})`);
  g.addColorStop(1, `rgb(${lo},${Math.round(lo * 0.9)},${Math.round(lo * 1.1)})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return Texture.from(canvas);
}

export const PixelScene: React.FC = () => {
  const frame = useCurrentFrame();
  const containerRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<Application | null>(null);
  const sceneRef = useRef<any>(null);
  const frameRef = useRef(frame);
  frameRef.current = frame;
  const [handle] = useState(() => delayRender('pixi-init'));
  const [ready, setReady] = useState(false);

  // ---- One-time init: create Pixi app, load CC0 tiles, build scene graph ----
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const app = new Application();
      await app.init({
        width: LOW_W * SCALE,
        height: LOW_H * SCALE,
        backgroundColor: 0x05060a,
        antialias: false,
        preference: 'webgl', // headless Chromium (ANGLE) exposes WebGL2
        autoStart: false, // we render manually per frame (deterministic)
        roundPixels: true,
      });
      if (cancelled) return;
      appRef.current = app;
      app.ticker.stop();

      // Load all CC0 tile textures.
      const tiles: Tiles = {};
      await Promise.all(
        Object.entries(TILE_FILES).map(async ([k, f]) => {
          const tex = await Assets.load(staticFile(`pixel/${f}`));
          tiles[k] = nearest(tex);
        })
      );
      if (cancelled) return;

      // Root container scaled x4 (integer, nearest) for crisp pixels.
      const root = new Container();
      root.scale.set(SCALE);
      app.stage.addChild(root);

      // --- world container (gets the dither filter) ---
      const world = new Container();
      root.addChild(world);

      // === BACK WALL (brick) — fills upper ~55% ===
      const wallH = Math.ceil((LOW_H * 0.58) / TILE);
      const wallCols = Math.ceil(LOW_W / TILE);
      for (let y = 0; y < wallH; y++) {
        for (let x = 0; x < wallCols; x++) {
          // alternate the two BRICK tiles only (no dark blotches) for a clean,
          // consistent masonry wall; offset every other row like real bricks.
          const pick = (x + y) % 3;
          const tex = pick === 0 ? tiles.wallRows : tiles.wallBrick;
          const s = new Sprite(tex);
          s.x = x * TILE;
          s.y = y * TILE;
          // darken toward the top (depth into shadow); subtle cool tint
          const d = 0.3 + 0.42 * (y / wallH);
          const jitter = 0.94 + 0.12 * (((x * 13 + y * 7) % 5) / 5);
          s.tint = rgbTint(d * 0.68 * jitter, d * 0.7 * jitter, d * 0.8 * jitter);
          world.addChild(s);
        }
      }

      // === FLOOR — lower ~45%, with a fake perspective (rows get a touch
      // brighter + larger toward the camera via tint only; tiles stay 16px) ===
      const floorStartY = Math.floor(LOW_H * 0.56);
      const floorRows = Math.ceil((LOW_H - floorStartY) / TILE);
      for (let y = 0; y < floorRows; y++) {
        for (let x = 0; x < wallCols; x++) {
          const pick = (x * 3 + y * 5) % 7;
          const tex = pick === 0 ? tiles.floorA : pick === 1 ? tiles.floorB : tiles.floor;
          const s = new Sprite(tex);
          s.x = x * TILE;
          s.y = floorStartY + y * TILE;
          const d = 0.28 + 0.55 * (y / floorRows); // brighter near camera
          s.tint = rgbTint(d, d * 0.9, d * 0.78);
          world.addChild(s);
        }
      }

      // === DOOR — centered on back wall, scaled up 2.2x so it reads as a
      // full doorway at the end of the corridor ===
      const door = new Sprite(tiles.door);
      const doorScale = 2.4;
      door.anchor.set(0.5, 1);
      door.scale.set(doorScale);
      door.x = LOW_W / 2;
      door.y = floorStartY + 6;
      door.tint = rgbTint(0.55, 0.5, 0.45);
      world.addChild(door);

      // === TORCH BRAZIER on the wall, left of the door ===
      const torch = new Sprite(tiles.torch);
      torch.anchor.set(0.5, 0.5);
      torch.scale.set(1.8);
      torch.x = LOW_W / 2 - 64;
      torch.y = floorStartY - 44;
      world.addChild(torch);

      // A tiny faint goblin face peeking from the wall (dread detail)
      const goblin = new Sprite(tiles.goblinWall);
      goblin.anchor.set(0.5, 0.5);
      goblin.scale.set(1.0);
      goblin.x = LOW_W / 2 + 70;
      goblin.y = 40;
      goblin.alpha = 0.5;
      goblin.tint = rgbTint(0.25, 0.25, 0.3);
      world.addChild(goblin);

      // === HOODED FIGURE (protagonist) standing in the corridor, facing door ===
      const hero = new Sprite(tiles.hooded);
      hero.anchor.set(0.5, 1);
      hero.scale.set(3.2);
      hero.x = LOW_W / 2 + 6;
      hero.y = LOW_H - 70;
      world.addChild(hero);
      // soft contact shadow under the hero
      const shadow = new Graphics();
      shadow.ellipse(hero.x, hero.y - 2, 26, 7).fill({ color: 0x000000, alpha: 0.45 });
      world.addChildAt(shadow, world.getChildIndex(hero));

      // === GHOST — faint, hovering near the door (horror payoff) ===
      const ghost = new Sprite(tiles.ghost);
      ghost.anchor.set(0.5, 0.5);
      ghost.scale.set(2.2);
      ghost.x = LOW_W / 2 - 2;
      ghost.y = floorStartY - 36;
      ghost.alpha = 0;
      ghost.tint = rgbTint(0.7, 0.85, 0.95);
      world.addChild(ghost);

      // === LIGHT POOLS (radial gradient sprites, ADDITIVE blend) ===
      // warm torch light
      const torchLightTex = makeRadialTexture(app, 256, [255, 150, 60], 4);
      const torchLight = new Sprite(torchLightTex);
      torchLight.anchor.set(0.5);
      torchLight.scale.set(1.1);
      torchLight.x = torch.x;
      torchLight.y = torch.y + 10;
      torchLight.blendMode = 'add';
      world.addChild(torchLight);

      // ground pool of warm light where the hero stands
      const groundTex = makeRadialTexture(app, 256, [255, 140, 70], 4);
      const groundLight = new Sprite(groundTex);
      groundLight.anchor.set(0.5);
      groundLight.scale.set(0.9, 0.55);
      groundLight.x = hero.x;
      groundLight.y = hero.y - 12;
      groundLight.blendMode = 'add';
      groundLight.alpha = 0.7;
      world.addChild(groundLight);

      // cold light leaking under the door
      const doorLightTex = makeRadialTexture(app, 128, [120, 170, 220], 4);
      const doorLight = new Sprite(doorLightTex);
      doorLight.anchor.set(0.5);
      doorLight.scale.set(0.9, 0.4);
      doorLight.x = door.x;
      doorLight.y = floorStartY + 4;
      doorLight.blendMode = 'add';
      doorLight.alpha = 0.25;
      world.addChild(doorLight);

      // === DARKNESS / MULTIPLY shadow — a big dark radial that multiplies the
      // whole world so only the lit pools read; carves the dread. ===
      // dark floor of 0.14 keeps the far corners murky but not pure black.
      const darkTex = makeDarknessTexture(512, 0.14);
      const darkness = new Sprite(darkTex);
      darkness.anchor.set(0.5);
      darkness.width = LOW_W * 1.9;
      darkness.height = LOW_H * 1.3;
      darkness.x = torch.x; // light centered on torch/hero zone
      darkness.y = (torch.y + hero.y) / 2;
      darkness.blendMode = 'multiply';
      world.addChild(darkness);

      // === DITHER + PALETTE QUANTIZE on the whole world ===
      const DBG = (globalThis as any).__PIXEL_DEBUG__;
      if (!DBG) {
        const dither = new DitherFilter({ levels: 6, ditherAmt: 1.0, pixelSize: 1 });
        world.filters = [dither];
      }

      // === VIGNETTE (on top of everything, screen-space) ===
      const vignTex = makeDarknessTexture(512, 0.35, 0.5, 0.46, 0.62);
      const vign = new Sprite(vignTex);
      vign.anchor.set(0.5);
      vign.width = LOW_W * 1.55;
      vign.height = LOW_H * 1.2;
      vign.x = LOW_W / 2;
      vign.y = LOW_H * 0.48;
      vign.blendMode = 'multiply';
      vign.alpha = 1;
      root.addChild(vign);

      // === GRAIN layer (subtle noise sprite, overlay) ===
      const grain = makeGrainSprite(512);
      grain.width = LOW_W;
      grain.height = LOW_H;
      grain.blendMode = 'add';
      grain.alpha = 0.05;
      root.addChild(grain);

      sceneRef.current = {
        torch,
        torchLight,
        groundLight,
        doorLight,
        darkness,
        ghost,
        ghostBaseY: ghost.y,
        hero,
        grain,
        vign,
      };

      // render the CURRENT frame immediately (covers the `still` path where the
      // per-frame effect may not fire before the screenshot is taken).
      applyFrame(sceneRef.current, frameRef.current);
      app.render();

      setReady(true);
      continueRender(handle);

      if (containerRef.current && app.canvas) {
        app.canvas.style.width = '100%';
        app.canvas.style.height = '100%';
        app.canvas.style.imageRendering = 'pixelated';
        containerRef.current.appendChild(app.canvas);
      }
    })();

    return () => {
      cancelled = true;
      try {
        appRef.current?.destroy(true);
      } catch {}
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- Per-frame: drive flicker/animation, then render synchronously ----
  useEffect(() => {
    const app = appRef.current;
    const s = sceneRef.current;
    if (!app || !s || !ready) return;
    applyFrame(s, frame);
    app.render();
  }, [frame, ready]);

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: '100%', backgroundColor: '#05060a', imageRendering: 'pixelated' as any }}
    />
  );
};

// Deterministic per-frame animation (torch flicker, ghost reveal, grain drift).
function applyFrame(s: any, t: number) {
  const flick =
    0.82 +
    0.18 * Math.sin(t * 0.9) +
    0.08 * Math.sin(t * 2.7 + 1.3) +
    0.05 * Math.sin(t * 5.1);
  const f = Math.max(0.55, Math.min(1.2, flick));

  s.torchLight.alpha = 0.85 * f;
  s.torchLight.scale.set(1.15 * (0.96 + 0.08 * f));
  s.groundLight.alpha = 0.7 * f;
  s.torch.scale.set(1.8 * (0.97 + 0.06 * f), 1.8 * (0.97 + 0.1 * f));

  s.doorLight.alpha = 0.22 + 0.1 * Math.sin(t * 0.3);

  const ghostIn = Math.max(0, Math.min(1, (t - 36) / 60));
  s.ghost.alpha = ghostIn * (0.4 + 0.22 * Math.sin(t * 0.6));
  s.ghost.y = s.ghostBaseY + Math.sin(t * 0.5) * 3;
  s.ghost.scale.set(2.2, 2.2 + 0.1 * Math.sin(t * 0.8));

  s.hero.scale.set(3.2, 3.2 * (1 + 0.004 * Math.sin(t * 0.5)));

  s.grain.x = (t * 7) % 32;
  s.grain.y = (t * 11) % 32;
}

// --- helpers ---
function rgbTint(r: number, g: number, b: number): number {
  const ri = Math.max(0, Math.min(255, Math.round(r * 255)));
  const gi = Math.max(0, Math.min(255, Math.round(g * 255)));
  const bi = Math.max(0, Math.min(255, Math.round(b * 255)));
  return (ri << 16) | (gi << 8) | bi;
}

function makeGrainSprite(size: number): Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  // deterministic noise (seeded LCG)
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
  const tex = Texture.from(canvas);
  tex.source.addressMode = 'repeat';
  return new Sprite(tex);
}
