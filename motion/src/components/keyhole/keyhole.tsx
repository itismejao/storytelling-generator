import React from 'react';
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, random,
} from 'remotion';

// ===========================================================================
// Componentes exclusivos de "O Buraco da Fechadura" (horror-suspense #02).
// POV pela fechadura, vapor do ar-frio, a mulher pálida (de costas até o
// reveal), o campo vermelho CHAPADO (beat 6) e o OLHO vermelho úmido que
// PISCA (beat 7). Vetor/SVG leve, determinístico (função do frame).
//
// REGRAS-OURO travadas aqui:
//  - pele branca-giz + olho vermelho SÓ nos beats 6-8 (PaleFigure só de costas
//    e pálida-acinzentada antes; o vermelho puro nunca existe antes do beat 6).
//  - ar-frio = VAPOR cruzando o furo (não gelo/água).
//  - homem/recepcionista = silhueta pura.
// ===========================================================================

export const KPAL = {
  ink: '#050507',
  amberSick: '#b5832f',   // âmbar doente da recepção
  amberDim: '#6b4e1f',
  coldGreen: '#2a3330',   // cinza-esverdeado frio do corredor/quarto
  coldGreenDim: '#141a19',
  maroonFaded: '#3a2420', // carpete marrom-avermelhado DESBOTADO (NÃO acento)
  paleSkin: '#9aa0a1',    // pele pálida acinzentada (estado A)
  chalk: '#eef0ee',       // branco-giz (reveal)
  redEye: '#d81616',      // vermelho puro saturado = SÓ o olho (beats 6-8)
  redEyeHot: '#ff3b2a',
  redEyeDeep: '#7a0b0b',
  bone: '#d8d2c4',
};

// ---------------------------------------------------------------------------
// MÁSCARA DA FECHADURA — o dispositivo central. Renderiza `children` (o
// quarto-além) visível APENAS pelo recorte de buraco de fechadura; o resto da
// tela é preto (estamos do lado de fora olhando pra dentro). "Respira" (micro
// zoom) e treme de leve (mão). Leva a legenda limpa embaixo.
// ---------------------------------------------------------------------------
export const KeyholeMask: React.FC<{
  children: React.ReactNode;
  breathe?: boolean;
  tremor?: number;        // amplitude do tremor de mão (px)
  // centro/tamanho do furo em fração da tela
  cx?: number; cy?: number; scale?: number;
  edgeGlow?: string;      // cor do vazamento de luz pela borda
}> = ({ children, breathe = true, tremor = 1.4, cx = 0.5, cy = 0.4, scale = 1, edgeGlow = 'rgba(181,131,47,0.5)' }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const id = React.useId().replace(/[:]/g, '');

  const breath = breathe ? 1 + 0.025 * Math.sin(frame * 0.08) : 1;
  const trx = tremor * Math.sin(frame * 0.33) + tremor * 0.5 * Math.sin(frame * 0.91);
  const tryy = tremor * 0.7 * Math.sin(frame * 0.27 + 1);

  // geometria do buraco de fechadura (círculo em cima + fenda cônica embaixo)
  const KW = width * 0.62 * scale * breath;   // largura do bulbo
  const KH = height * 0.52 * scale * breath;  // altura total do furo
  const CX = width * cx + trx;
  const CY = height * cy + tryy;
  const bulbR = KW * 0.5;
  const bulbCy = CY - KH * 0.14;
  const slotTopW = KW * 0.30;
  const slotBotW = KW * 0.62;
  const slotBot = CY + KH * 0.46;

  const path =
    `M ${CX - slotBotW / 2} ${slotBot} ` +
    `L ${CX - slotTopW / 2} ${bulbCy} ` +
    `A ${bulbR} ${bulbR} 0 1 1 ${CX + slotTopW / 2} ${bulbCy} ` +
    `L ${CX + slotBotW / 2} ${slotBot} Z`;

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <clipPath id={`kh-${id}`}>
            <path d={path} />
          </clipPath>
          <radialGradient id={`khedge-${id}`} cx="50%" cy="42%" r="55%">
            <stop offset="55%" stopColor="rgba(0,0,0,0)" />
            <stop offset="92%" stopColor="rgba(0,0,0,0.0)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.9)" />
          </radialGradient>
        </defs>
        {/* conteúdo recortado pelo furo */}
        <g clipPath={`url(#kh-${id})`}>
          <foreignObject x={0} y={0} width={width} height={height}>
            <div style={{ width, height, position: 'relative' }}>{children}</div>
          </foreignObject>
          {/* escurecimento interno nas bordas do furo (profundidade do túnel) */}
          <path d={path} fill={`url(#khedge-${id})`} opacity={0.9} />
        </g>
        {/* vazamento de luz fino pela borda do recorte */}
        <path d={path} fill="none" stroke={edgeGlow} strokeWidth={6} opacity={0.5}
          style={{ filter: 'blur(5px)' }} />
        <path d={path} fill="none" stroke="rgba(0,0,0,0.9)" strokeWidth={2} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// VAPOR / AR FRIO — sopro de respiração visível cruzando o furo. NÃO gelo,
// NÃO água. Puffs claros, baixa opacidade, drift pra cima e dissipando.
// `burst` 0..1 controla intensidade (pico no momento do whoosh).
// ---------------------------------------------------------------------------
export const ColdVapor: React.FC<{ burst?: number; originX?: number; originY?: number }>
  = ({ burst = 1, originX = 0.5, originY = 0.52 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const puffs = 7;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: 'screen' }}>
      <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <filter id="vaporblur" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="22" />
          </filter>
          <radialGradient id="vaporgrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(210,224,228,0.8)" />
            <stop offset="100%" stopColor="rgba(190,210,215,0)" />
          </radialGradient>
        </defs>
        <g filter="url(#vaporblur)">
          {new Array(puffs).fill(0).map((_, i) => {
            const seed = `v${i}`;
            const phase = (frame * 0.012 + random(seed) * 1) % 1; // ciclo de vida
            const life = Math.sin(phase * Math.PI);                // 0->1->0
            const driftX = (random(seed + 'x') - 0.5) * width * 0.22;
            const ox = width * originX + driftX * phase;
            const oy = height * originY - phase * height * 0.16 - random(seed + 'y') * 40;
            const r = (60 + random(seed + 'r') * 70) * (0.5 + phase);
            return (
              <circle key={i} cx={ox} cy={oy} r={r} fill="url(#vaporgrad)"
                opacity={life * 0.5 * burst} />
            );
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// A MULHER PÁLIDA — estado A (beats 4-5): de COSTAS, cabelo liso cobrindo o
// perfil, pele pálida-acinzentada (NÃO branca-giz), OLHOS JAMAIS visíveis.
// `turn` 0..1 = o giro brusco da cabeça (beat 5) — o rosto NÃO resolve
// (fica em sombra/borrado).
// ---------------------------------------------------------------------------
export const PaleFigure: React.FC<{ turn?: number; scale?: number }>
  = ({ turn = 0, scale = 1 }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.05) * 1.5;
  // no giro, cabeça rotaciona rápido mas o rosto permanece em sombra
  const headRot = interpolate(turn, [0, 1], [0, -38]);
  const faceShadow = interpolate(turn, [0, 0.4, 1], [1, 0.9, 0.82]); // nunca clareia
  return (
    <svg viewBox="0 0 300 640" width="100%" height="100%"
      style={{ overflow: 'visible', transform: `scale(${scale}) rotate(${sway}deg)` }}>
      <defs>
        <filter id="pfsoft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
        <linearGradient id="paleGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={KPAL.paleSkin} />
          <stop offset="100%" stopColor="#6d7273" />
        </linearGradient>
      </defs>
      <g filter="url(#pfsoft)">
        {/* costas / ombros largos / corpo pálido encostado na parede — lê como
            as COSTAS de uma mulher (ombros marcados, cintura, não uma faixa) */}
        <path d="M80 640 Q70 420 96 300 Q78 236 110 214 Q150 198 190 214 Q222 236 204 300 Q230 420 220 640 Z"
          fill="url(#paleGrad)" />
        {/* linha da coluna (sutil, dá leitura de costas) */}
        <path d="M150 240 Q152 400 150 620" stroke="#6d7273" strokeWidth="3" fill="none" opacity="0.5" />
        {/* cabeça (de costas) */}
        <g transform={`rotate(${headRot} 150 160)`}>
          <ellipse cx="150" cy="160" rx="50" ry="56" fill={KPAL.paleSkin} />
          {/* cabelo liso escorrido cobrindo o perfil + descendo nas costas —
              some como sombra no rosto; ancora a leitura "de costas" */}
          <path d="M98 158 Q96 92 150 86 Q204 92 202 158 L210 300 Q150 326 90 300 Z"
            fill="#0e1012" opacity={faceShadow} />
          {/* mechas de cabelo liso descendo pelas costas */}
          <g stroke="#060708" strokeWidth="2.5" opacity={0.7}>
            <path d="M116 120 Q112 220 126 300" fill="none" />
            <path d="M150 108 Q150 220 150 310" fill="none" />
            <path d="M184 120 Q188 220 174 300" fill="none" />
          </g>
          {/* no giro: sugestão de perfil mas SEM olhos, mantido em sombra */}
          {turn > 0.5 && (
            <ellipse cx="122" cy="160" rx="22" ry="34" fill="#070809" opacity={0.88 * faceShadow} />
          )}
        </g>
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------------------
// CAMPO VERMELHO CHAPADO — beat 6. Vermelho puro, LISO, SEM gradiente, SEM
// brilho, SEM íris. Ambíguo de propósito ("bloquearam o furo com algo
// vermelho?"). Preenche o que estiver dentro do furo.
// ---------------------------------------------------------------------------
export const FlatRedField: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => (
  <AbsoluteFill style={{ backgroundColor: KPAL.redEye, opacity }} />
);

// ---------------------------------------------------------------------------
// O OLHO VERMELHO — beat 7. O campo vermelho GANHA profundidade: íris
// vermelha, esclera úmida (branco-giz levemente rosada), specular highlight,
// e PISCA uma vez (wet blink). Está colado do outro lado do furo, olhando de
// volta. `resolve` 0..1 = o campo chapado -> olho; `blink` 0..1 = 1 piscada.
// ---------------------------------------------------------------------------
export const RedEye: React.FC<{ resolve?: number; blink?: number; look?: number }>
  = ({ resolve = 1, blink = 0, look = 0 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cx = width * 0.5;
  const cy = height * 0.4;
  // o olho preenche bem o furo
  const eyeRx = width * 0.42;
  const eyeRy = height * 0.20;
  const irisR = eyeRx * 0.52;
  const pupilR = irisR * 0.42;
  // pálpebra do blink: cobre de cima e de baixo no pico
  const lid = Math.sin(Math.min(Math.max(blink, 0), 1) * Math.PI); // 0->1->0
  const lidH = lid * eyeRy * 1.05;
  // micro-movimento do olhar (vivo)
  const gx = Math.sin(frame * 0.06) * 10 * (1 - blink) + look * 18;
  const gy = Math.cos(frame * 0.05) * 6 * (1 - blink);
  const wet = 0.4 + 0.6 * resolve;

  return (
    <AbsoluteFill>
      {/* base vermelha ainda presente sob o olho (transição suave do campo chapado) */}
      <AbsoluteFill style={{ backgroundColor: KPAL.redEye, opacity: 1 - resolve * 0.55 }} />
      <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <radialGradient id="sclera" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#f6e9e6" />
            <stop offset="70%" stopColor="#e9cfc9" />
            <stop offset="100%" stopColor="#caa39c" />
          </radialGradient>
          <radialGradient id="iris" cx="50%" cy="46%" r="52%">
            <stop offset="0%" stopColor={KPAL.redEyeHot} />
            <stop offset="45%" stopColor={KPAL.redEye} />
            <stop offset="100%" stopColor={KPAL.redEyeDeep} />
          </radialGradient>
          <radialGradient id="veins" cx="50%" cy="50%" r="60%">
            <stop offset="60%" stopColor="rgba(190,40,40,0)" />
            <stop offset="100%" stopColor="rgba(170,30,30,0.5)" />
          </radialGradient>
          <filter id="eyesoft" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={1.5} />
          </filter>
        </defs>
        <g opacity={resolve}>
          {/* esclera úmida */}
          <ellipse cx={cx} cy={cy} rx={eyeRx} ry={eyeRy} fill="url(#sclera)" />
          <ellipse cx={cx} cy={cy} rx={eyeRx} ry={eyeRy} fill="url(#veins)" />
          {/* íris vermelha */}
          <g transform={`translate(${gx} ${gy})`}>
            <ellipse cx={cx} cy={cy} rx={irisR} ry={irisR} fill="url(#iris)" />
            {/* raios da íris */}
            <g stroke={KPAL.redEyeDeep} strokeWidth={2} opacity={0.5}>
              {new Array(28).fill(0).map((_, i) => {
                const a = (i / 28) * Math.PI * 2;
                return (
                  <line key={i}
                    x1={cx + Math.cos(a) * pupilR} y1={cy + Math.sin(a) * pupilR}
                    x2={cx + Math.cos(a) * irisR} y2={cy + Math.sin(a) * irisR} />
                );
              })}
            </g>
            {/* pupila negra */}
            <ellipse cx={cx} cy={cy} rx={pupilR} ry={pupilR} fill="#060303" />
            {/* specular highlight (úmido) */}
            <ellipse cx={cx - irisR * 0.35} cy={cy - irisR * 0.4} rx={irisR * 0.22} ry={irisR * 0.16}
              fill="rgba(255,255,255,0.9)" opacity={wet} filter="url(#eyesoft)" />
            <ellipse cx={cx + irisR * 0.2} cy={cy + irisR * 0.3} rx={irisR * 0.08} ry={irisR * 0.06}
              fill="rgba(255,255,255,0.7)" opacity={wet * 0.7} />
          </g>
          {/* linha úmida da pálpebra inferior */}
          <path d={`M ${cx - eyeRx} ${cy} Q ${cx} ${cy + eyeRy * 1.06} ${cx + eyeRx} ${cy}`}
            fill="none" stroke="rgba(255,220,210,0.5)" strokeWidth={3} opacity={wet} />
        </g>
        {/* BLINK: pálpebras de pele-giz fecham de cima e de baixo */}
        {lid > 0.001 && (
          <g>
            <path d={`M ${cx - eyeRx * 1.05} ${cy - eyeRy * 1.1}
                      L ${cx + eyeRx * 1.05} ${cy - eyeRy * 1.1}
                      L ${cx + eyeRx * 1.05} ${cy - eyeRy * 1.1 + lidH}
                      Q ${cx} ${cy - eyeRy + lidH + eyeRy * 0.3} ${cx - eyeRx * 1.05} ${cy - eyeRy * 1.1 + lidH} Z`}
              fill={KPAL.chalk} />
            <path d={`M ${cx - eyeRx * 1.05} ${cy + eyeRy * 1.1}
                      L ${cx + eyeRx * 1.05} ${cy + eyeRy * 1.1}
                      L ${cx + eyeRx * 1.05} ${cy + eyeRy * 1.1 - lidH}
                      Q ${cx} ${cy + eyeRy - lidH - eyeRy * 0.3} ${cx - eyeRx * 1.05} ${cy + eyeRy * 1.1 - lidH} Z`}
              fill={KPAL.chalk} />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// HOMEM (silhueta) — hóspede: sobretudo, cabelo pra trás, mala no check-in.
// variant: 'suitcase' (check-in) | 'peek' (agachado espiando) | 'flinch'
// (recuado colado na parede) | 'stand' (de pé no corredor).
// Rosto SEMPRE silhueta pura.
// ---------------------------------------------------------------------------
export const ManSil: React.FC<{
  variant?: 'suitcase' | 'peek' | 'flinch' | 'stand';
  flip?: boolean;
  handRaise?: number; // 0..1 mão à boca (pavor)
}> = ({ variant = 'stand', flip = false, handRaise = 0 }) => {
  const frame = useCurrentFrame();
  const breath = Math.sin(frame * 0.1) * 3;
  const fill = '#000';
  if (variant === 'peek') {
    // agachado de perfil, cabeça junto à fechadura
    return (
      <svg viewBox="0 0 360 420" width="100%" height="100%"
        style={{ transform: `scaleX(${flip ? -1 : 1}) translateY(${breath}px)`, overflow: 'visible' }}>
        <g fill={fill}>
          {/* coxa/quadril agachado */}
          <path d="M60 400 L90 300 Q110 270 170 280 L200 300 L150 410 Z" />
          {/* tronco inclinado pra frente (sobretudo) */}
          <path d="M150 300 Q140 220 200 200 Q250 196 270 150 L300 170 Q285 250 230 280 Z" />
          {/* braço apoiado na porta */}
          <path d="M250 200 Q300 200 320 150 L336 170 Q316 230 258 232 Z" />
          {/* cabeça contra a fechadura (perfil, rosto na sombra) */}
          <ellipse cx="300" cy="140" rx="34" ry="38" />
          <path d="M276 120 Q300 100 326 118 L320 100 Q300 88 280 104 Z" />
        </g>
      </svg>
    );
  }
  const lean = variant === 'flinch' ? -10 : 0;
  return (
    <svg viewBox="0 0 300 560" width="100%" height="100%"
      style={{ transform: `scaleX(${flip ? -1 : 1}) translateY(${breath}px) rotate(${lean}deg)`, overflow: 'visible' }}>
      <g fill={fill} stroke={fill}>
        <path d="M112 395 L108 560 L138 560 L142 430 L142 560 L172 560 L178 400 Z" />
        <path d="M95 210 Q90 160 150 150 Q210 160 205 210 L222 420 L78 420 Z" />
        <path d="M128 150 L150 130 L172 150 L165 175 L135 175 Z" />
        <ellipse cx="150" cy="112" rx="30" ry="34" />
        {/* cabelo curto penteado pra trás (silhueta) */}
        <path d="M122 96 Q150 78 178 96 L176 108 Q150 92 124 108 Z" />
        {variant === 'suitcase' ? (
          <>
            {/* braço segurando mala rígida */}
            <rect x="188" y="215" width="22" height="150" rx="10" />
            <rect x="196" y="360" width="86" height="64" rx="6" />
            <rect x="228" y="346" width="22" height="18" rx="4" />
            <rect x="92" y="215" width="24" height="150" rx="12" transform="rotate(8 104 220)" />
          </>
        ) : handRaise > 0 ? (
          <>
            {/* mão à boca (pavor) */}
            <rect x="92" y="215" width="24" height="150" rx="12" transform="rotate(8 104 220)" />
            <rect x="184" y="150" width="22" height="130" rx="11"
              transform={`rotate(${interpolate(handRaise, [0, 1], [-8, -72])} 195 210)`} />
          </>
        ) : (
          <>
            <rect x="92" y="215" width="24" height="150" rx="12" transform="rotate(8 104 220)" />
            <rect x="184" y="215" width="24" height="150" rx="12" transform="rotate(-8 196 220)" />
          </>
        )}
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------------------
// RECEPCIONISTA (silhueta/half-lit) — rígida atrás do balcão. É HUMANA:
// nunca pele branca / olho vermelho. `point` = dedo erguido (proibição).
// ---------------------------------------------------------------------------
export const ClerkSil: React.FC<{ point?: boolean; sigh?: number }>
  = ({ point = false, sigh = 0 }) => {
  const frame = useCurrentFrame();
  const breath = Math.sin(frame * 0.12) * 2 + sigh * 6 * Math.sin(frame * 0.4);
  return (
    <svg viewBox="0 0 300 500" width="100%" height="100%"
      style={{ overflow: 'visible', transform: `translateY(${breath}px)` }}>
      <g fill="#000">
        {/* tronco com blazer de ombros marcados */}
        <path d="M78 230 Q74 170 150 160 Q226 170 222 230 L236 500 L64 500 Z" />
        {/* ombreiras marcadas */}
        <path d="M74 198 L120 186 L120 210 L74 220 Z" />
        <path d="M226 198 L180 186 L180 210 L226 220 Z" />
        {/* cabeça + cabelo preso (coque) */}
        <ellipse cx="150" cy="120" rx="30" ry="34" />
        <ellipse cx="150" cy="92" rx="16" ry="12" />
        {point ? (
          <g>
            {/* braço + dedo erguido (proibição) */}
            <rect x="196" y="150" width="22" height="120" rx="11" transform="rotate(-62 206 210)" />
            <rect x="150" y="96" width="12" height="40" rx="6" transform="translate(96 -36)" />
          </g>
        ) : (
          <rect x="196" y="230" width="22" height="120" rx="11" transform="rotate(-12 206 250)" />
        )}
        <rect x="82" y="230" width="22" height="120" rx="11" transform="rotate(12 94 250)" />
      </g>
    </svg>
  );
};
