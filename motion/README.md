# motion/ — Motion graphics por código (Remotion + Three.js)

Via **reutilizável** para gerar vídeos por código: Claude escreve uma composição React → renderiza um MP4 localmente. **Custo por vídeo: $0** (render local com Chromium headless + FFmpeg; nenhuma API paga).

Stack: **Remotion 4** (React → vídeo) + **@remotion/three** (Three.js / react-three-fiber para 3D) + **FFmpeg** (encode h264).

---

## Para que serve (e para que NÃO serve)

**Serve para:**

- Intros / aberturas cinéticas (como o demo `HorrorIntro`).
- **Tipografia animada** (frases-gancho TikTok-bold, kinetic type, destaque de palavras).
- **Explicativos** (diagramas, números subindo, data-viz, lower-thirds).
- **Abstrato / motion gráfico** (partículas, formas, loops).
- Elementos **3D simples** via Three.js (formas girando, câmera, luzes, texto 3D).

**NÃO serve para:**

- **Terror fotorrealista narrativo** / cenas live-action / humanos realistas. Isso é outra via
  (geração por modelo — ver os modos A/B do projeto no README da raiz). Remotion desenha o que
  você programa em React/CSS/WebGL; não "imagina" cenas.

---

## Estrutura de pastas

```
motion/
├── package.json          # deps + scripts (studio / render)
├── remotion.config.ts    # config da CLI (formato de imagem, concorrência, GL=angle p/ WebGL)
├── tsconfig.json
├── render.mjs            # render PROGRAMÁTICO via @remotion/renderer (via reutilizável)
├── src/
│   ├── index.ts          # registerRoot — entry point do Remotion
│   ├── Root.tsx          # registro das <Composition/> (id, fps, w/h, duração, defaultProps)
│   ├── compositions/
│   │   └── HorrorIntro.tsx   # o demo
│   └── components/
│       ├── BrickWall3D.tsx   # elemento 3D Three.js (ThreeCanvas + boxGeometry)
│       └── Dust.tsx          # partículas de poeira (DOM/CSS, determinístico)
└── out/                  # saídas (gitignored: *.mp4). demo.mp4, demo-frame.png
```

Cada composição é registrada em `src/Root.tsx` com um `id`. O `id` é o que você passa no comando de render.

---

## Resolução / fps (padrão do projeto)

| Formato | width x height | fps | durationInFrames (ex.) |
|---------|----------------|-----|------------------------|
| **9:16** (TikTok/Reels/Shorts) | **1080 x 1920** | **30** | 7s → `210` |
| 16:9 (YouTube) | 1920 x 1080 | 30 | 7s → `210` |

`durationInFrames = segundos * fps`. Isso vive no `<Composition/>` em `src/Root.tsx`.

---

## Como renderizar uma composição

Pré-requisito único: `npm install` dentro de `motion/`. Na **1ª render**, o Remotion baixa um
Chromium headless (~140 MB) automaticamente — leva alguns segundos e fica em cache.

**Comando exato (via programática, recomendada):**

```bash
cd motion
node render.mjs HorrorIntro out/demo.mp4
```

Com props customizadas:

```bash
node render.mjs HorrorIntro out/minha.mp4 --props '{"line1":"O ESPELHO","line2Highlight":"PISCOU"}'
```

**Alternativa via CLI do Remotion** (mesmo resultado):

```bash
cd motion
npx remotion render HorrorIntro out/demo.mp4 --gl=angle
```

> `--gl=angle` (ou `gl: 'angle'` na API) é o renderer WebGL mais estável em headless no macOS
> Apple Silicon — importante para composições com **Three.js**.

**Preview interativo** (hot-reload, para iterar no visual):

```bash
cd motion
npm run studio   # abre o Remotion Studio no navegador
```

---

## Como criar uma nova composição

1. Crie `src/compositions/MinhaComp.tsx` exportando um componente React (use
   `useCurrentFrame()`, `useVideoConfig()`, `interpolate`, `spring`, `AbsoluteFill` do `remotion`).
   Toda animação é **função do frame** (determinística) — nada de `setInterval`/`Date.now()`.
2. Registre em `src/Root.tsx`:

   ```tsx
   <Composition
     id="MinhaComp"
     component={MinhaComp}
     durationInFrames={210}   // 7s @ 30fps
     fps={30}
     width={1080}
     height={1920}
     defaultProps={{ /* ... */ }}
   />
   ```
3. Renderize: `node render.mjs MinhaComp out/minha.mp4`.

### Usar Three.js (3D) dentro de uma composição

Use `ThreeCanvas` do `@remotion/three` (um wrapper do `<Canvas>` do react-three-fiber que
sincroniza o render 3D com o frame do Remotion). Exemplo mínimo:

```tsx
import { ThreeCanvas } from '@remotion/three';
import { useCurrentFrame, useVideoConfig } from 'remotion';

const Scene = () => {
  const frame = useCurrentFrame();
  return (
    <mesh rotation={[0, frame * 0.03, 0]}>
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial color="crimson" />
    </mesh>
  );
};

export const My3D = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} camera={{ position: [0, 0, 6] }}>
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 5, 5]} intensity={100} />
      <Scene />
    </ThreeCanvas>
  );
};
```

Regras:

- `ThreeCanvas` exige `width`/`height` (pegue de `useVideoConfig()`).
- **Dirija a animação pelo frame** (`frame * k`, `interpolate(frame, ...)`), nunca pelo relógio —
  senão a animação não bate com o render frame-a-frame.
- Renderize com `gl: 'angle'` / `--gl=angle`.
- Veja `src/components/BrickWall3D.tsx` como referência completa (parede de tijolos com luzes
  coloridas, girando devagar).

---

## Áudio e legendas

O Remotion tem áudio/legenda **nativos** — para a maioria dos casos, prefira isso:

- **Áudio nativo:** `import { Audio } from 'remotion'` + `staticFile('narr.wav')` dentro da
  composição. O áudio entra no MP4 já no render, sem passo extra.
- **Legenda nativa:** renderize o texto na própria composição (é só React/CSS), já sincronizado
  por frame. Caption queimada "de verdade", sem ferramenta externa.

Mas as ferramentas do projeto também funcionam em **pós** sobre o MP4 que sai daqui:

- **Somar áudio** (narração TTS pt-BR voz Bodi + trilha com ducking + SFX + master loudnorm):

  ```bash
  node tools/add-audio.mjs --video motion/out/demo.mp4 --plan plan.json --out final.mp4
  ```

- **Queimar legendas** (estilo TikTok bold) a partir de um `.srt`:

  ```bash
  node tools/burn-captions.mjs --video motion/out/demo.mp4 --srt legenda.srt --out final.mp4
  ```

Regra prática: se a composição é **só tipografia/motion** (o texto já é o "conteúdo"), não precisa
de legenda externa. Use `tools/*` quando quiser **adicionar** narração/SFX a um motion mudo.

---

## O demo (`HorrorIntro`)

Abertura cinética de terror/suspense, **1080x1920 @ 30fps, 7s (210 frames)**:

- Fundo escuro texturizado (gradiente radial + grão + vinheta).
- **Parede de tijolos 3D** (Three.js / `@remotion/three`) montada com `boxGeometry`, luzes
  vermelha/azul, girando devagar (sway).
- Poeira/partículas flutuando (DOM/CSS determinístico).
- Tipografia: "A PAREDE" (branco) + **"CHOROU"** em vermelho TikTok-bold com *slam-in*, *shake*,
  *glow* e *chromatic glitch*; pulso vermelho de fundo no impacto.

Render: `node render.mjs HorrorIntro out/demo.mp4` → `out/demo.mp4` + frame em `out/demo-frame.png`.
