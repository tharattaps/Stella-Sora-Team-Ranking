// The game calls its characters "Trekker". Thai text uses that word instead of ตัวละคร,
// with a space where it meets Thai letters. Used by extract.mjs and kept for one-off rewrites.
export const trekker = (s) =>
  s.replace(/([\u0E00-\u0E7F]?)ตัวละคร([\u0E00-\u0E7F]?)/g, (_, a, b) => (a ? a + " " : "") + "Trekker" + (b ? " " + b : ""));
