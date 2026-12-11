import React from 'react';
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, staticFile,
  delayRender, continueRender, cancelRender,
} from 'remotion';
import { Lottie, LottieAnimationData } from '@remotion/lottie';
import { FilmGrain, Vignette, PALETTE } from '../../components/horror/atmosphere';
import { BrickWall2D } from '../../components/horror/BrickWall2D';
import { Caption, Token } from '../../components/horror/Caption';

// ===========================================================================
// ENGINE DEMO 2 — @remotion/lottie
//
// Composita uma animação vetorial Lottie (névoa/fog wisp subindo) sobre um
// fundo Gato Preto (parede de tijolos 2D + título). O Lottie é hand-authored
// (JSON em public/engine-tests/fog-wisp.json, CC0 próprio) — keyframes com
// easing bezier, SEM expressões (expressões do After Effects quebram o
// determinismo; aqui é puro keyframe => frame-exato).
//
// Determinismo: @remotion/lottie já é frame-driven — ele faz o equivalente a
// goToAndStop(frame) internamente a cada frame do Remotion. Sem clock.
//
// 9:16 1080x1920 @ 30fps. ~7s.
// ===========================================================================

export const LOTTIE_TOTAL = 210; // 7s @30

const useFogData = (): LottieAnimationData | null => {
  const [data, setData] = React.useState<LottieAnimationData | null>(null);
  const [handle] = React.useState(() => delayRender('load-fog-wisp'));
  React.useEffect(() => {
    fetch(staticFile('engine-tests/fog-wisp.json'))
      .then((r) => r.json())
      .then((json) => {
        setData(json);
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [handle]);
  return data;
};

const CAPS: Token[] = [
  { t: 'A' }, { t: 'parede' }, { t: 'CHOROU', red: true }, { t: '—' },
  { t: 'a' }, { t: 'névoa', }, { t: 'SUBIU', red: true },
];

export const EngLottie: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const fog = useFogData();
  const fadeIn = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });

  const FONT = '"Arial Black", Impact, "Helvetica Neue", system-ui, sans-serif';
  const titleO = interpolate(frame, [8, 26], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const titleY = interpolate(frame, [8, 26], [30, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.ink }}>
      <AbsoluteFill style={{
        background: 'radial-gradient(72% 60% at 50% 40%, #140d07 0%, #080605 55%, #020202 100%)',
      }} />
      {/* fundo: parede de tijolos 2D do projeto */}
      <AbsoluteFill style={{ opacity: fadeIn * 0.9 }}>
        <BrickWall2D width={width} height={height} />
      </AbsoluteFill>

      {/* a camada vetorial Lottie (névoa subindo), em screen pra virar fumaça */}
      <AbsoluteFill style={{ mixBlendMode: 'screen', opacity: 0.85 }}>
        {fog ? (
          <Lottie
            animationData={fog}
            loop={false}
            renderer="svg"
            style={{ width: '100%', height: '100%' }}
          />
        ) : null}
      </AbsoluteFill>

      {/* título */}
      <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'center' }}>
        <div style={{
          marginTop: 320,
          fontFamily: FONT, fontWeight: 900, fontSize: 112, lineHeight: 0.95,
          color: PALETTE.bone, letterSpacing: -3,
          WebkitTextStroke: '6px #000', paintOrder: 'stroke fill',
          textShadow: '0 8px 24px rgba(0,0,0,0.9)',
          opacity: titleO, transform: `translateY(${titleY}px)`,
          textAlign: 'center',
        }}>
          O GATO<br />PRETO
        </div>
      </AbsoluteFill>

      <Caption tokens={CAPS} appearAt={90} />
      <FilmGrain />
      <Vignette strength={0.92} />
      <div style={{
        position: 'absolute', top: 54, left: 0, right: 0, textAlign: 'center',
        fontFamily: FONT, fontWeight: 900, fontSize: 30, letterSpacing: 2,
        color: 'rgba(232,161,60,0.85)', textShadow: '0 2px 8px #000',
      }}>
        @remotion/lottie
      </div>
    </AbsoluteFill>
  );
};
