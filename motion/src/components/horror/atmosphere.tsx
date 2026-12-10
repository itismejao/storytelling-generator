import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, random, interpolate } from 'remotion';

// ===========================================================================
// Atmosfera compartilhada de TODAS as cenas de "O Gato Preto":
// grão de filme, vinheta, flicker de vela, fundo carvão. Coesão visual.
// Tudo determinístico (função do frame) — nada de clock.
// ===========================================================================

export const PALETTE = {
  ink: '#050403',
  charcoal: '#0d0a08',
  shadow: '#15100b',
  amber: '#e8a13c',
  amberDim: '#8a5a1e',
  catYellow: '#ffe033', // olhos do gato = único acento
  blood: '#d11d12',
  bone: '#efe9dc',
};

// Grão de filme 16mm: ruído determinístico redesenhado por frame.
export const FilmGrain: React.FC<{ opacity?: number }> = ({ opacity = 0.09 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const n = 90;
  const dots = new Array(n).fill(0).map((_, i) => {
    const s = `grain-${frame % 7}-${i}`;
    return {
      x: random(s + 'x') * width,
      y: random(s + 'y') * height,
      sz: 1 + random(s + 's') * 2,
      o: random(s + 'o'),
    };
  });
  return (
    <AbsoluteFill style={{ opacity, mixBlendMode: 'overlay', pointerEvents: 'none' }}>
      <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
        {dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={d.sz} fill={d.o > 0.5 ? '#fff' : '#000'} opacity={0.5} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.9 }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(72% 60% at 50% 46%, transparent 32%, rgba(0,0,0,${strength}) 100%)`,
      pointerEvents: 'none',
    }}
  />
);

// Flicker de vela: multiplicador 0..1 da luz âmbar.
export const useCandleFlicker = () => {
  const frame = useCurrentFrame();
  return (
    0.82 +
    0.1 * Math.sin(frame * 0.9) +
    0.06 * Math.sin(frame * 2.3 + 1.1) +
    0.04 * Math.sin(frame * 5.1)
  );
};

// Fundo carvão base com brilho âmbar de vela opcional.
export const CharcoalBG: React.FC<{ glow?: number; glowX?: number; glowY?: number; tint?: string }>
  = ({ glow = 0.4, glowX = 50, glowY = 60, tint = '#1c120a' }) => {
  const flick = useCandleFlicker();
  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.ink }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(90% 70% at ${glowX}% ${glowY}%, ${tint} 0%, #0a0705 45%, #030202 100%)`,
        }}
      />
      {glow > 0 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(38% 32% at ${glowX}% ${glowY}%, rgba(232,161,60,${0.5 * glow * flick}) 0%, transparent 70%)`,
            mixBlendMode: 'screen',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// Fade de entrada/saída em preto por cena (corte seco com micro-fade).
export const SceneFade: React.FC<{ durationInFrames: number; inFrames?: number; outFrames?: number }>
  = ({ durationInFrames, inFrames = 8, outFrames = 8 }) => {
  const frame = useCurrentFrame();
  // fade-in sempre; fade-out só se outFrames > 0 (senão segura o freeze final)
  const range = outFrames > 0
    ? [0, inFrames, durationInFrames - outFrames, durationInFrames]
    : [0, inFrames];
  const out = outFrames > 0 ? [1, 0, 0, 1] : [1, 0];
  const o = interpolate(frame, range, out, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return <AbsoluteFill style={{ backgroundColor: '#000', opacity: o, pointerEvents: 'none' }} />;
};
