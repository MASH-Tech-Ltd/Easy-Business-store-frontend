'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { getBannerImageUrl } from '@/utils/imageOptimizer';
import { getContrastTextColor } from '@/utils/themeLabels';

interface HeroBannerSlider07Props {
  banner?: {
    title?: string;
    subtitle?: string;
    description?: string;
    buttonText?: string;
    buttonLink?: string;
    showBannerContent?: boolean;
    image?: any;
    images?: any[];
  };
  theme?: any;
}

const DEFAULT_SLIDES = [
  {
    image: '/default-shop-banner.png',
    title: '',
    subtitle: '',
    link: '/products',
    buttonText: '',
  },
];

export default function HeroBannerSlider07({ banner, theme }: HeroBannerSlider07Props) {
  const customImages: string[] = React.useMemo(() => {
    if (banner?.images && Array.isArray(banner.images) && banner.images.length > 0) {
      return banner.images
        .map((img: any) => (typeof img === 'string' ? img : img?.secure_url || img?.url))
        .filter(Boolean);
    }
    if (banner?.image?.secure_url) return [banner.image.secure_url];
    if (banner?.image?.url) return [banner.image.url];
    if (typeof banner?.image === 'string') return [banner.image];
    return [];
  }, [banner]);

  const slides = React.useMemo(() => {
    const sourceImages =
      customImages.length > 0
        ? customImages
        : DEFAULT_SLIDES.map((s) => s.image);

    return sourceImages.map((imgUrl) => ({
      image: imgUrl,
      title: banner?.title?.trim() || '',
      subtitle: banner?.subtitle?.trim() || '',
      description: banner?.description?.trim() || '',
      link: banner?.buttonLink?.trim() || '/products',
      buttonText: banner?.buttonText?.trim() || '',
    }));
  }, [customImages, banner]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const nextSlide = useCallback(() => {
    if (slides.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    if (slides.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const interval = setInterval(nextSlide, 6000);
    return () => clearInterval(interval);
  }, [slides.length, isPaused, nextSlide]);

  const activeSlide = slides[currentIndex] || slides[0];
  const hasOverlayContent = Boolean(
    banner?.showBannerContent !== false &&
      (activeSlide.title || activeSlide.subtitle || activeSlide.description || activeSlide.buttonText)
  );
  const ctaBg = theme?.primaryColor || '#2563eb';
  const ctaText = getContrastTextColor(ctaBg, theme?.primaryTextColor);

  return (
    <section className="w-full max-w-[1400px] mx-auto px-2.5 sm:px-6 lg:px-10 pt-2.5 sm:pt-5">
      <div
        className="relative w-full aspect-[16/9] sm:aspect-[21/9] rounded-xl sm:rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 flex items-end sm:items-center"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {slides.map((slide, index) => {
          const isActive = index === currentIndex;
          return (
            <div
              key={index}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <img
                src={getBannerImageUrl(slide.image)}
                alt={slide.title || 'Store Banner'}
                className="w-full h-full object-cover object-center"
              />
              {hasOverlayContent && (
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/45 to-transparent" />
              )}
            </div>
          );
        })}

        {hasOverlayContent && (
          <div className="relative z-20 w-full max-w-2xl px-3.5 py-4 sm:px-8 lg:px-12 text-left">
            {activeSlide.subtitle && (
              <p className="text-[9px] sm:text-xs font-semibold uppercase tracking-wider text-slate-200 mb-1 sm:mb-2">
                {activeSlide.subtitle}
              </p>
            )}

            {activeSlide.title && (
              <h2 className="font-heading text-sm xs:text-lg sm:text-3xl md:text-4xl font-bold text-white leading-tight mb-2 sm:mb-3 line-clamp-2">
                {activeSlide.title}
              </h2>
            )}

            {activeSlide.description && (
              <p className="text-[11px] sm:text-sm text-slate-200 mb-2.5 sm:mb-4 line-clamp-2">
                {activeSlide.description}
              </p>
            )}

            {activeSlide.buttonText && (
              <Link
                href={activeSlide.link || '/products'}
                prefetch={false}
                style={{ backgroundColor: ctaBg, color: ctaText }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-5 sm:py-2.5 rounded-lg text-[11px] sm:text-sm font-semibold hover:opacity-90 active:scale-95 transition-all"
              >
                <span>{activeSlide.buttonText}</span>
                <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
              </Link>
            )}
          </div>
        )}

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous slide"
              className="hidden sm:flex absolute right-14 bottom-4 z-20 w-8 h-8 rounded-lg bg-black/50 hover:bg-black/75 text-white items-center justify-center border border-white/15 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="hidden sm:flex absolute right-4 bottom-4 z-20 w-8 h-8 rounded-lg bg-black/50 hover:bg-black/75 text-white items-center justify-center border border-white/15 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div className="absolute bottom-3 left-3.5 sm:left-8 lg:left-12 z-20 flex items-center gap-1.5 sm:hidden">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`transition-all cursor-pointer rounded-full ${
                    idx === currentIndex ? 'w-5 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/45'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
