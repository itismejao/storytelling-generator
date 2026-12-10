import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { Token } from '../../components/horror/Caption';
import {
  Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, Scene8, Scene9,
} from './scenes';

// ===========================================================================
// "O Gato Preto" — 9 cenas (1 por beat do roteiro FINAL), motion graphics de
// terror minimalista. 9:16 1080x1920 @ 30fps. Narração/SFX são muxados em pós.
//
// Durações casadas com a narração TTS (voz Bodi). A legenda aparece ~0.7s
// depois do início de cada cena, word-by-word, com a palavra-chave em vermelho.
// ===========================================================================

// [frames] duração de cada cena @30fps. Total = 2025 = 67.5s.
export const SCENE_FRAMES = [225, 210, 225, 195, 240, 225, 210, 240, 255];
export const FPS = 30;
export const GATO_PRETO_TOTAL = SCENE_FRAMES.reduce((a, b) => a + b, 0);

// offsets acumulados (p/ muxar a narração no tempo certo)
export const SCENE_STARTS = SCENE_FRAMES.reduce<number[]>((acc, f, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + SCENE_FRAMES[i - 1]);
  return acc;
}, []);

const r = (t: string): Token => ({ t });
const R = (t: string): Token => ({ t, red: true });

// legenda por cena — estilo TÓPICO (revisor-de-legendas): SEM ponto final,
// vírgula só quando muda sentido/ritmo, frases curtas punchy que separam cada
// beat. Palavra-chave do beat em vermelho = R. Travessão (—) separa os tópicos
// sem fechar como prosa. Acentos pt-BR preservados (render em caixa alta).
const CAPS: Token[][] = [
  [r('Ele'), r('a'), r('emparedou'), r('—'), r('a'), r('parede'), R('CHOROU')],
  [r('Amava'), r('os'), r('bichos'), r('—'), r('veio'), r('a'), R('BEBIDA')],
  [r('Machucou'), r('o'), r('gato'), r('—'), r('a'), r('casa'), r('pegou'), R('FOGO')],
  [r('Um'), r('gato'), R('IDÊNTICO'), r('—'), r('mancha'), r('no'), r('peito')],
  [r('Ele'), r('o'), R('SEGUIA'), r('—'), r('a'), r('mancha'), R('CRESCIA')],
  [r('Ergueu'), r('o'), R('MACHADO'), r('—'), r('ela'), r('à'), r('frente')],
  [r('Sem'), r('um'), r('grito,'), r('ele'), r('a'), R('EMPAREDOU')],
  [r('A'), r('polícia'), r('ia'), r('saindo'), r('—'), r('a'), r('parede'), R('RESPONDEU')],
  [r('Lá'), r('dentro,'), r('o'), r('gato'), r('e'), r('a'), R('CAVEIRA')],
];

// frame local onde a legenda começa (casa com o início da fala TTS ~0.7s)
const CAP_AT = 22;

const SCENES = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, Scene8, Scene9];

export const GatoPreto: React.FC = () => {
  let from = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {SCENES.map((Scene, i) => {
        const dur = SCENE_FRAMES[i];
        const seq = (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <Scene dur={dur} capAt={CAP_AT} tokens={CAPS[i]} />
          </Sequence>
        );
        from += dur;
        return seq;
      })}
    </AbsoluteFill>
  );
};
