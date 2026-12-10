import React from 'react';
import { useCurrentFrame, random, interpolate } from 'remotion';
import { PALETTE } from './atmosphere';

// ===========================================================================
// Figuras vetor/silhueta — consistentes com as bíblias:
//   homem  = silhueta escura pura (rosto nunca visível), cartola em cenas de porão
//   gato   = forma preta + OLHOS AMARELOS luminosos + mancha do peito em 3 tempos
//   esposa = vulto feminino (vestido longo), nunca ferida
// Desenhadas em SVG (vetor), escaláveis, leves. Micro-drift respirando.
// ===========================================================================

// Respiração sutil: offset vertical de alguns px.
const useBreath = (speed = 0.12, amp = 4) => {
  const frame = useCurrentFrame();
  return Math.sin(frame * speed) * amp;
};

// ---- HOMEM (silhueta) -----------------------------------------------------
// variant: 'calm' | 'drunk' | 'raise' (machado erguido) | 'brick' (emparedando)
export const ManSilhouette: React.FC<{
  variant?: 'calm' | 'drunk' | 'raise' | 'brick';
  hat?: boolean;
  flip?: boolean;
  armAngle?: number; // graus, p/ braço do machado
}> = ({ variant = 'calm', hat = false, flip = false, armAngle = 0 }) => {
  const breath = useBreath();
  const frame = useCurrentFrame();
  const sway = variant === 'drunk' ? Math.sin(frame * 0.18) * 3 : 0;
  const fill = '#000';
  return (
    <svg viewBox="0 0 300 560" width="100%" height="100%"
      style={{ transform: `scaleX(${flip ? -1 : 1}) translate(0px,${breath}px) rotate(${sway}deg)`, overflow: 'visible' }}>
      <defs>
        <filter id="softdark" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
      </defs>
      <g filter="url(#softdark)" fill={fill} stroke={fill}>
        {/* pernas (duas pernas separadas, calça vitoriana) */}
        <path d="M112 395 L108 560 L138 560 L142 430 L142 560 L172 560 L178 400 Z" />
        {/* tronco (casaco longo, ombros encurvados, barra alargada do frock coat) */}
        <path d="M95 210 Q90 160 150 150 Q210 160 205 210 L222 420 L78 420 Z" />
        {/* gola alta */}
        <path d="M128 150 L150 130 L172 150 L165 175 L135 175 Z" />
        {/* cabeça (sempre silhueta cheia — rosto na sombra) */}
        <ellipse cx="150" cy="112" rx="30" ry="34" />
        {hat && (
          <g>
            {/* cartola vitoriana */}
            <rect x="118" y="58" width="64" height="46" rx="4" />
            <rect x="104" y="100" width="92" height="12" rx="5" />
          </g>
        )}
        {/* braços */}
        {variant === 'raise' ? (
          <g transform={`rotate(${-50 + armAngle} 150 215)`}>
            <rect x="140" y="80" width="26" height="150" rx="12" />
            {/* machado em silhueta */}
            <g transform="translate(150 70)">
              <rect x="-6" y="-80" width="12" height="90" />
              <path d="M-40 -95 Q -6 -120 -6 -70 L-6 -95 Q -30 -70 -40 -95 Z" />
              <path d="M6 -95 Q 40 -120 40 -70 L6 -70 Z" transform="scale(-1,1)" />
            </g>
          </g>
        ) : variant === 'brick' ? (
          <rect x="190" y="235" width="26" height="110" rx="12" transform="rotate(35 200 260)" />
        ) : (
          <>
            <rect x="92" y="215" width="24" height="150" rx="12" transform={`rotate(${8 + sway} 104 220)`} />
            <rect x="184" y="215" width="24" height="150" rx="12" transform={`rotate(${-8 - sway} 196 220)`} />
          </>
        )}
      </g>
    </svg>
  );
};

// ---- ESPOSA (vulto feminino) ---------------------------------------------
export const WifeSilhouette: React.FC<{ raiseHand?: boolean }> = ({ raiseHand = false }) => (
  <svg viewBox="0 0 260 560" width="100%" height="100%" style={{ overflow: 'visible' }}>
    <g fill="#000">
      {/* vestido longo em sino */}
      <path d="M90 200 Q80 150 130 140 Q180 150 170 200 L220 560 L40 560 Z" />
      {/* cabeça + cabelo preso/touca */}
      <ellipse cx="130" cy="108" rx="26" ry="30" />
      <path d="M104 100 Q130 70 156 100 L150 120 L110 120 Z" />
      {raiseHand ? (
        <rect x="150" y="150" width="20" height="120" rx="10" transform="rotate(-55 160 200)" />
      ) : (
        <rect x="150" y="190" width="20" height="130" rx="10" transform="rotate(-10 160 200)" />
      )}
      <rect x="92" y="190" width="20" height="130" rx="10" transform="rotate(12 100 200)" />
    </g>
  </svg>
);

// ---- GATO (forma preta + olhos amarelos + mancha do peito) ----------------
// chestMark: 'none' | 'faint' (cl.4) | 'omen' (cl.5 borrado) | 'skull' (cl.9 nítido)
export const CatSilhouette: React.FC<{
  chestMark?: 'none' | 'faint' | 'omen' | 'skull';
  eyeGlow?: number; // 0..1 intensidade do brilho
  sitting?: boolean;
  scale?: number;
}> = ({ chestMark = 'none', eyeGlow = 1, sitting = true, scale = 1 }) => {
  const frame = useCurrentFrame();
  // olhos pulsam de leve (vivos)
  const pulse = 0.85 + 0.15 * Math.sin(frame * 0.25);
  const eyeR = 11 * pulse;
  // omen "writhe": a mancha borrada se move
  const omenShift = Math.sin(frame * 0.4) * 3;
  const omenScale = 1 + 0.08 * Math.sin(frame * 0.3);

  return (
    <svg viewBox="0 0 400 420" width="100%" height="100%" style={{ overflow: 'visible', transform: `scale(${scale})` }}>
      <defs>
        <radialGradient id="eyeGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff6c0" />
          <stop offset="35%" stopColor={PALETTE.catYellow} />
          <stop offset="100%" stopColor="#c89a10" />
        </radialGradient>
        <filter id="eyeBloom" x="-120%" y="-120%" width="340%" height="340%">
          <feGaussianBlur stdDeviation="7" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="omenBlur" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="catSoft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
      </defs>

      <g fill="#000" filter="url(#catSoft)">
        {/* corpo sentado */}
        {sitting ? (
          <path d="M150 400 Q110 300 150 210 Q130 150 160 120 L240 120 Q270 150 250 210 Q290 300 250 400 Z" />
        ) : (
          <path d="M80 360 Q100 250 180 240 L300 250 Q340 260 330 330 L330 400 L300 400 L300 330 L140 340 L130 400 L95 400 Z" />
        )}
        {/* cabeça */}
        <ellipse cx="200" cy="100" rx="58" ry="52" />
        {/* orelhas eretas */}
        <path d="M150 70 L135 10 L185 55 Z" />
        <path d="M250 70 L265 10 L215 55 Z" />
        {/* cauda longa */}
        <path d="M250 390 Q340 380 330 280 Q325 250 345 245 Q355 250 348 285 Q360 400 255 408 Z" />
      </g>

      {/* vibrissas claras */}
      <g stroke={PALETTE.bone} strokeWidth="1.2" opacity="0.5">
        <line x1="160" y1="110" x2="95" y2="100" />
        <line x1="160" y1="118" x2="92" y2="122" />
        <line x1="240" y1="110" x2="305" y2="100" />
        <line x1="240" y1="118" x2="308" y2="122" />
      </g>

      {/* OLHOS AMARELOS luminosos — único acento */}
      <g filter="url(#eyeBloom)" opacity={eyeGlow}>
        <ellipse cx="180" cy="95" rx={eyeR} ry={eyeR * 1.25} fill="url(#eyeGrad)" />
        <ellipse cx="220" cy="95" rx={eyeR} ry={eyeR * 1.25} fill="url(#eyeGrad)" />
        {/* pupila vertical */}
        <rect x="178.5" y="88" width="3" height="16" rx="1.5" fill="#1a1400" />
        <rect x="218.5" y="88" width="3" height="16" rx="1.5" fill="#1a1400" />
      </g>

      {/* MANCHA DO PEITO — 3 tempos */}
      {chestMark === 'faint' && (
        <ellipse cx="200" cy="230" rx="26" ry="34" fill={PALETTE.bone} opacity="0.22" filter="url(#omenBlur)" />
      )}
      {chestMark === 'omen' && (
        // CLIPE 5: mancha de PELO BRANCO que CRESCE e parece mudar de forma —
        // instável, inquietante, SEM nenhuma forma reconhecível. NUNCA caveira
        // nem contorno de caveira (reservado só pro clipe 9). É um borrão de
        // pelo branco irregular, respirando, cinza-esbranquiçado doentio.
        <g transform={`translate(${omenShift} 0) scale(${omenScale})`} style={{ transformOrigin: '200px 238px' }} opacity="0.5" filter="url(#omenBlur)">
          {/* borrão principal de pelo branco, forma amebóide que se contorce */}
          <path
            d={`M ${196 + Math.sin(frame * 0.33) * 6} 206
                Q ${228 + Math.cos(frame * 0.29) * 7} 214 ${224 + Math.sin(frame * 0.4) * 5} 242
                Q ${214 + Math.cos(frame * 0.37) * 6} 272 ${198 + Math.sin(frame * 0.31) * 5} 268
                Q ${176 + Math.cos(frame * 0.35) * 7} 262 ${178 + Math.sin(frame * 0.27) * 5} 236
                Q ${172 + Math.cos(frame * 0.41) * 6} 212 ${196 + Math.sin(frame * 0.33) * 6} 206 Z`}
            fill="#c2bcae"
          />
          {/* mancha satélite menor (só pelo esparso — nenhuma estrutura) */}
          <ellipse cx={210 + Math.cos(frame * 0.45) * 4} cy={226} rx="7" ry="9" fill="#cac4b6" opacity="0.7" />
        </g>
      )}
      {chestMark === 'skull' && (
        // CLIPE 9 (ÚNICA vez): o PELO BRANCO resolve numa forma NÍTIDA de caveira,
        // bordas definidas, feita do próprio pelo (orgânica, não emoji/adesivo).
        // Contorno irregular de pelo + órbitas fundas assimétricas + sulcos de
        // dentes finos. Batida por luz de lampião.
        <g opacity="0.99">
          {/* leve franja de pelo ao redor (textura de pelagem, bordas não limpas) */}
          <g stroke={PALETTE.bone} strokeWidth="2" strokeLinecap="round" opacity="0.5">
            {new Array(22).fill(0).map((_, i) => {
              const a = (i / 22) * Math.PI * 2;
              const rx = 40 + (i % 3) * 4;
              const ry = 46 + (i % 2) * 5;
              const x0 = 200 + Math.cos(a) * rx * 0.82;
              const y0 = 232 + Math.sin(a) * ry * 0.82;
              const x1 = 200 + Math.cos(a) * (rx + 6);
              const y1 = 232 + Math.sin(a) * (ry + 6);
              return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} />;
            })}
          </g>
          {/* crânio: pelo branco, contorno orgânico irregular e NÍTIDO (não emoji) */}
          <path
            d="M200 188
               C 176 188 160 204 159 227
               C 158 242 166 253 171 261
               C 175 267 177 272 179 279
               L 185 279 L 188 270 L 193 279 L 199 270 L 206 279 L 212 270 L 215 279
               L 221 279 C 223 272 225 267 229 261
               C 235 253 242 242 241 227
               C 240 204 224 188 200 188 Z"
            fill={PALETTE.bone}
          />
          {/* órbitas fundas, angulares e assimétricas (não dois círculos de emoji) */}
          <path d="M179 220 L192 215 L195 229 L185 236 L178 230 Z" fill="#060402" />
          <path d="M221 220 L208 215 L205 229 L215 236 L222 230 Z" fill="#060402" />
          {/* cavidade nasal triangular irregular */}
          <path d="M200 236 L194 252 L200 256 L206 252 Z" fill="#060402" />
          {/* dentes como sulcos finos irregulares, não blocos */}
          <g stroke="#060402" strokeWidth="1.6" strokeLinecap="round">
            <line x1="189" y1="262" x2="190" y2="275" />
            <line x1="195" y1="262" x2="195" y2="278" />
            <line x1="200" y1="262" x2="200" y2="276" />
            <line x1="205" y1="262" x2="205" y2="278" />
            <line x1="211" y1="262" x2="210" y2="274" />
          </g>
        </g>
      )}
    </svg>
  );
};

// ---- Par de olhos amarelos no breu (p/ reveal na cavidade) -----------------
export const GlowEyes: React.FC<{ open?: number; cx?: number; cy?: number; size?: number }>
  = ({ open = 1, cx = 50, cy = 50, size = 26 }) => {
  const frame = useCurrentFrame();
  const pulse = 0.85 + 0.15 * Math.sin(frame * 0.25);
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id="ge" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff6c0" />
          <stop offset="40%" stopColor={PALETTE.catYellow} />
          <stop offset="100%" stopColor="#b8890c" />
        </radialGradient>
        <filter id="geBloom" x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="2.4" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <g filter="url(#geBloom)">
        <ellipse cx={cx - size * 0.28} cy={cy} rx={size * 0.16} ry={size * 0.22 * open * pulse} fill="url(#ge)" />
        <ellipse cx={cx + size * 0.28} cy={cy} rx={size * 0.16} ry={size * 0.22 * open * pulse} fill="url(#ge)" />
      </g>
    </svg>
  );
};
