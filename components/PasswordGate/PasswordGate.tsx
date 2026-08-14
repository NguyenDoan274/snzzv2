"use client";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { BirthdayConfig } from "@/src/config/birthday";

const PIN_LENGTH = 8;

export function PasswordGate({ config, onUnlock }: { config: BirthdayConfig; onUnlock: () => void }) {
  const [digits, setDigits] = useState<string[]>(Array(PIN_LENGTH).fill(""));
  const [error, setError] = useState(false);
  const [opening, setOpening] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const value = digits.join("");

  const focusIndex = useCallback((i: number) => {
    const clamped = Math.max(0, Math.min(PIN_LENGTH - 1, i));
    inputRefs.current[clamped]?.focus();
  }, []);

  const updateDigit = useCallback((index: number, char: string) => {
    setDigits(prev => {
      const next = [...prev];
      next[index] = char;
      return next;
    });
  }, []);

  const handleChange = useCallback((index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, "");
    if (!cleaned) return;
    // Take only the last typed digit
    const char = cleaned.slice(-1);
    updateDigit(index, char);
    if (index < PIN_LENGTH - 1) {
      focusIndex(index + 1);
    }
  }, [focusIndex, updateDigit]);

  const handleKeyDown = useCallback((index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (digits[index]) {
        updateDigit(index, "");
      } else if (index > 0) {
        updateDigit(index - 1, "");
        focusIndex(index - 1);
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focusIndex(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focusIndex(index + 1);
    }
  }, [digits, focusIndex, updateDigit]);

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, PIN_LENGTH);
    if (!pasted) return;
    const next = Array(PIN_LENGTH).fill("");
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setDigits(next);
    focusIndex(Math.min(pasted.length, PIN_LENGTH - 1));
  }, [focusIndex]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (value !== config.password) {
      setError(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        setError(false);
        setDigits(Array(PIN_LENGTH).fill(""));
        focusIndex(0);
      }, 2600);
      return;
    }
    setOpening(true);
    window.setTimeout(onUnlock, 2300);
  };

  return (
    <motion.section className={`gate scene-shell ${opening ? "is-opening" : ""}`} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
      <div className="starfield" aria-hidden="true">{Array.from({ length: 42 }, (_, i) => <i key={i} style={{ "--i": i, "--x": (i * 37) % 101, "--y": (i * 61) % 97 } as React.CSSProperties} />)}</div>
      <motion.div className={`secret-card ${error ? "has-error" : ""}`} animate={error ? { x: [0, -7, 6, -4, 3, 0] } : {}} transition={{ duration: 0.42 }}>
        <div className="sigil" aria-hidden="true">✦</div>
        <AnimatePresence mode="wait">
          {!opening ? (
            <motion.div key="form" exit={{ opacity: 0, y: -12 }}>
              <p className="eyebrow">A little secret</p>
              <h1>Một món quà nhỏ<br />đang chờ bạn...</h1>
              <form onSubmit={submit}>
                <label className="sr-only">Mật khẩu 8 chữ số</label>
                <div className="pin-grid" onPaste={handlePaste}>
                  {digits.map((digit, i) => (
                    <motion.input
                      key={i}
                      ref={el => { inputRefs.current[i] = el; }}
                      className="pin-cell"
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={e => handleChange(i, e.target.value)}
                      onKeyDown={e => handleKeyDown(i, e)}
                      onFocus={e => e.target.select()}
                      aria-label={`Chữ số ${i + 1}`}
                      aria-invalid={error}
                      autoFocus={i === 0}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04, duration: 0.3 }}
                    />
                  ))}
                </div>
                <button type="submit" disabled={value.length !== PIN_LENGTH}>Mở món quà <span>✦</span></button>
              </form>
              <AnimatePresence>{error && <motion.p className="form-note error-note" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>Hmm... hình như chưa đúng rồi ✨</motion.p>}</AnimatePresence>
              {!error && <p className="form-note">Nhập ngày Sinh Nhật của bạn</p>}
            </motion.div>
          ) : (
            <motion.div key="welcome" className="welcome-copy" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6, duration: 0.9 }}>
              <p>Welcome,</p><h2>{config.name} ✨</h2>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.section>
  );
}
