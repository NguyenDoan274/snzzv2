"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import * as THREE from "three";
import type { BirthdayConfig } from "@/src/config/birthday";
import { useAudioController } from "@/src/hooks/useAudioController";
import { usePerformanceTier } from "@/src/hooks/usePerformanceTier";
import { FireworkSystem } from "./FireworkSystem";
import { ParticleTextSystem } from "../ParticleText/ParticleTextSystem";
import { FireworkCakeSystem } from "../FireworkCake/FireworkCakeSystem";

const event = (elapsed: number, at: number, fired: Set<number>, action: () => void) => {
  if (elapsed >= at && !fired.has(at)) { fired.add(at); action(); }
};

export function FireworksScene({ config }: { config: BirthdayConfig }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [elapsed, setElapsed] = useState(0);
  const [easter, setEaster] = useState(false);
  const tier = usePerformanceTier();
  const { play, toggleMute, muted } = useAudioController(config.fireworksAudio);
  const cakeTaps = useRef(0);

  useEffect(() => { void play(0.7, 2600); }, [play]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#010104");
    const getCameraDistance = () => {
      const aspect = innerWidth / innerHeight;
      if (aspect < 0.62) return 37;
      if (aspect < 0.85) return 33;
      if (aspect < 1.1) return 28;
      return 22;
    };
    const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 100);
    let baseCameraZ = getCameraDistance();
    let cameraSettled = false;
    camera.position.set(0, 0, baseCameraZ);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, tier === "high" ? 2.25 : 2));
    renderer.setSize(innerWidth, innerHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const starGeo = new THREE.BufferGeometry();
    const starCount = reduced ? 35 : 80;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) { starPositions[i*3]=(Math.random()-.5)*40; starPositions[i*3+1]=(Math.random()-.5)*22; starPositions[i*3+2]=-5-Math.random()*9; }
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0x8d93aa, size: .035, transparent: true, opacity: .55, sizeAttenuation: true });
    const stars = new THREE.Points(starGeo, starMat); scene.add(stars);

    const fireworks = new FireworkSystem(scene, reduced ? "low" : tier);
    const density = reduced ? .42 : tier === "high" ? 1 : tier === "medium" ? .76 : .52;
    const text = new ParticleTextSystem(fireworks, density);
    const cake = new FireworkCakeSystem(fireworks, density);
    const fired = new Set<number>();
    const started = performance.now();
    let previousFrame = started;
    let frame = 0;
    let nextAutoLaunch = 1.5;
    let lastClick = 0;
    let lastElapsedTick = -1;

    const onResize = () => {
      baseCameraZ = getCameraDistance();
      camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
      camera.position.z = baseCameraZ + (cameraSettled ? 2.5 : 0);
      renderer.setPixelRatio(Math.min(devicePixelRatio, tier === "high" ? 2.25 : 2)); renderer.setSize(innerWidth, innerHeight, false);
    };
    const onPointer = (pointer: PointerEvent) => {
      const now = performance.now(); if (now - lastClick < 280) return; lastClick = now;
      const nx = (pointer.clientX / innerWidth) * 2 - 1; const ny = -(pointer.clientY / innerHeight) * 2 + 1;
      const point = new THREE.Vector3(nx, ny, .1).unproject(camera); const direction = point.sub(camera.position).normalize();
      const distance = -camera.position.z / direction.z; const world = camera.position.clone().add(direction.multiplyScalar(distance));
      fireworks.launch(THREE.MathUtils.clamp(world.x, -10, 10), THREE.MathUtils.clamp(world.y, -3, 7));
      const seconds = (now - started) / 1000;
      if (seconds > 43 && Math.abs(world.x) < 6 && world.y > -4 && world.y < 4) {
        cakeTaps.current += 1;
        if (cakeTaps.current >= 3) { setEaster(true); cakeTaps.current = 0; for (let i=0;i<5;i++) setTimeout(() => fireworks.explode((Math.random()-.5)*7, (Math.random()-.5)*4, 0, "heart", 1, .38), i*160); }
      }
    };
    addEventListener("resize", onResize); renderer.domElement.addEventListener("pointerdown", onPointer);

    const animate = () => {
      frame = requestAnimationFrame(animate);
      const now = performance.now();
      const delta = Math.min(.034, Math.max(.001, (now - previousFrame) / 1000));
      previousFrame = now;
      const t = (now - started) / 1000;
      const elapsedTick = Math.floor(t * 2);
      if (elapsedTick !== lastElapsedTick) { lastElapsedTick = elapsedTick; setElapsed(t); }
      if (t >= nextAutoLaunch) {
        const textIsVisible = t >= 8.5 && t < 35;
        const finale = t >= 49.5;
        const rocketCount = reduced ? 1 : finale ? 3 : t >= 35 ? 2 : 1;
        for (let index = 0; index < rocketCount; index++) {
          const side = index % 2 === 0 ? -1 : 1;
          const x = textIsVisible
            ? side * (6.7 + Math.random() * 2.2)
            : (Math.random() - 0.5) * 16;
          fireworks.launch(x, 3.2 + Math.random() * 4.2);
        }
        nextAutoLaunch = t + (reduced ? 2.8 : textIsVisible ? 2.2 : finale ? 0.8 : 1.25);
      }
      event(t, 0.7, fired, () => fireworks.launch(0, 4.7, "sphere", 0));
      event(t, 3.8, fired, () => fireworks.launch(-4.5, 5.6, "willow", 0));
      event(t, 6.4, fired, () => { fireworks.launch(-3.5, 4.8, "sphere", 1); fireworks.launch(3.5, 5.5, "ring", 3); });
      event(t, 9.0, fired, () => text.show("Chúc mừng sinh nhật", ["#ffd166", "#fff4d6", "#ffffff"], .5, 12, 17));
      event(t, 21.5, fired, () => { text.clear(); fireworks.explode(0, 1, 0, "sphere", 0, .55); });
      event(t, 22.0, fired, () => text.show(config.name, ["#ff8fab", "#fff4d6", "#e0aaff"], .3, 16, 13));
      event(t, 34.5, fired, () => { fireworks.explode(0, .5, 0, "ring", 1, .55); text.clear(); });
      event(t, 36.5, fired, () => cake.drawLayer(1));
      event(t, 39.0, fired, () => cake.drawLayer(2));
      event(t, 41.5, fired, () => cake.drawLayer(3));
      event(t, 43.5, fired, () => cake.drawCandles());
      event(t, 45.2, fired, () => cake.lightFlames());
      event(t, 50.0, fired, () => { for(let i=0;i<5;i++) setTimeout(() => fireworks.launch(-8+i*4, 3.5+Math.random()*4, i%2?"double":"chrysanthemum", i%4), i*180); });
      event(t, 54.0, fired, () => text.show("Happy Birthday", ["#ffd166", "#ff8fab", "#ffffff"], 6.7, 30, 15));
      event(t, 57.0, fired, () => text.show(`${config.name} ♡`, ["#ff8fab", "#fff4d6", "#ffffff"], 4.7, 30, 12));
      if (!reduced && t > 45 && t < 51) {
        cameraSettled = true;
        camera.position.z = THREE.MathUtils.lerp(camera.position.z, baseCameraZ + 2.5, delta * .35);
      }
      fireworks.update(delta); stars.rotation.z += delta * .0025; renderer.render(scene, camera);
    };
    animate();
    return () => {
      cancelAnimationFrame(frame); removeEventListener("resize", onResize); renderer.domElement.removeEventListener("pointerdown", onPointer);
      fireworks.dispose(scene); starGeo.dispose(); starMat.dispose(); renderer.dispose(); mount.removeChild(renderer.domElement);
    };
  // The show is intentionally constructed once per quality tier.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tier]);

  return (
    <motion.section className="fireworks-scene" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .45 }}>
      <div ref={mountRef} className="webgl-stage" aria-hidden="true" />
      <p className="sr-only" aria-live="polite">{elapsed > 57 ? `Happy Birthday, ${config.name}. ${config.finalMessage}` : "Màn trình diễn pháo hoa đang diễn ra."}</p>
      <div className={`show-caption ${elapsed > 58 ? "is-visible" : ""}`}><span>{config.finalMessage}</span></div>
      <div className="show-hint">Chạm vào bầu trời để thắp thêm một vì sao</div>
      <button className="audio-toggle" onClick={toggleMute} aria-label={muted ? "Bật âm thanh" : "Tắt âm thanh"} title={muted ? "Bật âm thanh" : "Tắt âm thanh"}><span>{muted ? "♩" : "♪"}</span><i /></button>
      {easter && <motion.div className="easter-toast" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} onAnimationComplete={() => setTimeout(() => setEaster(false), 3500)}>Một tuổi mới thật rực rỡ nhé ♡</motion.div>}
    </motion.section>
  );
}
