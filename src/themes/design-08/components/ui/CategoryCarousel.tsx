'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getCategoryCardImageUrl } from '@/utils/imageOptimizer';

interface CategoryCarouselProps {
  categories: any[];
  theme?: any;
}

export default function CategoryCarousel08({ categories, theme }: CategoryCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const accentColor = theme?.primaryColor || '#ea580c';
  const isBn = theme?.language === 'bn';

  if (!categories || categories.length === 0) return null;

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const amount = Math.max(240, scrollRef.current.clientWidth * 0.65);
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -amount : amount,
      behavior: 'smooth',
    });
  };

  return (
    <div className="relative group">
      {/* Left Arrow */}
      <button
        type="button"
        onClick={() => scroll('left')}
        aria-label="Scroll categories left"
        style={{ backgroundColor: accentColor }}
        className="hidden sm:flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded-full text-white shadow-md absolute -left-2 md:-left-4 top-[42%] -translate-y-1/2 z-10 hover:opacity-90 transition-opacity cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4 md:w-5 md:h-5" />
      </button>

      {/* Scrollable Category Strip */}
      <div
        ref={scrollRef}
        className="flex items-stretch gap-2.5 sm:gap-4 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {categories.map((c: any) => {
          const img = c.image?.secure_url || c.image?.url || c.image;
          const linkHref = `/category/${encodeURIComponent(c.slug || c._id)}`;
          return (
            <Link
              key={c._id}
              href={linkHref}
              prefetch={false}
              className="group/item shrink-0 w-[86px] sm:w-[120px] md:w-[136px] flex flex-col items-center text-center"
            >
              <div className="w-full aspect-square bg-white border border-slate-100 rounded-xl shadow-xs group-hover/item:shadow-md group-hover/item:border-orange-200 transition-all flex items-center justify-center overflow-hidden mb-1.5 sm:mb-2">
                {img ? (
                  <img
                    src={getCategoryCardImageUrl(img)}
                    alt={c.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover/item:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-slate-50 rounded-lg text-slate-300 text-[13px] font-semibold">
                    {isBn ? 'ছবি নেই' : 'No Image'}
                  </div>
                )}
              </div>
              <span className="text-[14px] sm:text-[15px] font-medium text-slate-700 group-hover/item:text-slate-950 line-clamp-1 w-full">
                {c.name}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Right Arrow */}
      <button
        type="button"
        onClick={() => scroll('right')}
        aria-label="Scroll categories right"
        style={{ backgroundColor: accentColor }}
        className="hidden sm:flex items-center justify-center w-8 h-8 md:w-9 md:h-9 rounded-full text-white shadow-md absolute -right-2 md:-right-4 top-[42%] -translate-y-1/2 z-10 hover:opacity-90 transition-opacity cursor-pointer"
      >
        <ChevronRight className="w-4 h-4 md:w-5 md:h-5" />
      </button>
    </div>
  );
}
