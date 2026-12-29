'use client';

import React from 'react';
import { Phone, ShoppingBag, CheckCircle2, XCircle, ArrowRightCircle } from 'lucide-react';
import LandingCheckoutSection from '../LandingCheckoutSection';
import {
  resolveLandingMedia,
  safeTextOn,
  scrollToOrder,
  useCountdown,
} from '../templateUtils';
import type { LandingTemplateProps } from '../types';

/**
 * LP-01: Herbal / Health Offer Funnel (Matches Reference 1)
 * Top red urgency badge + digital colon countdown, green hero with inner soft showcase card,
 * overlapping floating white benefits card with centered green pill badge,
 * curved green wave comparison section, and rounded checkout.
 */
export default function Template01({
  landingPage,
  product,
  storeInfo,
}: LandingTemplateProps) {
  const p = landingPage.primaryColor || '#008a3b';
  const a = landingPage.accentColor || '#fde047';
  const c = landingPage.ctaBgColor || '#dc2626';
  const sc = landingPage.sectionColors || {};

  const { logoSrc, heroImg, benefitsImg, phoneNumber, unitPrice } = resolveLandingMedia(
    landingPage,
    product,
    storeInfo
  );
  const timeLeft = useCountdown(true, landingPage.countdownEndDate);

  const heroBg = sc.heroBg || p;
  const heroTitleCol = sc.heroText || '#ffffff';
  const benefitsBg = sc.benefitsBg || '#ffffff';
  const compBg = sc.comparisonBg || p;
  const callBg = sc.callBannerBg || '#111827';
  const checkoutBg = sc.checkoutBg || '#f8fafc';

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans antialiased">
      {/* Top Urgency Bar: Red Pill Left + Colon Countdown Right */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={scrollToOrder}
            className="px-4 py-1.5 rounded-md text-xs sm:text-sm font-bold shadow-xs cursor-pointer transition hover:brightness-110"
            style={{ backgroundColor: c, color: safeTextOn(c) }}
          >
            {landingPage.contactButtonText || 'অফার প্রাইজে দ্রুত অর্ডার করুন'}
          </button>

          <div className="flex items-center gap-2 text-gray-900 font-mono">
            {[
              { label: 'DAYS', val: timeLeft.days },
              { label: 'HRS', val: timeLeft.hours },
              { label: 'MINS', val: timeLeft.mins },
              { label: 'SECS', val: timeLeft.secs },
            ].map((t, idx) => (
              <React.Fragment key={t.label}>
                <div className="text-center leading-none">
                  <div className="text-base sm:text-lg font-extrabold">
                    {String(t.val).padStart(2, '0')}
                  </div>
                  <div className="text-[9px] font-sans text-gray-500 mt-0.5">{t.label}</div>
                </div>
                {idx < 3 && <span className="text-base font-bold text-gray-400 -mt-3">:</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </header>

      {/* Green Hero Band with Inner Soft Showcase Card */}
      <section style={{ backgroundColor: heroBg }} className="pt-8 pb-20 sm:pt-12 sm:pb-24 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-5">
          {logoSrc && (
            <img src={logoSrc} alt={storeInfo?.name || 'Store'} className="h-9 mx-auto object-contain bg-white/90 px-3 py-1 rounded-lg" />
          )}
          <h1
            className="text-2xl sm:text-4xl lg:text-5xl font-extrabold leading-tight"
            style={{ color: heroTitleCol }}
          >
            {landingPage.heroTitle}
          </h1>
          {landingPage.heroSubtitle && (
            <p className="text-sm sm:text-base text-white/90 max-w-2xl mx-auto leading-relaxed">
              {landingPage.heroSubtitle}
            </p>
          )}

          {/* Inner Soft Showcase Card */}
          <div className="max-w-2xl mx-auto rounded-2xl bg-[#eaf6ee] text-gray-900 p-5 sm:p-7 shadow-2xl border border-white/40 grid grid-cols-1 md:grid-cols-12 gap-5 items-center text-left">
            <div className="md:col-span-7 space-y-3">
              <div className="text-base sm:text-lg font-extrabold" style={{ color: p }}>
                {landingPage.benefitsTitle || 'কেন আমাদের পণ্যটি ব্যবহার করবেন?'}
              </div>
              <div className="rounded-xl border p-3.5 bg-white/80 space-y-2" style={{ borderColor: `${p}50` }}>
                {(landingPage.benefitsList || []).slice(0, 5).map((b, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs sm:text-sm font-semibold text-gray-800">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: p }} />
                    <span>{b}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="md:col-span-5 flex justify-center">
              <img
                src={heroImg}
                alt={landingPage.heroTitle}
                className="w-full max-w-[240px] aspect-square object-cover rounded-xl shadow-md bg-white"
              />
            </div>
          </div>

          {/* White-Bordered CTA Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={scrollToOrder}
              className="inline-flex items-center gap-2 px-8 py-3 rounded-xl font-extrabold text-base border-2 border-white shadow-lg transition hover:brightness-110 cursor-pointer"
              style={{ backgroundColor: p, color: '#ffffff' }}
            >
              <ShoppingBag className="w-5 h-5" />
              <span>{landingPage.heroCtaText || 'অর্ডার করুন'} {unitPrice > 0 ? `• ৳${unitPrice}` : ''}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Floating White Benefits Card with Overlapping Top Pill Badge */}
      <section className="px-4 -mt-12 relative z-10 pb-14 bg-transparent">
        <div
          className="max-w-4xl mx-auto rounded-2xl shadow-xl border border-gray-200 p-6 sm:p-9 pt-10 relative"
          style={{ backgroundColor: benefitsBg, color: sc.benefitsText || '#1f2937' }}
        >
          {/* Overlapping Top Pill Badge */}
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap">
            <span
              className="px-5 py-1.5 rounded-full text-xs sm:text-sm font-extrabold shadow-md"
              style={{ backgroundColor: p, color: safeTextOn(p) }}
            >
              {landingPage.benefitsTitle || 'কেন আমাদের পণ্যটি কিনবেন?'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-7 items-center">
            <div className="md:col-span-7 space-y-3">
              {(landingPage.benefitsList || []).map((item, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-sm sm:text-base font-medium leading-relaxed">
                  <ArrowRightCircle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: p }} />
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <div className="md:col-span-5">
              <div className="rounded-xl overflow-hidden border-2 shadow-sm bg-gray-50" style={{ borderColor: `${p}30` }}>
                <img src={benefitsImg} alt="Product details" className="w-full aspect-[4/3] object-cover" />
              </div>
            </div>
          </div>

          <div className="text-center mt-7">
            <button
              type="button"
              onClick={scrollToOrder}
              className="inline-flex items-center gap-2 px-8 py-3 rounded-xl font-extrabold text-sm sm:text-base shadow-md transition hover:brightness-110 cursor-pointer"
              style={{ backgroundColor: p, color: safeTextOn(p) }}
            >
              {landingPage.benefitsCtaText || landingPage.heroCtaText || 'অর্ডার করুন'}
            </button>
          </div>
        </div>
      </section>

      {/* Curved Wave Comparison Band */}
      <section className="relative overflow-hidden pt-14 pb-14 px-4" style={{ backgroundColor: compBg }}>
        <div
          className="absolute top-0 inset-x-0 h-8 bg-white"
          style={{ clipPath: 'ellipse(60% 100% at 50% 0%)' }}
        />
        <div className="max-w-4xl mx-auto relative z-10 space-y-8">
          <div className="text-center space-y-1.5 text-white">
            <h2 className="text-2xl sm:text-3xl font-extrabold" style={{ color: sc.comparisonText || a }}>
              {landingPage.comparisonTitle || 'সম্মানিত গ্রাহকদের আস্থা ও পার্থক্য'}
            </h2>
            {landingPage.comparisonSubtitle && (
              <p className="text-sm opacity-90">{landingPage.comparisonSubtitle}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <h3 className="text-lg font-extrabold mb-3" style={{ color: p }}>
                {landingPage.ourTitle || 'আমাদের পণ্য'}
              </h3>
              <ul className="space-y-2.5 text-sm text-gray-800">
                {(landingPage.ourPoints || []).map((pt, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white/95 rounded-2xl p-6 shadow-lg">
              <h3 className="text-lg font-extrabold mb-3 text-gray-700">
                {landingPage.othersTitle || 'সাধারণ পণ্য'}
              </h3>
              <ul className="space-y-2.5 text-sm text-gray-600">
                {(landingPage.othersPoints || []).map((pt, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Call Banner */}
      <section className="px-4 py-7 bg-white">
        <div
          className="max-w-4xl mx-auto rounded-2xl px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md"
          style={{ backgroundColor: callBg, color: sc.callBannerText || '#ffffff' }}
        >
          <span className="text-base sm:text-lg font-bold text-center sm:text-left">
            {landingPage.callBannerTitle || 'ফোনে অর্ডার করতে বা পরামর্শ নিতে কল করুন'}
          </span>
          <a
            href={`tel:${phoneNumber}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-gray-900 font-bold text-sm shrink-0 hover:bg-gray-100"
          >
            <Phone className="w-4 h-4" />
            <span>{landingPage.callBannerButtonText || phoneNumber}</span>
          </a>
        </div>
      </section>

      {/* Checkout */}
      <section id="order-section" style={{ backgroundColor: checkoutBg }}>
        <div className="max-w-4xl mx-auto px-4 py-12">
          <LandingCheckoutSection
            landingPage={landingPage}
            product={product}
            accentBorderColor={p}
            headingColor={sc.checkoutText || p}
            buttonBgColor={c}
          />
        </div>
      </section>

      <footer className="border-t border-gray-200 bg-gray-50 py-5 text-center text-xs text-gray-500 px-4">
        {landingPage.footerText || `© ${new Date().getFullYear()} ${storeInfo?.name || 'Our Store'}`}
      </footer>
    </div>
  );
}
