import React from 'react';
import { AbsoluteFill } from 'remotion';
import { PixelScene } from '../../pixel/PixelScene';

// ===========================================================================
// PixelPOC — proof-of-concept: professional pixel art horror corridor using
// REAL CC0 sprites (Kenney Tiny Dungeon, CC0) composited in PixiJS v8, with a
// Bayer ordered-dither + palette-quantize pass, torch light-pool, vignette
// and grain. 1080x1920 (9:16).
// ===========================================================================
export const PIXEL_POC_TOTAL = 120; // 4s @ 30fps

export const PixelPOC: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#05060a' }}>
      <PixelScene />
    </AbsoluteFill>
  );
};
