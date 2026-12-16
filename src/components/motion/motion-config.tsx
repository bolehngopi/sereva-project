"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * Apple HIG fluid spring & sheet easing tokens shared across the workspace.
 */
export const APPLE_SPRING = {
  type: "spring" as const,
  stiffness: 400,
  damping: 34,
  mass: 0.85,
};

export const APPLE_EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.24, ease: APPLE_EASE }}
    >
      {children}
    </MotionConfig>
  );
}
