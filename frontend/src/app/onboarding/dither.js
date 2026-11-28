export const DITHER_CONFIG = {
  BLOCK_SIZE: 2, // 2px por bloque
  LEVELS: 4, // 4 niveles de cuantización por canal
  BRIGHTNESS: 1.03, // 103% de brillo
  CONTRAST: 1.0, // 1 (sin cambio)
  FLICKER_FRACTION: 0.25, // 25% de bloques animados
  SPEED: 2.4, // Velocidad base de oscilación
  OSC_AMP: 0.45, // Amplitud de oscilación del umbral
  TARGET_FPS: 60, // Tasa de refresco objetivo
  BACKGROUND_COLOR: "#0b0b0c",
  IMAGE_SRC: "/background/ditther-background.png",
};

// Matriz Bayer 4×4 normalizada [0..15] / 16
export const BAYER_4X4 = [
  [0 / 16, 8 / 16, 2 / 16, 10 / 16],
  [12 / 16, 4 / 16, 14 / 16, 6 / 16],
  [3 / 16, 11 / 16, 1 / 16, 9 / 16],
  [15 / 16, 7 / 16, 13 / 16, 5 / 16],
];

/**
 * Cuantiza un valor de color normalizado [0..1] aplicando desplazamiento por umbral Bayer.
 */
export function quantizeColor(val, threshold, quantSteps = 3) {
  const spread = 1.0 / quantSteps;
  const dithered = val + (threshold - 0.5) * spread;
  const clamped = dithered < 0 ? 0 : dithered > 1 ? 1 : dithered;
  const level = Math.round(clamped * quantSteps);
  return Math.round((level / quantSteps) * 255);
}

/**
 * Ajusta brillo y contraste de un canal de color normalizado [0..1].
 */
export function adjustBrightnessContrast(val, brightness = 1.03, contrast = 1.0) {
  return Math.min(1.0, Math.max(0.0, (val * brightness - 0.5) * contrast + 0.5));
}
