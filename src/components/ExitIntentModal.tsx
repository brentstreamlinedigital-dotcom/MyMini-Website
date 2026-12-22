import React, { useState, useEffect } from 'react';
import { X, Tag, ArrowRight, CheckCircle2 } from 'lucide-react';

export const ExitIntentModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (window.location.pathname === '/admin') return;
    if (sessionStorage.getItem('mymini_exit_shown')) return;

    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 10 && !sessionStorage.getItem('mymini_exit_shown')) {
        sessionStorage.setItem('mymini_exit_shown', '1');
        setIsOpen(true);
      }
    };

    document.addEventListener('mouseleave', handleMouseLeave);
    return () => document.removeEventListener('mouseleave', handleMouseLeave);
  }, []);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    localStorage.setItem('mymini_promo_code', 'LAUNCH50');
    await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Exit-Intent Lead',
        email: email.trim(),
        projectType: 'Saved LAUNCH50 Code',
        estimatedBudget: '50% Off Pre-Launch',
        description: 'Requested LAUNCH50 code before exiting.',
      }),
    }).catch(() => {});
    setSaved(true);
  };

  return (
    <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-md bg-[#F7F6F2] rounded-3xl p-7 shadow-2xl border border-[#E9E8E4] text-center space-y-4">
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label="Close"
          className="absolute top-4 right-4 p-2 rounded-full text-neutral-400 hover:text-[#111111] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {saved ? (
          <div className="py-4 space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h3 className="font-brand font-bold text-2xl">Code Saved!</h3>
            <p className="text-xs text-neutral-600">
              Your <strong>LAUNCH50</strong> (50% Off) code is saved for when you’re ready to order.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E9E8E4] text-[10px] font-bold uppercase tracking-widest">
              <Tag className="w-3 h-3 text-[#FF6801]" />
              Before You Go
            </div>
            <h3 className="font-jellee font-bold text-2xl text-[#111111]">
              Save 50% Off for Later
            </h3>
            <p className="text-xs text-neutral-600">
              Enter your email to lock in code <strong className="text-[#FF6801]">LAUNCH50</strong> before Jan 1, 2027.
            </p>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl border border-neutral-300 text-xs bg-white focus:outline-none focus:border-[#FF6801]"
            />
            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-[#FF6801] text-white font-jellee font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Save My 50% Off Code</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
