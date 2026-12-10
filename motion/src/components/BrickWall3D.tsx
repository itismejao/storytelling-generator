import React, { useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useCurrentFrame, useVideoConfig, interpolate, random } from 'remotion';
import * as THREE from 'three';

// Elemento 3D (Three.js via @remotion/three / react-three-fiber) para provar a
// integração: uma parede de tijolos montada com BoxGeometry, girando devagar.
// O frame do Remotion dirige a animação (determinístico, sem clock interno).

const Bricks: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;

  // Montagem: parede faz um "sway" lento de rotação (oscila ~ +/- 0.25 rad).
  const rotY = Math.sin(t * 0.5) * 0.28;
  const rotX = Math.sin(t * 0.35) * 0.08;

  // Entra em cena (escala/opacidade) nos primeiros ~1.2s.
  const intro = interpolate(frame, [0, 36], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const bricks = useMemo(() => {
    const rows = 7;
    const cols = 5;
    const bw = 1.15; // brick width
    const bh = 0.5; // brick height
    const bd = 0.55; // brick depth
    const gap = 0.06;
    const arr: { pos: [number, number, number]; shade: number; seed: string }[] = [];
    for (let r = 0; r < rows; r++) {
      const offset = r % 2 === 0 ? 0 : (bw + gap) / 2;
      for (let c = 0; c < cols; c++) {
        const x = (c - (cols - 1) / 2) * (bw + gap) + offset;
        const y = (r - (rows - 1) / 2) * (bh + gap);
        const shade = 0.75 + random(`b-${r}-${c}`) * 0.5;
        arr.push({ pos: [x, y, 0], shade, seed: `b-${r}-${c}` });
      }
    }
    return { arr, bw, bh, bd };
  }, []);

  return (
    <group
      scale={intro * 0.95}
      rotation={[rotX, rotY, 0]}
      position={[0, 0, 0]}
    >
      {bricks.arr.map((b, i) => {
        // tijolos "respiram"/entram escalonados
        const appear = interpolate(
          frame,
          [i * 0.6, i * 0.6 + 18],
          [0, 1],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        );
        return (
          <mesh key={i} position={b.pos} scale={[1, appear, 1]}>
            <boxGeometry args={[bricks.bw, bricks.bh, bricks.bd]} />
            <meshStandardMaterial
              color={new THREE.Color(0.42 * b.shade, 0.16 * b.shade, 0.13 * b.shade)}
              roughness={0.95}
              metalness={0.02}
            />
          </mesh>
        );
      })}
    </group>
  );
};

export const BrickWall3D: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <ThreeCanvas
      width={width}
      height={height}
      style={{ position: 'absolute', inset: 0 }}
      camera={{ position: [0, 0, 9], fov: 45 }}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.35} />
      {/* luz vermelha baixa p/ clima de terror */}
      <pointLight position={[6, 4, 8]} intensity={120} color={'#ff3b30'} />
      <pointLight position={[-7, -3, 6]} intensity={70} color={'#4a5bff'} />
      <directionalLight position={[0, 10, 5]} intensity={0.5} color={'#ffd8c0'} />
      <Bricks />
    </ThreeCanvas>
  );
};
