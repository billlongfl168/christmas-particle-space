import * as T from './model/three.module.js';

// Deep sky is baked at 2880 x 1800 with extra precision in the shadows. Keep the
// sky's proportions when the viewport changes, including on phones.
export const cosmosGLSL = `
uniform sampler2D skyMap;
vec3 cosmos(vec2 uv, vec2 texel) {
  float aspect = texel.y / texel.x;
  vec2 crop = min(vec2(1.), vec2(aspect / 1.6, 1.6 / aspect));
  vec3 encoded = texture2D(skyMap, .5 + (uv - .5) * crop).rgb;
  encoded /= (6. - 5. * encoded);
  return 2. * encoded * encoded;
}`;

export function createCosmos() {
  // An opaque night-blue pixel stays in place when offline or if decoding fails.
  const fallback = new T.DataTexture(new Uint8Array([66,80,98,255]), 1, 1);
  fallback.needsUpdate = true;
  const uniform = {value: fallback};
  new T.TextureLoader().load(new URL('./deep-sky.webp', import.meta.url).href, texture => {
    texture.colorSpace = T.NoColorSpace;
    texture.flipY = true;
    uniform.value = texture;
    fallback.dispose();
  });
  return {uniform};
}
