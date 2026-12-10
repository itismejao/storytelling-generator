import React, { useEffect, useRef, useState } from 'react';
import { useCurrentFrame, delayRender, continueRender, staticFile } from 'remotion';
import {
  Application,
  Container,
  Sprite,
  Texture,
  Assets,
  Graphics,
} from 'pixi.js';
import { DitherFilter } from './dither';

// ===========================================================================
// PixelScene — CINEMATIC HORROR, not a game screenshot.
//
// Composition: a dark dungeon corridor receding in forced perspective to an
// ominous CLOSED DOOR at the far end, bleeding a sliver of cold light. A lone
// NECROMANCER stands mid-corridor as a near-silhouette, lit from one side by a
// single warm torch key-light, with a cold rim from the door behind. Columns
// frame the foreground for depth; a skull and a hole in the wall seed dread.
// Heavy darkness (vignette + radial darkness multiply) carves the frame.
//
// Sprites: 0x72 DungeonTileset II (CC0, genuinely sinister animated art):
//   necromancer_anim_f0..3 (focal subject, idle loop), doors_leaf_closed +
//   doors_frame_*, wall_mid/left/right/top_mid/hole_1/hole_2, floor_1..8,
//   column, skull.
//
// Lighter dither than the previous pass: ditherAmt ~0.35 on a higher palette
// (levels 8) so gradients get texture but the sprites stay crisp.
//
// Rendered at a low internal resolution and integer-scaled x4 to 1080x1920
// with NEAREST sampling (crisp pixels). Slow camera push-in + torch flicker.
// ===========================================================================

// DEBUG toggle: when true, skip dither + darkness to inspect the raw composite.
(globalThis as any).__PIXEL_DEBUG__ = false;

// Internal low-res canvas. 270x480 * 4 = 1080x1920.
const LOW_W = 270;
const LOW_H = 480;
const SCALE = 4;
const TILE = 16;

function nearest(tex: Texture) {
  tex.source.scaleMode = 'nearest';
  return tex;
}

type Tiles = Record<string, Texture>;

// 0x72 sprites copied to motion/public/pixel/0x72/ (served via staticFile).
const TILE_FILES: Record<string, string> = {
  nec0: '0x72/necromancer_anim_f0.png',
  nec1: '0x72/necromancer_anim_f1.png',
  nec2: '0x72/necromancer_anim_f2.png',
  nec3: '0x72/necromancer_anim_f3.png',
  doorLeaf: '0x72/doors_leaf_closed.png',
  doorTop: '0x72/doors_frame_top.png',
  doorL: '0x72/doors_frame_left.png',
  doorR: '0x72/doors_frame_right.png',
  wallMid: '0x72/wall_mid.png',
  wallLeft: '0x72/wall_left.png',
  wallRight: '0x72/wall_right.png',
  wallTop: '0x72/wall_top_mid.png',
  wallHole1: '0x72/wall_hole_1.png',
  wallHole2: '0x72/wall_hole_2.png',
  column: '0x72/column.png',
  skull: '0x72/skull.png',
  floor1: '0x72/floor_1.png',
  floor2: '0x72/floor_2.png',
  floor3: '0x72/floor_3.png',
  floor4: '0x72/floor_4.png',
  floor5: '0x72/floor_5.png',
  floor6: '0x72/floor_6.png',
  floor7: '0x72/floor_7.png',
  floor8: '0x72/floor_8.png',
};

// Soft radial light-pool (a gradient LIGHT sprite, additive — not game art).
function makeRadialTexture(
  size: number,
  inner: [number, number, number]
): Texture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  const [r, gg, b] = inner;
  g.addColorStop(0, `rgba(${r},${gg},${b},1)`);
  g.addColorStop(0.3, `rgba(${r},${gg},${b},0.7)`);
  g.addColorStop(0.62, `rgba(${Math.round(r * 0.55)},${Math.round(gg * 0.45)},${Math.round(b * 0.35)},0.22)`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return Texture.from(canvas);
}

// MULTIPLY darkness map: bright center -> dark (non-zero) edge. Used both as a
// big scene-darkness and as the tighter vignette.
function makeDarknessTexture(
  size: number,
  floor: number,
  cx = 0.5,
  cy = 0.5,
  radius = 0.5,
  tintEdge: [number, number, number] = [1, 0.9, 1.1]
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
  const lo = floor * 255;
  g.addColorStop(0, `rgb(${hi},${hi},${hi})`);
  g.addColorStop(0.42, `rgb(${Math.round(0.82 * hi)},${Math.round(0.8 * hi)},${Math.round(0.78 * hi)})`);
  g.addColorStop(
    1,
    `rgb(${Math.round(lo * tintEdge[0])},${Math.round(lo * tintEdge[1])},${Math.round(lo * tintEdge[2])})`
  );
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

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const app = new Application();
      await app.init({
        width: LOW_W * SCALE,
        height: LOW_H * SCALE,
        backgroundColor: 0x04050a,
        antialias: false,
        preference: 'webgl',
        autoStart: false,
        roundPixels: true,
      });
      if (cancelled) return;
      appRef.current = app;
      app.ticker.stop();

      const tiles: Tiles = {};
      await Promise.all(
        Object.entries(TILE_FILES).map(async ([k, f]) => {
          const tex = await Assets.load(staticFile(`pixel/${f}`));
          tiles[k] = nearest(tex);
        })
      );
      if (cancelled) return;
      const floorTex = [
        tiles.floor1, tiles.floor2, tiles.floor3, tiles.floor4,
        tiles.floor5, tiles.floor6, tiles.floor7, tiles.floor8,
      ];

      // Root scaled x4 (integer, nearest). We also drive a tiny camera push-in
      // by scaling + translating this container per frame.
      const root = new Container();
      root.scale.set(SCALE);
      app.stage.addChild(root);

      // camera container (so push-in is centered on the vanishing point)
      const cam = new Container();
      root.addChild(cam);

      // world gets the dither filter (keeps it off the vignette/grain)
      const world = new Container();
      cam.addChild(world);

      // -------------------------------------------------------------------
      // ONE-POINT CORRIDOR (clean, cinematic — no per-tile jitter).
      // A single vanishing point where the door sits. We build the corridor
      // as four smooth receding planes (back wall, floor, ceiling, 2 side
      // walls) using continuous bands whose depth follows a smooth ramp, so
      // there are no stair-step seams. Masonry reads via the tile texture
      // tiled seamlessly across each band.
      // -------------------------------------------------------------------
      const VP_X = LOW_W / 2;
      const VP_Y = LOW_H * 0.37; // door/horizon line (upper third)
      const HALF_FAR = 34; // half-width of the corridor opening at the far end
      const HALF_NEAR = LOW_W * 0.62; // half-width at the camera

      // smooth depth ramp 0 (far/VP) -> 1 (camera). Easing pushes near rows big.
      const depthAt = (t: number) => Math.pow(t, 1.9);
      const halfAt = (p: number) => HALF_FAR + p * (HALF_NEAR - HALF_FAR);
      const floorYAt = (p: number) => VP_Y + p * (LOW_H - VP_Y);
      const ceilYAt = (p: number) => VP_Y - p * VP_Y;

      // --- FAR BACK WALL around the door (dim, tiled, with a hole for dread) ---
      {
        const back = new Sprite(tiles.wallMid);
        back.anchor.set(0.5, 1);
        back.x = VP_X;
        back.y = VP_Y + 2;
        back.width = HALF_FAR * 2 + 4;
        back.height = VP_Y + 4;
        back.tint = rgbTint(0.14, 0.15, 0.2);
        world.addChild(back);
        // tile it with a few real masonry sprites so it's not a flat fill
        const bw = HALF_FAR * 2;
        const cols = Math.ceil(bw / TILE);
        const rows = Math.ceil(VP_Y / TILE);
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const s = new Sprite(y === 0 ? tiles.wallTop : tiles.wallMid);
            s.x = VP_X - HALF_FAR + x * TILE;
            s.y = y * TILE;
            s.width = TILE + 0.5;
            s.height = TILE + 0.5;
            const d = 0.14 + 0.08 * (y / rows);
            s.tint = rgbTint(d * 0.78, d * 0.8, d);
            world.addChild(s);
          }
        }
      }
      // a dread hole punched in the far wall, beside the door
      const hole = new Sprite(tiles.wallHole1);
      hole.anchor.set(0.5);
      hole.x = VP_X + HALF_FAR - 8;
      hole.y = VP_Y - 30;
      hole.scale.set(1.1);
      hole.tint = rgbTint(0.1, 0.1, 0.13);
      world.addChild(hole);

      // --- SIDE WALLS + CEILING: clean filled trapezoids (pure geometry, no
      //     texture streaking). Dark masonry-colored planes that converge to
      //     the door. Depth shading via a vertical gradient fill per side. ---
      const farFloor = floorYAt(0);
      const nearFloor = floorYAt(1);
      const farCeil = ceilYAt(0);
      const nearCeil = ceilYAt(1);
      const farHalf = halfAt(0);
      const nearHalf = halfAt(1);

      // CEILING trapezoid (very dark, cold)
      {
        const g = new Graphics();
        g.moveTo(VP_X - farHalf, farCeil);
        g.lineTo(VP_X + farHalf, farCeil);
        g.lineTo(VP_X + nearHalf, nearCeil);
        g.lineTo(VP_X - nearHalf, nearCeil);
        g.closePath();
        g.fill({ color: rgbTint(0.05, 0.05, 0.08) });
        world.addChild(g);
      }

      // SIDE WALLS (left warmer, right colder). Build each as a few stacked
      // depth slabs so we can shade near->far, but as solid fills (no streaks).
      for (const side of [-1, 1] as const) {
        const SLABS = 10;
        for (let i = 0; i < SLABS; i++) {
          const p0 = depthAt(i / SLABS);
          const p1 = depthAt((i + 1) / SLABS);
          const x0 = VP_X + side * halfAt(p0);
          const x1 = VP_X + side * halfAt(p1);
          const cTop0 = ceilYAt(p0), cTop1 = ceilYAt(p1);
          const fBot0 = floorYAt(p0), fBot1 = floorYAt(p1);
          const g = new Graphics();
          g.moveTo(x0, cTop0);
          g.lineTo(x1, cTop1);
          g.lineTo(x1, fBot1);
          g.lineTo(x0, fBot0);
          g.closePath();
          const tmid = (i + 0.5) / SLABS;
          const d = 0.05 + 0.17 * tmid;
          const warmBias = side === -1 ? 1.15 : 0.85;
          // right wall is cold-blue (not green); left warm
          g.fill({ color: rgbTint(d * 0.7 * warmBias, d * 0.68, d * 0.92) });
          world.addChild(g);
        }
        // a vertical masonry accent line (wall/floor seam) for structure
        const seam = new Graphics();
        seam.moveTo(VP_X + side * farHalf, farFloor);
        seam.lineTo(VP_X + side * nearHalf, nearFloor);
        seam.stroke({ color: rgbTint(0.02, 0.02, 0.03), width: 1.5 });
        world.addChild(seam);
      }

      // --- FLOOR plane: solid dark base trapezoid + real floor tiles laid in
      //     a few wide bands (tiled at ~native width so no horizontal smear) ---
      {
        const base = new Graphics();
        base.moveTo(VP_X - farHalf, farFloor);
        base.lineTo(VP_X + farHalf, farFloor);
        base.lineTo(VP_X + nearHalf, nearFloor);
        base.lineTo(VP_X - nearHalf, nearFloor);
        base.closePath();
        base.fill({ color: rgbTint(0.09, 0.08, 0.07) });
        world.addChild(base);
      }
      const FBANDS = 8;
      for (let i = 0; i < FBANDS; i++) {
        const p0 = depthAt(i / FBANDS);
        const p1 = depthAt((i + 1) / FBANDS);
        const yTop = floorYAt(p0);
        const yBot = floorYAt(p1);
        const half = halfAt((p0 + p1) / 2);
        const bandW = half * 2;
        const rowH = yBot - yTop;
        // fixed column count per band -> even, grid-like masonry (no ragged ends)
        const nTiles = 4 + i; // more columns as the band widens toward camera
        const tw = bandW / nTiles;
        const t1 = (i + 1) / FBANDS;
        const d = 0.12 + 0.4 * t1;
        const warm = 0.72 + 0.28 * t1;
        for (let j = 0; j < nTiles; j++) {
          const s = new Sprite(floorTex[(i + j) % floorTex.length]);
          s.anchor.set(0, 0);
          s.x = VP_X - half + j * tw;
          s.y = yTop;
          s.width = tw + 0.6;
          s.height = rowH + 0.6;
          const jit = 0.92 + 0.14 * (((i * 7 + j * 5) % 5) / 5);
          s.tint = rgbTint(d * warm * jit, (d * (0.82 * warm + 0.02)) * jit, d * 0.68 * jit);
          s.alpha = 0.9;
          world.addChild(s);
        }
      }

      // -------------------------------------------------------------------
      // THE DOOR — closed, at the far end on the vanishing point. Framed by
      // the stone frame pieces. A cold sliver of light bleeds from beneath.
      // -------------------------------------------------------------------
      const doorScale = 1.7;
      const doorGroup = new Container();
      doorGroup.x = VP_X;
      doorGroup.y = VP_Y;
      world.addChild(doorGroup);

      const leaf = new Sprite(tiles.doorLeaf);
      leaf.anchor.set(0.5, 1);
      leaf.scale.set(doorScale);
      leaf.y = 0;
      leaf.tint = rgbTint(0.42, 0.36, 0.32);
      doorGroup.addChild(leaf);

      const frameTop = new Sprite(tiles.doorTop);
      frameTop.anchor.set(0.5, 1);
      frameTop.scale.set(doorScale);
      frameTop.y = -32 * doorScale;
      frameTop.tint = rgbTint(0.3, 0.28, 0.3);
      doorGroup.addChild(frameTop);

      const frameL = new Sprite(tiles.doorL);
      frameL.anchor.set(1, 1);
      frameL.scale.set(doorScale);
      frameL.x = -16 * doorScale;
      frameL.y = 0;
      frameL.tint = rgbTint(0.3, 0.28, 0.3);
      doorGroup.addChild(frameL);

      const frameR = new Sprite(tiles.doorR);
      frameR.anchor.set(0, 1);
      frameR.scale.set(doorScale);
      frameR.x = 16 * doorScale;
      frameR.y = 0;
      frameR.tint = rgbTint(0.3, 0.28, 0.3);
      doorGroup.addChild(frameR);

      // -------------------------------------------------------------------
      // COLD light bleeding under / around the door (backlight, additive).
      // -------------------------------------------------------------------
      const doorGlowTex = makeRadialTexture(256, [90, 150, 210]);
      const doorGlow = new Sprite(doorGlowTex);
      doorGlow.anchor.set(0.5);
      doorGlow.x = VP_X;
      doorGlow.y = VP_Y - 10;
      doorGlow.scale.set(0.95, 0.85);
      doorGlow.blendMode = 'add';
      doorGlow.alpha = 0.5;
      world.addChild(doorGlow);

      // thin bright sliver under the door
      const sliver = new Graphics();
      sliver.rect(VP_X - 24, VP_Y - 2, 48, 3).fill({ color: 0x8fc0ff, alpha: 0.9 });
      sliver.blendMode = 'add';
      world.addChild(sliver);

      // -------------------------------------------------------------------
      // FOREGROUND COLUMNS — frame the shot, near-black silhouettes.
      // -------------------------------------------------------------------
      for (const side of [-1, 1] as const) {
        const col = new Sprite(tiles.column);
        col.anchor.set(0.5, 1);
        col.scale.set(4.2);
        col.x = VP_X + side * 128;
        col.y = LOW_H + 6;
        col.tint = rgbTint(0.06, 0.06, 0.09); // deep shadow silhouette
        world.addChild(col);
      }

      const necX = VP_X - 4;
      const necBaseY = LOW_H * 0.66;
      const necScale = 5.0;

      // -------------------------------------------------------------------
      // TORCH KEY-LIGHT (drawn BEFORE the subject so it lights the WALL/FLOOR,
      // not the subject's face). A single warm pool on the LEFT wall carves
      // the chiaroscuro; the subject stays a shadow against it.
      // -------------------------------------------------------------------
      const torchTex = makeRadialTexture(256, [255, 138, 52]);
      const torchLight = new Sprite(torchTex);
      torchLight.anchor.set(0.5);
      torchLight.x = VP_X - 112;
      torchLight.y = LOW_H * 0.46;
      torchLight.scale.set(1.35, 1.6);
      torchLight.blendMode = 'add';
      torchLight.alpha = 0.78;
      world.addChild(torchLight);

      // warm pool on the floor to the LEFT of the subject (not under him)
      const groundTex = makeRadialTexture(256, [255, 120, 55]);
      const groundLight = new Sprite(groundTex);
      groundLight.anchor.set(0.5);
      groundLight.x = necX - 44;
      groundLight.y = necBaseY + 6;
      groundLight.scale.set(1.0, 0.42);
      groundLight.blendMode = 'add';
      groundLight.alpha = 0.5;
      world.addChild(groundLight);

      // a skull on the floor, catching the warm pool's edge
      const skull = new Sprite(tiles.skull);
      skull.anchor.set(0.5, 1);
      skull.scale.set(1.7);
      skull.x = VP_X - 66;
      skull.y = LOW_H - 46;
      skull.tint = rgbTint(0.5, 0.42, 0.34);
      world.addChild(skull);

      // -------------------------------------------------------------------
      // NECROMANCER — the focal subject, mid-corridor, a near-SILHOUETTE: dark
      // and cool, backlit by the cold door, with only a thin warm rim on his
      // torch (left) side. He reads as a shape against the light, not a lit doll.
      // -------------------------------------------------------------------
      // contact shadow first (under subject)
      const necShadow = new Graphics();
      necShadow
        .ellipse(necX, necBaseY - 1, 22, 6)
        .fill({ color: 0x000000, alpha: 0.55 });
      world.addChild(necShadow);

      const nec = new Sprite(tiles.nec0);
      nec.anchor.set(0.5, 1);
      nec.scale.set(necScale);
      nec.x = necX;
      nec.y = necBaseY;
      // deep cool silhouette — he's a shadow against the light, barely a figure
      nec.tint = rgbTint(0.16, 0.17, 0.26);
      world.addChild(nec);

      // thin warm RIM on his left (torch) edge — small, offset to the edge
      const necRimTex = makeRadialTexture(128, [255, 150, 70]);
      const necRim = new Sprite(necRimTex);
      necRim.anchor.set(0.5);
      necRim.x = necX - 24;
      necRim.y = necBaseY - necScale * 23 * 0.5;
      necRim.scale.set(0.3, 0.72);
      necRim.blendMode = 'add';
      necRim.alpha = 0.5;
      world.addChild(necRim);

      // cold rim from the door behind him (top/right edge)
      const necColdTex = makeRadialTexture(128, [90, 140, 200]);
      const necCold = new Sprite(necColdTex);
      necCold.anchor.set(0.5);
      necCold.x = necX + 18;
      necCold.y = necBaseY - necScale * 23 * 0.6;
      necCold.scale.set(0.26, 0.58);
      necCold.blendMode = 'add';
      necCold.alpha = 0.32;
      world.addChild(necCold);

      // -------------------------------------------------------------------
      // DARKNESS MULTIPLY — carves the dread. Bright over the torch+subject
      // zone, murky (non-zero) far corners.
      // -------------------------------------------------------------------
      const darkTex = makeDarknessTexture(512, 0.1, 0.5, 0.5, 0.5, [0.8, 0.85, 1.1]);
      const darkness = new Sprite(darkTex);
      darkness.anchor.set(0.5);
      darkness.width = LOW_W * 2.0;
      darkness.height = LOW_H * 1.5;
      darkness.x = necX - 10;
      darkness.y = (torchLight.y + necBaseY) / 2;
      darkness.blendMode = 'multiply';
      world.addChild(darkness);

      // ---- DITHER (lighter): texture in the gradients, crisp sprites ----
      const DBG = (globalThis as any).__PIXEL_DEBUG__;
      if (!DBG) {
        const dither = new DitherFilter({ levels: 8, ditherAmt: 0.35, pixelSize: 1 });
        world.filters = [dither];
      }

      // ---- VIGNETTE (screen-space, on top, outside dither) ----
      const vignTex = makeDarknessTexture(512, 0.22, 0.5, 0.52, 0.66, [0.8, 0.8, 1.0]);
      const vign = new Sprite(vignTex);
      vign.anchor.set(0.5);
      vign.width = LOW_W * 1.7;
      vign.height = LOW_H * 1.25;
      vign.x = LOW_W / 2;
      vign.y = LOW_H * 0.5;
      vign.blendMode = 'multiply';
      root.addChild(vign);

      // ---- GRAIN (very subtle) ----
      const grain = makeGrainSprite(512);
      grain.width = LOW_W;
      grain.height = LOW_H;
      grain.blendMode = 'add';
      grain.alpha = 0.035;
      root.addChild(grain);

      sceneRef.current = {
        cam,
        nec,
        necFrames: [tiles.nec0, tiles.nec1, tiles.nec2, tiles.nec3],
        necRim,
        torchLight,
        groundLight,
        doorGlow,
        sliver,
        darkness,
        grain,
      };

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
      style={{ width: '100%', height: '100%', backgroundColor: '#04050a', imageRendering: 'pixelated' as any }}
    />
  );
};

// Deterministic per-frame animation: torch flicker, necromancer idle loop,
// cold door pulse, grain drift, slow camera push-in.
function applyFrame(s: any, t: number) {
  // torch flicker (multi-sine, clamped)
  const flick =
    0.84 +
    0.16 * Math.sin(t * 0.9) +
    0.08 * Math.sin(t * 2.7 + 1.3) +
    0.05 * Math.sin(t * 5.1);
  const f = Math.max(0.6, Math.min(1.18, flick));

  s.torchLight.alpha = 0.82 * f;
  s.torchLight.scale.set(1.5 * (0.96 + 0.07 * f));
  s.groundLight.alpha = 0.6 * f;
  s.necRim.alpha = 0.5 * f;

  // cold door breathing
  s.doorGlow.alpha = 0.45 + 0.12 * Math.sin(t * 0.25);
  s.sliver.alpha = 0.8 + 0.15 * Math.sin(t * 0.4 + 1);

  // necromancer idle: cycle the 4 frames slowly, tiny bob
  const fi = Math.floor(t / 7) % 4;
  s.nec.texture = s.necFrames[fi];
  s.nec.y = Math.round(s.nec.y); // keep crisp
  s.nec.scale.set(5.0, 5.0 * (1 + 0.006 * Math.sin(t * 0.5)));

  // grain drift
  s.grain.x = (t * 7) % 32;
  s.grain.y = (t * 11) % 32;

  // slow camera push-in toward the door/subject (centered on VP area)
  const dur = 150;
  const k = Math.min(1, t / dur);
  const zoom = 1 + 0.07 * k; // 1.00 -> 1.07
  s.cam.scale.set(zoom);
  // keep the vanishing point roughly fixed while zooming
  const vpx = LOW_W / 2;
  const vpy = LOW_H * 0.40;
  s.cam.x = vpx - vpx * zoom;
  s.cam.y = vpy - vpy * zoom;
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
