// A stable backing store during gestures, capped for high-density large screens.
export function pixelRatio(width, height) {
  return Math.min(3, Math.max(devicePixelRatio || 1, 1.25), Math.sqrt(6300000 / (width * height)));
}
