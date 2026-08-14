"use client";
import { useState } from "react";
export type PerformanceTier = "low" | "medium" | "high";
export function usePerformanceTier() {
  const [tier] = useState<PerformanceTier>(() => {
    if (typeof navigator === "undefined") return "medium";
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
    const cores = navigator.hardwareConcurrency ?? 4;
    const mobile = matchMedia("(pointer: coarse)").matches;
    return memory >= 8 && cores >= 8 && !mobile ? "high" : memory <= 3 || cores <= 4 ? "low" : "medium";
  });
  return tier;
}
