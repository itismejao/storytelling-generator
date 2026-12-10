import { Composition } from 'remotion';
import { HorrorIntro, horrorIntroSchema } from './compositions/HorrorIntro';
import { GatoPreto, GATO_PRETO_TOTAL } from './compositions/gato-preto/GatoPreto';
import { BuracoDaFechadura, BURACO_TOTAL } from './compositions/buraco-da-fechadura/BuracoDaFechadura';
import { PixelPOC, PIXEL_POC_TOTAL } from './compositions/pixel-poc/PixelPOC';

// ===========================================================================
// Registro de composições. Cada <Composition/> é um "vídeo" renderizável.
// O `id` é o que você passa no comando de render.
//
// Padrão do projeto: 9:16 (1080x1920), 30fps. Para 16:9 use 1920x1080.
// durationInFrames = segundos * fps  (ex.: 7s * 30 = 210).
// ===========================================================================
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="HorrorIntro"
        component={HorrorIntro}
        durationInFrames={210}
        fps={30}
        width={1080}
        height={1920}
        schema={horrorIntroSchema}
        defaultProps={{
          line1: 'A PAREDE',
          line2Prefix: '',
          line2Highlight: 'CHOROU',
        }}
      />
      <Composition
        id="GatoPreto"
        component={GatoPreto}
        durationInFrames={GATO_PRETO_TOTAL}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Motion Graphics LIMPO (vetor puro, sem CRT). */}
      <Composition
        id="BuracoDaFechadura"
        component={BuracoDaFechadura}
        durationInFrames={BURACO_TOTAL}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ crt: false }}
      />
      {/* B3 Retro TV: MESMO vídeo com o tratamento CRT/VHS ligado. */}
      <Composition
        id="BuracoDaFechaduraCRT"
        component={BuracoDaFechadura}
        durationInFrames={BURACO_TOTAL}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ crt: true }}
      />
      {/* PixelPOC: pixel art PROFISSIONAL com sprites CC0 (Kenney) via PixiJS. */}
      <Composition
        id="PixelPOC"
        component={PixelPOC}
        durationInFrames={PIXEL_POC_TOTAL}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
