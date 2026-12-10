import React from 'react';
import { AbsoluteFill } from 'remotion';
import { PixelScene } from '../../pixel/PixelScene';

// ===========================================================================
// PixelPOC — professional CINEMATIC HORROR pixel art corridor using REAL CC0
// sprites (0x72 DungeonTileset II, CC0) composited in PixiJS v8: forced-
// perspective corridor receding to a closed door, lone necromancer silhouette
// lit by a single warm torch key + cold door backlight, columns framing the
// foreground, lighter Bayer ordered-dither, heavy vignette + grain, slow
// camera push-in. 1080x1920 (9:16).
// ===========================================================================
export const PIXEL_POC_TOTAL = 150; // 5s @ 30fps

export const PixelPOC: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#05060a' }}>
      <PixelScene />
    </AbsoluteFill>
  );
};
