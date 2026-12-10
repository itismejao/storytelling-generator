import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, random, interpolate } from 'remotion';

// ===========================================================================
// Casa em chamas (cl.3) — silhueta de casarão vitoriano + línguas de fogo
// animadas (vetor, função do frame). Brasas subindo. Laranja/vermelho-ferrugem
// — a única cena quente. Determinístico.
// ===========================================================================

const Flame: React.FC<{ x: number; baseW: number; h: number; seed: string; intensity: number }>
  = ({ x, baseW, h, seed, intensity }) => {
  const frame = useCurrentFrame();
  const flick = 0.7 + 0.3 * Math.sin(frame * (0.4 + random(seed) * 0.4) + random(seed + 'p') * 6);
  const sway = Math.sin(frame * 0.3 + random(seed + 's') * 6) * baseW * 0.25;
  const hh = h * flick * intensity;
  const tipX = x + sway;
  return (
    <path
      d={`M ${x - baseW / 2} 0
          Q ${x - baseW * 0.3} ${-hh * 0.5} ${tipX} ${-hh}
          Q ${x + baseW * 0.3} ${-hh * 0.5} ${x + baseW / 2} 0 Z`}
      fill={`url(#flameGrad)`}
      opacity={0.85}
    />
  );
};

export const BurningHouse: React.FC<{ intensity?: number }> = ({ intensity = 1 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  // já entra com fogo FORTE no corte (não começa escuro), cresce rápido
  const grow = interpolate(frame, [0, 14], [0.85, 1.15], { extrapolateRight: 'clamp' }) * intensity;
  const groundY = height * 0.74;

  const embers = new Array(40).fill(0).map((_, i) => {
    const s = `ember-${i}`;
    const x = random(s + 'x') * width;
    const speed = 30 + random(s + 'v') * 60;
    const t = frame / 30;
    const y = groundY - ((speed * t + random(s + 'o') * height) % (groundY + 100));
    const sway = Math.sin(t * 2 + i) * 30;
    return { x: x + sway, y, r: 1.5 + random(s + 'r') * 3, o: 0.4 + random(s + 'q') * 0.5 };
  });

  const flameXs = new Array(12).fill(0).map((_, i) => width * 0.2 + (i / 11) * width * 0.6);

  return (
    <AbsoluteFill>
      <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <radialGradient id="fireGlow" cx="50%" cy="64%" r="70%">
            <stop offset="0%" stopColor="#ff8a2a" stopOpacity={Math.min(1, 1.1 * grow)} />
            <stop offset="30%" stopColor="#d2420c" stopOpacity={Math.min(0.85, 0.75 * grow)} />
            <stop offset="65%" stopColor="#6a1e06" stopOpacity={0.35 * grow} />
            <stop offset="100%" stopColor="#1a0603" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="windowGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff0b0" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#ffb13a" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#ff7a18" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="flameGrad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#ffd24a" />
            <stop offset="45%" stopColor="#ff7a18" />
            <stop offset="100%" stopColor="#c21f08" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {/* glow ambiente do fogo */}
        <rect x={0} y={0} width={width} height={height} fill="url(#fireGlow)" />

        {/* silhueta do casarão vitoriano (frontão + torreões) */}
        <g fill="#0a0503">
          <rect x={width * 0.24} y={groundY - 420} width={width * 0.52} height={420} />
          {/* telhado de duas águas */}
          <path d={`M ${width * 0.2} ${groundY - 420} L ${width * 0.5} ${groundY - 560} L ${width * 0.8} ${groundY - 420} Z`} />
          {/* torreão */}
          <rect x={width * 0.6} y={groundY - 520} width={60} height={120} />
          <path d={`M ${width * 0.6 - 10} ${groundY - 520} L ${width * 0.6 + 30} ${groundY - 580} L ${width * 0.6 + 70} ${groundY - 520} Z`} />
          {/* varanda */}
          <rect x={width * 0.24} y={groundY - 80} width={width * 0.52} height={80} />
        </g>

        {/* janelas vazando fogo — brilho radial suave (não blocos chapados) */}
        <g>
          {[[0.33, 0.6], [0.5, 0.6], [0.62, 0.55], [0.4, 0.4], [0.56, 0.4]].map(([fx, fy], i) => {
            const fl = 0.6 + 0.4 * Math.sin(frame * 0.5 + i);
            const wx = width * (fx as number) + 24;
            const wy = groundY - 420 * (fy as number) - 5;
            return (
              <g key={i}>
                {/* moldura estreita vitoriana */}
                <rect x={wx - 22} y={wy - 34} width={44} height={66} rx={3} fill="#ff9a30" opacity={0.25 * fl} />
                <ellipse cx={wx} cy={wy} rx={40} ry={52} fill="url(#windowGlow)" opacity={0.7 + 0.3 * fl} />
              </g>
            );
          })}
        </g>

        {/* línguas de fogo subindo da casa */}
        <g transform={`translate(0 ${groundY})`}>
          {flameXs.map((fx, i) => (
            <Flame key={i} x={fx} baseW={90 + random(`fw${i}`) * 50} h={320 + random(`fh${i}`) * 220}
              seed={`fl${i}`} intensity={grow} />
          ))}
        </g>

        {/* brasas */}
        <g>
          {embers.map((e, i) => (
            <circle key={i} cx={e.x} cy={e.y} r={e.r} fill="#ffb24a" opacity={e.o} />
          ))}
        </g>

        {/* fumaça preta */}
        <rect x={0} y={0} width={width} height={height * 0.45} fill="url(#smokeGrad)" opacity={0.5} />
        <defs>
          <linearGradient id="smokeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#000" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#000" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </AbsoluteFill>
  );
};
