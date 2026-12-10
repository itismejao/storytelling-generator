import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { Caption, Token } from '../../components/horror/Caption';
import { GatoPretoPixelScene } from '../../pixel/GatoPretoPixelScene';

// ===========================================================================
// "O Gato Preto" — PIXEL-PRO (cinematic pixel-art horror). 9 beats, one
// composed cinematic scene each, matching the cached-narration timing of the
// motion-graphics cut (SCENE_FRAMES verbatim) so the reused audio lines up.
// Audio (narration + bed + SFX) and burned captions are muxed/applied in post
// (tools, not re-rendered). 1080x1920 @ 30fps. ~67.5s.
// ===========================================================================

// Verbatim from compositions/gato-preto/GatoPreto.tsx (do not change — audio sync).
export const SCENE_FRAMES = [225, 210, 225, 195, 240, 225, 210, 240, 255];
export const FPS = 30;
export const GATO_PRETO_PIXEL_TOTAL = SCENE_FRAMES.reduce((a, b) => a + b, 0); // 2025 = 67.5s

const r = (t: string): Token => ({ t });
const R = (t: string): Token => ({ t, red: true });

// Topic-style captions (no period, keyword pop). Verbatim from the motion comp.
const CAPS: Token[][] = [
  [r('Ele'), r('a'), r('emparedou'), { t: '', br: true }, r('a'), r('parede'), R('CHOROU')],
  [r('Amava'), r('os'), r('bichos'), { t: '', br: true }, r('veio'), r('a'), R('BEBIDA')],
  [r('Machucou'), r('o'), r('gato'), { t: '', br: true }, r('a'), r('casa'), r('pegou'), R('FOGO')],
  [r('Um'), r('gato'), R('IDÊNTICO'), { t: '', br: true }, r('mancha'), r('no'), r('peito')],
  [r('Ele'), r('o'), R('SEGUIA'), { t: '', br: true }, r('a'), r('mancha'), R('CRESCIA')],
  [r('Ergueu'), r('o'), R('MACHADO'), { t: '', br: true }, r('ela'), r('à'), r('frente')],
  [r('Sem'), r('um'), r('grito'), { t: '', br: true }, r('ele'), r('a'), R('EMPAREDOU')],
  [r('A'), r('polícia'), r('ia'), r('saindo'), { t: '', br: true }, r('a'), r('parede'), R('RESPONDEU')],
  [r('Lá'), r('dentro,'), r('o'), r('gato'), { t: '', br: true }, r('e'), r('a'), R('CAVEIRA')],
];

const CAP_AT = 22; // local frame where caption starts (matches TTS ~0.7s)

export const GatoPretoPixel: React.FC = () => {
  let from = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: '#04050a' }}>
      {SCENE_FRAMES.map((dur, i) => {
        const seq = (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <GatoPretoPixelScene beat={i} dur={dur} />
            <Caption tokens={CAPS[i]} appearAt={CAP_AT} />
          </Sequence>
        );
        from += dur;
        return seq;
      })}
    </AbsoluteFill>
  );
};
