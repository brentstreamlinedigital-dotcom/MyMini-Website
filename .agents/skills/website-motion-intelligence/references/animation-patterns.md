# Animation Patterns & Baseline Tokens

## Baseline Motion Tokens
- **Durations:** Fast `200ms` (`0.2s`), Standard `450ms` (`0.45s`), Editorial `700ms` (`0.7s`)
- **Staggers:** Word `35–60ms` (`0.045s`), Character `15–30ms` (`0.022s`), Supporting delay `100–180ms` (`0.14s`)
- **Easing:**
  - Standard: `cubic-bezier(0.22, 1, 0.36, 1)`
  - Smooth: `cubic-bezier(0.16, 1, 0.3, 1)`
  - Interaction: `cubic-bezier(0.25, 0.1, 0.25, 1)`

## Scoring System (Out of 25)
Score **Brand Fit**, **Visual Impact**, **UX Value**, **Technical Feasibility**, and **Performance** (1–5 each):
- **20–25:** HIGH priority
- **15–19:** MEDIUM priority
- **10–14:** LOW priority
- **< 10:** Do not recommend

## Reusable Primitives
- `MaskedTextReveal`: Overflow-hidden vertical mask reveal for headings.
- `StaggeredText`: Word or character stagger with `sr-only` accessible text.
- `RollingText`: Vertical hover roll for nav links, buttons, and category cards.
- `HighlightText`: Brand-accent emphasis with optional `scaleX` animated underline.
- `ScrollTextReveal`: Scroll-linked progressive word opacity reveal.
