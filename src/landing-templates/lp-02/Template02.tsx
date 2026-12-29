'use client';

import React from 'react';
import { Phone, ShoppingBag, CheckCircle2, XCircle } from 'lucide-react';
import LandingCheckoutSection from '../LandingCheckoutSection';
import {
  resolveLandingMedia,
  safeTextOn,
  scrollToOrder,
  useCountdown,
} from '../templateUtils';
import type { LandingTemplateProps } from '../types';

/**
 * LP-02: Clean White Flash Countdown Funnel (Matches Reference 2)
 * Pure white editorial top, bold green title, large framed product image,
 * 4 square green countdown boxes, strikethrough regular vs circled discount price,
 * full-width green section bars, and green-bordered checkout.
 */
export default function Template02({
  landingPage,
  product,
  storeInfo,
}: LandingTemplateProps) {
  const p = landingPage.primaryColor || '#009900';
  const c = landingPage.ctaBgColor || '#dc2626';
  const sc = landingPage.sectionColors || {};

  const { logoSrc, heroImg, benefitsImg, phoneNumber, unitPrice, regPrice } = resolveLandingMedia(
    landingPage,
    product,
    storeInfo
  );
  const timeLeft = useCountdown(true, landingPage.countdownEndDate);

  const heroBg = sc.heroBg || '#ffffff';
  const heroTitleCol = sc.heroText || p;
  const benefitsBg = sc.benefitsBg || '#ffffff';
  const compBg = sc.comparisonBg || '#ffffff';
  const callBg = sc.callBannerBg || p;
  const checkoutBg = sc.checkoutBg || '#ffffff';

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans antialiased">
      {/* Centered Clean White Hero */}
      <section style={{ backgroundColor: heroBg }}>
        <div className="max-w-3xl mx-auto px-4 pt-8 pb-10 text-center space-y-5">
          {logoSrc && (
            <img src={logoSrc} alt={storeInfo?.name || 'Store'} className="h-9 mx-auto object-contain" />
          )}

          <h1
            className="text-2xl sm:text-4xl font-extrabold leading-snug"
            style={{ color: heroTitleCol }}
          >
            {landingPage.heroTitle}
          </h1>

          {/* Large Framed Product Image */}
          <div
            className="max-w-md mx-auto rounded-lg overflow-hidden border-4 shadow-md bg-white"
            style={{ borderColor: p }}
          >
            <img
              src={heroImg}
              alt={landingPage.heroTitle}
              className="w-full aspect-[4/3] object-cover"
            />
          </div>

          {/* 4 Green Square Countdown Boxes */}
          <div className="flex justify-center gap-2.5 sm:gap-3.5 pt-1">
            {[
              { label: 'Days', val: timeLeft.days },
              { label: 'Hours', val: timeLeft.hours },
              { label: 'Minutes', val: timeLeft.mins },
              { label: 'Seconds', val: timeLeft.secs },
            ].map((item) => (
              <div
                key={item.label}
                className="w-16 sm:w-20 py-2.5 rounded-md shadow-xs"
                style={{ backgroundColor: p, color: safeTextOn(p) }}
              >
                <div className="text-xl sm:text-2xl font-extrabold leading-none">
                  {String(item.val).padStart(2, '0')}
                </div>
                <div className="text-[10px] sm:text-xs opacity-95 mt-1">{item.label}</div>
              </div>
            ))}
          </div>

          {/* Strikethrough Regular Price vs Circled Discount Price */}
          {unitPrice > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-3 text-base sm:text-xl font-extrabold pt-1">
              <span className="line-through text-gray-500">রেগুলার মূল্য {regPrice}৳</span>
              <span style={{ color: p }}>
                বর্তমান ডিসকাউন্ট মূল্য{' '}
                <span className="inline-block px-3 py-0.5 rounded-full border-2 border-rose-500 text-rose-600">
                  {unitPrice}
                </span>{' '}
                টাকা
              </span>
            </div>
          )}

          <div>
            <button
              type="button"
              onClick={scrollToOrder}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-md font-extrabold text-sm sm:text-base shadow-md transition hover:brightness-110 cursor-pointer"
              style={{ backgroundColor: c, color: safeTextOn(c) }}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{landingPage.heroCtaText || 'অর্ডার করতে চাই'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Full-Width Colored Section Header Bar */}
      <div
        className="py-3 px-4 text-center text-lg sm:text-2xl font-extrabold"
        style={{ backgroundColor: p, color: safeTextOn(p) }}
      >
        {landingPage.benefitsTitle || 'কেন আমাদের পণ্যটি নেবেন?'}
      </div>

      {/* Benefits Single-Column Checklist */}
      <section style={{ backgroundColor: benefitsBg, color: sc.benefitsText || '#1f2937' }}>
        <div className="max-w-3xl mx-auto px-4 py-8 sm:py-10 space-y-5">
          {landingPage.heroSubtitle && (
            <p className="text-center text-xs sm:text-sm font-bold text-rose-600 leading-relaxed">
              {landingPage.heroSubtitle}
            </p>
          )}
          <div className="space-y-3">
            {(landingPage.benefitsList || []).map((item, i) => (
              <div key={i} className="flex items-start gap-2.5 text-sm sm:text-base font-semibold leading-relaxed">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: p }} />
                <span>{item}</span>
              </div>
            ))}
          </div>

          {unitPrice > 0 && (
            <div className="text-center text-xl sm:text-2xl font-extrabold pt-2" style={{ color: p }}>
              অফার মূল্য {unitPrice} টাকা মাত্র
            </div>
          )}

          <div className="text-center">
            <button
              type="button"
              onClick={scrollToOrder}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-md font-extrabold text-sm sm:text-base shadow-md transition hover:brightness-110 cursor-pointer"
              style={{ backgroundColor: c, color: safeTextOn(c) }}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{landingPage.benefitsCtaText || landingPage.heroCtaText || 'অর্ডার করতে চাই'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Full-Width Colored Comparison Header Bar */}
      <div
        className="py-3 px-4 text-center text-lg sm:text-2xl font-extrabold"
        style={{ backgroundColor: p, color: safeTextOn(p) }}
      >
        {landingPage.comparisonTitle || 'আমাদের কাছে কেনো কিনবেন?'}
      </div>

      {/* Comparison + Secondary Image */}
      <section style={{ backgroundColor: compBg }}>
        <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
          <div className="divide-y divide-gray-200 border border-gray-200 rounded-xl bg-white">
            {(landingPage.ourPoints || []).map((pt, i) => (
              <div key={i} className="px-4 py-3 flex items-center gap-2.5 text-sm font-semibold text-gray-800">
                <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: p }} />
                <span>{pt}</span>
              </div>
            ))}
            {(landingPage.othersPoints || []).map((pt, i) => (
              <div key={`o-${i}`} className="px-4 py-2.5 flex items-center gap-2.5 text-xs sm:text-sm text-gray-500 bg-gray-50/70">
                <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                <span>অন্যান্য: {pt}</span>
              </div>
            ))}
          </div>

          {benefitsImg && (
            <div className="max-w-md mx-auto rounded-lg overflow-hidden border-4 shadow-sm" style={{ borderColor: p }}>
              <img src={benefitsImg} alt="Product showcase" className="w-full aspect-[4/3] object-cover" />
            </div>
          )}
        </div>
      </section>

      {/* Full-Width Contact Bar */}
      <a
        href={`tel:${phoneNumber}`}
        className="block py-3.5 px-4 text-center text-base sm:text-xl font-extrabold transition hover:brightness-110"
        style={{ backgroundColor: callBg, color: sc.callBannerText || safeTextOn(callBg) }}
      >
        <Phone className="w-4 h-4 inline-block mr-2 -mt-0.5" />
        {landingPage.callBannerTitle || 'যে কোন প্রয়োজনে যোগাযোগ করুন'} {phoneNumber}
      </a>

      {/* Checkout */}
      <section id="order-section" style={{ backgroundColor: checkoutBg }}>
        <div className="max-w-4xl mx-auto px-4 py-10">
          <LandingCheckoutSection
            landingPage={landingPage}
            product={product}
            accentBorderColor={p}
            headingColor={sc.checkoutText || p}
            buttonBgColor={c}
          />
        </div>
      </section>

      <footer className="border-t border-gray-200 py-5 text-center text-xs text-gray-500 px-4">
        {landingPage.footerText || `© ${new Date().getFullYear()} ${storeInfo?.name || 'Our Store'}`}
      </footer>
    </div>
  );
}
