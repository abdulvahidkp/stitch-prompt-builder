// Color math utilities and palette generation

const HARMONIES = [
  { name: "Complementary", fn: (h) => [wrap(h + 180), wrap(h + 210)] },
  { name: "Analogous", fn: (h) => [wrap(h + 30), wrap(h - 30)] },
  { name: "Triadic", fn: (h) => [wrap(h + 120), wrap(h + 240)] },
  { name: "Split Complementary", fn: (h) => [wrap(h + 150), wrap(h + 210)] },
  { name: "Tetradic", fn: (h) => [wrap(h + 90), wrap(h + 180)] },
];

function wrap(h) {
  return ((h % 360) + 360) % 360;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function hexToHsl(hex) {
  let r = parseInt(hex.slice(1, 3), 16) / 255;
  let g = parseInt(hex.slice(3, 5), 16) / 255;
  let b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

function generatePalette(primaryHex, bgMode, harmonyIndex) {
  const [h, s, l] = hexToHsl(primaryHex);
  const harmony = HARMONIES[harmonyIndex];
  const [h2, h3] = harmony.fn(h);

  const primary = primaryHex.toUpperCase();
  const secondary = hslToHex(h2, Math.min(s, 85), clamp(l, 35, 65));
  const accent = hslToHex(h3, Math.min(s, 80), clamp(l, 40, 60));

  const isLight = bgMode === "light";
  const bg = isLight ? "#FFFFFF" : hslToHex(h, Math.min(s, 10), 5);
  const surface = isLight ? hslToHex(h, Math.min(s, 8), 97) : hslToHex(h, Math.min(s, 10), 10);
  const textPrimary = isLight ? hslToHex(h, Math.min(s, 15), 10) : hslToHex(h, Math.min(s, 8), 96);

  return { name: harmony.name, primary, secondary, accent, bg, surface, textPrimary };
}
