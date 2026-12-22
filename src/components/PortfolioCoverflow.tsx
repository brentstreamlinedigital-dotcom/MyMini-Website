import React, { useState, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { GalleryItem } from '../types';

interface PortfolioCoverflowProps {
  items: GalleryItem[];
  onSelect: (item: GalleryItem) => void;
}

interface CoverflowCardProps {
  item: GalleryItem;
  offset: number; // -1 = left, 0 = center, 1 = right
  onClick: () => void;
}

const CoverflowCard: React.FC<CoverflowCardProps> = ({ item, offset, onClick }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const isCenter = offset === 0;

  // Bobble hover motion values
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { stiffness: 260, damping: 22, mass: 0.6 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [7, -7]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-7, 7]), springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{
        x: `${offset * 62}%`,
        scale: isCenter ? 1 : 0.82,
        rotateY: offset * -22,
        zIndex: isCenter ? 20 : 10,
        opacity: isCenter ? 1 : 0.72,
      }}
      whileHover={{ y: isCenter ? -6 : -3 }}
      transition={{ type: 'spring', stiffness: 240, damping: 26 }}
      style={{
        rotateX: isCenter ? rotateX : 0,
        rotateY: isCenter ? rotateY : offset * -22,
        transformStyle: 'preserve-3d',
      }}
      className={`absolute w-[82%] sm:w-[62%] lg:w-[46%] max-w-lg rounded-3xl overflow-hidden bg-white border transition-shadow duration-300 cursor-pointer ${
        isCenter
          ? 'border-[#E9E8E4] shadow-2xl'
          : 'border-[#E9E8E4]/70 shadow-lg'
      }`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100">
        <img
          src={item.miniaturePhotoUrl}
          alt={item.title}
          className="w-full h-full object-cover"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />

        {isCenter && (
          <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-xs text-[#111111] text-[11px] font-bold flex items-center gap-1.5 shadow-sm">
            <Eye className="w-3.5 h-3.5 text-[#FF6801]" />
            <span>Inspect</span>
          </div>
        )}

        <div className="absolute bottom-4 left-5 right-5 text-white">
          <span className="text-[10px] uppercase tracking-widest font-bold text-[#FF6801] block mb-0.5">
            {item.scale} · Studio Demo / Mockup
          </span>
          <h3 className="font-jellee font-bold text-xl sm:text-2xl leading-tight">
            {item.title}
          </h3>
        </div>
      </div>

      <div className="p-5 bg-white">
        <p className="text-xs sm:text-sm text-neutral-600 line-clamp-2 font-body">
          {item.description}
        </p>
      </div>
    </motion.div>
  );
};

export const PortfolioCoverflow: React.FC<PortfolioCoverflowProps> = ({ items, onSelect }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  if (items.length === 0) return null;

  const prev = () => setActiveIndex((i) => (i - 1 + items.length) % items.length);
  const next = () => setActiveIndex((i) => (i + 1) % items.length);

  const getOffset = (idx: number) => {
    const diff = idx - activeIndex;
    if (diff > 1) return diff - items.length;
    if (diff < -1) return diff + items.length;
    return diff;
  };

  return (
    <div className="w-full py-6">
      <div
        className="relative h-[380px] sm:h-[430px] flex items-center justify-center overflow-visible"
        style={{ perspective: '1200px' }}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchStartX.current;
          if (dx > 40) prev();
          if (dx < -40) next();
          touchStartX.current = null;
        }}
      >
        {items.map((item, idx) => {
          const offset = getOffset(idx);
          return (
            <CoverflowCard
              key={item.id}
              item={item}
              offset={offset}
              onClick={() => {
                if (offset === 0) {
                  onSelect(item);
                } else {
                  setActiveIndex(idx);
                }
              }}
            />
          );
        })}
      </div>

      {/* Controls & Pagination */}
      <div className="flex items-center justify-center gap-4 mt-4">
        <button
          type="button"
          onClick={prev}
          aria-label="Previous project"
          className="w-10 h-10 rounded-full border border-[#E9E8E4] bg-white hover:bg-[#111111] hover:text-white text-[#111111] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View ${item.title}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === activeIndex ? 'w-7 bg-[#FF6801]' : 'w-2 bg-neutral-300 hover:bg-neutral-400'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={next}
          aria-label="Next project"
          className="w-10 h-10 rounded-full border border-[#E9E8E4] bg-white hover:bg-[#111111] hover:text-white text-[#111111] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
