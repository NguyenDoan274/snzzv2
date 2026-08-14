import type { ParticleTarget } from "../ParticleText/TextTargetGenerator";

const CAKE_Y_OFFSET = -0.65;
const lowerCake = (points: ParticleTarget[]) => points.map((point) => ({ ...point, y: point.y + CAKE_Y_OFFSET }));

function line(points: ParticleTarget[], x1: number, y1: number, x2: number, y2: number, count: number, z = 0) {
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    points.push({ x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t, z: z + (Math.random() - 0.5) * 0.12 });
  }
}

function arc(points: ParticleTarget[], cx: number, cy: number, radius: number, start: number, end: number, count: number) {
  for (let i = 0; i <= count; i++) {
    const angle = start + (end - start) * (i / count);
    points.push({ x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius, z: (Math.random() - 0.5) * 0.08 });
  }
}

function circle(points: ParticleTarget[], cx: number, cy: number, radius: number, count: number) {
  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2;
    points.push({ x: cx + Math.cos(t) * radius, y: cy + Math.sin(t) * radius, z: 0.12 });
  }
}

function roundedTier(points: ParticleTarget[], halfWidth: number, top: number, bottom: number, density: number) {
  const radius = 0.28;
  const horizontal = Math.round(110 * density);
  const vertical = Math.round(38 * density);
  line(points, -halfWidth + radius, top, halfWidth - radius, top, horizontal);
  line(points, -halfWidth + radius, bottom, halfWidth - radius, bottom, horizontal);
  line(points, -halfWidth, top - radius, -halfWidth, bottom + radius, vertical);
  line(points, halfWidth, top - radius, halfWidth, bottom + radius, vertical);
  const cornerPoints = Math.max(7, Math.round(12 * density));
  arc(points, -halfWidth + radius, top - radius, radius, Math.PI / 2, Math.PI, cornerPoints);
  arc(points, halfWidth - radius, top - radius, radius, 0, Math.PI / 2, cornerPoints);
  arc(points, -halfWidth + radius, bottom + radius, radius, Math.PI, Math.PI * 1.5, cornerPoints);
  arc(points, halfWidth - radius, bottom + radius, radius, Math.PI * 1.5, Math.PI * 2, cornerPoints);
}

function icingWave(points: ParticleTarget[], halfWidth: number, y: number, density: number) {
  const count = Math.round(130 * density);
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const x = -halfWidth + 0.18 + t * (halfWidth * 2 - 0.36);
    points.push({ x, y: y - Math.sin(t * Math.PI * 8) * 0.22, z: 0.16 });
  }
}

export function generateCakeLayer(layer: 1 | 2 | 3, density = 1): ParticleTarget[] {
  const specs = {
    1: { x: 5.65, top: -1.55, bottom: -3.55 },
    2: { x: 4.45, top: 0.15, bottom: -1.55 },
    3: { x: 3.2, top: 1.7, bottom: 0.15 },
  }[layer];
  const points: ParticleTarget[] = [];
  roundedTier(points, specs.x, specs.top, specs.bottom, density);
  icingWave(points, specs.x, specs.top - 0.38, density);
  for (const x of [-specs.x * 0.56, 0, specs.x * 0.56]) {
    circle(points, x, (specs.top + specs.bottom) / 2 - 0.06, 0.17, Math.max(9, Math.round(16 * density)));
  }
  const shimmerCount = Math.round(70 * density);
  for (let i = 0; i < shimmerCount; i++) {
    points.push({ x: (Math.random() * 2 - 1) * (specs.x - 0.35), y: specs.bottom + 0.28 + Math.random() * (specs.top - specs.bottom - 0.65), z: -0.04 + Math.random() * 0.08 });
  }
  return lowerCake(points);
}

export function generateCandles(density = 1): ParticleTarget[] {
  const points: ParticleTarget[] = [];
  const count = Math.round(30 * density);
  for (const x of [-1.2, 0, 1.2]) {
    line(points, x - 0.12, 1.78, x - 0.12, 3.15, count);
    line(points, x + 0.12, 1.78, x + 0.12, 3.15, count);
    line(points, x - 0.12, 1.78, x + 0.12, 1.78, 7);
    line(points, x - 0.12, 3.15, x + 0.12, 3.15, 7);
    for (let band = 0; band < 4; band++) line(points, x - 0.11, 1.98 + band * 0.29, x + 0.11, 2.12 + band * 0.29, 5);
  }
  return lowerCake(points);
}

export function generateFlames(): ParticleTarget[] {
  const points: ParticleTarget[] = [];
  for (const x of [-1.2, 0, 1.2]) {
    for (let i = 0; i < 38; i++) {
      const t = (i / 38) * Math.PI * 2;
      points.push({ x: x + Math.sin(t) * 0.17 * Math.sin(t / 2), y: 3.48 + Math.cos(t) * 0.34, z: 0.1 });
    }
  }
  return lowerCake(points);
}
