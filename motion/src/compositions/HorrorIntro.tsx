import React from 'react';
import { z } from 'zod';
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Easing,
} from 'remotion';
import { Dust } from '../components/Dust';
import { BrickWall3D } from '../components/BrickWall3D';

// ===========================================================================
// HorrorIntro — abertura cinética de terror/suspense, 9:16.
// Camadas (de trás p/ frente):
//   1. Fundo escuro texturizado (gradientes radiais + vinheta)
//   2. Parede de tijolos 3D (Three.js) girando devagar
//   3. Poeira/partículas
//   4. Tipografia-gancho (TikTok-bold) com destaque vermelho + glitch
//   5. Grão de filme + flicker
// ===========================================================================

export const horrorIntroSchema = z.object({
  line1: z.string(),
  line2Prefix: z.string(),
  line2Highlight: z.string(),
});

type Props = z.infer<typeof horrorIntroSchema>;

const FONT_STACK =
  '"Arial Black", "Helvetica Neue", Impact, system-ui, sans-serif';

export const HorrorIntro: React.FC<Props> = ({
  line1,
  line2Prefix,
  line2Highlight,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();

  // --- Fundo: leve zoom-in lento (breathing) ---
  const bgScale = interpolate(frame, [0, durationInFrames], [1.0, 1.12]);

  // --- Flicker/flash de luz (medo) em pontos específicos ---
  const flicker =
    0.9 +
    0.1 *
      Math.sin(frame * 1.7) *
      (frame % 23 < 2 ? 3 : 1); // picos ocasionais

  // --- Linha 1 entra subindo + fade ---
  const l1Enter = spring({
    frame: frame - 12,
    fps,
    config: { damping: 200, stiffness: 120, mass: 0.8 },
  });
  const l1Y = interpolate(l1Enter, [0, 1], [80, 0]);
  const l1Opacity = interpolate(frame, [12, 24], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // --- Palavra de destaque "CHOROU": slam-in com escala + shake ---
  const slamFrame = 42;
  const slam = spring({
    frame: frame - slamFrame,
    fps,
    config: { damping: 9, stiffness: 180, mass: 0.6 },
  });
  const highlightScale = interpolate(slam, [0, 1], [2.6, 1], {
    extrapolateRight: 'clamp',
  });
  const highlightOpacity = interpolate(frame, [slamFrame, slamFrame + 4], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  // shake forte logo após o slam
  const shakeAmt = interpolate(
    frame,
    [slamFrame, slamFrame + 10, slamFrame + 20],
    [0, 14, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const shakeX = Math.sin(frame * 3.3) * shakeAmt;
  const shakeY = Math.cos(frame * 2.9) * shakeAmt * 0.5;

  // --- Glitch de cor na palavra de destaque (chromatic aberration) ---
  const glitchActive = frame > slamFrame && frame % 17 < 2;
  const glitchOff = glitchActive ? 6 : 0;

  // --- Pulso vermelho de fundo quando "CHOROU" bate ---
  const redPulse = interpolate(
    frame,
    [slamFrame, slamFrame + 6, slamFrame + 30],
    [0, 0.5, 0.12],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {/* 1. Fundo escuro texturizado */}
      <AbsoluteFill
        style={{
          transform: `scale(${bgScale})`,
          background:
            'radial-gradient(120% 90% at 50% 25%, #2a1210 0%, #140807 40%, #050302 100%)',
        }}
      />
      {/* ruído/grão sutil via gradientes repetidos */}
      <AbsoluteFill
        style={{
          opacity: 0.08,
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.5) 0 1px, transparent 1px 3px)',
          mixBlendMode: 'overlay',
        }}
      />

      {/* pulso vermelho */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(60% 50% at 50% 45%, rgba(220,20,10,1) 0%, transparent 70%)',
          opacity: redPulse,
          mixBlendMode: 'screen',
        }}
      />

      {/* 2. Parede de tijolos 3D (Three.js) */}
      <AbsoluteFill style={{ opacity: 0.85 }}>
        <BrickWall3D />
      </AbsoluteFill>

      {/* 3. Poeira */}
      <Dust count={70} />

      {/* vinheta por cima do 3D */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(70% 60% at 50% 45%, transparent 40%, rgba(0,0,0,0.85) 100%)',
        }}
      />

      {/* 4. Tipografia */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'column',
          padding: '0 60px',
          transform: `translate(${shakeX}px, ${shakeY}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_STACK,
            fontWeight: 900,
            color: '#f2ece2',
            fontSize: 150,
            lineHeight: 0.95,
            letterSpacing: -4,
            textAlign: 'center',
            textTransform: 'uppercase',
            textShadow:
              '0 6px 30px rgba(0,0,0,0.9), 0 2px 0 rgba(0,0,0,0.6)',
            opacity: l1Opacity,
            transform: `translateY(${l1Y}px)`,
            WebkitTextStroke: '2px rgba(0,0,0,0.35)',
          }}
        >
          {line1}
        </div>

        <div
          style={{
            position: 'relative',
            marginTop: 10,
            display: 'flex',
            gap: 24,
            alignItems: 'baseline',
            justifyContent: 'center',
          }}
        >
          {line2Prefix ? (
            <span
              style={{
                fontFamily: FONT_STACK,
                fontWeight: 900,
                color: '#f2ece2',
                fontSize: 150,
                textTransform: 'uppercase',
                opacity: l1Opacity,
              }}
            >
              {line2Prefix}
            </span>
          ) : null}

          {/* Palavra de destaque com glitch chromatic aberration */}
          <span
            style={{
              position: 'relative',
              fontFamily: FONT_STACK,
              fontWeight: 900,
              fontSize: 200,
              lineHeight: 0.9,
              letterSpacing: -6,
              textTransform: 'uppercase',
              transform: `scale(${highlightScale})`,
              opacity: highlightOpacity,
              display: 'inline-block',
            }}
          >
            {/* cópias deslocadas (cromatic) */}
            <span
              style={{
                position: 'absolute',
                left: -glitchOff,
                top: 0,
                color: '#00e5ff',
                mixBlendMode: 'screen',
              }}
              aria-hidden
            >
              {line2Highlight}
            </span>
            <span
              style={{
                position: 'absolute',
                left: glitchOff,
                top: 0,
                color: '#ff1744',
                mixBlendMode: 'screen',
              }}
              aria-hidden
            >
              {line2Highlight}
            </span>
            <span
              style={{
                position: 'relative',
                color: '#ff2d1a',
                textShadow:
                  '0 0 40px rgba(255,30,10,0.9), 0 0 80px rgba(255,30,10,0.5), 0 6px 20px rgba(0,0,0,0.8)',
                WebkitTextStroke: '3px rgba(0,0,0,0.5)',
              }}
            >
              {line2Highlight}
            </span>
          </span>
        </div>
      </AbsoluteFill>

      {/* 5. Flicker global de luz */}
      <AbsoluteFill
        style={{
          backgroundColor: '#000',
          opacity: Math.max(0, (1 - flicker) * 0.4),
          pointerEvents: 'none',
        }}
      />

      {/* Fade-in do preto no começo + leve fade no fim */}
      <AbsoluteFill
        style={{
          backgroundColor: '#000',
          opacity: interpolate(
            frame,
            [0, 10, durationInFrames - 12, durationInFrames],
            [1, 0, 0, 0.6],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          ),
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
