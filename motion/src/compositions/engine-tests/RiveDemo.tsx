import React from 'react';
import { AbsoluteFill, useCurrentFrame, interpolate, staticFile } from 'remotion';
import { RemotionRiveCanvas } from '@remotion/rive';
import { FilmGrain, Vignette, PALETTE } from '../../components/horror/atmosphere';

// ===========================================================================
// ENGINE DEMO 3 — @remotion/rive  (PROVA DE INTEGRAÇÃO, não conteúdo)
//
// Restrição honesta: autorar um .riv customizado exige o EDITOR GUI da Rive
// (não dá pra escrever um .riv só com código). Então aqui demonstramos APENAS
// a INTEGRAÇÃO: carregamos um .riv público/sample da Rive (vehicles.riv, da CDN
// oficial cdn.rive.app — asset de exemplo dos runtimes) via <RemotionRiveCanvas>
// e o renderizamos deterministicamente dentro de um contexto Gato Preto (fundo
// escuro + legenda honesta).
//
// O card STATE explicitamente pra que serve a Rive, pra que a comparação no
// index seja honesta.
//
// Determinismo: @remotion/rive avança a state-machine/animação pelo frame do
// Remotion (equivalente a advance(deltaPorFrame)); não usa clock de parede.
//
// 9:16 1080x1920 @ 30fps. ~8s.
// ===========================================================================

export const RIVE_TOTAL = 240; // 8s @30

export const EngRive: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' });
  const FONT = '"Arial Black", Impact, "Helvetica Neue", system-ui, sans-serif';

  const titleO = interpolate(frame, [10, 28], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const explO = interpolate(frame, [40, 60], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.ink }}>
      <AbsoluteFill style={{
        background: 'radial-gradient(72% 60% at 50% 38%, #150d07 0%, #080605 55%, #020202 100%)',
      }} />

      {/* a camada Rive: o .riv de exemplo renderizado via @remotion/rive.
          Janela fixa no meio da tela (entre o título e a legenda). O artboard
          é centralizado dentro dela com fit=contain. */}
      <AbsoluteFill style={{ opacity: fadeIn }}>
        <div style={{
          position: 'absolute', left: 110, right: 110, top: 560, height: 860,
          borderRadius: 24, overflow: 'hidden',
          boxShadow: '0 0 0 2px rgba(232,161,60,0.25), 0 24px 60px rgba(0,0,0,0.7)',
          filter: 'sepia(0.3) brightness(0.95) contrast(1.05)',
        }}>
          <RemotionRiveCanvas
            src={staticFile('engine-tests/rive-sample.riv')}
            fit="fill"
            alignment="center"
            enableRiveAssetCdn={false}
          />
        </div>
      </AbsoluteFill>

      {/* título Gato Preto */}
      <AbsoluteFill style={{ justifyContent: 'flex-start', alignItems: 'center' }}>
        <div style={{
          marginTop: 140,
          fontFamily: FONT, fontWeight: 900, fontSize: 96, lineHeight: 0.95,
          color: PALETTE.bone, letterSpacing: -3,
          WebkitTextStroke: '6px #000', paintOrder: 'stroke fill',
          textShadow: '0 8px 24px rgba(0,0,0,0.9)',
          opacity: titleO, textAlign: 'center',
        }}>
          O GATO PRETO
        </div>
      </AbsoluteFill>

      {/* explicação honesta (o 3º card precisa dizer a verdade) */}
      <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center' }}>
        <div style={{
          marginBottom: 180, maxWidth: 940, padding: '20px 50px',
          background: 'rgba(0,0,0,0.55)', borderRadius: 18,
          fontFamily: '"Helvetica Neue", system-ui, sans-serif', fontWeight: 700,
          fontSize: 38, lineHeight: 1.3, color: '#f0e9db', textAlign: 'center',
          textShadow: '0 3px 10px rgba(0,0,0,0.95)', opacity: explO,
        }}>
          Rive = alternativa pra set-pieces vetoriais
          <br />autorados no editor Rive (precisa do GUI).
          <br />
          <span style={{ fontSize: 30, color: '#b9b09c', fontWeight: 600 }}>
            Aqui: .riv de exemplo oficial só pra provar a integração.
          </span>
        </div>
      </AbsoluteFill>

      <FilmGrain />
      <Vignette strength={0.92} />
      <div style={{
        position: 'absolute', top: 54, left: 0, right: 0, textAlign: 'center',
        fontFamily: FONT, fontWeight: 900, fontSize: 30, letterSpacing: 2,
        color: 'rgba(232,161,60,0.85)', textShadow: '0 2px 8px #000',
      }}>
        @remotion/rive
      </div>
    </AbsoluteFill>
  );
};
