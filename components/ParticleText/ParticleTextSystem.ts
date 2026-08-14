import { FireworkSystem } from "../Fireworks/FireworkSystem";
import { generateTextTargets } from "./TextTargetGenerator";

export class ParticleTextSystem {
  constructor(private fireworks: FireworkSystem, private density: number) {}
  show(text: string, colors: string[], y = 0, life = 6, width = 15) {
    this.fireworks.morph(generateTextTargets(text, width, y, Math.round(2100 * this.density)), colors, life, true, "text");
  }
  clear() { this.fireworks.dissolveTargets("text"); }
}
