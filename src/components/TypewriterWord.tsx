import React, { useState, useEffect } from 'react';

const WORDS = ['World', 'Memories', 'Moments', 'Family', 'Pets', 'Friends'] as const;

export const TypewriterWord: React.FC = () => {
  const [wordIndex, setWordIndex] = useState(0);
  const [displayed, setDisplayed] = useState<string>(WORDS[0]);
  const [phase, setPhase] = useState<'holding' | 'deleting' | 'typing'>('holding');
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) {
      setReducedMotion(true);
      return;
    }

    const currentWord = WORDS[wordIndex];
    let timeout: ReturnType<typeof setTimeout>;

    if (phase === 'holding') {
      timeout = setTimeout(() => setPhase('deleting'), 2500);
    } else if (phase === 'deleting') {
      if (displayed.length > 0) {
        timeout = setTimeout(() => {
          setDisplayed((prev) => prev.slice(0, -1));
        }, 55);
      } else {
        timeout = setTimeout(() => {
          setWordIndex((prev) => (prev + 1) % WORDS.length);
          setPhase('typing');
        }, 180);
      }
    } else if (phase === 'typing') {
      if (displayed.length < currentWord.length) {
        timeout = setTimeout(() => {
          setDisplayed(currentWord.slice(0, displayed.length + 1));
        }, 85);
      } else {
        setPhase('holding');
      }
    }

    return () => clearTimeout(timeout);
  }, [displayed, phase, wordIndex]);

  if (reducedMotion) {
    return <span className="text-[#FF6801]">World.</span>;
  }

  return (
    <span className="text-[#FF6801] inline-flex items-baseline" aria-hidden="true">
      <span>{displayed}</span>
      <span className="ml-0.5 inline-block w-[3px] h-[0.82em] bg-[#FF6801] animate-pulse align-baseline" />
      <span>.</span>
    </span>
  );
};
