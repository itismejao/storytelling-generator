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

// ===========================================================================
// CRT / RETRO-TV PASS (B3) — tratamento de nível de composição aplicado SOBRE
// todas as cenas: estamos vendo isto por um tubo velho / fita VHS.
//  - scanlines (linhas de 2px),
//  - chroma bleed / aberração cromática (deslocamento RGB sutil nas bordas),
//  - bloom de fósforo (brilho suave),
//  - tracking-glitch: bandas de rolagem + rasgo horizontal, PULSADO só nos
//    picos (giro da mulher no beat 5, reveal do olho no beat 7).
// Restrição: sutil por padrão (dread, não kitsch). `glitch` 0..1 controla o
// rasgo de tracking momentâneo.
// ===========================================================================
export const CRTPass: React.FC<{ glitch?: number; scan?: number }>
  = ({ glitch = 0, scan = 0.14 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const g = Math.min(Math.max(glitch, 0), 1);

  // banda de tracking que rola de baixo pra cima lentamente (sempre presente,
  // bem fraca; mais forte no glitch).
  const bandY = ((1 - ((frame * 0.004) % 1)) * height);
  const bandH = height * (0.06 + 0.10 * g);
  const bandOp = 0.05 + 0.45 * g;

  // deslocamento do rasgo horizontal no pico do glitch (jitter determinístico).
  const tearShift = g > 0.02
    ? (random(`tear-${Math.floor(frame / 2)}`) - 0.5) * 60 * g
    : 0;
  // amplitude da aberração cromática sobe no glitch.
  const chroma = 1.4 + 7 * g;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* aberração cromática / chroma bleed: franjas R/C nas bordas */}
      <AbsoluteFill style={{
        background: `linear-gradient(90deg, rgba(255,0,40,${0.05 + 0.08 * g}) 0%, transparent 6%, transparent 94%, rgba(0,180,255,${0.05 + 0.08 * g}) 100%)`,
        mixBlendMode: 'screen',
        transform: `translateX(${-chroma * 0.4}px)`,
      }} />
      <AbsoluteFill style={{
        background: `linear-gradient(90deg, rgba(0,180,255,${0.04 + 0.06 * g}) 0%, transparent 7%, transparent 93%, rgba(255,0,40,${0.04 + 0.06 * g}) 100%)`,
        mixBlendMode: 'screen',
        transform: `translateX(${chroma * 0.4}px)`,
      }} />

      {/* scanlines de 2px (linha escura / linha clara) */}
      <AbsoluteFill style={{
        backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.0) 0px, rgba(0,0,0,0.0) 2px, rgba(0,0,0,0.55) 3px, rgba(0,0,0,0.0) 4px)',
        opacity: scan,
        mixBlendMode: 'multiply',
      }} />

      {/* máscara de fósforo RGB (grade fina de cor) — bem sutil */}
      <AbsoluteFill style={{
        backgroundImage: 'repeating-linear-gradient(90deg, rgba(255,0,0,0.05) 0px, rgba(0,255,0,0.05) 1.5px, rgba(0,0,255,0.05) 3px)',
        opacity: 0.35,
        mixBlendMode: 'screen',
      }} />

      {/* banda de tracking rolante + rasgo horizontal no glitch */}
      <AbsoluteFill style={{ opacity: bandOp }}>
        <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
          <rect x={0} y={bandY} width={width} height={bandH}
            fill="rgba(255,255,255,0.9)" opacity={0.08} />
          <rect x={0} y={bandY + bandH} width={width} height={2}
            fill="rgba(255,255,255,0.4)" />
        </svg>
      </AbsoluteFill>

      {/* rasgo horizontal no pico do glitch: faixa deslocada no centro-alto */}
      {g > 0.02 && (
        <AbsoluteFill style={{ opacity: 0.6 * g }}>
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <rect x={tearShift} y={height * (0.3 + 0.2 * random(`ty-${Math.floor(frame / 3)}`))}
              width={width} height={height * 0.04}
              fill="rgba(255,255,255,0.12)" />
            <rect x={-tearShift} y={height * (0.5 + 0.18 * random(`ty2-${Math.floor(frame / 3)}`))}
              width={width} height={2} fill="rgba(0,0,0,0.6)" />
          </svg>
        </AbsoluteFill>
      )}

      {/* bloom de fósforo: brilho suave geral (screen) */}
      <AbsoluteFill style={{
        background: 'radial-gradient(75% 65% at 50% 42%, rgba(120,130,120,0.05) 0%, transparent 70%)',
        mixBlendMode: 'screen',
      }} />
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
