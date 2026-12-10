import React from 'react';
import {
  AbsoluteFill, Sequence, useCurrentFrame, interpolate,
} from 'remotion';
import { Token } from '../../components/horror/Caption';
import { CRTPass } from '../../components/horror/atmosphere';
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
const B: Token = { t: '', br: true }; // quebra de linha entre os dois tópicos

// Legenda estilo TÓPICO (revisor-de-legendas): SEM ponto final, SEM travessão
// de junção, SEM vírgula solta — máx 2 linhas, acentos pt-BR preservados
// (render em caixa alta). Pop VERMELHO na palavra-chave SÓ dos cues do reveal
// (8→12). A quebra (B) separa os dois tópicos em duas linhas limpas.
//
// Tabela do roteiro (12 cues). Cenas 1, 4, 5, 7, 8 têm DOIS cues — segundo cue
// via tokens2/capAt2.
//
// cue 1  0:00-0:03  UMA PORTA SEM NÚMERO / QUE NINGUÉM PODE ABRIR (cena1 a)
// cue 2  0:03-0:08  EU OLHEI PELO BURACO / E QUERIA NÃO TER OLHADO(cena1 b)  SEM spoiler
// cue 3  0:08-0:16  ELA AVISOU TRÊS VEZES / AQUELA PORTA É PROIBIDA(cena2)
// cue 4  0:16-0:24  NA CALADA DA NOITE / ELE VOLTOU ATÉ A PORTA   (cena3)
// cue 5  0:24-0:30  UM AR GELADO / PASSOU PELO BURACO             (cena4 a)
// cue 6  0:30-0:32  UMA MULHER PÁLIDA / DE COSTAS                 (cena4 b)
// cue 7  0:32-0:40  ELA VIROU DE REPENTE / ELE PULOU PRA TRÁS     (cena5)
// cue 8  0:40-0:48  NO DIA SEGUINTE / PELO BURACO SÓ VERMELHO*    (cena6)  RED
// cue 9  0:48-0:58  ACHOU QUE BLOQUEARAM O FURO / FOI PERGUNTAR   (cena7)
// cue 10 0:58-1:03  VOCÊ OLHOU PELO BURACO                        (cena8 a)
// cue 11 1:03-1:08  UM HOMEM MATOU A ESPOSA / ALI DENTRO          (cena8 a2)
// cue 12 1:08-1:11  E OS OLHOS / COMPLETAMENTE VERMELHOS*         (cena8 b) RED
//                   ^ o OLHO se revela VISUALMENTE neste cue (última imagem)

type SceneCap = {
  tokens: Token[]; capAt: number;
  tokens2?: Token[]; capAt2?: number;
  tokens3?: Token[]; capAt3?: number;
};

// capAt em frames LOCAIS da cena (lead ~0.7s = 22f após o início do beat, como
// no GatoPreto). Segundos cues posicionados pelo offset dentro da cena.
const CAP: SceneCap[] = [
  // cena 1 (0-8s): cue1 em 0.0, cue2 em 3.0s -> frame local 90
  // HOOK SEM SPOILER (LEARNINGS §1): nada de "olha de volta"/olho/vermelho aqui.
  {
    tokens: [r('Uma'), r('porta'), r('sem'), r('número'), B, r('que'), r('ninguém'), r('pode'), r('abrir')],
    capAt: 22,
    tokens2: [r('Eu'), r('olhei'), r('pelo'), r('buraco'), B, r('e'), r('queria'), r('não'), r('ter'), r('olhado')],
    capAt2: 90,
  },
  // cena 2 (8-16s): cue3
  {
    tokens: [r('Ela'), r('avisou'), B, r('aquela'), r('porta'), r('é'), r('proibida')],
    capAt: 22,
  },
  // cena 3 (16-24s): cue4
  {
    tokens: [r('Na'), r('calada'), r('da'), r('noite'), B, r('ele'), r('voltou')],
    capAt: 22,
  },
  // cena 4 (24-32s): cue5 em 0.0, cue6 em 6.0s -> frame local 180
  {
    tokens: [r('Um'), r('ar'), r('gelado'), B, r('passou'), r('pelo'), r('buraco')],
    capAt: 22,
    tokens2: [r('Uma'), r('mulher'), r('pálida'), B, r('de'), r('costas')],
    capAt2: 180,
  },
  // cena 5 (32-40s): cue7
  {
    tokens: [r('Ela'), r('virou'), B, r('ele'), r('pulou'), r('pra'), r('trás')],
    capAt: 22,
  },
  // cena 6 (40-48s): cue8 — RED pop em VERMELHO (reveal)
  {
    tokens: [r('No'), r('dia'), r('seguinte'), B, r('pelo'), r('buraco'), r('só'), R('VERMELHO')],
    capAt: 22,
  },
  // cena 7 (48-58s): cue9 — vergonha/consulta, SEM olho.
  // "ACHOU QUE BLOQUEARAM O FURO" (0.0) -> "FOI PERGUNTAR" (~5.5s -> frame 165)
  {
    tokens: [r('Achou'), r('que'), r('bloquearam'), B, r('o'), r('furo')],
    capAt: 22,
    tokens2: [r('Foi'), r('perguntar')],
    capAt2: 165,
  },
  // cena 8 (58-71s): TRÊS cues — cue10 (pergunta) + cue11 (backstory) da fala
  // 08; cue12 (fala 08b) posicionado pra ficar na tela quando o OLHO revela em
  // f365. 08b inicia ~f207 ("mas eles não eram gente..."); "...VERMELHOS" ~f367.
  {
    // cue10 — a pergunta
    tokens: [r('Você'), r('olhou'), B, r('pelo'), r('buraco')],
    capAt: 22,
    // cue11 — a backstory (~3.0s após o início de 08 -> frame local 90)
    tokens2: [r('Um'), r('homem'), r('matou'), r('a'), r('esposa'), B, r('ali'), r('dentro')],
    capAt2: 90,
    // cue12 — o reveal; na tela quando o olho resolve em f365 — RED em VERMELHOS.
    // 2 linhas limpas (o OLHO revela "os olhos" visualmente; a legenda crava só
    // "COMPLETAMENTE / VERMELHOS" pra não estourar pra 3 linhas).
    tokens3: [r('Completamente'), B, R('VERMELHOS')],
    capAt3: 320,
  },
];

const SCENES = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, Scene8];

// Tracking-glitch GLOBAL: pulsa o rasgo de CRT só nos picos de tensão —
// o giro brusco da mulher (beat 5) e o reveal/blink do olho, que agora é a
// ÚLTIMA imagem (beat 8, na palavra "VERMELHOS" ~f360 local da cena 8).
// Fora dos pulsos: CRT presente, mas calmo.
const SNAP = SCENE_STARTS[4] + Math.round(SCENE_FRAMES[4] * 0.4);   // giro beat 5
const CUT5 = SCENE_STARTS[4] + Math.round(SCENE_FRAMES[4] * 0.52);  // corte beat 5
const BLINK = SCENE_STARTS[7] + 365;  // reveal do olho = beat 8, frame local 365

const useTrackingGlitch = () => {
  const frame = useCurrentFrame();
  // dois sinos curtos de glitch, um por pico.
  const snap = interpolate(
    frame, [SNAP - 2, SNAP + 1, CUT5, CUT5 + 8],
    [0, 1, 0.9, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const reveal = interpolate(
    frame, [BLINK - 3, BLINK + 1, BLINK + 6, BLINK + 16],
    [0, 1, 0.7, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  return Math.max(snap, reveal);
};

const CRTOverlay: React.FC = () => {
  const glitch = useTrackingGlitch();
  return <CRTPass glitch={glitch} scan={0.16} />;
};

// `crt` liga/desliga o tratamento CRT/retro-TV. DUAS saídas do MESMO projeto:
//   crt=false -> Motion Graphics LIMPO (vetor puro, sem scanlines/tracking)
//   crt=true  -> B3 Retro TV (scanlines + chroma bleed + tracking-glitch)
// A estrutura de reveal e o áudio são IDÊNTICOS entre as duas; muda só o look.
export type BuracoProps = { crt?: boolean };

export const BuracoDaFechadura: React.FC<BuracoProps> = ({ crt = false }) => {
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
              tokens3={c.tokens3}
              capAt3={c.capAt3}
            />
          </Sequence>
        );
        from += dur;
        return seq;
      })}
      {/* CRT / retro-TV por cima de TUDO (inclusive legenda) = vemos por um tubo.
          SÓ na versão B3 (crt=true); a Motion Graphics fica vetor limpo. */}
      {crt && <CRTOverlay />}
    </AbsoluteFill>
  );
};
