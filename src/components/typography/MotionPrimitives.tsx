import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
  MOTION_VIEWPORT,
} from '../../lib/motionTokens';

interface MaskedTextRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

/** Reveals text vertically from an overflow-hidden mask when entering the viewport. */
export const MaskedTextReveal: React.FC<MaskedTextRevealProps> = ({
  children,
  delay = 0,
  className = '',
}) => {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;

  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y: '100%', opacity: 0 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={MOTION_VIEWPORT}
        transition={{
          duration: MOTION_DURATION.editorial,
          delay,
          ease: MOTION_EASE.standard,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
};

interface StaggeredTextProps {
  text: string;
  mode?: 'word' | 'char';
  delay?: number;
  className?: string;
  itemClassName?: string;
}

/** Staggered word or character reveal with accessible screen-reader fallback. */
export const StaggeredText: React.FC<StaggeredTextProps> = ({
  text,
  mode = 'word',
  delay = 0,
  className = '',
  itemClassName = '',
}) => {
  const reduced = useReducedMotion();
  if (reduced) return <span className={className}>{text}</span>;

  const units = mode === 'word' ? text.split(' ') : text.split('');
  const staggerStep = mode === 'word' ? MOTION_STAGGER.word : MOTION_STAGGER.char;

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {units.map((unit, i) => (
          <motion.span
            key={`${unit}-${i}`}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={MOTION_VIEWPORT}
            transition={{
              duration: MOTION_DURATION.standard,
              delay: delay + i * staggerStep,
              ease: MOTION_EASE.standard,
            }}
            className={`inline-block ${itemClassName}`}
          >
            {unit === ' ' ? '\u00A0' : unit}
            {mode === 'word' && i < units.length - 1 ? '\u00A0' : ''}
          </motion.span>
        ))}
      </span>
    </span>
  );
};

interface HighlightTextProps {
  children: React.ReactNode;
  underline?: boolean;
  delay?: number;
  className?: string;
}

/** Editorial orange emphasis with optional animated underline. */
export const HighlightText: React.FC<HighlightTextProps> = ({
  children,
  underline = false,
  delay = MOTION_STAGGER.supportingDelay,
  className = '',
}) => {
  const reduced = useReducedMotion();

  return (
    <span className={`relative inline-block text-[#FF6801] ${className}`}>
      <span>{children}</span>
      {underline && (
        <motion.span
          aria-hidden="true"
          initial={reduced ? { scaleX: 1 } : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={MOTION_VIEWPORT}
          transition={{
            duration: MOTION_DURATION.editorial,
            delay,
            ease: MOTION_EASE.smooth,
          }}
          style={{ originX: 0 }}
          className="absolute left-0 right-0 -bottom-1 h-[3px] rounded-full bg-[#FF6801]"
        />
      )}
    </span>
  );
};

interface RollingTextProps {
  primary: string;
  secondary?: string;
  className?: string;
}

/** Subtle vertical rolling text on hover; falls back cleanly on reduced motion. */
export const RollingText: React.FC<RollingTextProps> = ({
  primary,
  secondary,
  className = '',
}) => {
  const reduced = useReducedMotion();
  const hoverText = secondary || primary;

  if (reduced) {
    return <span className={className}>{primary}</span>;
  }

  return (
    <span className={`relative inline-block overflow-hidden align-bottom ${className}`}>
      <span className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full">
        {primary}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 block translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
      >
        {hoverText}
      </span>
    </span>
  );
};

interface ScrollTextRevealProps {
  text: string;
  className?: string;
}

/** Scroll-linked progressive word opacity reveal. */
export const ScrollTextReveal: React.FC<ScrollTextRevealProps> = ({ text, className = '' }) => {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.9', 'start 0.45'],
  });

  if (reduced) {
    return <p className={className}>{text}</p>;
  }

  const words = text.split(' ');
  return (
    <p ref={containerRef} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => {
          const start = i / words.length;
          const end = Math.min(1, start + 1 / words.length + 0.15);
          return (
            <ScrollWord key={`${word}-${i}`} progress={scrollYProgress} range={[start, end]}>
              {word}
              {i < words.length - 1 ? '\u00A0' : ''}
            </ScrollWord>
          );
        })}
      </span>
    </p>
  );
};

const ScrollWord: React.FC<{
  children: React.ReactNode;
  progress: ReturnType<typeof useScroll>['scrollYProgress'];
  range: [number, number];
}> = ({ children, progress, range }) => {
  const opacity = useTransform(progress, range, [0.28, 1]);
  return (
    <motion.span style={{ opacity }} className="inline-block">
      {children}
    </motion.span>
  );
};
