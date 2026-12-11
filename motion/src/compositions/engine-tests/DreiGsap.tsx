import React, { useMemo } from 'react';
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, random,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { FilmGrain, Vignette, PALETTE } from '../../components/horror/atmosphere';
import { Caption, Token } from '../../components/horror/Caption';

// ===========================================================================
// ENGINE DEMO 1 — drei + GSAP (sobre o R3F atual)
//
// Mostra DOIS ganhos aditivos, ambos 100% code-authorable:
//  (A) drei <Float> envolvendo a parede de tijolos 3D existente (BrickWall3D):
//      um helper declarativo que dá flutuação orgânica sem escrever a matemática.
//  (B) GSAP kinetic typography: título "A PAREDE CHOROU" revelado por uma
//      timeline GSAP com easing cinético — DETERMINÍSTICO: a timeline é criada
//      PAUSADA e navegada com .seek(frame/fps). NUNCA .play() (que usaria o
//      relógio real e quebraria o render frame-a-frame do Remotion).
//
// 9:16 1080x1920 @ 30fps. ~8s.
// ===========================================================================

export const DREI_GSAP_TOTAL = 240; // 8s @30

// --- Parede de tijolos 3D (reaproveita a lógica do BrickWall3D) ------------
const Bricks: React.FC = () => {
  const frame = useCurrentFrame();
  const intro = interpolate(frame, [0, 30], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const bricks = useMemo(() => {
    const rows = 7, cols = 5, bw = 1.15, bh = 0.5, bd = 0.55, gap = 0.06;
    const arr: { pos: [number, number, number]; shade: number }[] = [];
    for (let r = 0; r < rows; r++) {
      const offset = r % 2 === 0 ? 0 : (bw + gap) / 2;
      for (let c = 0; c < cols; c++) {
        const x = (c - (cols - 1) / 2) * (bw + gap) + offset;
        const y = (r - (rows - 1) / 2) * (bh + gap);
        const shade = 0.75 + random(`b-${r}-${c}`) * 0.5;
        arr.push({ pos: [x, y, 0], shade });
      }
    }
    return { arr, bw, bh, bd };
  }, []);

  return (
    <group scale={intro * 0.95}>
      {bricks.arr.map((b, i) => {
        const appear = interpolate(frame, [i * 0.6, i * 0.6 + 18], [0, 1], {
          extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
        });
        return (
          <mesh key={i} position={b.pos} scale={[1, appear, 1]}>
            <boxGeometry args={[bricks.bw, bricks.bh, bricks.bd]} />
            <meshStandardMaterial
              color={new THREE.Color(0.42 * b.shade, 0.16 * b.shade, 0.13 * b.shade)}
              roughness={0.95}
              metalness={0.02}
            />
          </mesh>
        );
      })}
    </group>
  );
};

const Wall3D: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      style={{ position: 'absolute', inset: 0 }}
      camera={{ position: [0, 0, 9], fov: 45 }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.35} />
      <pointLight position={[6, 4, 8]} intensity={120} color={'#ff3b30'} />
      <pointLight position={[-7, -3, 6]} intensity={70} color={'#4a5bff'} />
      <directionalLight position={[0, 10, 5]} intensity={0.5} color={'#ffd8c0'} />
      {/* drei helper: flutuação orgânica declarativa em volta da parede.
          speed=0 => a animação NÃO usa clock interno; só a pose/rotação base
          do Float permanece (determinística). O "sway" vem do frame abaixo. */}
      <Float speed={0} rotationIntensity={0} floatIntensity={0}>
        <FloatingWall />
      </Float>
    </ThreeCanvas>
  );
};

// sway dirigido pelo frame (determinístico), dentro do <Float> do drei.
const FloatingWall: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const rotY = Math.sin(t * 0.5) * 0.28;
  const rotX = Math.sin(t * 0.35) * 0.08;
  const yBob = Math.sin(t * 0.9) * 0.12;
  return (
    <group rotation={[rotX, rotY, 0]} position={[0, yBob, 0]}>
      <Bricks />
    </group>
  );
};

// --- GSAP kinetic typography (timeline pausada + seek determinístico) -------
// Construímos UMA timeline GSAP (criada paused) que anima props de um objeto
// alvo; a cada frame a navegamos com .seek(frame/fps) e lemos os valores.
// Isso dá o easing/stagger do GSAP de forma 100% determinística.

type TypoState = {
  l1y: number; l1o: number; l1blur: number;
  w1s: number; w1o: number;
  w2s: number; w2o: number; w2rot: number;
};

function buildTimeline(): { tl: gsap.core.Timeline; state: TypoState } {
  const state: TypoState = {
    l1y: 80, l1o: 0, l1blur: 14,
    w1s: 0.3, w1o: 0,
    w2s: 0.3, w2o: 0, w2rot: -8,
  };
  const tl = gsap.timeline({ paused: true });
  // "A PAREDE" sobe com overshoot suave
  tl.to(state, { l1y: 0, l1o: 1, l1blur: 0, duration: 0.9, ease: 'power3.out' }, 0.3);
  // palavra 1 "A" pop
  tl.to(state, { w1s: 1, w1o: 1, duration: 0.5, ease: 'back.out(2.2)' }, 0.5);
  // palavra 2 "PAREDE" pop girando pro lugar
  tl.to(state, { w2s: 1, w2o: 1, w2rot: 0, duration: 0.6, ease: 'back.out(2.6)' }, 0.75);
  return { tl, state };
}

const KineticTitle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // timeline recriada por render (barata) e navegada deterministicamente.
  const { tl, state } = useMemo(() => buildTimeline(), []);
  tl.seek(frame / fps); // <- a chave do determinismo: NUNCA .play()

  const FONT = '"Arial Black", Impact, "Helvetica Neue", system-ui, sans-serif';

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', pointerEvents: 'none' }}>
      <div style={{ textAlign: 'center', transform: `translateY(${state.l1y}px)` }}>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 150,
            lineHeight: 0.95,
            color: PALETTE.bone,
            letterSpacing: -4,
            WebkitTextStroke: '6px #000',
            paintOrder: 'stroke fill',
            textShadow: '0 8px 24px rgba(0,0,0,0.9)',
            opacity: state.l1o,
            filter: `blur(${state.l1blur}px)`,
          }}
        >
          <span style={{ display: 'inline-block', transform: `scale(${state.w1s})`, opacity: state.w1o }}>A</span>
          <span style={{ display: 'inline-block', width: 40 }} />
          <span
            style={{
              display: 'inline-block',
              transform: `scale(${state.w2s}) rotate(${state.w2rot}deg)`,
              opacity: state.w2o,
            }}
          >
            PAREDE
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// legenda topic-style (reaproveita o Caption do projeto)
const CAPS: Token[] = [
  { t: 'Ele' }, { t: 'a' }, { t: 'emparedou' }, { t: '—' },
  { t: 'a' }, { t: 'parede' }, { t: 'CHOROU', red: true },
];

export const EngDreiGsap: React.FC = () => {
  const frame = useCurrentFrame();
  // fade de entrada
  const fadeIn = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.ink }}>
      {/* brilho de fundo */}
      <AbsoluteFill style={{
        background: 'radial-gradient(70% 60% at 50% 42%, #1a0f08 0%, #0a0705 55%, #030202 100%)',
      }} />
      <AbsoluteFill style={{ opacity: fadeIn }}>
        <Wall3D />
        <KineticTitle />
      </AbsoluteFill>
      <Caption tokens={CAPS} appearAt={120} />
      <FilmGrain />
      <Vignette strength={0.92} />
      {/* selo do engine (canto, pra comparação) */}
      <div style={{
        position: 'absolute', top: 54, left: 0, right: 0, textAlign: 'center',
        fontFamily: '"Arial Black", Impact, sans-serif', fontWeight: 900,
        fontSize: 30, letterSpacing: 2, color: 'rgba(232,161,60,0.85)',
        textShadow: '0 2px 8px #000',
      }}>
        drei + GSAP
      </div>
    </AbsoluteFill>
  );
};
