/**
 * Maps individual product slugs to their dedicated GLB 3D model files.
 * Each product receives its own distinct 3D asset — never shared across products.
 * Products without an entry continue displaying standard product photography.
 */
export const PRODUCT_MODEL_MAP: Record<string, string> = {
  "nexora-phone-1-titanium-flagship": "/models/nexora-phone-1-titanium-flagship.glb",
  "lumina-fold-ultra-dual-screen": "/models/lumina-fold-ultra-dual-screen.glb",
  "nexora-airpulse-pro-earbuds": "/models/nexora-airpulse-pro-earbuds.glb",
  "nexora-studio-pro-headphones": "/models/nexora-studio-pro-headphones.glb",
  "orbit-smart-ambient-speaker": "/models/orbit-smart-ambient-speaker.glb",
  "magpower-carbon-wireless-power-bank": "/models/magpower-carbon-wireless-power-bank.glb",
  "aeris-sculptural-lounge-chair": "/models/aeris-sculptural-lounge-chair.glb",
  "apex-motorized-ergonomic-standing-desk": "/models/apex-motorized-ergonomic-standing-desk.glb",
  "vanguard-titanium-chronograph": "/models/vanguard-titanium-chronograph.glb",
  "kinesis-75-mechanical-keyboard": "/models/kinesis-75-mechanical-keyboard.glb",
  "hinoki-vetiver-eau-de-parfum": "/models/hinoki-vetiver-eau-de-parfum.glb",
  "aero-titanium-insulated-hydration-flask": "/models/aero-titanium-insulated-hydration-flask.glb",
};

export function getProductModelUrl(slug: string, explicitUrl?: string): string | undefined {
  if (explicitUrl) return explicitUrl;
  return PRODUCT_MODEL_MAP[slug];
}
