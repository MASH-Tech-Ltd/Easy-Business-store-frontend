'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { getBannerImageUrl } from '@/utils/imageOptimizer';
import { getContrastTextColor } from '@/utils/themeLabels';

interface HeroBannerSliderProps {
  banner?: {
    images?: string[];
    image?: string;
    title?: string;
    subtitle?: string;
    description?: string;
    buttonText?: string;
    buttonLink?: string;
    showBannerContent?: boolean;
  };
  theme?: any;
}

const DEFAULT_SLIDE = {
  image: '/default-shop-banner.png',
  title: '',
  subtitle: '',
  link: '/products',
  buttonText: '',
};

export default function HeroBannerSlider08({ banner, theme }: HeroBannerSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const accentColor = theme?.primaryColor || '#ea580c';

  const customImages = React.useMemo(() => {
    const extractUrl = (val: any): string => {
      if (!val) return '';
      if (typeof val === 'string') return val.trim();
      if (typeof val === 'object') return String(val.secure_url || val.url || '').trim();
      return '';
    };

    const imgs: string[] = [];
    if (Array.isArray(banner?.images) && banner.images.length > 0) {
      banner.images.forEach((img: any) => {
        const url = extractUrl(img);
        if (url) imgs.push(url);
      });
    } else if (banner?.image) {
      const url = extractUrl(banner.image);
      if (url) imgs.push(url);
    }
    return imgs;
  }, [banner]);

  // If 2+ images, reserve the last image for the right-side promo card on desktop,
  // while keeping all images in the mobile/full slider.
  const hasSecondaryCard = customImages.length >= 2;
  const secondaryImage = hasSecondaryCard ? customImages[customImages.length - 1] : null;
  const mainImages = hasSecondaryCard
    ? customImages.slice(0, customImages.length - 1)
    : customImages.length > 0
      ? customImages
      : [DEFAULT_SLIDE.image];

  const slides = React.useMemo(() => {
    return mainImages.map((imgUrl) => ({
      image: imgUrl,
      title: typeof banner?.title === 'string' ? banner.title.trim() : '',
      subtitle: typeof banner?.subtitle === 'string' ? banner.subtitle.trim() : '',
      description: typeof banner?.description === 'string' ? banner.description.trim() : '',
      link: typeof banner?.buttonLink === 'string' && banner.buttonLink.trim() ? banner.buttonLink.trim() : '/products',
      buttonText: typeof banner?.buttonText === 'string' ? banner.buttonText.trim() : '',
    }));
  }, [mainImages, banner]);

  const showOverlay = banner?.showBannerContent !== false;
  const ctaText = getContrastTextColor(accentColor, theme?.primaryTextColor);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const timer = setInterval(nextSlide, 5500);
    return () => clearInterval(timer);
  }, [slides.length, isPaused, nextSlide]);

  useEffect(() => {
    if (currentIndex >= slides.length) {
      setCurrentIndex(0);
    }
  }, [slides.length, currentIndex]);

  const currentSlide = slides[currentIndex] || slides[0];
  const hasTextContent =
    showOverlay &&
    Boolean(
      currentSlide.title ||
        currentSlide.subtitle ||
        currentSlide.description ||
        currentSlide.buttonText
    );

  return (
    <section className="max-w-[1400px] mx-auto px-2.5 sm:px-6 lg:px-10 pt-3 sm:pt-5 w-full">
      <div
        className={`grid grid-cols-1 gap-3 sm:gap-4 ${
          hasSecondaryCard ? 'lg:grid-cols-12' : ''
        }`}
      >
        {/* Main Hero Slider */}
        <div
          className={`relative rounded-xl sm:rounded-2xl overflow-hidden bg-slate-900 shadow-xs group h-[175px] sm:h-[260px] md:h-[320px] lg:h-[370px] ${
            hasSecondaryCard ? 'lg:col-span-8' : 'w-full'
          }`}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {slides.map((slide, idx) => (
            <div
              key={`${slide.image}-${idx}`}
              className={`absolute inset-0 transition-opacity duration-700 ${
                idx === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <img
                src={getBannerImageUrl(slide.image)}
                alt={slide.title || 'Store Banner'}
                className="w-full h-full object-cover"
              />
              {hasTextContent && (
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-950/40 to-transparent" />
              )}
            </div>
          ))}

          {hasTextContent && (
            <div className="relative z-20 h-full flex items-center px-4 sm:px-8 lg:px-12">
              <div className="max-w-lg text-white">
                {currentSlide.subtitle && (
                  <span className="inline-block text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-200 mb-1 sm:mb-2">
                    {currentSlide.subtitle}
                  </span>
                )}
                {currentSlide.title && (
                  <h1 className="font-heading text-base sm:text-2xl md:text-3xl lg:text-4xl font-extrabold leading-tight mb-1.5 sm:mb-3 line-clamp-2">
                    {currentSlide.title}
                  </h1>
                )}
                {currentSlide.description && (
                  <p className="text-[11px] sm:text-sm text-slate-200 line-clamp-2 mb-2.5 sm:mb-5">
                    {currentSlide.description}
                  </p>
                )}
                {currentSlide.buttonText && (
                  <Link
                    href={currentSlide.link}
                    prefetch={false}
                    style={{ backgroundColor: accentColor, color: ctaText }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:px-5 sm:py-2.5 rounded-lg text-[11px] sm:text-sm font-bold shadow-sm hover:opacity-90 transition-opacity"
                  >
                    <span>{currentSlide.buttonText}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>
          )}

          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous slide"
                className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full bg-black/35 hover:bg-black/60 text-white absolute left-3 top-1/2 -translate-y-1/2 z-20 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full bg-black/35 hover:bg-black/60 text-white absolute right-3 top-1/2 -translate-y-1/2 z-20 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <div className="absolute bottom-3 left-4 z-20 flex items-center gap-1.5">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === currentIndex ? 'w-5 bg-white' : 'w-2 bg-white/50'
                    }`}
                    style={idx === currentIndex ? { backgroundColor: accentColor } : undefined}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Right Secondary Promo Card (Desktop only when 2+ banner images exist) */}
        {hasSecondaryCard && secondaryImage && (
          <Link
            href={typeof banner?.buttonLink === 'string' && banner.buttonLink.trim() ? banner.buttonLink.trim() : '/products'}
            prefetch={false}
            className="hidden lg:block lg:col-span-4 rounded-2xl overflow-hidden bg-slate-100 shadow-xs h-[370px] group/promo"
          >
            <img
              src={getBannerImageUrl(secondaryImage)}
              alt="Featured Offer"
              className="w-full h-full object-cover group-hover/promo:scale-105 transition-transform duration-500"
            />
          </Link>
        )}
      </div>
    </section>
  );
}
