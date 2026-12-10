import React, { useEffect, useRef, useState } from 'react';
import { useCurrentFrame, delayRender, continueRender, staticFile } from 'remotion';
import { Application, Container, Sprite, Texture, Assets, Graphics } from 'pixi.js';
import { DitherFilter } from './dither';
import {
  rgbTint, nearest, radialLight, darknessMap, brickTexture, fogTexture,
  grainTexture, flameTexture, drawMan, COLD, AMBER, FIRE,
} from './catkit';

// ===========================================================================
// GatoPretoPixelScene — ONE cinematic pixel-horror scene per beat of
// "O Gato Preto". Each beat composes: layered depth (fg silhouette / subject /
// bg), a clear focal point, a warm amber key with soft falloff + cold shadow,
// and VOLUMETRIC FOG layers that bind the whole frame into one atmospheric
// image. Light dither on gradients (sprites crisp), vignette, grain, parallax,
// camera push, sprite idle. Cat = black with LUMINOUS YELLOW eyes (sole accent).
// Skull-fur ONLY on beat 9, as the final image.
//
// Driven entirely by useCurrentFrame() (deterministic). The composition passes
// `beat` (0..8) and `localFrame` (frame within the beat) + beat duration.
// ===========================================================================

const LOW_W = 270;
const LOW_H = 480;
const SCALE = 4;

// cat sprite files (recolored CC0, served via staticFile)
const CAT_FILES: Record<string, string> = {
  sitL: 'cat/cat_sit_a.png',    // sitting, facing left (hero stare pose)
  sitR: 'cat/cat_sit_a_r.png',  // sitting, facing right
  sitB: 'cat/cat_sit_b.png',
  crouch: 'cat/cat_sit_c.png',  // compact sitting
  standL: 'cat/cat_stand_a.png',
  standB: 'cat/cat_stand_b.png',
  standR: 'cat/cat_stand_b_r.png',
  walkA: 'cat/cat_walk_a.png',
  walkB: 'cat/cat_walk_b.png',
  runA: 'cat/cat_run_a.png',
  runB: 'cat/cat_run_b.png',
  skull: 'cat/skull_fur.png',
  mancha0: 'cat/mancha_0.png',
  mancha1: 'cat/mancha_1.png',
  mancha2: 'cat/mancha_2.png',
};

type Tex = Record<string, Texture>;

export interface BeatProps {
  beat: number; // 0..8
  dur: number; // beat duration in frames
}

export const GatoPretoPixelScene: React.FC<BeatProps> = ({ beat, dur }) => {
  const frame = useCurrentFrame();
  const containerRef = useRef<HTMLDivElement>(null);
  const appRef = useRef<Application | null>(null);
  const sceneRef = useRef<any>(null);
  const frameRef = useRef(frame);
  frameRef.current = frame;
  const [handle] = useState(() => delayRender(`pixi-beat-${beat}`));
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

      const tex: Tex = {};
      await Promise.all(
        Object.entries(CAT_FILES).map(async ([k, f]) => {
          const t = await Assets.load(staticFile(`pixel/${f}`));
          tex[k] = nearest(t);
        })
      );
      if (cancelled) return;

      const root = new Container();
      root.scale.set(SCALE);
      app.stage.addChild(root);

      const cam = new Container();
      root.addChild(cam);
      const world = new Container();
      cam.addChild(world);

      const scene = buildBeat(beat, world, tex, dur);
      (scene as any)._tex = tex;

      // ---- DITHER (light): texture in gradients, sprites crisp ----
      const dither = new DitherFilter({ levels: 10, ditherAmt: 0.22, pixelSize: 1 });
      world.filters = [dither];

      // ---- VIGNETTE (screen-space, on top of dither) ----
      const vign = new Sprite(darknessMap(512, 0.2, 0.5, 0.52, 0.66, [0.8, 0.82, 1.0]));
      vign.anchor.set(0.5);
      vign.width = LOW_W * 1.7;
      vign.height = LOW_H * 1.25;
      vign.x = LOW_W / 2;
      vign.y = LOW_H * 0.5;
      vign.blendMode = 'multiply';
      root.addChild(vign);

      // ---- GRAIN ----
      const grain = new Sprite(grainTexture(256));
      grain.width = LOW_W;
      grain.height = LOW_H;
      grain.blendMode = 'add';
      grain.alpha = 0.035;
      root.addChild(grain);

      sceneRef.current = { cam, grain, dur, beat, ...scene };
      applyBeat(sceneRef.current, frameRef.current);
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
    applyBeat(s, frame);
    app.render();
  }, [frame, ready]);

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: '100%', backgroundColor: '#04050a', imageRendering: 'pixelated' as any }}
    />
  );
};

// ===========================================================================
// Shared cinematic helpers used by the beat builders.
// ===========================================================================

// A cold brick-cellar BACK WALL filling the frame, with a soft depth haze.
function addBrickWall(world: Container, opts: { wet?: boolean; seed?: number; y0?: number; h?: number } = {}) {
  const y0 = opts.y0 ?? -20;
  const h = opts.h ?? LOW_H + 40;
  const tex = brickTexture(LOW_W + 40, h, { wet: opts.wet, seed: opts.seed, base: [0.19, 0.19, 0.24] });
  const s = new Sprite(tex);
  s.x = -20;
  s.y = y0;
  s.tint = rgbTint(0.52, 0.55, 0.66); // cool, dim
  world.addChild(s);
  return s;
}

// Warm candle/lantern key: a flame SPRITE (diegetic source) + a soft light pool.
// Returns { flame, pool } for per-frame flicker.
function addCandleKey(
  world: Container,
  x: number,
  y: number,
  poolScale = 1.0,
  poolAlpha = 0.72,
  color: [number, number, number] = AMBER
) {
  const pool = new Sprite(radialLight(256, color, 0.34));
  pool.anchor.set(0.5);
  pool.x = x;
  pool.y = y;
  pool.scale.set(poolScale * 1.15);
  pool.blendMode = 'add';
  pool.alpha = poolAlpha;
  world.addChild(pool);

  const flame = new Sprite(flameTexture());
  flame.anchor.set(0.5, 1);
  flame.x = x;
  flame.y = y + 2;
  flame.scale.set(1.1);
  flame.blendMode = 'add';
  world.addChild(flame);
  return { flame, pool };
}

// A darkness-multiply map centered on the focal area (carves dread).
function addDarkness(world: Container, cx = 0.5, cy = 0.5, floor = 0.1, radius = 0.6) {
  const d = new Sprite(darknessMap(512, floor, 0.5, 0.5, radius, [0.78, 0.82, 1.06]));
  d.anchor.set(0.5);
  d.width = LOW_W * 2.1;
  d.height = LOW_H * 1.7;
  d.x = LOW_W * cx;
  d.y = LOW_H * cy;
  d.blendMode = 'multiply';
  world.addChild(d);
  return d;
}

// Two drifting FOG layers (back dense cold haze + front wisps) — the unifier.
function addFog(world: Container, cold: boolean, density = 0.55): { back: Sprite; front: Sprite } {
  const backT = fogTexture(256, density, cold ? [0.42, 0.48, 0.6] : [0.52, 0.5, 0.52]);
  const back = new Sprite(backT);
  back.width = LOW_W * 2.2;
  back.height = LOW_H * 1.3;
  back.y = LOW_H * 0.1;
  back.alpha = 0.5;
  back.blendMode = 'screen';
  world.addChild(back);

  const frontT = fogTexture(256, density * 0.8, cold ? [0.5, 0.56, 0.68] : [0.6, 0.56, 0.54]);
  const front = new Sprite(frontT);
  front.width = LOW_W * 2.4;
  front.height = LOW_H * 0.9;
  front.y = LOW_H * 0.55;
  front.alpha = 0.42;
  front.blendMode = 'screen';
  world.addChild(front);
  return { back, front };
}

// Cat sprite with luminous-yellow eye GLOW behind the sprite (the single accent).
// eyeDx/eyeDy: eye offset as a fraction of the sprite's drawn width/height,
// from the bottom-center anchor. Left-facing cats have eyes on the LEFT.
function addCat(
  world: Container,
  tex: Tex,
  key: string,
  x: number,
  y: number,
  scale: number,
  eyeGlow = 0.6,
  eyeDx = -0.26,
  eyeDy = 0.82
): { cat: Sprite; glow: Sprite; shadow: Graphics; eyeDx: number; eyeDy: number } {
  const cat = new Sprite(tex[key]);
  cat.anchor.set(0.5, 1);
  cat.x = x;
  cat.y = y;
  cat.scale.set(scale);

  // contact shadow (under the sprite)
  const shadow = new Graphics();
  shadow.ellipse(x, y, cat.width * 0.46, cat.width * 0.1).fill({ color: 0x000000, alpha: 0.5 });
  world.addChild(shadow);
  world.addChild(cat);

  // eye glow (the single accent) — a MINUSCULE warm bloom hugging the eye.
  // Two tiny discs in WORLD px (not scaled by sprite): a ~1.5px bright core +
  // a ~4px faint amber halo. Small enough that it never reads as a ring.
  const ex = x + cat.width * eyeDx;
  const ey = y - cat.height * eyeDy;
  const glow = new Graphics();
  glow.circle(ex, ey, 4).fill({ color: 0xffbb22, alpha: 0.14 * eyeGlow });
  glow.circle(ex, ey, 2).fill({ color: 0xffe25a, alpha: 0.35 * eyeGlow });
  glow.circle(ex, ey, 1).fill({ color: 0xfff4b0, alpha: 0.9 * eyeGlow });
  glow.blendMode = 'add';
  world.addChild(glow);
  return { cat, glow, shadow, eyeDx, eyeDy };
}

// ===========================================================================
// THE 9 BEATS. Each returns per-frame drivers used by applyBeat.
// ===========================================================================
function buildBeat(beat: number, world: Container, tex: Tex, dur: number): any {
  switch (beat) {
    case 0:
      return beat1_hook(world, tex);
    case 1:
      return beat2_setup(world, tex);
    case 2:
      return beat3_fire(world, tex);
    case 3:
      return beat4_newcat(world, tex);
    case 4:
      return beat5_hate(world, tex);
    case 5:
      return beat6_axe(world, tex);
    case 6:
      return beat7_seal(world, tex);
    case 7:
      return beat8_police(world, tex);
    case 8:
      return beat9_skull(world, tex);
    default:
      return {};
  }
}

// --- BEAT 1 — HOOK: sealed dry brick wall, candle, a sound from within. NO cat.
function beat1_hook(world: Container, tex: Tex) {
  addBrickWall(world, { wet: false, seed: 3 });
  const fog = addFog(world, true, 0.5);
  // candle key low-left, warm pool raking the dry wall
  const key = addCandleKey(world, LOW_W * 0.2, LOW_H * 0.6, 1.3, 0.8);
  const dark = addDarkness(world, 0.42, 0.56, 0.08, 0.6);
  // a very faint, barely-growing damp patch deep in the wall (NO skull) — pure dread
  return { ...fog, ...key, dark, kind: 'hook', pushY: 0.0 };
}

// --- BEAT 2 — SETUP: the man by candlelight pets the cat; warmth curdling.
function beat2_setup(world: Container, tex: Tex) {
  addBrickWall(world, { wet: false, seed: 11, });
  const fog = addFog(world, false, 0.42);
  const key = addCandleKey(world, LOW_W * 0.68, LOW_H * 0.52, 1.25, 0.82);
  // the MAN seated silhouette, left of center, backlit by candle
  const man = new Graphics();
  drawMan(man, 'stand', 1, 0x0a0b12, 1.0);
  man.x = LOW_W * 0.42;
  man.y = LOW_H * 0.72;
  world.addChild(man);
  // cat on his lap / beside — sitting, yellow eyes (faces right toward man)
  const c = addCat(world, tex, 'sitR', LOW_W * 0.58, LOW_H * 0.76, 4.0, 0.6, 0.26, 0.82);
  const dark = addDarkness(world, 0.55, 0.52, 0.09, 0.62);
  return { ...fog, ...key, man, ...c, dark, kind: 'setup' };
}

// --- BEAT 3 — TURN: silhouette raises hand to cowering cat, HARD CUT to fire.
function beat3_fire(world: Container, tex: Tex) {
  // layer A: interior (shown 0..~55% of beat), layer B: fire (after cut)
  const interior = new Container();
  world.addChild(interior);
  addBrickWall(interior, { wet: false, seed: 5 });
  const key = addCandleKey(interior, LOW_W * 0.72, LOW_H * 0.5, 1.1, 0.7);
  const man = new Graphics();
  drawMan(man, 'cower', 1, 0x0a0b12, 1.05);
  man.x = LOW_W * 0.4;
  man.y = LOW_H * 0.74;
  interior.addChild(man);
  const c = addCat(interior, tex, 'crouch', LOW_W * 0.62, LOW_H * 0.78, 3.6, 0.55);
  addDarkness(interior, 0.5, 0.55, 0.08, 0.6);

  // fire layer (hidden until cut)
  const fireC = new Container();
  fireC.alpha = 0;
  world.addChild(fireC);
  // night-sky bg behind the house
  const houseBg = new Graphics();
  houseBg.rect(0, 0, LOW_W, LOW_H).fill(rgbTint(0.06, 0.04, 0.05));
  fireC.addChild(houseBg);
  // fire glow pools BEHIND the house (so the house reads as a dark silhouette
  // against the blaze) — several animated amber/orange pools
  const fires: Sprite[] = [];
  for (let i = 0; i < 6; i++) {
    const f = new Sprite(radialLight(256, FIRE, 0.26));
    f.anchor.set(0.5);
    f.x = LOW_W * (0.22 + 0.12 * i);
    f.y = LOW_H * (0.5 + 0.05 * (i % 2));
    f.scale.set(1.0 + 0.25 * (i % 3), 1.2 + 0.2 * (i % 2));
    f.blendMode = 'add';
    f.alpha = 0.75;
    fireC.addChild(f);
    fires.push(f);
  }
  // the burning HOUSE — a clear dark silhouette (gable roof + walls + a window)
  // in FRONT of the fire glow, so flames rage behind/around it.
  const house = new Graphics();
  house.moveTo(LOW_W * 0.14, LOW_H * 0.74);
  house.lineTo(LOW_W * 0.14, LOW_H * 0.46);
  house.lineTo(LOW_W * 0.5, LOW_H * 0.28);
  house.lineTo(LOW_W * 0.86, LOW_H * 0.46);
  house.lineTo(LOW_W * 0.86, LOW_H * 0.74);
  house.closePath();
  house.fill(rgbTint(0.03, 0.02, 0.02));
  // chimney
  house.rect(LOW_W * 0.68, LOW_H * 0.3, LOW_W * 0.06, LOW_H * 0.1).fill(rgbTint(0.03, 0.02, 0.02));
  fireC.addChild(house);
  // glowing windows (fire inside)
  const windows = new Graphics();
  windows.rect(LOW_W * 0.26, LOW_H * 0.56, LOW_W * 0.1, LOW_H * 0.08).fill(rgbTint(1.0, 0.5, 0.12));
  windows.rect(LOW_W * 0.58, LOW_H * 0.56, LOW_W * 0.1, LOW_H * 0.08).fill(rgbTint(1.0, 0.45, 0.1));
  windows.rect(LOW_W * 0.42, LOW_H * 0.4, LOW_W * 0.08, LOW_H * 0.07).fill(rgbTint(1.0, 0.55, 0.15));
  windows.blendMode = 'add';
  fireC.addChild(windows);
  // embers (reuse glow dots)
  const embers: Sprite[] = [];
  for (let i = 0; i < 14; i++) {
    const e = new Sprite(radialLight(16, [1.0, 0.6, 0.2], 0.2));
    e.anchor.set(0.5);
    e.blendMode = 'add';
    e.scale.set(0.5 + Math.random());
    fireC.addChild(e);
    embers.push(e);
  }
  const fog = addFog(fireC, false, 0.55);
  // man silhouette standing before the fire, numb (foreground, larger)
  const man2 = new Graphics();
  drawMan(man2, 'stand', 1, 0x000000, 1.9);
  man2.x = LOW_W * 0.5;
  man2.y = LOW_H * 0.9;
  fireC.addChild(man2);

  return { ...key, man, ...c, interior, fireC, fires, embers, fog, kind: 'fire' };
}

// --- BEAT 4 — NEW CAT: identical black cat in grey dawn ruins, faint chest patch.
function beat4_newcat(world: Container, tex: Tex) {
  // cold grey dawn: a desaturated neutral-grey bg (ash ruins), depth haze heavy
  const bg = new Graphics();
  bg.rect(0, 0, LOW_W, LOW_H).fill(rgbTint(0.2, 0.21, 0.24));
  world.addChild(bg);
  // charred ruin silhouettes (background)
  const ruins = new Graphics();
  for (let i = 0; i < 6; i++) {
    const x = LOW_W * (0.05 + 0.16 * i);
    const hh = LOW_H * (0.12 + 0.08 * ((i * 7) % 3));
    ruins.rect(x, LOW_H * 0.52 - hh, LOW_W * 0.08, hh).fill(rgbTint(0.12, 0.13, 0.16));
  }
  world.addChild(ruins);
  const fog = addFog(world, false, 0.6); // neutral drifting mist (dawn ash, not teal)
  // the cat, dead-center, staring into lens — sitting, prominent
  const c = addCat(world, tex, 'sitL', LOW_W * 0.5, LOW_H * 0.74, 6.0, 0.8, -0.4, 0.8);
  // faint chest patch (plant it, subtle) — on the chest, just below/front of eyes
  const patch = new Sprite(tex.mancha0);
  patch.anchor.set(0.5);
  patch.x = LOW_W * 0.5 - c.cat.width * 0.3;
  patch.y = LOW_H * 0.74 - c.cat.height * 0.55;
  patch.scale.set(1.3);
  patch.alpha = 0.22;
  world.addChild(patch);
  // a shaft of pale grey dawn light sweeping (neutral, soft)
  const shaft = new Sprite(radialLight(256, [0.72, 0.72, 0.74], 0.42));
  shaft.anchor.set(0.5);
  shaft.x = LOW_W * 0.5;
  shaft.y = LOW_H * 0.42;
  shaft.scale.set(1.1, 1.9);
  shaft.blendMode = 'add';
  shaft.alpha = 0.22;
  world.addChild(shaft);
  // man at frame edge, frozen (shadow)
  const man = new Graphics();
  drawMan(man, 'stand', 1, 0x0b0c14, 0.8);
  man.x = LOW_W * 0.08;
  man.y = LOW_H * 0.86;
  man.alpha = 0.85;
  world.addChild(man);
  const dark = addDarkness(world, 0.5, 0.52, 0.1, 0.62);
  return { ...fog, ...c, patch, shaft, man, dark, kind: 'newcat' };
}

// --- BEAT 5 — HATE: the cat everywhere; chest patch GROWS, shifts (no skull).
function beat5_hate(world: Container, tex: Tex) {
  addBrickWall(world, { wet: false, seed: 17 });
  const fog = addFog(world, true, 0.5);
  const key = addCandleKey(world, LOW_W * 0.16, LOW_H * 0.3, 1.0, 0.68);
  // the man backed against wall, half-lit — reaction IS the shot
  const man = new Graphics();
  drawMan(man, 'cower', 1, 0x0b0c14, 1.15);
  man.x = LOW_W * 0.74;
  man.y = LOW_H * 0.86;
  world.addChild(man);
  // warm half-light rim on man (one side raked by candle)
  const rim = new Sprite(radialLight(128, AMBER, 0.3));
  rim.anchor.set(0.5);
  rim.x = LOW_W * 0.68;
  rim.y = LOW_H * 0.6;
  rim.scale.set(0.5, 1.1);
  rim.blendMode = 'add';
  rim.alpha = 0.45;
  world.addChild(rim);
  // cat sitting, staring up at him, foreground (faces right toward the man)
  const c = addCat(world, tex, 'sitR', LOW_W * 0.34, LOW_H * 0.84, 5.2, 0.82, 0.34, 0.8);
  // the GROWING mancha overlay (animated between 3 unstable frames, scales up)
  const patch = new Sprite(tex.mancha0);
  patch.anchor.set(0.5);
  patch.x = LOW_W * 0.34 + c.cat.width * 0.3;
  patch.y = LOW_H * 0.84 - c.cat.height * 0.55;
  patch.scale.set(1.8);
  patch.alpha = 0.5;
  world.addChild(patch);
  const dark = addDarkness(world, 0.5, 0.56, 0.08, 0.6);
  return { ...fog, ...key, man, rim, ...c, patch, patchFrames: [tex.mancha0, tex.mancha1, tex.mancha2], dark, kind: 'hate' };
}

// --- BEAT 6 — AXE: dark cellar, cat weaves at feet, silhouette raises axe,
//     woman steps in, HARD CUT TO BLACK on impact, lantern falls.
function beat6_axe(world: Container, tex: Tex) {
  addBrickWall(world, { wet: true, seed: 23 });
  const fog = addFog(world, true, 0.55);
  const key = addCandleKey(world, LOW_W * 0.2, LOW_H * 0.42, 1.2, 0.74);
  // man raising axe, hard silhouette, backlit by lantern (large, dominant)
  const man = new Graphics();
  drawMan(man, 'raiseAxe', 1, 0x000000, 1.9);
  man.x = LOW_W * 0.4;
  man.y = LOW_H * 0.9;
  world.addChild(man);
  // woman figure (slimmer silhouette) steps in from right
  const woman = new Graphics();
  drawManSlim(woman, 0x020309, 1.5);
  woman.x = LOW_W * 0.74;
  woman.y = LOW_H * 0.9;
  woman.alpha = 0;
  world.addChild(woman);
  // cat weaving at his feet
  const c = addCat(world, tex, 'walkA', LOW_W * 0.5, LOW_H * 0.88, 3.2, 0.6);
  // black cut overlay
  const black = new Graphics();
  black.rect(0, 0, LOW_W, LOW_H).fill(0x000000);
  black.alpha = 0;
  world.addChild(black);
  // fallen lantern (revealed after black) — a small warm pool low on floor
  const fallen = new Sprite(radialLight(128, AMBER, 0.3));
  fallen.anchor.set(0.5);
  fallen.x = LOW_W * 0.5;
  fallen.y = LOW_H * 0.9;
  fallen.scale.set(0.9, 0.4);
  fallen.blendMode = 'add';
  fallen.alpha = 0;
  world.addChild(fallen);
  const dark = addDarkness(world, 0.45, 0.6, 0.07, 0.58);
  return { ...fog, ...key, man, woman, ...c, black, fallen, dark, kind: 'axe' };
}

// --- BEAT 7 — SEAL: shadowed hands lay bricks over a shrouded upright shape.
function beat7_seal(world: Container, tex: Tex) {
  // cold brick cellar wall as the backdrop
  addBrickWall(world, { wet: false, seed: 61 });
  // a dark RECESS (archway niche) in the wall, where the body is being sealed
  const RX0 = LOW_W * 0.3, RX1 = LOW_W * 0.7, RTOP = LOW_H * 0.22, RBOT = LOW_H * 0.84;
  const recess = new Graphics();
  recess.moveTo(RX0, RBOT);
  recess.lineTo(RX0, RTOP + LOW_H * 0.08);
  recess.quadraticCurveTo(LOW_W * 0.5, RTOP, RX1, RTOP + LOW_H * 0.08);
  recess.lineTo(RX1, RBOT);
  recess.closePath();
  recess.fill(0x05050a);
  world.addChild(recess);
  // the SHROUDED upright shape inside the recess (covered form, NO body)
  const shroud = new Graphics();
  shroud.moveTo(LOW_W * 0.4, LOW_H * 0.82);
  shroud.lineTo(LOW_W * 0.42, LOW_H * 0.34);
  shroud.quadraticCurveTo(LOW_W * 0.5, LOW_H * 0.28, LOW_W * 0.58, LOW_H * 0.34);
  shroud.lineTo(LOW_W * 0.6, LOW_H * 0.82);
  shroud.closePath();
  shroud.fill(rgbTint(0.2, 0.19, 0.21));
  world.addChild(shroud);
  const fog = addFog(world, true, 0.5);
  // the man's shadowed hands/arms laying bricks (bent silhouette) — BEHIND the
  // rising wall at the recess, so the wall climbs up in front of the shroud.
  const key = addCandleKey(world, LOW_W * 0.8, LOW_H * 0.34, 1.1, 0.72);
  const man = new Graphics();
  drawMan(man, 'lay', -1, 0x08090f, 1.5);
  man.x = LOW_W * 0.86;
  man.y = LOW_H * 0.82;
  world.addChild(man);
  // the rising FRESH wall — ONLY fills the recess, climbing up to seal it.
  // Warm wet mortar, DISTINCT from the cold back wall, lit by candle.
  const recessW = RX1 - RX0;
  const wallTex = brickTexture(recessW, LOW_H, { wet: true, seed: 31, base: [0.28, 0.25, 0.24] });
  const wall = new Sprite(wallTex);
  wall.x = RX0;
  wall.y = LOW_H; // climbs up per frame
  wall.width = recessW;
  wall.tint = rgbTint(0.68, 0.6, 0.54);
  world.addChild(wall);
  // a thin warm rim at the wall's top edge (wet mortar catching candlelight)
  const wallTop = new Graphics();
  world.addChild(wallTop);
  const dark = addDarkness(world, 0.5, 0.55, 0.08, 0.6);
  return { ...fog, ...key, wall, wallTop, shroud, man, dark, kind: 'seal' };
}

// --- BEAT 8 — POLICE: officers sweep lanterns on blank wall, turn to leave,
//     a sound rises, they FREEZE and turn back.
function beat8_police(world: Container, tex: Tex) {
  addBrickWall(world, { wet: false, seed: 41 });
  const fog = addFog(world, true, 0.5);
  // swinging lantern pools
  const lantern1 = addCandleKey(world, LOW_W * 0.35, LOW_H * 0.4, 1.1, 0.7);
  const lantern2 = addCandleKey(world, LOW_W * 0.6, LOW_H * 0.45, 1.0, 0.6);
  // 2 police silhouettes (helmet shape)
  const cop1 = new Graphics();
  drawCop(cop1, 0x06070c, 1.0);
  cop1.x = LOW_W * 0.35;
  cop1.y = LOW_H * 0.82;
  world.addChild(cop1);
  const cop2 = new Graphics();
  drawCop(cop2, 0x06070c, 0.95);
  cop2.x = LOW_W * 0.6;
  cop2.y = LOW_H * 0.84;
  world.addChild(cop2);
  // the man watching from the corner (half-lit)
  const man = new Graphics();
  drawMan(man, 'stand', -1, 0x0a0b12, 0.85);
  man.x = LOW_W * 0.9;
  man.y = LOW_H * 0.88;
  man.alpha = 0.8;
  world.addChild(man);
  const dark = addDarkness(world, 0.48, 0.55, 0.08, 0.62);
  return { ...fog, l1: lantern1, l2: lantern2, cop1, cop2, man, dark, kind: 'police' };
}

// --- BEAT 9 — SKULL: police pry bricks, cavity opens, cat alive with YELLOW
//     eyes atop shrouded shape, lantern beam resolves chest into a SKULL.
//     Freeze-frame on the skull = the last image.
function beat9_skull(world: Container, tex: Tex) {
  addBrickWall(world, { wet: false, seed: 53 });
  const fog = addFog(world, true, 0.4);
  // dark cavity (hole broken in wall) — the cat sits INSIDE this black recess
  const cavity = new Graphics();
  cavity.ellipse(LOW_W * 0.5, LOW_H * 0.56, LOW_W * 0.26, LOW_H * 0.24).fill(0x000000);
  world.addChild(cavity);
  // shrouded shape BELOW/behind the cat (covered form, no body)
  const shroud = new Graphics();
  shroud.moveTo(LOW_W * 0.4, LOW_H * 0.78);
  shroud.quadraticCurveTo(LOW_W * 0.5, LOW_H * 0.62, LOW_W * 0.6, LOW_H * 0.78);
  shroud.closePath();
  shroud.fill(rgbTint(0.1, 0.1, 0.12));
  world.addChild(shroud);
  // lantern BEAM hitting the cat's chest (tight, warm — lights the skull)
  const beam = new Sprite(radialLight(256, [1.0, 0.82, 0.42], 0.28));
  beam.anchor.set(0.5);
  beam.x = LOW_W * 0.46;
  beam.y = LOW_H * 0.62;
  beam.scale.set(0.7, 0.6);
  beam.blendMode = 'add';
  beam.alpha = 0;
  world.addChild(beam);
  // the cat perched inside the cavity, facing lens — sitting, prominent
  const c = addCat(world, tex, 'sitL', LOW_W * 0.5, LOW_H * 0.68, 5.4, 0.95, -0.4, 0.8);
  // the SKULL-FUR mark — crisp bright white, resolves on the upper chest,
  // just below/front of the eyes (dx toward the head side).
  const skull = new Sprite(tex.skull);
  skull.anchor.set(0.5);
  skull.x = LOW_W * 0.5 - c.cat.width * 0.26;
  skull.y = LOW_H * 0.68 - c.cat.height * 0.52;
  skull.scale.set(1.5);
  skull.alpha = 0;
  world.addChild(skull);
  // dust falling
  const dust: Sprite[] = [];
  for (let i = 0; i < 12; i++) {
    const d = new Sprite(radialLight(12, [0.7, 0.72, 0.8], 0.2));
    d.anchor.set(0.5);
    d.blendMode = 'add';
    d.scale.set(0.5 + Math.random());
    d.alpha = 0.3;
    world.addChild(d);
    dust.push(d);
  }
  const dark = addDarkness(world, 0.5, 0.5, 0.06, 0.66);
  return { ...fog, cavity, shroud, ...c, beam, skull, dust, dark, kind: 'skull' };
}

// slimmer silhouette for the woman
function drawManSlim(g: Graphics, col: number, scale: number) {
  const S = scale;
  g.clear();
  g.rect(-4 * S, -16 * S, 3 * S, 16 * S).fill(col);
  g.rect(1 * S, -16 * S, 3 * S, 16 * S).fill(col);
  // dress/skirt flare
  g.moveTo(-8 * S, 0);
  g.lineTo(8 * S, 0);
  g.lineTo(4 * S, -40 * S);
  g.lineTo(-4 * S, -40 * S);
  g.closePath();
  g.fill(col);
  g.rect(-5 * S, -44 * S, 10 * S, 6 * S).fill(col);
  g.circle(0, -50 * S, 4.5 * S).fill(col);
}

// police silhouette: coat + custodian helmet
function drawCop(g: Graphics, col: number, scale: number) {
  const S = scale;
  g.clear();
  g.rect(-6 * S, -18 * S, 5 * S, 18 * S).fill(col);
  g.rect(1 * S, -18 * S, 5 * S, 18 * S).fill(col);
  g.rect(-8 * S, -46 * S, 16 * S, 28 * S).fill(col); // long coat
  g.circle(0, -52 * S, 5 * S).fill(col); // head
  // custodian helmet (domed, pointed top)
  g.moveTo(-5 * S, -54 * S);
  g.lineTo(5 * S, -54 * S);
  g.lineTo(2 * S, -64 * S);
  g.lineTo(-2 * S, -64 * S);
  g.closePath();
  g.fill(col);
  g.rect(-5.5 * S, -55 * S, 11 * S, 2 * S).fill(col);
}

// ===========================================================================
// Per-frame application: animation driven by the global frame (0..dur-1).
// ===========================================================================
function applyBeat(s: any, t: number) {
  const p = Math.min(1, t / Math.max(1, s.dur - 1)); // 0..1 beat progress
  // candle flicker (multi-sine) shared
  const flick = 0.82 + 0.18 * Math.sin(t * 0.9) + 0.08 * Math.sin(t * 2.7 + 1.3) + 0.05 * Math.sin(t * 5.1);
  const f = Math.max(0.6, Math.min(1.2, flick));
  if (s.flame) {
    s.flame.scale.set(1.0 + 0.12 * Math.sin(t * 3.1), 1.1 * (0.9 + 0.18 * f));
    s.flame.alpha = 0.9 * f;
  }
  if (s.pool) {
    if (s._poolBase == null) s._poolBase = s.pool.scale.x;
    s.pool.scale.set(s._poolBase * (0.97 + 0.05 * f));
  }
  // fog drift (parallax: back slow, front faster)
  if (s.back) s.back.x = -((t * 0.25) % (s.back.width - LOW_W));
  if (s.front) s.front.x = -((t * 0.55) % (s.front.width - LOW_W));
  // grain drift
  if (s.grain) {
    s.grain.x = (t * 7) % 32;
    s.grain.y = (t * 11) % 32;
  }
  // eye glow pulse (gentle breathing around its base alpha)
  if (s.glow && s._glowBase == null) s._glowBase = s.glow.alpha || 0.4;
  if (s.glow && s.kind !== 'skull' && s.kind !== 'axe') s.glow.alpha = s._glowBase * (0.85 + 0.15 * Math.sin(t * 0.6));

  // gentle camera push-in on tension beats
  const pushBeats = [0, 3, 4, 8];
  const zoom = pushBeats.includes(s.beat) ? 1 + 0.08 * easeInOut(p) : 1 + 0.02 * p;
  s.cam.scale.set(zoom);
  const vpx = LOW_W / 2, vpy = LOW_H * (s.beat === 8 ? 0.5 : 0.6);
  s.cam.x = vpx - vpx * zoom;
  s.cam.y = vpy - vpy * zoom;

  // --- per-beat specials ---
  switch (s.kind) {
    case 'hook': {
      // camera creeps; candle shudders at the end (the sound)
      if (t > s.dur * 0.75) {
        const j = Math.sin(t * 2.0) * (1 - (s.dur - t) / (s.dur * 0.25));
        if (s.flame) s.flame.x += j * 0.6;
      }
      break;
    }
    case 'setup': {
      // cat idle bob; petting -> clench suggested by slow darken
      if (s.cat) s.cat.y = Math.round(LOW_H * 0.74 + Math.sin(t * 0.3) * 0.6);
      if (s.dark) s.dark.alpha = 1.0;
      break;
    }
    case 'fire': {
      // hard cut at ~52% of beat
      const cut = 0.52;
      if (p < cut) {
        s.interior.alpha = 1;
        s.fireC.alpha = 0;
        // man raises hand (suggested) — tiny sway
        if (s.man) s.man.x = LOW_W * 0.4 + Math.sin(t * 0.6) * 1.2;
      } else {
        s.interior.alpha = 0;
        s.fireC.alpha = 1;
        // animate fire flicker + rising embers
        const ft = t - s.dur * cut;
        s.fires?.forEach((fl: Sprite, i: number) => {
          fl.alpha = 0.6 + 0.3 * Math.abs(Math.sin(ft * 0.3 + i));
          fl.scale.set((1.0 + 0.2 * (i % 3)) * (0.95 + 0.1 * Math.sin(ft * 0.5 + i)));
        });
        s.embers?.forEach((e: Sprite, i: number) => {
          const life = (ft * 2 + i * 13) % 120;
          e.x = LOW_W * (0.25 + 0.5 * ((i * 37) % 100) / 100) + Math.sin(ft * 0.1 + i) * 6;
          e.y = LOH(0.72) - life * 2.2;
          e.alpha = Math.max(0, 0.8 - life / 120);
        });
      }
      break;
    }
    case 'newcat': {
      // breath-catch: shaft sweeps, patch stays faint; slow push handled above
      if (s.shaft) s.shaft.x = LOW_W * (0.4 + 0.2 * Math.sin(t * 0.15));
      if (s.patch) s.patch.alpha = 0.18 + 0.06 * Math.sin(t * 0.3);
      if (s.cat) s.cat.y = Math.round(LOW_H * 0.72 + Math.sin(t * 0.25) * 0.5);
      break;
    }
    case 'hate': {
      // the mancha GROWS and shifts (cycle frames + scale up over the beat)
      if (s.patch && s.patchFrames) {
        s.patch.texture = s.patchFrames[Math.floor(t / 5) % 3];
        const grow = 1.4 + 0.9 * p; // grows across the beat
        s.patch.scale.set(grow);
        s.patch.alpha = 0.45 + 0.12 * Math.sin(t * 0.8);
        // restless jitter around the chest
        s.patch.x = (s.patch.x) + Math.sin(t * 1.3) * 0.5 - Math.sin((t - 1) * 1.3) * 0.5;
      }
      if (s.rim) s.rim.alpha = 0.4 * f;
      // man's trembling breath
      if (s.man) s.man.y = LOW_H * 0.86 + Math.sin(t * 1.1) * 0.6;
      break;
    }
    case 'axe': {
      const raise = 0.55, impact = 0.68;
      if (p < raise) {
        // woman steps in late
      } else if (p < impact) {
        if (s.woman) s.woman.alpha = Math.min(1, (p - raise) / (impact - raise));
      } else {
        // HARD CUT TO BLACK on impact, then reveal fallen lantern
        const after = (p - impact) / (1 - impact);
        if (after < 0.35) {
          if (s.black) s.black.alpha = 1;
        } else {
          if (s.black) s.black.alpha = Math.max(0, 1 - (after - 0.35) / 0.3);
          if (s.fallen) s.fallen.alpha = Math.min(0.7, (after - 0.35) / 0.3) * (0.7 + 0.3 * Math.sin(t * 0.8));
        }
      }
      // cat weave animation
      if (s.cat) {
        s.cat.texture = Math.floor(t / 6) % 2 ? sTex(s, 'walkB') : sTex(s, 'walkA');
        s.cat.x = LOW_W * 0.5 + Math.sin(t * 0.4) * 10;
      }
      break;
    }
    case 'seal': {
      // the wall rises over the beat (its top edge climbs from bottom to top)
      if (s.wall) {
        // recess spans x 0.3..0.7, top ~0.26; wall climbs from 0.84 up to ~0.26
        const topY = LOW_H * (0.84 - 0.58 * easeInOut(p));
        s.wall.y = topY;
        if (s.wallTop) {
          s.wallTop.clear();
          s.wallTop
            .rect(LOW_W * 0.3, topY - 2, LOW_W * 0.4, 3)
            .fill({ color: rgbTint(0.85, 0.66, 0.42), alpha: 0.6 });
        }
      }
      // man laying — bob while he works
      if (s.man) s.man.y = LOW_H * 0.82 + Math.sin(t * 0.9) * 1.2;
      break;
    }
    case 'police': {
      const turn = 0.62;
      // lanterns swing (pools sway) + flicker
      if (s.l1?.pool) s.l1.pool.x = LOW_W * 0.35 + Math.sin(t * 0.3) * 8;
      if (s.l2?.pool) s.l2.pool.x = LOW_W * 0.6 + Math.sin(t * 0.3 + 1) * 8;
      if (p < turn) {
        // turning to leave — cops drift toward exit
        if (s.cop1) s.cop1.x = LOW_W * 0.35 - p * 20;
        if (s.cop2) s.cop2.x = LOW_W * 0.6 - p * 20;
      } else {
        // FREEZE then turn lanterns back toward wall
        const a = (p - turn) / (1 - turn);
        if (s.l1?.pool) s.l1.pool.y = LOW_H * 0.4 - a * LOW_H * 0.08;
        if (s.l2?.pool) s.l2.pool.y = LOW_H * 0.45 - a * LOW_H * 0.08;
      }
      // the man's dread — slight shrink into corner
      if (s.man) s.man.alpha = 0.8 - 0.2 * p;
      break;
    }
    case 'skull': {
      // 0..0.25 pry bricks (dust), 0.25..0.6 eyes open (glow rises),
      // 0.6..0.85 beam hits + skull resolves, 0.85..1 FREEZE on skull.
      const eyesOpen = 0.28, beamHit = 0.6, freeze = 0.85;
      if (s.glow) s.glow.alpha = p < eyesOpen ? 0.06 : (s._glowBase ?? 0.5) * (0.9 + 0.1 * Math.sin(t * 0.8));
      if (s.beam) s.beam.alpha = p < beamHit ? 0 : Math.min(0.4, (p - beamHit) / 0.12) * (0.92 + 0.08 * Math.sin(t * 2));
      if (s.skull) {
        if (p < beamHit) {
          s.skull.alpha = 0;
        } else {
          const r = Math.min(1, (p - beamHit) / (freeze - beamHit));
          s.skull.alpha = r;
          s.skull.scale.set(1.6);
        }
      }
      // dust falls early
      s.dust?.forEach((d: Sprite, i: number) => {
        const life = (t * 1.5 + i * 11) % 90;
        d.x = LOW_W * (0.36 + 0.28 * ((i * 29) % 100) / 100);
        d.y = LOW_H * 0.36 + life * 1.3;
        d.alpha = p < 0.3 ? Math.max(0, 0.4 - life / 90) : 0.1;
      });
      // freeze: stop camera push past freeze point (hold)
      if (p > freeze) {
        const zf = 1 + 0.08 * easeInOut(freeze);
        s.cam.scale.set(zf);
        const vpx = LOW_W / 2, vpy = LOW_H * 0.6;
        s.cam.x = vpx - vpx * zf;
        s.cam.y = vpy - vpy * zf;
      }
      break;
    }
  }
}

function LOH(f: number) {
  return LOW_H * f;
}
function sTex(s: any, key: string): Texture {
  return s._tex?.[key] ?? s.cat.texture;
}
function easeInOut(x: number): number {
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}
