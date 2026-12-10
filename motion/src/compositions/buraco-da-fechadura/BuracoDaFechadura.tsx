import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { Token } from '../../components/horror/Caption';
import {
  Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, Scene8,
} from './scenes';

// ===========================================================================
// "O Buraco da Fechadura" — horror-suspense #02. 8 cenas (1 por beat do
// roteiro FINAL), motion graphics de terror minimalista. 9:16 1080x1920 @30fps.
// Narração/SFX muxados em pós (motion/assets/mix-buraco.mjs).
//
// Dispositivo central = a MÁSCARA DE FECHADURA (POV pela ela). O reveal: campo
// VERMELHO chapado (beat 6) -> OLHO vermelho úmido que PISCA (beat 7). Ar frio
// = VAPOR cruzando o furo. Marcador sobrenatural (pele-giz + olho vermelho) SÓ
// a partir do beat 6.
// ===========================================================================

export const FPS = 30;
// [frames] @30fps. Cenas 1-6 = 8s; 7 = 10s; 8 = 13s (abriga as DUAS falas do
// beat — narrador + recepcionista — e segura o freeze do olho). Total = 2130
// = 71.0s. (Sem teto de 60s: o tail do freeze é intencional.)
export const SCENE_FRAMES = [240, 240, 240, 240, 240, 240, 300, 390];
export const BURACO_TOTAL = SCENE_FRAMES.reduce((a, b) => a + b, 0);

export const SCENE_STARTS = SCENE_FRAMES.reduce<number[]>((acc, f, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + SCENE_FRAMES[i - 1]);
  return acc;
}, []);

const r = (t: string): Token => ({ t });
const R = (t: string): Token => ({ t, red: true });

// Legenda estilo TÓPICO (revisor-de-legendas): SEM ponto final, máx 2 linhas,
// acentos pt-BR preservados (render em caixa alta). Pop VERMELHO na palavra-
// chave SÓ dos cues do reveal (8→12). Travessão separa os tópicos.
//
// Tabela do roteiro (12 cues). Cenas 1, 4, 5, 7, 8 têm DOIS cues — segundo cue
// via tokens2/capAt2.
//
// cue 1  0:00-0:03  NESSE HOTEL TEM UMA / PORTA SEM NÚMERO       (cena1 a)
// cue 2  0:03-0:08  E O QUE ESTÁ LÁ DENTRO / OLHA DE VOLTA        (cena1 b)
// cue 3  0:08-0:16  ELA AVISOU TRÊS VEZES / AQUELA PORTA É PROIBIDA(cena2)
// cue 4  0:16-0:24  NA CALADA DA NOITE / ELE VOLTOU ATÉ A PORTA   (cena3)
// cue 5  0:24-0:30  UM AR GELADO / PASSOU PELO BURACO             (cena4 a)
// cue 6  0:30-0:32  UMA MULHER PÁLIDA / DE COSTAS                 (cena4 b)
// cue 7  0:32-0:40  ELA VIROU DE REPENTE / ELE PULOU PRA TRÁS     (cena5)
// cue 8  0:40-0:48  NO DIA SEGUINTE / PELO BURACO SÓ VERMELHO*    (cena6)  RED
// cue 9  0:48-0:53  NÃO ERA UM OBJETO                             (cena7 a)
// cue 10 0:53-0:58  ERA UM OLHO* / OLHANDO DE VOLTA               (cena7 b) RED
// cue 11 0:58-1:03  UM HOMEM MATOU A ESPOSA / ALI DENTRO          (cena8 a)
// cue 12 1:03-1:08  ELES NÃO ERAM GENTE / OS OLHOS, VERMELHOS*    (cena8 b) RED

type SceneCap = {
  tokens: Token[]; capAt: number;
  tokens2?: Token[]; capAt2?: number;
};

// capAt em frames LOCAIS da cena (lead ~0.7s = 22f após o início do beat, como
// no GatoPreto). Segundos cues posicionados pelo offset dentro da cena.
const CAP: SceneCap[] = [
  // cena 1 (0-8s): cue1 em 0.0, cue2 em 3.0s -> frame local 90
  {
    tokens: [r('Nesse'), r('hotel'), r('tem'), r('uma'), r('—'), r('porta'), r('sem'), r('número')],
    capAt: 22,
    tokens2: [r('O'), r('que'), r('está'), r('lá'), r('dentro'), r('—'), r('olha'), r('de'), r('volta')],
    capAt2: 90,
  },
  // cena 2 (8-16s): cue3
  {
    tokens: [r('Ela'), r('avisou'), r('—'), r('aquela'), r('porta'), r('é'), r('proibida')],
    capAt: 22,
  },
  // cena 3 (16-24s): cue4
  {
    tokens: [r('Na'), r('calada'), r('da'), r('noite'), r('—'), r('ele'), r('voltou')],
    capAt: 22,
  },
  // cena 4 (24-32s): cue5 em 0.0, cue6 em 6.0s -> frame local 180
  {
    tokens: [r('Um'), r('ar'), r('gelado'), r('—'), r('passou'), r('pelo'), r('buraco')],
    capAt: 22,
    tokens2: [r('Uma'), r('mulher'), r('pálida'), r('—'), r('de'), r('costas')],
    capAt2: 180,
  },
  // cena 5 (32-40s): cue7
  {
    tokens: [r('Ela'), r('virou'), r('—'), r('ele'), r('pulou'), r('pra'), r('trás')],
    capAt: 22,
  },
  // cena 6 (40-48s): cue8 — RED pop em VERMELHO (reveal)
  {
    tokens: [r('No'), r('dia'), r('seguinte'), r('—'), r('pelo'), r('buraco'), r('só'), R('VERMELHO')],
    capAt: 22,
  },
  // cena 7 (48-58s): cue9 em 0.0, cue10 em 5.0s -> frame local 150 — RED em OLHO
  {
    tokens: [r('Não'), r('era'), r('um'), r('objeto')],
    capAt: 22,
    tokens2: [r('Era'), r('um'), R('OLHO'), r('—'), r('olhando'), r('de'), r('volta')],
    capAt2: 150,
  },
  // cena 8 (58-71s): cue11 (narrador) em 0.7s, cue12 (recepcionista) sobre o
  // freeze do olho ~7.2s -> frame local 216 — RED em VERMELHOS
  {
    tokens: [r('Um'), r('homem'), r('matou'), r('a'), r('esposa'), r('—'), r('ali'), r('dentro')],
    capAt: 22,
    tokens2: [r('Eles'), r('não'), r('eram'), r('gente'), r('—'), r('os'), r('olhos,'), R('VERMELHOS')],
    capAt2: 216,
  },
];

const SCENES = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, Scene8];

export const BuracoDaFechadura: React.FC = () => {
  let from = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {SCENES.map((Scene, i) => {
        const dur = SCENE_FRAMES[i];
        const c = CAP[i];
        const seq = (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <Scene
              dur={dur}
              capAt={c.capAt}
              tokens={c.tokens}
              tokens2={c.tokens2}
              capAt2={c.capAt2}
            />
          </Sequence>
        );
        from += dur;
        return seq;
      })}
    </AbsoluteFill>
  );
};
