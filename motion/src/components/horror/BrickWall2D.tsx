import React from 'react';
import { random } from 'remotion';

// ===========================================================================
// Parede de tijolos 2D (vetor) — a MESMA parede dos clipes 1, 7, 8 e 9.
// Tijolo de barro feito à mão, 1840s: terracota/ferrugem DESBOTADA, faces
// irregulares e porosas, fiadas levemente tortas (trabalho manual, não
// industrial), com argamassa/cal CINZA grossa transbordando das juntas.
//   risePct   0..1  -> fração da parede já construída (de baixo p/ cima) [cl.7]
//   breakOpen 0..1  -> abre uma cavidade escura no centro [cl.9]
// ===========================================================================

const BRICK_W = 150;
const BRICK_H = 56;
const GAP = 12; // junta de cal mais grossa (visível)

export const BrickWall2D: React.FC<{
  width: number;
  height: number;
  risePct?: number;
  breakOpen?: number;
  cavityCx?: number; // centro X da cavidade (px)
  cavityCy?: number;
}> = ({ width, height, risePct = 1, breakOpen = 0, cavityCx, cavityCy }) => {
  const cols = Math.ceil(width / (BRICK_W + GAP)) + 2;
  const rows = Math.ceil(height / (BRICK_H + GAP)) + 1;
  const cx = cavityCx ?? width / 2;
  const cy = cavityCy ?? height * 0.5;
  const cavR = breakOpen * Math.min(width, height) * 0.26;

  const bricks: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    const yTop = height - (r + 1) * (BRICK_H + GAP);
    const yBottom = height - r * (BRICK_H + GAP);
    const builtLine = (1 - risePct) * height;
    if (yBottom < builtLine - BRICK_H) continue;
    const rowShift = r % 2 === 0 ? 0 : (BRICK_W + GAP) / 2;
    for (let c = -1; c < cols; c++) {
      const seed = `bk-${r}-${c}`;
      // jitter de trabalho manual: cada tijolo um pouco deslocado/inclinado
      const jx = (random(seed + 'jx') - 0.5) * 7;
      const jy = (random(seed + 'jy') - 0.5) * 5;
      const jw = (random(seed + 'jw') - 0.5) * 10;
      const tilt = (random(seed + 'jt') - 0.5) * 1.6;
      const x = c * (BRICK_W + GAP) + rowShift + jx;
      const y = yTop + jy;
      const w = BRICK_W + jw;
      const bx = x + w / 2;
      const by = y + BRICK_H / 2;
      if (cavR > 0) {
        const d = Math.hypot(bx - cx, by - cy);
        if (d < cavR) continue;
      }
      // cor terracota DESBOTADA, variando tijolo a tijolo (poroso, envelhecido)
      const shade = 0.55 + random(seed + 's') * 0.4;
      const warm = random(seed + 'w');          // alguns mais alaranjados, outros acinzentados
      const rr = Math.round((108 + warm * 24) * shade);
      const gg = Math.round((58 + warm * 10) * shade);
      const bb = Math.round((44 + warm * 6) * shade);
      const chipped = random(seed + 'c') > 0.82; // alguns tijolos lascados
      bricks.push(
        <g key={seed} transform={`rotate(${tilt} ${bx} ${by})`}>
          <rect
            x={x} y={y} width={w} height={BRICK_H} rx={2}
            fill={`rgb(${rr},${gg},${bb})`}
          />
          {/* sombra inferior-direita (volume do tijolo) */}
          <rect x={x} y={y + BRICK_H - 7} width={w} height={7} rx={2}
            fill="#000" opacity={0.28} />
          {/* luz superior-esquerda (poroso/úmido) */}
          <rect x={x} y={y} width={w} height={6} rx={2}
            fill="#fff" opacity={0.05} />
          {/* lasca escura ocasional */}
          {chipped && (
            <path d={`M ${x + w * 0.6} ${y} l 14 0 l -8 12 Z`} fill="#1a0f09" opacity={0.6} />
          )}
        </g>
      );
    }
  }

  return (
    <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <radialGradient id="cavGrad" cx="50%" cy="50%" r="50%">
          <stop offset="55%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="1" />
        </radialGradient>
        {/* grão de cal: textura sutil na argamassa */}
        <linearGradient id="mortarGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4a443a" />
          <stop offset="100%" stopColor="#332d25" />
        </linearGradient>
      </defs>
      {/* argamassa/cal cinza por trás (preenche as juntas grossas) */}
      <rect x={0} y={(1 - risePct) * height} width={width} height={risePct * height} fill="url(#mortarGrad)" />
      {/* reboco irregular de cal (manchas claras na argamassa) */}
      <g opacity={0.35}>
        {risePct > 0.05 && new Array(40).fill(0).map((_, i) => {
          const s = `mortar-${i}`;
          const my = height - random(s + 'y') * risePct * height;
          return (
            <ellipse key={i} cx={random(s + 'x') * width} cy={my}
              rx={6 + random(s + 'r') * 14} ry={4 + random(s + 'q') * 7}
              fill="#5a5247" opacity={0.4} />
          );
        })}
      </g>
      {bricks}
      {/* cavidade escura no breu */}
      {cavR > 0 && (
        <>
          <circle cx={cx} cy={cy} r={cavR} fill="#030201" />
          <circle cx={cx} cy={cy} r={cavR} fill="url(#cavGrad)" opacity={0.6} />
          {/* entulho na base: cacos de tijolo + pó de cal */}
          <g>
            {new Array(9).fill(0).map((_, i) => {
              const s = `rub${i}`;
              const rw = 24 + random(s + 'w') * 26;
              return (
                <rect key={i}
                  x={cx - cavR * 0.9 + i * (cavR * 1.8 / 9)}
                  y={cy + cavR * 0.78 + random(s + 'y') * 24}
                  width={rw} height={13} rx={2}
                  fill={`rgb(${Math.round(100 * (0.6 + random(s + 's') * 0.4))},54,40)`}
                  transform={`rotate(${random(s + 'r') * 46 - 23} ${cx} ${cy + cavR})`} />
              );
            })}
          </g>
        </>
      )}
    </svg>
  );
};
