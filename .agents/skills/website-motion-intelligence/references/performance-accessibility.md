# Performance & Accessibility Checklist

1. **Reduced Motion:** Always check `useReducedMotion()` or `@media (prefers-reduced-motion: reduce)` and render static, readable content.
2. **Screen Readers:** Wrap split/staggered text with `<span className="sr-only">{fullText}</span>` and `aria-hidden="true"` on the animated spans.
3. **Layout Stability (CLS):** Reserve `min-w` / `min-h` for swapping words; animate only `transform` and `opacity`.
4. **Performance:** Use `viewport={{ once: true, amount: 0.2 }}` so scroll reveals trigger once without continuous scroll listeners.
