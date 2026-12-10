import React from 'react';
import { useCurrentFrame, useVideoConfig, random } from 'remotion';

// Partículas de poeira flutuando (puro DOM/CSS, barato de renderizar).
// Determinístico via random(seed) do Remotion -> mesmo resultado em todo frame.
export const Dust: React.FC<{ count?: number }> = ({ count = 60 }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      {new Array(count).fill(0).map((_, i) => {
        const seed = `dust-${i}`;
        const x = random(seed + 'x') * width;
        const baseY = random(seed + 'y') * height;
        const size = 1 + random(seed + 's') * 4;
        const speed = 6 + random(seed + 'v') * 18; // px por segundo (sobe)
        const drift = (random(seed + 'd') - 0.5) * 40;
        const t = frame / fps;
        const y = (((baseY - speed * t) % height) + height) % height;
        const sway = Math.sin(t * (0.5 + random(seed + 'w')) + i) * drift;
        const opacity = 0.08 + random(seed + 'o') * 0.22;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x + sway,
              top: y,
              width: size,
              height: size,
              borderRadius: '50%',
              background: '#cfc6b8',
              opacity,
              filter: 'blur(0.5px)',
            }}
          />
        );
      })}
    </div>
  );
};
