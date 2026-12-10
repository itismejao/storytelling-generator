// Custom PixiJS v8 Filter: Bayer 4x4 ordered dither + palette quantize.
// This is the pass that sells "true pixel art": it snaps colors to a limited
// palette with an ordered-dither threshold pattern, exactly like old hardware.
import { Filter, GlProgram } from 'pixi.js';

const vertex = /* glsl */ `
in vec2 aPosition;
out vec2 vTextureCoord;

uniform vec4 uInputSize;
uniform vec4 uOutputFrame;
uniform vec4 uOutputTexture;

vec4 filterVertexPosition( void )
{
    vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;
    position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;
    position.y = position.y * (2.0 * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;
    return vec4(position, 0.0, 1.0);
}

vec2 filterTextureCoord( void )
{
    return aPosition * (uOutputFrame.zw * uInputSize.zw);
}

void main(void)
{
    gl_Position = filterVertexPosition();
    vTextureCoord = filterTextureCoord();
}
`;

const fragment = /* glsl */ `
precision highp float;
in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform vec4 uInputSize;

uniform float uLevels;      // quantization steps per channel
uniform float uDitherAmt;   // 0..1 strength of ordered dither
uniform float uPixelSize;   // size (in source px) of the dither cell grid

// 4x4 Bayer ordered-dither matrix, computed arithmetically (no array indexing
// so it compiles on every GLSL ES version Chromium/ANGLE exposes).
float bayer4(vec2 p) {
    vec2 c = floor(mod(p, 4.0));
    // Standard 4x4 Bayer values 0..15 via the classic bit-interleave formula.
    float x = c.x;
    float y = c.y;
    // index pattern:
    //  0  8  2 10
    // 12  4 14  6
    //  3 11  1  9
    // 15  7 13  5
    float v;
    // build each row explicitly using step/mix to avoid big arrays
    // row selection
    float r0 = mix(mix(0.0,8.0,step(0.5,x)), mix(2.0,10.0,step(2.5,x)), step(1.5,x));
    float r1 = mix(mix(12.0,4.0,step(0.5,x)), mix(14.0,6.0,step(2.5,x)), step(1.5,x));
    float r2 = mix(mix(3.0,11.0,step(0.5,x)), mix(1.0,9.0,step(2.5,x)), step(1.5,x));
    float r3 = mix(mix(15.0,7.0,step(0.5,x)), mix(13.0,5.0,step(2.5,x)), step(1.5,x));
    v = mix(mix(r0,r1,step(0.5,y)), mix(r2,r3,step(2.5,y)), step(1.5,y));
    return v / 16.0;
}

void main(void) {
    vec4 color = texture(uTexture, vTextureCoord);

    vec2 srcPx = vTextureCoord * uInputSize.xy;
    vec2 cell = floor(srcPx / max(uPixelSize, 1.0));
    float threshold = bayer4(cell) - 0.5; // -0.5..0.5

    float steps = max(uLevels - 1.0, 1.0);
    vec3 c = color.rgb + threshold * (uDitherAmt / steps);
    c = floor(c * steps + 0.5) / steps;

    finalColor = vec4(clamp(c, 0.0, 1.0), color.a);
}
`;

export class DitherFilter extends Filter {
  constructor(options?: { levels?: number; ditherAmt?: number; pixelSize?: number }) {
    const glProgram = GlProgram.from({ vertex, fragment, name: 'dither-filter' });
    super({
      glProgram,
      resources: {
        ditherUniforms: {
          uLevels: { value: options?.levels ?? 6, type: 'f32' },
          uDitherAmt: { value: options?.ditherAmt ?? 1.0, type: 'f32' },
          uPixelSize: { value: options?.pixelSize ?? 1.0, type: 'f32' },
        },
      },
    });
  }
}
