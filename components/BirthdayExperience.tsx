"use client";
import { AnimatePresence, motion } from "framer-motion";
import { lazy, Suspense, useEffect, useState } from "react";
import { birthdayConfig } from "@/src/config/birthday";
import { PasswordGate } from "./PasswordGate/PasswordGate";
import { BirthdayLetter } from "./BirthdayLetter/BirthdayLetter";
const FireworksScene = lazy(() => import("./Fireworks/FireworksScene").then((module) => ({ default: module.FireworksScene })));

type Scene = "locked" | "letter" | "transition" | "fireworks";
export function BirthdayExperience() {
  const [scene, setScene] = useState<Scene>("locked");
  useEffect(() => { if (scene === "letter") void import("./Fireworks/FireworksScene"); }, [scene]);
  const beginShow = () => {
    setScene("transition");
    window.setTimeout(() => setScene("fireworks"), 2500);
  };
  return (
    <main className={`experience scene-${scene}`}>
      <div className="ambient-noise" aria-hidden="true" />
      <AnimatePresence mode="wait">
        {scene === "locked" && <PasswordGate key="locked" config={birthdayConfig} onUnlock={() => setScene("letter")} />}
        {scene === "letter" && <BirthdayLetter key="letter" config={birthdayConfig} onContinue={beginShow} />}
        {scene === "transition" && (
          <motion.section key="transition" className="black-transition" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.25 }}>
            <motion.span initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0, 1, 0.45], opacity: [0, 1, 0] }} transition={{ delay: 1.45, duration: 0.9 }} />
          </motion.section>
        )}
        {scene === "fireworks" && <Suspense fallback={<section className="black-transition" aria-label="Preparing a little magic..." />}><FireworksScene key="fireworks" config={birthdayConfig} /></Suspense>}
      </AnimatePresence>
    </main>
  );
}
