import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';
import { PALETTE } from './atmosphere';

// ===========================================================================
// Legenda cinética TikTok-bold, word-by-word pop. Palavra-chave em vermelho.
// Posição: terço central-baixo (startY ~ 0.70*H), fora dos 25% inferiores.
// tokens: [{t:'palavra', red?:true}]  — a palavra-chave do beat vem com red.
// appearAt: frame local onde a legenda começa a aparecer.
// ===========================================================================

// `br:true` força quebra de linha entre os DOIS tópicos (estilo TÓPICO: 2 linhas
// limpas, SEM travessão/pontuação de junção). Um token-break não desenha texto.
export type Token = { t: string; red?: boolean; br?: boolean };

export const Caption: React.FC<{ tokens: Token[]; appearAt?: number }>
  = ({ tokens, appearAt = 10 }) => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();

  const FONT = '"Arial Black", Impact, "Helvetica Neue", system-ui, sans-serif';

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-start',
        alignItems: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: height * 0.68,
          left: 0,
          right: 0,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignContent: 'flex-start',
          gap: '2px 14px',
          padding: '0 44px',
        }}
      >
        {tokens.map((tok, i) => {
          // quebra forçada entre os tópicos: um elemento de largura total que
          // força o flex-wrap pra próxima linha (sem desenhar pontuação).
          if (tok.br) {
            return <div key={i} style={{ flexBasis: '100%', height: 0 }} />;
          }
          const start = appearAt + i * 3; // pop escalonado palavra-a-palavra
          const pop = spring({
            frame: frame - start,
            fps,
            config: { damping: 12, stiffness: 200, mass: 0.5 },
          });
          const scale = interpolate(pop, [0, 1], [0.4, 1], { extrapolateRight: 'clamp' });
          const op = interpolate(frame, [start, start + 3], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const isRed = !!tok.red;
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: isRed ? 66 : 60,
                lineHeight: 1.08,
                textTransform: 'uppercase',
                color: isRed ? '#f21d13' : '#f4efe6',
                WebkitTextStroke: '5px #000',
                paintOrder: 'stroke fill',
                letterSpacing: -1.5,
                textShadow: isRed
                  ? '0 0 20px rgba(242,29,19,0.95), 0 0 40px rgba(209,29,18,0.6), 0 6px 12px rgba(0,0,0,0.9)'
                  : '0 6px 12px rgba(0,0,0,0.9)',
                transform: `scale(${scale}) translateY(${(1 - op) * 16}px)`,
                opacity: op,
                display: 'inline-block',
              }}
            >
              {tok.t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
