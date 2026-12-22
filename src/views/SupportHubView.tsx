import React from 'react';
import { Package, HelpCircle, Sparkles, Mail, ArrowRight } from 'lucide-react';

interface SupportHubViewProps {
  onNavigate: (view: string) => void;
}

export const SupportHubView: React.FC<SupportHubViewProps> = ({ onNavigate }) => {
  const cards = [
    {
      title: 'Track Your Order',
      desc: 'Check live production progress, 3D proof status, and shipping updates.',
      icon: <Package className="w-6 h-6 text-[#FF6801]" />,
      action: () => onNavigate('orders'),
      cta: 'Track Order',
    },
    {
      title: 'Frequently Asked Questions',
      desc: 'Answers on photo guidelines, turnaround times, scales, and shipping.',
      icon: <HelpCircle className="w-6 h-6 text-[#FF6801]" />,
      action: () => onNavigate('faq'),
      cta: 'Browse FAQ',
    },
    {
      title: 'Custom Miniature Request',
      desc: 'Have a special project, multi-part build, or unique request? Tell our team.',
      icon: <Sparkles className="w-6 h-6 text-[#FF6801]" />,
      action: () => onNavigate('contact'),
      cta: 'Request Custom Miniature',
    },
  ];

  return (
    <div className="pt-28 pb-20 px-4 sm:px-8 lg:px-12 max-w-7xl mx-auto">
      <div className="max-w-2xl mb-12 space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#E9E8E4] bg-white text-[#1A1A1A] shadow-xs">
          <span className="w-2 h-2 rounded-full bg-[#FF6801]"></span>
          <span className="text-[10px] sm:text-[11px] uppercase tracking-widest font-bold opacity-60">
            Support Center
          </span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold font-jellee tracking-tight text-[#1A1A1A]">
          How can we help?
        </h1>
        <p className="text-base text-neutral-600 font-body">
          Track an existing order, browse common questions, or reach out to our team directly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {cards.map((c) => (
          <button
            key={c.title}
            type="button"
            onClick={c.action}
            className="bg-white p-7 rounded-3xl border border-[#E9E8E4] shadow-xs hover:shadow-md transition-all text-left flex flex-col justify-between gap-6 cursor-pointer"
          >
            <div className="space-y-3">
              {c.icon}
              <h2 className="font-brand font-bold text-xl text-[#111111]">{c.title}</h2>
              <p className="text-sm text-neutral-600 leading-relaxed">{c.desc}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF6801]">
              {c.cta} <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        ))}
      </div>

      <div className="bg-[#111111] text-white rounded-3xl p-7 sm:p-9 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-2xl bg-white/10 text-[#FF6801] flex items-center justify-center shrink-0">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-brand font-bold text-lg">Prefer email?</h3>
            <p className="text-xs text-neutral-400">Reach us anytime at support@myminico.com</p>
          </div>
        </div>
        <a
          href="mailto:support@myminico.com"
          className="px-6 py-3 rounded-full bg-[#FF6801] text-white font-jellee font-bold text-xs"
        >
          Email support@myminico.com
        </a>
      </div>
    </div>
  );
};
