import * as THREE from "three";
import { ParticleMorphSystem } from "../ParticleMorph/ParticleMorphSystem";
import type { ParticleTarget } from "../ParticleText/TextTargetGenerator";
import type { PerformanceTier } from "@/src/hooks/usePerformanceTier";

type FireworkType = "sphere" | "ring" | "willow" | "chrysanthemum" | "palm" | "heart" | "double";
type Spark = {
  x: number; y: number; z: number; vx: number; vy: number; vz: number;
  life: number; maxLife: number; color: THREE.Color; size: number; gravity: number;
  drag: number; glitter: boolean; target?: ParticleTarget; morph?: number; stable?: boolean; targetGroup?: string;
};
type Rocket = { x: number; y: number; z: number; vx: number; vy: number; targetY: number; color: THREE.Color; type: FireworkType };

const PALETTES = [
  ["#ffd166", "#fff4d6", "#ffb703"], ["#ff4d8d", "#ffc2d6", "#fff0f5"],
  ["#9d4edd", "#e0aaff", "#f5e6ff"], ["#4cc9f0", "#bde0fe", "#ffffff"],
  ["#ff5d5d", "#ffd6a5", "#fff4d6"],
];

export class FireworkSystem {
  private sparks: Spark[] = [];
  private rockets: Rocket[] = [];
  private geometry: THREE.BufferGeometry;
  private material: THREE.ShaderMaterial;
  private points: THREE.Points;
  private positions: Float32Array;
  private colors: Float32Array;
  private alphas: Float32Array;
  private sizes: Float32Array;
  private max: number;
  private countScale: number;

  constructor(scene: THREE.Scene, tier: PerformanceTier) {
    this.max = tier === "high" ? 14000 : tier === "medium" ? 9500 : 5600;
    this.countScale = tier === "high" ? 1 : tier === "medium" ? 0.72 : 0.48;
    this.positions = new Float32Array(this.max * 3);
    this.colors = new Float32Array(this.max * 3);
    this.alphas = new Float32Array(this.max);
    this.sizes = new Float32Array(this.max);
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute("position", new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute("aColor", new THREE.BufferAttribute(this.colors, 3));
    this.geometry.setAttribute("aAlpha", new THREE.BufferAttribute(this.alphas, 1));
    this.geometry.setAttribute("aSize", new THREE.BufferAttribute(this.sizes, 1));
    this.material = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec3 aColor; attribute float aAlpha; attribute float aSize; varying vec3 vColor; varying float vAlpha; void main(){ vColor=aColor; vAlpha=aAlpha; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=clamp(aSize*(64.0/-mv.z),1.4,9.0); gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `varying vec3 vColor; varying float vAlpha; void main(){ float d=length(gl_PointCoord-0.5); if(d>0.5) discard; float core=1.0-smoothstep(0.10,0.22,d); float halo=(1.0-smoothstep(0.22,0.5,d))*0.20; gl_FragColor=vec4(vColor*(1.35+core*2.15),vAlpha*(core+halo)); }`,
    });
    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    scene.add(this.points);
  }

  launch(x = (Math.random() - 0.5) * 15, targetY = 2 + Math.random() * 6, type?: FireworkType, paletteIndex?: number) {
    const palette = PALETTES[paletteIndex ?? Math.floor(Math.random() * PALETTES.length)];
    this.rockets.push({ x, y: -9, z: (Math.random() - 0.5) * 1.5, vx: (Math.random() - 0.5) * 0.18, vy: 9.8 + Math.random() * 1.8, targetY, color: new THREE.Color(palette[0]), type: type ?? this.randomType() });
  }

  explode(x: number, y: number, z = 0, type: FireworkType = "sphere", paletteIndex?: number, scale = 1) {
    const palette = PALETTES[paletteIndex ?? Math.floor(Math.random() * PALETTES.length)];
    const count = Math.round((type === "palm" ? 90 : type === "ring" ? 140 : 250) * this.countScale * scale);
    for (let i = 0; i < count; i++) {
      let angle = Math.random() * Math.PI * 2;
      let speed = (2.2 + Math.random() * 4.2) * scale;
      let vx: number, vy: number, vz: number;
      if (type === "ring") {
        vx = Math.cos(angle) * speed; vy = Math.sin(angle) * speed; vz = (Math.random() - 0.5) * 0.25;
      } else if (type === "heart") {
        const t = angle; const hx = 16 * Math.pow(Math.sin(t), 3); const hy = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
        vx = hx * 0.28 * scale; vy = hy * 0.28 * scale; vz = (Math.random() - 0.5) * 0.18;
      } else if (type === "palm") {
        angle = Math.PI * (0.12 + Math.random() * 0.76); speed *= 1.25; vx = Math.cos(angle) * speed; vy = Math.sin(angle) * speed; vz = (Math.random() - 0.5) * 1.2;
      } else {
        const phi = Math.acos(2 * Math.random() - 1); vx = Math.sin(phi) * Math.cos(angle) * speed; vy = Math.cos(phi) * speed; vz = Math.sin(phi) * Math.sin(angle) * speed * 0.55;
      }
      const long = type === "willow" || type === "chrysanthemum";
      const life = long ? 3.6 + Math.random() : 1.8 + Math.random() * 1.5;
      this.add({ x, y, z, vx, vy, vz, life, maxLife: life, color: new THREE.Color(palette[i % palette.length]), size: 1.6 + Math.random() * 1.9, gravity: long ? -1.2 : -1.8, drag: long ? 0.985 : 0.975, glitter: i % 5 === 0 });
    }
    for (let i = 0; i < Math.round(40 * this.countScale); i++) this.add({ x, y, z, vx: (Math.random()-.5)*2, vy: (Math.random()-.5)*2, vz: (Math.random()-.5), life: .45+Math.random()*.4, maxLife: .8, color: new THREE.Color("#ffffff"), size: 1.2, gravity: -.8, drag: .96, glitter: true });
    if (type === "double") setTimeout(() => this.explode(x, y, z, "ring", (paletteIndex ?? 0) + 1, 0.65), 380);
  }

  morph(targets: ParticleTarget[], colors = ["#ffd166", "#fff4d6"], life = 6, stable = true, targetGroup = "text") {
    targets.slice(0, Math.floor(this.max * 0.25)).forEach((target, index) => {
      const angle = Math.random() * Math.PI * 2;
      const radius = 7 + Math.random() * 9;
      this.add({ x: target.x + Math.cos(angle) * radius, y: target.y + Math.sin(angle) * radius, z: (Math.random()-.5)*3, vx: 0, vy: 0, vz: 0, life, maxLife: life, color: new THREE.Color(colors[index % colors.length]), size: 2.25 + Math.random() * 1.25, gravity: 0, drag: .9, glitter: index % 8 === 0, target, morph: 5.2, stable, targetGroup });
    });
  }

  dissolveTargets(targetGroup = "text") {
    for (const spark of this.sparks) if (spark.target && spark.targetGroup === targetGroup) { spark.target = undefined; spark.stable = false; spark.gravity = -.45; spark.vx += (Math.random()-.5)*2.2; spark.vy += (Math.random()-.5)*2; spark.life = 1.7; spark.maxLife = 1.7; }
  }

  update(delta: number) {
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const rocket = this.rockets[i];
      rocket.x += rocket.vx * delta; rocket.y += rocket.vy * delta; rocket.vy -= 2.6 * delta;
      for (let t = 0; t < 3; t++) this.add({ x: rocket.x+(Math.random()-.5)*.05, y: rocket.y-t*.08, z: rocket.z, vx: (Math.random()-.5)*.25, vy: -.8-Math.random(), vz: 0, life: .28+t*.08, maxLife: .5, color: rocket.color.clone(), size: 1.25, gravity: -.6, drag: .96, glitter: false });
      if (rocket.y >= rocket.targetY || rocket.vy < 1.5) { this.explode(rocket.x, rocket.y, rocket.z, rocket.type); this.rockets.splice(i, 1); }
    }
    let renderCount = 0;
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      if (!p.stable) p.life -= delta;
      if (p.life <= 0) { this.sparks.splice(i, 1); continue; }
      const morphing = ParticleMorphSystem.attract(p, delta);
      if (!morphing) { p.vy += p.gravity * delta; p.vx *= Math.pow(p.drag, delta * 60); p.vy *= Math.pow(p.drag, delta * 60); p.vz *= Math.pow(p.drag, delta * 60); }
      p.x += p.vx * delta; p.y += p.vy * delta; p.z += p.vz * delta;
      if (renderCount < this.max) {
        const j = renderCount * 3; const alpha = Math.min(1, p.life / Math.min(.65, p.maxLife));
        this.positions[j]=p.x; this.positions[j+1]=p.y; this.positions[j+2]=p.z;
        this.colors[j]=p.color.r; this.colors[j+1]=p.color.g; this.colors[j+2]=p.color.b;
        this.alphas[renderCount]=alpha * (p.glitter ? .55 + Math.random()*.45 : 1); this.sizes[renderCount]=p.size;
        renderCount++;
      }
    }
    this.geometry.setDrawRange(0, renderCount);
    for (const key of ["position","aColor","aAlpha","aSize"]) (this.geometry.getAttribute(key) as THREE.BufferAttribute).needsUpdate = true;
  }

  private add(spark: Spark) { if (this.sparks.length < this.max) this.sparks.push(spark); }
  private randomType(): FireworkType { const types: FireworkType[] = ["sphere","ring","willow","chrysanthemum","palm","heart","double"]; return types[Math.floor(Math.random()*types.length)]; }
  dispose(scene: THREE.Scene) { scene.remove(this.points); this.geometry.dispose(); this.material.dispose(); this.sparks.length = 0; this.rockets.length = 0; }
}
