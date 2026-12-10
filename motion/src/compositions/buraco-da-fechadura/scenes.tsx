import React from 'react';
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring,
} from 'remotion';
import {
  FilmGrain, Vignette, SceneFade, useCandleFlicker,
} from '../../components/horror/atmosphere';
import { Dust } from '../../components/Dust';
import { Caption, Token } from '../../components/horror/Caption';
import {
  KPAL, KeyholeMask, ColdVapor, PaleFigure, FlatRedField, RedEye, ManSil, ClerkSil,
} from '../../components/keyhole/keyhole';

// Cada cena recebe duração (frames) + os tokens da legenda e o frame-local de
// aparição. Algumas cenas têm DOIS cues (tokens2/capAt2) — 1ª/2ª espiada e o
// reconhecimento — que trocam a legenda no meio do beat.
type SceneProps = {
  dur: number;
  capAt: number;
  tokens: Token[];
  tokens2?: Token[];
  capAt2?: number;
};

// ---------------------------------------------------------------------------
// Quarto-além visto pelo furo: um quarto de hotel IDÊNTICO ao do homem — mesma
// cama, mesma luminária, mesmo papel de parede (vende o "igual ao meu"). Frio,
// cinza-esverdeado. Figura pálida (estado A) opcional no canto.
// ---------------------------------------------------------------------------
const RoomBeyond: React.FC<{ pale?: React.ReactNode; warm?: number }>
  = ({ pale, warm = 0 }) => {
  const { width, height } = useVideoConfig();
  const tint = interpolate(warm, [0, 1], [0, 1]);
  return (
    <AbsoluteFill style={{ backgroundColor: KPAL.coldGreenDim }}>
      {/* luz fria vazando, levemente âmbar no vazamento */}
      <AbsoluteFill style={{
        background: `radial-gradient(70% 60% at 50% 42%, ${KPAL.coldGreen} 0%, ${KPAL.coldGreenDim} 55%, #070a09 100%)`,
      }} />
      <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
        {/* papel de parede padronado desbotado */}
        <g opacity={0.18} stroke="#3c4947" strokeWidth={2}>
          {new Array(7).fill(0).map((_, i) => (
            <line key={`v${i}`} x1={width * (0.1 + i * 0.13)} y1={0} x2={width * (0.1 + i * 0.13)} y2={height} />
          ))}
          {new Array(10).fill(0).map((_, i) => (
            <circle key={`d${i}`} cx={width * (0.16 + (i % 6) * 0.13)} cy={height * (0.12 + Math.floor(i / 6) * 0.2)} r={5} />
          ))}
        </g>
        {/* cama de hotel ao fundo (mesma dos dois) */}
        <rect x={width * 0.12} y={height * 0.52} width={width * 0.5} height={height * 0.28} rx={14} fill="#1b2422" />
        <rect x={width * 0.12} y={height * 0.48} width={width * 0.5} height={height * 0.1} rx={10} fill="#232e2b" />
        {/* luminária de cabeceira (mesma luminária) */}
        <g transform={`translate(${width * 0.7} ${height * 0.44})`}>
          <rect x={-6} y={0} width={12} height={120} fill="#141b1a" />
          <path d="M-40 0 L40 0 L28 -46 L-28 -46 Z" fill="#2a3430" />
          <ellipse cx={0} cy={-20} rx={30} ry={18} fill={`rgba(181,131,47,${0.25 + 0.3 * tint})`} />
        </g>
      </svg>
      {/* quente de leve só se warm>0 (nunca vermelho) */}
      {warm > 0 && (
        <AbsoluteFill style={{
          background: `radial-gradient(40% 30% at 70% 40%, rgba(181,131,47,${0.2 * tint}) 0%, transparent 70%)`,
          mixBlendMode: 'screen',
        }} />
      )}
      {pale}
    </AbsoluteFill>
  );
};

// Troca de legenda no meio do beat (duas-cues por cena).
const DualCaption: React.FC<Pick<SceneProps, 'tokens' | 'capAt' | 'tokens2' | 'capAt2'>>
  = ({ tokens, capAt, tokens2, capAt2 }) => {
  const frame = useCurrentFrame();
  if (tokens2 && capAt2 != null && frame >= capAt2) {
    return <Caption tokens={tokens2} appearAt={capAt2} />;
  }
  return <Caption tokens={tokens} appearAt={capAt} />;
};

// ===========================================================================
// CENA 1 — HOOK / A PORTA SEM NÚMERO (0-8s)
// Matte de fechadura domina + luz âmbar doente; corta pra silhueta do homem
// chegando ao balcão; a recepcionista entrega a chave.
// ===========================================================================
export const Scene1: React.FC<SceneProps> = (p) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const flick = useCandleFlicker();
  const cutAt = Math.round(p.dur * 0.5);
  const before = frame < cutAt;
  return (
    <AbsoluteFill style={{ backgroundColor: KPAL.ink }}>
      {before ? (
        // furo dominando: nada identificável, só luz âmbar doente e um vulto
        <KeyholeMask breathe tremor={1.6} cx={0.5} cy={0.4} scale={1.05}
          edgeGlow={`rgba(181,131,47,${0.55 * flick})`}>
          <AbsoluteFill style={{ backgroundColor: '#0b0a07' }}>
            <AbsoluteFill style={{
              background: `radial-gradient(50% 44% at 50% 46%, rgba(181,131,47,${0.55 * flick}) 0%, rgba(90,62,24,0.3) 45%, #070503 85%)`,
            }} />
            {/* vulto impreciso ao fundo */}
            <div style={{ position: 'absolute', left: '42%', top: '34%', width: 220, height: 300, opacity: 0.4, filter: 'blur(6px)' }}>
              <PaleFigure turn={0} scale={0.9} />
            </div>
          </AbsoluteFill>
        </KeyholeMask>
      ) : (
        // recepção: âmbar morta, silhuetas, entrega da chave
        <AbsoluteFill style={{ backgroundColor: KPAL.ink }}>
          <AbsoluteFill style={{
            background: `radial-gradient(85% 70% at 50% 46%, #1c140a 0%, #0b0806 55%, #050403 100%)`,
          }} />
          <AbsoluteFill style={{
            background: `radial-gradient(34% 26% at 62% 30%, rgba(181,131,47,${0.45 * flick}) 0%, transparent 70%)`,
            mixBlendMode: 'screen',
          }} />
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            {/* balcão de madeira escura */}
            <rect x={0} y={height * 0.62} width={width} height={height * 0.1} fill="#0e0a06" />
            <rect x={0} y={height * 0.72} width={width} height={height * 0.3} fill="#0a0704" />
            {/* chaveiro de parede com ganchos atrás */}
            <g stroke="#1a130c" strokeWidth={3}>
              {new Array(5).fill(0).map((_, i) => (
                <line key={i} x1={width * (0.1 + i * 0.09)} y1={height * 0.2} x2={width * (0.1 + i * 0.09)} y2={height * 0.28} />
              ))}
            </g>
          </svg>
          {/* recepcionista atrás do balcão (entrega a chave) */}
          <div style={{ position: 'absolute', left: '8%', top: '20%', width: 360, height: 560 }}>
            <ClerkSil point={false} />
          </div>
          {/* homem chegando com a mala */}
          <div style={{ position: 'absolute', right: '4%', top: '28%', width: 360, height: 640 }}>
            <ManSil variant="suitcase" flip />
          </div>
        </AbsoluteFill>
      )}
      <Dust count={26} />
      <Vignette strength={0.95} />
      <FilmGrain />
      <DualCaption {...p} />
      <SceneFade durationInFrames={p.dur} inFrames={14} />
    </AbsoluteFill>
  );
};

// ===========================================================================
// CENA 2 — A PROIBIÇÃO (8-16s)
// Recepcionista apontando o corredor; inserção da PORTA SEM NÚMERO ao fundo.
// Carpete marrom-avermelhado DESBOTADO (não acento).
// ===========================================================================
export const Scene2: React.FC<SceneProps> = (p) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const flick = useCandleFlicker();
  // leve push-in no corredor
  const push = interpolate(frame, [0, p.dur], [1, 1.08]);
  return (
    <AbsoluteFill style={{ backgroundColor: KPAL.ink }}>
      {/* corredor estreito em perspectiva, cinza-esverdeado frio */}
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: '50% 40%' }}>
        <AbsoluteFill style={{
          background: `radial-gradient(60% 70% at 50% 38%, ${KPAL.coldGreen} 0%, ${KPAL.coldGreenDim} 50%, #060908 100%)`,
        }} />
        <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
          {/* paredes do corredor (linhas de fuga) */}
          <path d={`M0 0 L${width * 0.3} ${height * 0.3} L${width * 0.3} ${height * 0.62} L0 ${height * 0.78} Z`} fill="#101514" />
          <path d={`M${width} 0 L${width * 0.7} ${height * 0.3} L${width * 0.7} ${height * 0.62} L${width} ${height * 0.78} Z`} fill="#101514" />
          {/* carpete marrom-avermelhado DESBOTADO (dessaturado — NÃO o acento) */}
          <path d={`M0 ${height * 0.78} L${width * 0.3} ${height * 0.62} L${width * 0.7} ${height * 0.62} L${width} ${height * 0.78} L${width} ${height} L0 ${height} Z`}
            fill={KPAL.maroonFaded} opacity={0.7} />
          {/* fileira de portas numeradas */}
          {[0.14, 0.2].map((lx, i) => (
            <rect key={i} x={width * lx} y={height * (0.34 + i * 0.1)} width={width * 0.07} height={height * 0.16} fill="#0a0d0c" />
          ))}
          {/* PORTA SEM NÚMERO ao fundo + luminária fraca ao lado */}
          <rect x={width * 0.43} y={height * 0.3} width={width * 0.14} height={height * 0.3} rx={4} fill="#0c100f" stroke="#1c2422" strokeWidth={3} />
          {/* maçaneta, sem plaqueta de número */}
          <circle cx={width * 0.55} cy={height * 0.46} r={6} fill="#2a332f" />
          {/* luminária de parede */}
          <g transform={`translate(${width * 0.61} ${height * 0.36})`}>
            <rect x={-4} y={0} width={8} height={30} fill="#1a211f" />
            <ellipse cx={0} cy={-6} rx={16} ry={10} fill={`rgba(181,131,47,${0.3 * flick})`} />
          </g>
        </svg>
      </AbsoluteFill>
      {/* recepcionista apontando o corredor (dedo erguido, proibição) */}
      <div style={{ position: 'absolute', left: '2%', bottom: '2%', width: 380, height: 620 }}>
        <ClerkSil point />
      </div>
      <Dust count={22} />
      <Vignette strength={0.9} />
      <FilmGrain />
      <DualCaption {...p} />
      <SceneFade durationInFrames={p.dur} />
    </AbsoluteFill>
  );
};

// ===========================================================================
// CENA 3 — A TENTAÇÃO (16-24s)
// Noite. Homem no corredor diante da porta sem número; mão toca a maçaneta —
// trancada (micro-chacoalho); ele olha pros lados, respira, se abaixa.
// ===========================================================================
export const Scene3: React.FC<SceneProps> = (p) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  // chacoalho da maçaneta ~meio do beat
  const rattleAt = p.dur * 0.42;
  const rattle = frame > rattleAt && frame < rattleAt + 18
    ? Math.sin((frame - rattleAt) * 2.4) * 3 : 0;
  // ele se abaixa no fim (prepara a espiada)
  const crouch = interpolate(frame, [p.dur * 0.72, p.dur], [0, 60], { extrapolateLeft: 'clamp' });
  return (
    <AbsoluteFill style={{ backgroundColor: '#050807' }}>
      <AbsoluteFill style={{
        background: `radial-gradient(55% 60% at 55% 42%, ${KPAL.coldGreenDim} 0%, #050807 60%, #030504 100%)`,
      }} />
      <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
        {/* a porta sem número, de frente, à noite */}
        <rect x={width * 0.34} y={height * 0.18} width={width * 0.34} height={height * 0.56} rx={6}
          fill="#0b0f0e" stroke="#1a211f" strokeWidth={4} transform={`translate(${rattle} 0)`} />
        {/* maçaneta (chacoalha) */}
        <circle cx={width * 0.62} cy={height * 0.46} r={10} fill="#2c3531" transform={`translate(${rattle} 0)`} />
        {/* a fechadura — alvo da espiada */}
        <rect x={width * 0.61} y={height * 0.5} width={10} height={20} rx={3} fill="#05120e" transform={`translate(${rattle} 0)`} />
        {/* carpete desbotado na base */}
        <rect x={0} y={height * 0.82} width={width} height={height * 0.18} fill={KPAL.maroonFaded} opacity={0.5} />
      </svg>
      {/* homem de pé -> se abaixando diante da porta */}
      <div style={{ position: 'absolute', left: '6%', bottom: `${-2 + crouch * 0.0}%`, width: 380, height: 660,
        transform: `translateY(${crouch}px)` }}>
        <ManSil variant="stand" />
      </div>
      <Dust count={20} />
      <Vignette strength={0.94} />
      <FilmGrain />
      <DualCaption {...p} />
      <SceneFade durationInFrames={p.dur} />
    </AbsoluteFill>
  );
};

// ===========================================================================
// CENA 4 — A 1ª ESPIADA / O AR FRIO (24-32s)
// A tela vira a MÁSCARA DA FECHADURA. Quarto idêntico; mulher pálida de COSTAS;
// sopro de VAPOR FRIO cruza o furo. Olhos dela JAMAIS visíveis; ZERO vermelho.
// Dois cues: "UM AR GELADO / PASSOU PELO BURACO" -> "UMA MULHER PÁLIDA / DE COSTAS".
// ===========================================================================
export const Scene4: React.FC<SceneProps> = (p) => {
  const frame = useCurrentFrame();
  // o vapor pulsa num sopro ~1/3 do beat
  const vaporBurst = interpolate(frame, [p.dur * 0.18, p.dur * 0.34, p.dur * 0.6], [0, 1, 0.3], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <KeyholeMask breathe tremor={1.3} cx={0.5} cy={0.4} scale={1.0}
        edgeGlow="rgba(120,150,140,0.4)">
        <RoomBeyond
          pale={
            <div style={{ position: 'absolute', left: '26%', top: '2%', width: 560, height: 820, opacity: 0.96 }}>
              <PaleFigure turn={0} scale={1} />
            </div>
          }
        />
        {/* VAPOR frio cruzando o furo (não gelo/água) */}
        <ColdVapor burst={0.5 + vaporBurst} originX={0.5} originY={0.55} />
      </KeyholeMask>
      <Dust count={16} />
      <Vignette strength={0.9} />
      <FilmGrain />
      <DualCaption {...p} />
      <SceneFade durationInFrames={p.dur} />
    </AbsoluteFill>
  );
};

// ===========================================================================
// CENA 5 — A VIRADA BRUSCA / A FUGA (32-40s)
// Ainda pelo furo: a mulher VIRA BRUSCAMENTE a cabeça; corta pro homem pulando
// pra trás colado na parede. STING no frame do giro. Rosto NÃO resolve; ZERO
// vermelho.
// ===========================================================================
export const Scene5: React.FC<SceneProps> = (p) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const turnAt = Math.round(p.dur * 0.4);
  const cutAt = Math.round(p.dur * 0.52);
  const before = frame < cutAt;
  // giro brusco (snap)
  const turn = interpolate(frame, [turnAt, turnAt + 6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  // flash do corte/sting
  const flash = interpolate(frame, [cutAt - 1, cutAt, cutAt + 6], [0, 0.5, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  // homem recua colado na parede depois do corte
  const recoil = spring({ frame: frame - cutAt, fps: 30, config: { damping: 10, stiffness: 120 } });
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {before ? (
        <KeyholeMask breathe tremor={1.6} cx={0.5} cy={0.4} scale={1.0}
          edgeGlow="rgba(120,150,140,0.35)">
          <RoomBeyond
            pale={
              <div style={{ position: 'absolute', left: '26%', top: '2%', width: 560, height: 820, opacity: 0.96 }}>
                <PaleFigure turn={turn} scale={1} />
              </div>
            }
          />
        </KeyholeMask>
      ) : (
        // corte pro homem pulando pra trás, colado na parede do corredor
        <AbsoluteFill style={{ backgroundColor: '#050807' }}>
          <AbsoluteFill style={{
            background: `radial-gradient(60% 60% at 40% 45%, ${KPAL.coldGreenDim} 0%, #040605 65%)`,
          }} />
          {/* parede do corredor */}
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <rect x={0} y={0} width={width} height={height} fill="#0a0d0c" opacity={0.5} />
            <rect x={0} y={height * 0.82} width={width} height={height * 0.18} fill={KPAL.maroonFaded} opacity={0.4} />
          </svg>
          {/* homem colado na parede, recuando */}
          <div style={{ position: 'absolute', left: `${4 - recoil * 2}%`, bottom: '0%', width: 380, height: 680,
            transform: `translateX(${-recoil * 20}px)` }}>
            <ManSil variant="flinch" />
          </div>
        </AbsoluteFill>
      )}
      {/* sting flash no giro/corte */}
      <AbsoluteFill style={{ backgroundColor: '#fff', opacity: flash, mixBlendMode: 'screen' }} />
      <Dust count={18} />
      <Vignette strength={0.92} />
      <FilmGrain />
      <DualCaption {...p} />
      <SceneFade durationInFrames={p.dur} />
    </AbsoluteFill>
  );
};

// ===========================================================================
// CENA 6 — A 2ª ESPIADA / O VERMELHO (40-48s)  ← REVEAL começa
// No dia seguinte, espia de novo. Pelo furo: só VERMELHO CHAPADO, parado,
// enchendo tudo. SEM íris, SEM brilho — não pode parecer olho ainda.
// ===========================================================================
export const Scene6: React.FC<SceneProps> = (p) => {
  const frame = useCurrentFrame();
  // o vermelho "aparece" quando ele encosta o olho no furo (fade curto do frio->vermelho)
  const redIn = interpolate(frame, [p.dur * 0.12, p.dur * 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const vaporBurst = interpolate(frame, [p.dur * 0.0, p.dur * 0.12], [0.4, 0], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <KeyholeMask breathe tremor={1.1} cx={0.5} cy={0.4} scale={1.0}
        edgeGlow="rgba(120,150,140,0.3)">
        {/* antes do vermelho: um lampejo do quarto frio/vazio */}
        <AbsoluteFill style={{ opacity: 1 - redIn }}>
          <RoomBeyond warm={0} />
        </AbsoluteFill>
        {/* CAMPO VERMELHO CHAPADO — liso, sem brilho, ambíguo */}
        <FlatRedField opacity={redIn} />
        {vaporBurst > 0.02 && <ColdVapor burst={vaporBurst} originX={0.5} originY={0.55} />}
      </KeyholeMask>
      <Dust count={14} />
      <Vignette strength={0.9} />
      <FilmGrain />
      <DualCaption {...p} />
      <SceneFade durationInFrames={p.dur} />
    </AbsoluteFill>
  );
};

// ===========================================================================
// CENA 7 — O RECONHECIMENTO (48-58s)  ← o VERMELHO = o OLHO dela
// O campo vermelho GANHA profundidade: íris, branco úmido, specular — é um
// OLHO. PISCA uma vez (wet blink). STING sobre o blink. Dois cues:
// "NÃO ERA UM OBJETO" -> "ERA UM OLHO / OLHANDO DE VOLTA".
// ===========================================================================
export const Scene7: React.FC<SceneProps> = (p) => {
  const frame = useCurrentFrame();
  // o olho se resolve do campo chapado (push-in)
  const resolve = interpolate(frame, [p.dur * 0.1, p.dur * 0.42], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const push = interpolate(frame, [0, p.dur], [1.0, 1.12]);
  // UMA piscada ~meio
  const blinkAt = Math.round(p.dur * 0.5);
  const blink = interpolate(frame, [blinkAt, blinkAt + 5, blinkAt + 11], [0, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  // sting flash sobre o blink
  const sting = interpolate(frame, [blinkAt - 1, blinkAt + 2, blinkAt + 10], [0, 0.4, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <KeyholeMask breathe={false} tremor={0.6} cx={0.5} cy={0.4} scale={1.0}
        edgeGlow="rgba(140,60,60,0.35)">
        <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: '50% 40%' }}>
          <RedEye resolve={resolve} blink={blink} />
        </AbsoluteFill>
      </KeyholeMask>
      {/* sting sobre o blink */}
      <AbsoluteFill style={{ backgroundColor: '#fff', opacity: sting, mixBlendMode: 'screen' }} />
      <Dust count={12} />
      <Vignette strength={0.9} />
      <FilmGrain />
      <DualCaption {...p} />
      <SceneFade durationInFrames={p.dur} />
    </AbsoluteFill>
  );
};

// ===========================================================================
// CENA 8 — A VERDADE / A RECEPCIONISTA (58-68s)  ← fecha o loop
// Recepcionista atrás do balcão; ela suspira; flashback-silhueta BREVE
// (violência SUGERIDA); corte de volta ao matte de fechadura: o OLHO VERMELHO
// enchendo o furo (FREEZE = cover). Dois cues (narrador -> recepcionista).
// ===========================================================================
export const Scene8: React.FC<SceneProps> = (p) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const flick = useCandleFlicker();
  // fases: recepcionista (0-40%) -> flashback breve (40-55%) -> freeze do olho (55-100%)
  const flashIn = p.dur * 0.4;
  const flashOut = p.dur * 0.55;
  const eyeIn = p.dur * 0.58;
  const phaseClerk = frame < flashIn;
  const phaseFlash = frame >= flashIn && frame < flashOut;
  const phaseEye = frame >= flashOut;
  // freeze do olho: congela o blink/estado parando o frame
  const frozen = Math.min(frame, p.dur - 4);
  const eyeReveal = interpolate(frozen, [eyeIn, eyeIn + 24], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ backgroundColor: KPAL.ink }}>
      {phaseClerk && (
        <AbsoluteFill style={{ backgroundColor: KPAL.ink }}>
          <AbsoluteFill style={{
            background: `radial-gradient(80% 70% at 50% 46%, #1a1309 0%, #0a0806 55%, #050403 100%)`,
          }} />
          <AbsoluteFill style={{
            background: `radial-gradient(30% 24% at 50% 30%, rgba(181,131,47,${0.4 * flick}) 0%, transparent 70%)`,
            mixBlendMode: 'screen',
          }} />
          {/* balcão */}
          <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
            <rect x={0} y={height * 0.66} width={width} height={height * 0.34} fill="#0a0704" />
            <rect x={0} y={height * 0.62} width={width} height={height * 0.06} fill="#0e0a06" />
          </svg>
          {/* recepcionista suspira */}
          <div style={{ position: 'absolute', left: '50%', top: '14%', transform: 'translateX(-50%)', width: 400, height: 620 }}>
            <ClerkSil sigh={interpolate(frame, [flashIn * 0.4, flashIn], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} />
          </div>
        </AbsoluteFill>
      )}
      {phaseFlash && (
        // flashback em silhueta MUITO breve: vulto de homem sobre vulto de
        // mulher — violência SUGERIDA, nunca gráfica. Escuro, baixo contraste.
        <AbsoluteFill style={{ backgroundColor: '#030302' }}>
          <AbsoluteFill style={{
            background: `radial-gradient(50% 45% at 50% 50%, #140b06 0%, #030302 70%)`,
            opacity: interpolate(frame, [flashIn, flashIn + 6, flashOut - 6, flashOut], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
          }}>
            <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
              {/* vulto de mulher caída (baixo) + vulto de homem sobre (sugestão) */}
              <ellipse cx={width * 0.5} cy={height * 0.6} rx={width * 0.28} ry={height * 0.06} fill="#000" opacity={0.9} />
              <path d={`M ${width * 0.4} ${height * 0.6} Q ${width * 0.5} ${height * 0.3} ${width * 0.6} ${height * 0.58} L ${width * 0.58} ${height * 0.62} Q ${width * 0.5} ${height * 0.42} ${width * 0.42} ${height * 0.62} Z`}
                fill="#000" opacity={0.95} />
            </svg>
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      {phaseEye && (
        // volta ao matte de fechadura: o OLHO VERMELHO enchendo o furo = FREEZE
        <AbsoluteFill style={{ backgroundColor: '#000' }}>
          <KeyholeMask breathe={false} tremor={0} cx={0.5} cy={0.4} scale={1.0}
            edgeGlow="rgba(140,60,60,0.4)">
            <RedEye resolve={1} blink={0} look={0} />
          </KeyholeMask>
          {/* fade de entrada do olho */}
          <AbsoluteFill style={{ backgroundColor: '#000', opacity: 1 - eyeReveal }} />
        </AbsoluteFill>
      )}
      <Dust count={14} />
      <Vignette strength={0.92} />
      <FilmGrain />
      <DualCaption {...p} />
      {/* SEM fade-out: segura o freeze do olho vermelho (cover) */}
      <SceneFade durationInFrames={p.dur} inFrames={12} outFrames={0} />
    </AbsoluteFill>
  );
};
