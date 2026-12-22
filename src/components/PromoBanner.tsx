import React, { useState, useEffect } from 'react';
import { X, Sparkles } from 'lucide-react';

interface PromoBannerProps {
  onApplyAndStart: () => void;
}

export const PromoBanner: React.FC<PromoBannerProps> = ({ onApplyAndStart }) => {
  const [dismissed, setDismissed] = useState(false);
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    if (window.location.pathname === '/admin') return;
    const target = new Date('2027-01-01T23:59:59Z').getTime();

    const update = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setTimeLeft('');
        return;
      }
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / (1000 * 60)) % 60);
      setTimeLeft(`${d}d ${h}h ${m}m`);
    };

    update();
    const id = setInterval(update, 60000);
    return () => clearInterval(id);
  }, []);

  if (dismissed || !timeLeft || window.location.pathname === '/admin') return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-[#111111] text-white text-[11px] sm:text-xs py-2.5 px-4 flex items-center justify-center gap-3 z-[60] border-t border-white/10 shadow-lg">
      <div className="flex items-center gap-2 flex-wrap justify-center">
        <Sparkles className="w-3.5 h-3.5 text-[#FF6801] shrink-0" />
        <span>
          <strong>50% OFF Pre-Launch</strong> ends in <strong className="text-[#FF6801]">{timeLeft}</strong> · Code:{' '}
          <span className="font-mono font-bold bg-white/10 px-1.5 py-0.5 rounded">LAUNCH50</span>
        </span>
        <button
          type="button"
          onClick={() => {
            localStorage.setItem('mymini_promo_code', 'LAUNCH50');
            onApplyAndStart();
          }}
          className="px-2.5 py-0.5 rounded-full bg-[#FF6801] hover:bg-[#e05b00] text-white font-bold text-[10px] uppercase tracking-wider cursor-pointer transition-colors"
        >
          Apply & Start
        </button>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss banner"
        className="absolute right-3 text-neutral-400 hover:text-white cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
