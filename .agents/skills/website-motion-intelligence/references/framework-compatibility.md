# Framework Compatibility

- **React / Next.js:** Use `motion/react` (`motion`, `AnimatePresence`, `useScroll`, `useTransform`, `useReducedMotion`).
- **Vue / Nuxt:** Use `@vueuse/motion` or native `<Transition>` + CSS keyframes.
- **Svelte:** Use built-in `svelte/transition` (`fly`, `fade`) and `svelte/motion` (`spring`).
- **Vanilla JS / Static:** Use `IntersectionObserver` + Web Animations API (`element.animate()`).
