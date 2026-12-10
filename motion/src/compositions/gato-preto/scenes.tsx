import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';
import {
  CharcoalBG, FilmGrain, Vignette, SceneFade, useCandleFlicker, PALETTE,
} from '../../components/horror/atmosphere';
import { Dust } from '../../components/Dust';
import { ManSilhouette, WifeSilhouette, CatSilhouette, GlowEyes } from '../../components/horror/figures';
import { Caption, Token } from '../../components/horror/Caption';
import { BrickWall2D } from '../../components/horror/BrickWall2D';
import { BurningHouse } from '../../components/horror/Fire';

// Cada cena recebe sua duração (frames) p/ cronometrar fades e a legenda.
type SceneProps = { dur: number; capAt: number; tokens: Token[] };

// Barrel-vault de pedra do porão (arco de pedra por cima) — vetor leve.
const CellarVault: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <radialGradient id="vlt" cx="50%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#1a130c" />
          <stop offset="100%" stopColor="#040302" />
        </radialGradient>
      </defs>
      <rect x={0} y={0} width={width} height={height} fill="url(#vlt)" />
      {/* arco de berço */}
      <path d={`M 0 ${height * 0.34} Q ${width / 2} ${-height * 0.12} ${width} ${height * 0.34} L ${width} 0 L 0 0 Z`}
        fill="#0a0705" />
      {/* aduelas do arco */}
      {new Array(13).fill(0).map((_, i) => {
        const a = Math.PI * (i / 12);
        const r = width * 0.62;
        const x = width / 2 - Math.cos(a) * r;
        const y = height * 0.32 - Math.sin(a) * r * 0.42;
        return <line key={i} x1={width / 2} y1={height * 0.32} x2={x} y2={y} stroke="#1c140d" strokeWidth={2} opacity={0.5} />;
      })}
    </svg>
  );
};

// Lampião a óleo de ferro fundido: chaminé de vidro + chama âmbar + alça de
// arame. Silhueta de época (1840s), nunca lê como interruptor/objeto moderno.
const Lantern: React.FC<{ x: string; y: string; on?: number; scale?: number }>
  = ({ x, y, on = 1, scale = 1 }) => {
  const flick = useCandleFlicker();
  const glow = on * flick;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${scale})` }}>
      {/* halo de luz quente ao redor */}
      <div style={{
        position: 'absolute', left: '50%', top: '52%', width: 2, height: 2,
        transform: 'translate(-50%,-50%)',
        boxShadow: `0 0 ${110 * glow}px ${40 * on}px rgba(232,161,60,${0.6 * glow})`,
      }} />
      <svg width={64} height={104} viewBox="0 0 64 104" style={{ position: 'relative', overflow: 'visible' }}>
        {/* alça de arame */}
        <path d="M18 18 Q32 2 46 18" stroke="#120c06" strokeWidth={3} fill="none" />
        {/* tampa superior de ferro */}
        <path d="M16 22 L48 22 L44 32 L20 32 Z" fill="#17100a" />
        {/* chaminé de vidro (bojo) com chama dentro */}
        <path d="M20 32 Q10 54 20 82 L44 82 Q54 54 44 32 Z" fill="#0d0905" stroke="#120c06" strokeWidth={2} />
        {/* brilho do vidro = a chama */}
        <ellipse cx={32} cy={58} rx={13} ry={22}
          fill="url(#lanternFlame)" opacity={glow} />
        {/* chama central brilhante */}
        <path d={`M32 ${70 - 4 * flick} Q${28} 58 32 ${46 - 6 * flick} Q36 58 32 ${70 - 4 * flick} Z`}
          fill="#ffe6a8" opacity={glow} />
        {/* base de ferro */}
        <path d="M18 82 L46 82 L50 94 L14 94 Z" fill="#17100a" />
        <defs>
          <radialGradient id="lanternFlame" cx="50%" cy="56%" r="60%">
            <stop offset="0%" stopColor="#fff0c0" />
            <stop offset="40%" stopColor="#ffbe50" />
            <stop offset="100%" stopColor="#7a4612" stopOpacity="0.2" />
          </radialGradient>
        </defs>
      </svg>
    </div>
  );
};

// ---------------------------------------------------------------------------
// CENA 1 — HOOK: parede selada 3D + silêncio + choro ambíguo (parede SECA)
// ---------------------------------------------------------------------------
export const Scene1: React.FC<SceneProps> = ({ dur, capAt, tokens }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const flick = useCandleFlicker();
  // push-in lento e opressor na parede selada
  const scale = interpolate(frame, [0, dur], [1.0, 1.12]);
  // o "choro" é SOM: a parede fica SECA e sólida; só a chama estremece no fim
  const shudder = frame > dur - 50 ? Math.sin(frame * 3) * 1.4 : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.ink }}>
      {/* porão em abóbada atrás da parede */}
      <CellarVault />
      <AbsoluteFill style={{ transform: `scale(${scale}) translateX(${shudder}px)`, transformOrigin: '50% 60%' }}>
        {/* a MESMA parede dos clipes 7/8/9 — recém-selada, intacta, seca */}
        <BrickWall2D width={width} height={height} risePct={1} />
      </AbsoluteFill>
      {/* luz quente baixa de vela varrendo a base da parede (chave única) */}
      <AbsoluteFill style={{
        background: `radial-gradient(42% 26% at 50% 86%, rgba(232,161,60,${0.5 * flick}) 0%, transparent 70%)`,
        mixBlendMode: 'screen',
      }} />
      <Dust count={40} />
      {/* vela/lampião baixo na base */}
      <Lantern x="50%" y="90%" on={flick} scale={0.8} />
      <Vignette strength={0.95} />
      <FilmGrain />
      <Caption tokens={tokens} appearAt={capAt} />
      <SceneFade durationInFrames={dur} inFrames={14} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// CENA 2 — SETUP: homem (silhueta) + gato olhos amarelos + garrafa tombando
// ---------------------------------------------------------------------------
export const Scene2: React.FC<SceneProps> = ({ dur, capAt, tokens }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  // cor quente drenando p/ frio (lento — segura o calor até perto do fim)
  const warmth = interpolate(frame, [dur * 0.45, dur * 0.85], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  // garrafa tomba ~metade da cena
  const tipAt = dur * 0.5;
  const tip = spring({ frame: frame - tipAt, fps: 30, config: { damping: 14, stiffness: 90 } });
  const bottleRot = interpolate(tip, [0, 1], [0, 92]);
  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.ink }}>
      <CharcoalBG glow={0.7 * warmth + 0.22} glowX={44} glowY={42} tint={warmth > 0.5 ? '#3a2410' : '#0e1016'} />
      <Dust count={36} />
      {/* homem sentado à esquerda (silhueta, rosto na sombra) — maior, mais alto */}
      <div style={{ position: 'absolute', left: '2%', top: '20%', width: 440, height: 820 }}>
        <ManSilhouette variant="calm" />
      </div>
      {/* gato ao lado, encostado no homem */}
      <div style={{ position: 'absolute', left: '34%', top: '46%', width: 360, height: 400 }}>
        <CatSilhouette chestMark="none" sitting scale={1} />
      </div>
      {/* mesa redonda de madeira + garrafa de vinho verde tombando sobre ela */}
      <div style={{ position: 'absolute', right: '6%', top: '52%', width: 300, height: 360 }}>
        <svg viewBox="0 0 300 360" width="100%" height="100%" style={{ overflow: 'visible' }}>
          {/* tampo + perna da mesa */}
          <ellipse cx="150" cy="196" rx="138" ry="22" fill="#0a0604" />
          <rect x="140" y="200" width="20" height="150" fill="#0a0604" />
          <ellipse cx="150" cy="350" rx="60" ry="12" fill="#070402" />
          {/* garrafa tombando a partir da base, apoiada no tampo */}
          <g transform={`rotate(${bottleRot} 150 190)`}>
            <rect x="133" y="70" width="34" height="120" rx="10" fill="#1d3a1e" />
            <rect x="143" y="34" width="14" height="40" rx="4" fill="#14281a" />
            <ellipse cx="150" cy="120" rx="9" ry="30" fill="#3a7a3c" opacity="0.5" />
          </g>
          {/* taça de pé ao lado */}
          <g opacity={0.9}>
            <path d="M196 150 Q190 172 208 176 Q226 172 220 150 Z" fill="#132a14" />
            <rect x="206" y="176" width="4" height="20" fill="#0a1a0b" />
            <ellipse cx="208" cy="196" rx="12" ry="4" fill="#0a1a0b" />
          </g>
        </svg>
      </div>
      {/* lampião pendurado à esquerda, longe do homem (chave quente) */}
      <Lantern x="20%" y="18%" on={0.85 * warmth + 0.25} scale={0.8} />
      <Vignette strength={0.92} />
      <FilmGrain />
      <Caption tokens={tokens} appearAt={capAt} />
      <SceneFade durationInFrames={dur} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// CENA 3 — VIRADA: silhueta de crueldade (match-cut) + casa em chamas
// ---------------------------------------------------------------------------
export const Scene3: React.FC<SceneProps> = ({ dur, capAt, tokens }) => {
  const frame = useCurrentFrame();
  const cutAt = Math.round(dur * 0.42);
  const before = frame < cutAt;
  // flash do corte
  const flash = interpolate(frame, [cutAt - 1, cutAt, cutAt + 6], [0, 1, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.ink }}>
      {before ? (
        <>
          <CharcoalBG glow={0.4} glowX={30} glowY={55} tint="#1a0d06" />
          {/* silhueta do homem bêbado, mão erguida sobre gato encolhido */}
          <div style={{ position: 'absolute', left: '14%', bottom: '4%', width: 440, height: 760 }}>
            <ManSilhouette variant="raise" armAngle={interpolate(frame, [0, cutAt], [0, -30])} />
          </div>
          <div style={{ position: 'absolute', right: '20%', bottom: '8%', width: 220, height: 240,
            transform: `scale(${interpolate(frame, [0, cutAt], [1, 0.8])})`, opacity: 0.9 }}>
            <CatSilhouette chestMark="none" sitting scale={0.8} eyeGlow={1} />
          </div>
          <Lantern x="20%" y="30%" on={0.4} scale={0.6} />
        </>
      ) : (
        <BurningHouse intensity={1} />
      )}
      <Dust count={30} />
      {/* flash branco/laranja no corte */}
      <AbsoluteFill style={{ backgroundColor: '#ffb648', opacity: flash * 0.7, mixBlendMode: 'screen' }} />
      {/* vinheta mais leve durante o fogo (não esmaga o brilho) */}
      <Vignette strength={before ? 0.9 : 0.6} />
      <FilmGrain />
      <Caption tokens={tokens} appearAt={capAt} />
      <SceneFade durationInFrames={dur} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// CENA 4 — NOVO GATO nos escombros + mancha SUTIL
// ---------------------------------------------------------------------------
export const Scene4: React.FC<SceneProps> = ({ dur, capAt, tokens }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  // amanhecer cinza frio, paleta mais lavada
  const push = interpolate(frame, [0, dur], [1, 1.14]);
  // feixe de luz cinza varre o peito ~meio
  const sweep = interpolate(frame, [dur * 0.35, dur * 0.7], [-1, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ backgroundColor: '#0c0e11' }}>
      <AbsoluteFill style={{ background: 'radial-gradient(90% 80% at 50% 30%, #262b30 0%, #0c0e11 55%, #050607 100%)' }} />
      {/* escombros: vigas queimadas na base */}
      <svg width={width} height={height} style={{ position: 'absolute', inset: 0 }}>
        <g stroke="#0a0806" strokeWidth={10} opacity={0.9}>
          {new Array(9).fill(0).map((_, i) => (
            <line key={i} x1={width * (0.05 + i * 0.11)} y1={height * 0.9}
              x2={width * (0.1 + i * 0.1)} y2={height * (0.68 + (i % 3) * 0.05)} />
          ))}
        </g>
        {/* fragmento de parede de pedra ao fundo, na borda (não encosta no gato) */}
        <path d={`M ${width * 0.80} ${height * 0.92} L ${width * 0.82} ${height * 0.46}
                  L ${width * 0.88} ${height * 0.44} L ${width * 0.98} ${height * 0.5}
                  L ${width} ${height * 0.92} Z`} fill="#17120c" opacity={0.8} />
        {/* brasas vivas */}
        {new Array(10).fill(0).map((_, i) => (
          <circle key={i} cx={width * (0.1 + i * 0.09)} cy={height * (0.85 + (i % 2) * 0.03)} r={2.4}
            fill="#ff7a18" opacity={0.4 + 0.3 * Math.sin(frame * 0.3 + i)} />
        ))}
      </svg>
      <Dust count={40} />
      {/* gato idêntico encara a lente */}
      <AbsoluteFill style={{ transform: `scale(${push})`, justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ width: 460, height: 480, marginTop: height * 0.08 }}>
          <CatSilhouette chestMark="faint" sitting scale={1} eyeGlow={1} />
        </div>
      </AbsoluteFill>
      {/* feixe cinza varrendo */}
      <AbsoluteFill style={{
        background: `linear-gradient(105deg, transparent 40%, rgba(200,210,220,0.14) ${50 + sweep * 10}%, transparent 60%)`,
        mixBlendMode: 'screen',
      }} />
      {/* homem no canto, silhueta, congela */}
      <div style={{ position: 'absolute', right: '2%', bottom: '0%', width: 300, height: 560, opacity: 0.85 }}>
        <ManSilhouette variant="calm" flip />
      </div>
      <Vignette strength={0.9} />
      <FilmGrain opacity={0.12} />
      <Caption tokens={tokens} appearAt={capAt} />
      <SceneFade durationInFrames={dur} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// CENA 5 — PERSEGUIÇÃO + mancha CRESCE e parece mudar de forma (SEM caveira)
// ---------------------------------------------------------------------------
export const Scene5: React.FC<SceneProps> = ({ dur, capAt, tokens }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  // corredor decadente: push-in forte no peito do gato na 2ª metade
  const push = interpolate(frame, [dur * 0.4, dur], [1, 1.7], { extrapolateLeft: 'clamp' });
  const flick = useCandleFlicker();
  // homem recua contra a parede
  const manX = interpolate(frame, [0, dur * 0.4], [20, -4], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.ink }}>
      <CharcoalBG glow={0.3 * flick} glowX={70} glowY={80} tint="#140d08" />
      {/* corredor estreito: papel de parede descascando (faixas) */}
      <svg width={width} height={height} style={{ position: 'absolute', inset: 0, opacity: 0.5 }}>
        {new Array(6).fill(0).map((_, i) => (
          <path key={i} d={`M ${width * (0.1 + i * 0.16)} 0 q 20 ${height * 0.3} -10 ${height * 0.6} l 40 0 q 20 -${height * 0.3} 0 -${height * 0.6} Z`}
            fill="#241a12" />
        ))}
      </svg>
      <Dust count={30} />
      {/* homem recuado à esquerda */}
      <div style={{ position: 'absolute', left: `${manX}%`, bottom: '0%', width: 360, height: 680, opacity: 0.95 }}>
        <ManSilhouette variant="drunk" />
      </div>
      {/* gato sentado, encara — push-in no peito */}
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: '62% 55%', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ position: 'absolute', left: '50%', top: '42%', width: 420, height: 440, transform: 'translate(-6%,-10%)' }}>
          <CatSilhouette chestMark="omen" sitting scale={1} eyeGlow={1} />
        </div>
      </AbsoluteFill>
      <Lantern x="72%" y="78%" on={0.5 * flick} scale={0.6} />
      <Vignette strength={0.95} />
      <FilmGrain />
      <Caption tokens={tokens} appearAt={capAt} />
      <SceneFade durationInFrames={dur} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// CENA 6 — PORÃO: machado erguido (silhueta) → corte pra preto no impacto
// ---------------------------------------------------------------------------
export const Scene6: React.FC<SceneProps> = ({ dur, capAt, tokens }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const impactAt = Math.round(dur * 0.62);
  const afterCut = frame >= impactAt;
  // machado desce rápido no impacto
  const raise = interpolate(frame, [0, impactAt - 6], [0, -20], { extrapolateRight: 'clamp' });
  const swing = frame >= impactAt - 6 && frame < impactAt ? interpolate(frame, [impactAt - 6, impactAt], [-20, 40]) : raise;
  // esposa entra na frente pouco antes
  const wifeIn = interpolate(frame, [impactAt - 18, impactAt - 4], [1.4, 0.4], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ backgroundColor: '#020201' }}>
      {!afterCut ? (
        <>
          <CellarVault />
          {/* forte contraluz âmbar atrás do homem — recorta a silhueta do machado */}
          <AbsoluteFill style={{
            background: 'radial-gradient(44% 46% at 60% 44%, rgba(232,161,60,0.5) 0%, rgba(180,110,40,0.2) 40%, transparent 72%)',
            mixBlendMode: 'screen',
          }} />
          <Dust count={24} />
          {/* lampião de chão backlight */}
          <Lantern x="74%" y="52%" on={1} scale={1} />
          {/* homem silhueta, machado erguido — mais alto e centrado */}
          <div style={{ position: 'absolute', left: '16%', top: '16%', width: 500, height: 900 }}>
            <ManSilhouette variant="raise" hat armAngle={swing} />
          </div>
          {/* gato entre as pernas */}
          <div style={{ position: 'absolute', left: '26%', bottom: '4%', width: 220, height: 200, opacity: 0.9 }}>
            <CatSilhouette chestMark="none" sitting={false} scale={0.7} eyeGlow={1} />
          </div>
          {/* esposa entra na frente */}
          <div style={{ position: 'absolute', left: '44%', top: '34%', width: 320, height: 680,
            transform: `translateX(${wifeIn * 60}px)`, opacity: interpolate(frame, [impactAt - 20, impactAt - 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>
            <WifeSilhouette raiseHand />
          </div>
        </>
      ) : (
        <>
          {/* corte pra preto; lampião caído tremeluzindo no fim */}
          <AbsoluteFill style={{ backgroundColor: '#000' }} />
          {frame > impactAt + 24 && (
            <Lantern x="40%" y="86%" on={0.4 + 0.3 * Math.sin(frame * 0.8)} scale={0.7} />
          )}
        </>
      )}
      {/* slam preto exatamente no impacto */}
      <AbsoluteFill style={{
        backgroundColor: '#000',
        opacity: interpolate(frame, [impactAt - 1, impactAt, impactAt + 20], [0, 1, afterCut ? 1 : 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
      }} />
      <Vignette strength={0.95} />
      <FilmGrain />
      <Caption tokens={tokens} appearAt={capAt} />
      <SceneFade durationInFrames={dur} outFrames={10} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// CENA 7 — EMPAREDAMENTO: tijolos sobem sobre um vulto
// ---------------------------------------------------------------------------
export const Scene7: React.FC<SceneProps> = ({ dur, capAt, tokens }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const rise = interpolate(frame, [10, dur - 20], [0.12, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ backgroundColor: '#040302' }}>
      <CellarVault />
      {/* vulto amortalhado no nicho (atrás da parede que sobe) */}
      <div style={{ position: 'absolute', left: '50%', bottom: '2%', transform: 'translateX(-50%)', width: 240, height: 620, opacity: 0.9 }}>
        <svg viewBox="0 0 240 620" width="100%" height="100%">
          <path d="M60 620 Q40 200 120 120 Q200 200 180 620 Z" fill="#1b1309" />
          <ellipse cx="120" cy="110" rx="52" ry="60" fill="#160f08" />
        </svg>
      </div>
      {/* parede de tijolos subindo */}
      <BrickWall2D width={width} height={height} risePct={rise} />
      <Dust count={20} />
      {/* mão/homem assentando tijolos (silhueta à direita) */}
      <div style={{ position: 'absolute', right: '4%', bottom: '0%', width: 340, height: 700, opacity: 0.95 }}>
        <ManSilhouette variant="brick" hat />
      </div>
      <Lantern x="86%" y="22%" on={0.9} scale={0.85} />
      <Vignette strength={0.92} />
      <FilmGrain />
      <Caption tokens={tokens} appearAt={capAt} />
      <SceneFade durationInFrames={dur} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// CENA 8 — POLÍCIA (silhuetas + lanternas) + miado atrás da parede
// ---------------------------------------------------------------------------
export const Scene8: React.FC<SceneProps> = ({ dur, capAt, tokens }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  // lanternas varrem; congelam e viram de volta no fim
  const sweep = Math.sin(frame * 0.08) * 12;
  const turnBack = interpolate(frame, [dur * 0.62, dur * 0.8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  // a parede "responde": halo sutil pulsa de dentro no fim
  const respond = frame > dur * 0.62 ? (0.3 + 0.3 * Math.sin(frame * 0.9)) : 0;
  return (
    <AbsoluteFill style={{ backgroundColor: '#040302' }}>
      <CellarVault />
      {/* a parede selada e intacta ao fundo */}
      <BrickWall2D width={width} height={height} risePct={1} />
      {/* halo do som vindo de dentro */}
      <AbsoluteFill style={{
        background: `radial-gradient(22% 16% at 50% 48%, rgba(255,224,51,${respond * 0.25}) 0%, transparent 70%)`,
        mixBlendMode: 'screen',
      }} />
      <Dust count={22} />
      {/* 3 policiais silhueta vitoriana (cartola + correias), mais altos p/ lerem
          acima da legenda; cada um com lampião de mão próprio */}
      {[0.14, 0.4, 0.66].map((lx, i) => {
        const facing = interpolate(turnBack, [0, 1], [0, i === 1 ? 0 : (i === 0 ? 1 : -1)]);
        return (
          <div key={i} style={{ position: 'absolute', left: `${lx * 100}%`, top: '30%', width: 230, height: 760,
            transform: `scaleX(${facing >= 0 ? 1 : -1}) translateX(${sweep}px)`, opacity: 0.96 }}>
            <svg viewBox="0 0 260 760" width="100%" height="100%" style={{ overflow: 'visible' }}>
              <g fill="#000">
                <rect x="100" y="420" width="60" height="340" />
                <path d="M80 320 Q75 280 130 272 Q185 280 180 320 L190 520 L70 520 Z" />
                {/* correias cruzadas */}
                <path d="M95 325 L160 480 L150 490 L85 335 Z" fill="#0c0c0c" />
                <ellipse cx="130" cy="252" rx="26" ry="30" />
                {/* cartola de constable */}
                <rect x="104" y="200" width="52" height="40" rx="3" />
                <rect x="92" y="238" width="76" height="10" rx="4" />
                {/* braço estendido segurando lampião */}
                <rect x="175" y="330" width="20" height="150" rx="10" transform="rotate(18 185 360)" />
              </g>
            </svg>
          </div>
        );
      })}
      {/* lampiões de mão da polícia, junto da mão de cada constable */}
      <Lantern x="20%" y="52%" on={0.9} scale={0.55} />
      <Lantern x="46%" y="50%" on={0.9} scale={0.55} />
      <Lantern x="72%" y="52%" on={0.9} scale={0.55} />
      {/* homem no canto, quase a salvo, half-lit */}
      <div style={{ position: 'absolute', right: '1%', bottom: '0%', width: 240, height: 540, opacity: 0.85 }}>
        <ManSilhouette variant="calm" flip />
      </div>
      <Vignette strength={0.93} />
      <FilmGrain />
      <Caption tokens={tokens} appearAt={capAt} />
      <SceneFade durationInFrames={dur} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// CENA 9 — PAYOFF: parede arrombada + olhos amarelos + CAVEIRA nítida (freeze)
// ---------------------------------------------------------------------------
export const Scene9: React.FC<SceneProps> = ({ dur, capAt, tokens }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  // tijolos são arrancados -> cavidade abre
  const open = interpolate(frame, [6, dur * 0.4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  // olhos abrem na cavidade
  const eyesOpen = interpolate(frame, [dur * 0.4, dur * 0.52], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  // feixe do lampião bate no peito -> caveira resolve
  const reveal = interpolate(frame, [dur * 0.55, dur * 0.72], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  // push-in e FREEZE no fim (congela o movimento parando a interpolação)
  const frozen = Math.min(frame, dur - 6);
  const push = interpolate(frozen, [dur * 0.4, dur], [1, 1.35]);
  const cavCx = width * 0.5;
  const cavCy = height * 0.46;
  return (
    <AbsoluteFill style={{ backgroundColor: '#030201' }}>
      <CellarVault />
      <BrickWall2D width={width} height={height} risePct={1} breakOpen={open} cavityCx={cavCx} cavityCy={cavCy} />
      <Dust count={30} />
      {/* dentro da cavidade: gato vivo */}
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: '50% 46%' }}>
        {reveal < 0.5 ? (
          // só os olhos amarelos abrindo no breu
          <div style={{ position: 'absolute', left: cavCx - 140, top: cavCy - 90, width: 280, height: 180, opacity: eyesOpen }}>
            <GlowEyes open={eyesOpen} cx={50} cy={46} size={40} />
          </div>
        ) : (
          // o gato inteiro com a CAVEIRA de PELO BRANCO nítida no peito
          <div style={{ position: 'absolute', left: cavCx - 160, top: cavCy - 130, width: 320, height: 340 }}>
            {/* rim-light frio recortando a silhueta do gato contra o breu da cavidade */}
            <AbsoluteFill style={{
              background: `radial-gradient(50% 46% at 50% 44%, rgba(96,108,126,${reveal * 0.42}) 0%, transparent 70%)`,
              mixBlendMode: 'screen',
            }} />
            <CatSilhouette chestMark="skull" sitting scale={0.82} eyeGlow={1} />
            {/* feixe de lampião iluminando o peito (revela o pelo-caveira) */}
            <AbsoluteFill style={{
              background: `radial-gradient(26% 20% at 50% 62%, rgba(255,230,180,${reveal * 0.3}) 0%, transparent 70%)`,
              mixBlendMode: 'screen',
            }} />
          </div>
        )}
      </AbsoluteFill>
      {/* lampião da polícia batendo de fora */}
      <Lantern x="18%" y="40%" on={0.95} scale={0.8} />
      {/* sting de luz no reveal */}
      <AbsoluteFill style={{ backgroundColor: '#fff', opacity: interpolate(frame, [dur * 0.55, dur * 0.57, dur * 0.62], [0, 0.35, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), mixBlendMode: 'screen' }} />
      <Vignette strength={0.9} />
      <FilmGrain />
      <Caption tokens={tokens} appearAt={capAt} />
      {/* SEM fade-out no fim: segura o freeze da caveira (cover) */}
      <SceneFade durationInFrames={dur} inFrames={10} outFrames={0} />
    </AbsoluteFill>
  );
};
