"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export function useAudioController(src: string | readonly string[]) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const frameRef = useRef<number | null>(null);
  const mutedRef = useRef(false);
  const trackIndexRef = useRef(0);
  const playbackVolumeRef = useRef(0.62);
  const [muted, setMuted] = useState(false);
  const sourceKey = typeof src === "string" ? src : src.join("|");
  const sources = useMemo(() => sourceKey.split("|").filter(Boolean), [sourceKey]);

  useEffect(() => {
    if (!sources.length) return;
    trackIndexRef.current = 0;
    const audio = new Audio(sources[0]);
    audio.preload = "auto";
    audio.volume = 0;
    audioRef.current = audio;
    const fadeNearEnd = () => {
      const isLastTrack = trackIndexRef.current === sources.length - 1;
      if (isLastTrack && audio.duration && audio.duration - audio.currentTime < 3.5) {
        audio.volume = Math.max(0, audio.volume - 0.012);
      }
    };
    const playNextTrack = async () => {
      const nextIndex = trackIndexRef.current + 1;
      if (nextIndex >= sources.length) return;
      trackIndexRef.current = nextIndex;
      audio.src = sources[nextIndex];
      audio.volume = mutedRef.current ? 0 : playbackVolumeRef.current;
      audio.load();
      try { await audio.play(); } catch { /* Audio is optional. */ }
    };
    audio.addEventListener("timeupdate", fadeNearEnd);
    audio.addEventListener("ended", playNextTrack);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      audio.removeEventListener("timeupdate", fadeNearEnd);
      audio.removeEventListener("ended", playNextTrack);
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, [sources]);

  const fadeTo = useCallback((target: number, duration = 1800) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    const initial = audio.volume;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      audio.volume = Math.max(0, Math.min(1, initial + (target - initial) * (1 - Math.cos(Math.PI * t)) / 2));
      if (t < 1) frameRef.current = requestAnimationFrame(tick);
      else if (target === 0) audio.pause();
    };
    frameRef.current = requestAnimationFrame(tick);
  }, []);

  const play = useCallback(async (volume = 0.62, duration = 1800) => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      playbackVolumeRef.current = volume;
      audio.volume = 0;
      await audio.play();
      fadeTo(mutedRef.current ? 0 : volume, duration);
    } catch { /* Audio is optional. */ }
  }, [fadeTo]);

  const fadeOut = useCallback((duration = 1200) => fadeTo(0, duration), [fadeTo]);
  const toggleMute = useCallback(() => {
    setMuted((value) => {
      mutedRef.current = !value;
      if (audioRef.current) audioRef.current.muted = !value;
      return !value;
    });
  }, []);

  return { play, fadeOut, toggleMute, muted };
}
