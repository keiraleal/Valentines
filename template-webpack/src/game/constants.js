// =============================================
// PIXEL_SCALE — the uniform scale applied to
// every sprite so 1 art pixel = PIXEL_SCALE
// screen pixels. Keep this an INTEGER so pixels
// stay perfectly crisp with no sub-pixel blur.
//
// When you swap in your own pixel art, you can
// adjust this value (1, 2, 3…) to taste.
// =============================================
export const PIXEL_SCALE = 4;

// Player & valentine PNGs were drawn at 64×96 (already 4× the
// native 16×24). Divide PIXEL_SCALE by that built-in factor so
// they display at the correct size alongside other sprites.
export const CHAR_SCALE = PIXEL_SCALE / 4;
