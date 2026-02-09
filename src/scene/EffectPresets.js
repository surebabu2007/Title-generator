export const PRESETS = {
  magic: {
    label: 'Magic',
    icon: '#ffcc00',
    bg: 0x020206,
    material: {
      color: 0x000000, metalness: 0, roughness: 1,
      emissive: 0x000000, emissiveIntensity: 0,
      clearcoat: 0, transmission: 0, iridescence: 0, opacity: 0,
    },
    bloom: { strength: 2.2, threshold: 0.15 },
    lighting: {
      key: { color: 0x8888cc, intensity: 0.3 },
      fill: { color: 0x4444aa, intensity: 0.15 },
      rim: { color: 0x6666bb, intensity: 0.2 },
      ambient: { color: 0x111122, intensity: 0.08 },
      center: { color: 0x6644cc, intensity: 0.3 },
    },
    magicGround: {
      visible: true,
      color1: 0x99bbff, color2: 0xffbb33, color3: 0xffffff,
    },
  },
};

export const PRESET_ORDER = ['magic'];
export const DEFAULT_PRESET = 'magic';
