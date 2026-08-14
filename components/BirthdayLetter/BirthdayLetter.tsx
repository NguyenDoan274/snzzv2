"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { BirthdayConfig } from "@/src/config/birthday";
import { useAudioController } from "@/src/hooks/useAudioController";

export function BirthdayLetter({ config, onContinue }: { config: BirthdayConfig; onContinue: () => void }) {
  const [open, setOpen] = useState(false);
  const audio = useAudioController(config.letterAudios);
  const openLetter = () => { setOpen(true); void audio.play(0.58, 1600); };
  const continueShow = () => { audio.fadeOut(1100); window.setTimeout(onContinue, 450); };

  return (
    <motion.section className="letter-scene scene-shell" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.025 }} transition={{ duration: 1 }}>
      <div className="letter-sky" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ "--i": i, "--x": (i * 37) % 101, "--y": (i * 61) % 97 } as React.CSSProperties} />)}</div>
      <header className="birthday-heading">
        <motion.p initial={{ opacity: 0, filter: "blur(7px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ duration: 1.1 }}>Happy Birthday</motion.p>
        <motion.h1 initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.25, duration: 1.1 }}>{config.name} <span>♡</span></motion.h1>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>{config.birthday}</motion.div>
      </header>

      <motion.article className={`letter-card ${open ? "is-open" : ""}`} layout>
        <AnimatePresence mode="wait">
          {!open ? (
            <motion.div key="closed" className="letter-cover" exit={{ opacity: 0, y: -10 }}>
              <span className="fine-line" /><p className="eyebrow">For {config.name}</p>
              <h2>A little letter for your<br />{config.age}th birthday</h2><div className="heart-seal">♡</div>
              <button onClick={openLetter}>Mở bức thư <span>→</span></button>
            </motion.div>
          ) : (
            <motion.div key="open" className="letter-content" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="letter-scroll" role="region" aria-label="Nội dung bức thư, dùng con lăn chuột để đọc tiếp">
                {config.letter.map((paragraph, index) => (
                  <motion.p key={paragraph} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.32, duration: 0.6 }}>{paragraph}</motion.p>
                ))}
              </div>
              <div className="letter-actions">
                <button className="continue-button" onClick={continueShow}>Còn một điều nữa dành cho Đình <span>✦</span></button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.article>
    </motion.section>
  );
}
