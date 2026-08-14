export type ParticleTarget = { x: number; y: number; z: number };

function shuffleInPlace<T>(items: T[]): T[] {
  for (let index = items.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [items[index], items[randomIndex]] = [items[randomIndex], items[index]];
  }
  return items;
}

export function generateTextTargets(text: string, width = 15, y = 0, maxPoints = 1500): ParticleTarget[] {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return [];
  const fontSize = text.length > 16 ? 86 : 122;
  context.font = `700 ${fontSize}px Georgia, serif`;
  const metrics = context.measureText(text);
  canvas.width = Math.ceil(metrics.width + 70);
  canvas.height = fontSize * 1.55;
  context.font = `700 ${fontSize}px Georgia, serif`;
  context.fillStyle = "#fff";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text, canvas.width / 2, canvas.height / 2);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
  const candidates: ParticleTarget[] = [];
  const step = Math.max(2, Math.round(Math.sqrt((canvas.width * canvas.height) / Math.max(1, maxPoints * 2.2))));
  const scale = width / canvas.width;
  for (let py = 0; py < canvas.height; py += step) {
    for (let px = 0; px < canvas.width; px += step) {
      if (pixels[(py * canvas.width + px) * 4 + 3] > 100) {
        candidates.push({ x: (px - canvas.width / 2) * scale, y: y + (canvas.height / 2 - py) * scale, z: (Math.random() - 0.5) * 0.18 });
      }
    }
  }
  return shuffleInPlace(candidates).slice(0, maxPoints);
}
