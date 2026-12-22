import React, { useState } from 'react';
import { Building2, Car, Home, CheckCircle2, ArrowRight } from 'lucide-react';

export const PartnersView: React.FC = () => {
  const [form, setForm] = useState({
    name: '',
    businessName: '',
    email: '',
    industry: 'Car Dealership / Detailing',
    monthlyVolume: '5–15 / month',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `${form.name} (${form.businessName})`,
          email: form.email,
          projectType: `B2B Partner: ${form.industry}`,
          estimatedBudget: form.monthlyVolume,
          description: form.notes || 'Interested in B2B / bulk miniature gifting.',
        }),
      });
      if (!res.ok) throw new Error('Could not submit inquiry');
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-20 px-4 sm:px-8 lg:px-12 max-w-7xl mx-auto">
      <div className="max-w-3xl mb-12 space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#E9E8E4] bg-white text-[#1A1A1A] shadow-xs">
          <span className="w-2 h-2 rounded-full bg-[#FF6801]"></span>
          <span className="text-[10px] sm:text-[11px] uppercase tracking-widest font-bold opacity-60">
            For Dealerships & Businesses
          </span>
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-jellee tracking-tight text-[#1A1A1A]">
          Unforgettable handover gifts.
        </h1>
        <p className="text-base sm:text-lg text-neutral-600 font-body">
          Partner with MyMini to gift your clients a custom miniature of their new car, home, or milestone—with preferred bulk pricing and priority turnaround.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
        <div className="bg-white p-6 rounded-3xl border border-[#E9E8E4] space-y-2">
          <Car className="w-6 h-6 text-[#FF6801]" />
          <h3 className="font-brand font-bold text-lg">Car Dealerships & Detailers</h3>
          <p className="text-xs text-neutral-600 leading-relaxed">
            Surprise buyers on delivery day with a 1:18 or 1:24 miniature of their exact spec.
          </p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-[#E9E8E4] space-y-2">
          <Home className="w-6 h-6 text-[#FF6801]" />
          <h3 className="font-brand font-bold text-lg">Real Estate & Architects</h3>
          <p className="text-xs text-neutral-600 leading-relaxed">
            Turn closing day into a lifelong keepsake with a scale model of their new home.
          </p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-[#E9E8E4] space-y-2">
          <Building2 className="w-6 h-6 text-[#FF6801]" />
          <h3 className="font-brand font-bold text-lg">Corporate & Events</h3>
          <p className="text-xs text-neutral-600 leading-relaxed">
            Custom trophies, brand milestones, and VIP client gifts with volume discounts.
          </p>
        </div>
      </div>

      <div className="max-w-2xl bg-white rounded-3xl border border-[#E9E8E4] p-6 sm:p-8 shadow-sm">
        {submitted ? (
          <div className="text-center py-6 space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h3 className="font-brand font-bold text-2xl">Partner Inquiry Received!</h3>
            <p className="text-sm text-neutral-600">
              We’ve sent a confirmation to <strong>{form.email}</strong> and will reply with bulk partner pricing shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="font-brand font-bold text-2xl text-[#111111]">Request Partner Pricing</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your Name"
                className="px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs"
              />
              <input
                type="text"
                required
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                placeholder="Business / Dealership Name"
                className="px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs"
              />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Work Email"
                className="px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs"
              />
              <select
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs bg-white"
              >
                <option>Car Dealership / Detailing</option>
                <option>Real Estate / Architecture</option>
                <option>Corporate / Events</option>
                <option>Other Business</option>
              </select>
            </div>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Tell us about your expected volume or what you'd like to gift..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 text-xs"
            />
            {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-full bg-[#FF6801] hover:bg-[#e05b00] text-white font-jellee font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{submitting ? 'Sending...' : 'Request Partner Pricing'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
