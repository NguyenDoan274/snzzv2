import type { ParticleTarget } from "../ParticleText/TextTargetGenerator";

export type MorphParticle = ParticleTarget & {
  vx: number; vy: number; vz: number; target?: ParticleTarget; morph?: number; life: number; maxLife: number;
};

export class ParticleMorphSystem {
  static attract(particle: MorphParticle, delta: number) {
    if (!particle.target) return false;
    const dx = particle.target.x - particle.x;
    const dy = particle.target.y - particle.y;
    const dz = particle.target.z - particle.z;
    const distanceSquared = dx * dx + dy * dy + dz * dz;
    if (distanceSquared < 0.0009) {
      particle.x = particle.target.x;
      particle.y = particle.target.y;
      particle.z = particle.target.z;
    } else {
      const strength = 1 - Math.exp(-(particle.morph ?? 6.5) * delta);
      particle.x += dx * strength;
      particle.y += dy * strength;
      particle.z += dz * strength;
    }
    particle.vx = 0;
    particle.vy = 0;
    particle.vz = 0;
    return true;
  }
}
