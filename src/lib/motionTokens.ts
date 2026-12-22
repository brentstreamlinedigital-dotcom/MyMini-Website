/**
 * Centralized motion tokens for MYMINI's editorial typography system.
 * All reusable typography primitives reference these shared timings, curves, and triggers.
 */
export const MOTION_DURATION = {
  fast: 0.2,
  standard: 0.45,
  editorial: 0.7,
} as const;

export const MOTION_EASE = {
  standard: [0.22, 1, 0.36, 1] as const,
  smooth: [0.16, 1, 0.3, 1] as const,
  interaction: [0.25, 0.1, 0.25, 1] as const,
};

export const MOTION_STAGGER = {
  word: 0.045,
  char: 0.022,
  supportingDelay: 0.14,
} as const;

export const MOTION_VIEWPORT = {
  once: true,
  amount: 0.2,
} as const;
