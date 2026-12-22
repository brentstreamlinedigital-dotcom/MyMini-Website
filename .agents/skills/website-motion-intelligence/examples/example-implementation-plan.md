# Example Implementation Plan (Existing React Project)

1. Inspect `package.json` (`motion` ^12.23.24 already installed — 0 new dependencies).
2. Create `src/lib/motionTokens.ts` with `MOTION_DURATION`, `MOTION_EASE`, `MOTION_STAGGER`, `MOTION_VIEWPORT`.
3. Create `src/components/typography/MotionPrimitives.tsx` (`MaskedTextReveal`, `StaggeredText`, `RollingText`, `HighlightText`, `ScrollTextReveal`).
4. Preserve existing `TypewriterWord` in hero; enhance `Made With Heart`, `ComparisonSlider`, and `Footer`.
5. Run `tsc --noEmit` and `vite build`, and verify `prefers-reduced-motion`.
