import React, { useState, useEffect } from 'react';
import { X, Sparkles, ArrowRight, Tag } from 'lucide-react';

interface PreLaunchModalProps {
  onStartNow: () => void;
}

export const PROMO_CODE = 'LAUNCH50';

export const PreLaunchModal: React.FC<PreLaunchModalProps> = ({ onStartNow }) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (window.location.pathname === '/admin') return;
    if (sessionStorage.getItem('mymini_prelaunch_seen')) return;
    if (new Date() > new Date('2027-01-02T00:00:00Z')) return;

    const timer = setTimeout(() => {
      setIsOpen(true);
      sessionStorage.setItem('mymini_prelaunch_seen', '1');
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  if (!isOpen) return null;

  const handleStartNow = () => {
    localStorage.setItem('mymini_promo_code', PROMO_CODE);
    setIsOpen(false);
    onStartNow();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prelaunch-title"
    >
      <div className="relative w-full max-w-md bg-[#F7F6F2] rounded-3xl shadow-2xl border border-[#E9E8E4] overflow-hidden p-7 sm:p-8 text-center space-y-5">
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label="Close offer"
          className="absolute top-4 right-4 p-2 rounded-full text-neutral-400 hover:text-[#111111] hover:bg-black/5 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#E9E8E4] bg-white text-[#1A1A1A] shadow-xs">
          <span className="w-2 h-2 rounded-full bg-[#FF6801] animate-pulse"></span>
          <span className="text-[10px] uppercase tracking-widest font-bold opacity-70">
            Pre-Launch Special
          </span>
        </div>

        <h2 id="prelaunch-title" className="text-3xl sm:text-4xl font-bold font-jellee text-[#111111] leading-tight">
          50% Off Your First <span className="text-[#FF6801]">MyMini</span>
        </h2>

        <p className="text-sm text-neutral-600 font-body leading-relaxed">
          Order between <strong>now and 1 January 2027</strong> and get <strong>50% off</strong> your custom miniature with code:
        </p>

        <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white border-2 border-dashed border-[#FF6801]/50 font-mono font-bold text-lg tracking-widest text-[#111111]">
          <Tag className="w-4 h-4 text-[#FF6801]" />
          <span>{PROMO_CODE}</span>
        </div>

        <div className="pt-1 space-y-2.5">
          <button
            type="button"
            onClick={handleStartNow}
            className="w-full py-3.5 rounded-full bg-[#FF6801] hover:bg-[#e05b00] text-white font-jellee font-bold text-sm shadow-lg orange-glow flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Start Now (Apply 50% Off)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="text-xs text-neutral-400 hover:text-neutral-600 cursor-pointer"
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
};
