import { FireworkSystem } from "../Fireworks/FireworkSystem";
import { generateCakeLayer, generateCandles, generateFlames } from "./CakeTargetGenerator";

export class FireworkCakeSystem {
  constructor(private fireworks: FireworkSystem, private density: number) {}
  drawLayer(layer: 1 | 2 | 3) {
    const colors = {
      1: ["#bde0fe", "#cdb4db", "#ffffff"],
      2: ["#a8e6cf", "#ffd166", "#fff4d6"],
      3: ["#ff8fab", "#ffc2d6", "#fff4d6"],
    }[layer];
    this.fireworks.explode((Math.random() - .5) * 2, -2 + layer * 1.25, 0, "ring", layer - 1, .45);
    this.fireworks.morph(generateCakeLayer(layer, this.density * 1.35), colors, 24, true, "cake");
  }
  drawCandles() { this.fireworks.morph(generateCandles(this.density * 1.3), ["#4cc9f0", "#ff8fab", "#ffd166", "#ffffff"], 22, true, "cake"); }
  lightFlames() { this.fireworks.morph(generateFlames(), ["#ffffff", "#ffd166", "#ff8c42"], 21, true, "cake"); }
}
