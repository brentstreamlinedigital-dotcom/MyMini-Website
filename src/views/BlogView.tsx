import React, { useState, useEffect } from 'react';
import { ArrowRight, ArrowLeft, Calendar } from 'lucide-react';

interface BlogPost {
  id: string;
  slug: string;
  title: string;
  date: string;
  category: string;
  summary: string;
  body: string;
}

interface BlogViewProps {
  onStartCreate: () => void;
}

const INITIAL_POSTS: BlogPost[] = [
  {
    id: 'prelaunch-jan-1',
    slug: 'launching',
    title: 'We’re Launching January 1 — Get 50% Off Before Midnight',
    date: '2026-12-22',
    category: 'Launch News',
    summary:
      'Our doors officially open on 01 January 2027. Order any custom miniature before launch day and get 50% off with code LAUNCH50.',
    body:
      'We built MyMini around a simple idea: the things you love most—your car, your pet, your family home—deserve a place on your desk, not just in your camera roll.\n\nAhead of our official launch on 01 January 2027, we’re opening early access with 50% off every custom miniature using code LAUNCH50 at checkout. Upload 3+ photos, choose your scale and finish, and we’ll send your 3D proof before anything is printed.',
  },
];

export const BlogView: React.FC<BlogViewProps> = ({ onStartCreate }) => {
  const [posts, setPosts] = useState<BlogPost[]>(INITIAL_POSTS);
  const [activeSlug, setActiveSlug] = useState<string | null>(() => {
    const match = window.location.pathname.match(/^\/news\/([^/]+)/);
    return match ? match[1] : null;
  });

  useEffect(() => {
    fetch('/api/blog')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.posts?.length) setPosts(data.posts);
      })
      .catch(() => {});
  }, []);

  const activePost = activeSlug
    ? posts.find((p) => p.slug === activeSlug || p.id === activeSlug) || posts[0]
    : null;

  useEffect(() => {
    if (activePost) {
      document.title = `${activePost.title} | MyMini News`;
    } else {
      document.title = 'MyMini News — Stories, Builds & Updates';
    }
  }, [activePost]);

  const openPost = (slug: string) => {
    setActiveSlug(slug);
    window.history.pushState({}, '', `/news/${slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backToList = () => {
    setActiveSlug(null);
    window.history.pushState({}, '', '/news');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (activePost) {
    return (
      <div className="pt-28 pb-20 px-4 sm:px-8 lg:px-12 max-w-4xl mx-auto">
        <button
          type="button"
          onClick={backToList}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-[#111111] mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to MyMini News</span>
        </button>

        <article className="bg-white rounded-3xl border border-[#E9E8E4] p-7 sm:p-12 shadow-xs space-y-6">
          <div className="flex items-center gap-3 text-xs text-neutral-500">
            <span className="px-2.5 py-0.5 rounded-full bg-[#FFF3EB] text-[#FF6801] font-bold uppercase text-[10px] tracking-wider">
              {activePost.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {activePost.date}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold font-jellee text-[#111111] leading-tight">
            {activePost.title}
          </h1>

          <div className="text-base sm:text-lg text-neutral-700 font-body whitespace-pre-line leading-relaxed">
            {activePost.body}
          </div>

          <div className="pt-4 border-t border-[#E9E8E4]">
            <button
              type="button"
              onClick={() => {
                localStorage.setItem('mymini_promo_code', 'LAUNCH50');
                onStartCreate();
              }}
              className="px-7 py-3.5 rounded-full bg-[#FF6801] hover:bg-[#e05b00] text-white font-jellee font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Make Your Mini (50% Off)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20 px-4 sm:px-8 lg:px-12 max-w-5xl mx-auto">
      <div className="max-w-2xl mb-12 space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#E9E8E4] bg-white text-[#1A1A1A] shadow-xs">
          <span className="w-2 h-2 rounded-full bg-[#FF6801]"></span>
          <span className="text-[10px] sm:text-[11px] uppercase tracking-widest font-bold opacity-60">
            MyMini News
          </span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold font-jellee tracking-tight text-[#1A1A1A]">
          Stories, builds & updates.
        </h1>
        <p className="text-base text-neutral-600 font-body">
          New prints, studio updates, and subscriber-only offers.
        </p>
      </div>

      <div className="space-y-6">
        {posts.map((post) => (
          <article
            key={post.id}
            onClick={() => openPost(post.slug || post.id)}
            className="bg-white rounded-3xl border border-[#E9E8E4] p-7 sm:p-9 shadow-xs hover:shadow-md transition-shadow cursor-pointer space-y-3"
          >
            <div className="flex items-center gap-3 text-xs text-neutral-500">
              <span className="px-2.5 py-0.5 rounded-full bg-[#FFF3EB] text-[#FF6801] font-bold uppercase text-[10px] tracking-wider">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {post.date} · 12:00 PM EST (NYC)
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-jellee text-[#111111]">
              {post.title}
            </h2>
            <p className="text-sm text-neutral-600 font-body leading-relaxed">
              {post.summary}
            </p>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF6801] pt-1">
              Read full story <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </article>
        ))}
      </div>
    </div>
  );
};
