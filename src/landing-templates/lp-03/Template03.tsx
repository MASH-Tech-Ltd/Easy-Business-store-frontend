'use client';

import React from 'react';
import { Phone, ShoppingBag, CheckCircle2, Dot } from 'lucide-react';
import LandingCheckoutSection from '../LandingCheckoutSection';
import {
  resolveLandingMedia,
  safeAccentOn,
  safeTextOn,
  scrollToOrder,
  useCountdown,
} from '../templateUtils';
import type { LandingTemplateProps } from '../types';

/**
 * LP-03: Maroon & Gold Authority Funnel (Matches Reference 3)
 * White header with solid maroon Contact us pill, deep maroon hero with yellow headline,
 * red pill CTA, product on golden pedestal glow, white benefits (image left, checks right),
 * full maroon "আমরা VS অন্যান্য" section with yellow-bordered cards,
 * floating maroon+yellow-border call banner, and soft blush checkout.
 */
export default function Template03({
  landingPage,
  product,
  storeInfo,
}: LandingTemplateProps) {
  const p = landingPage.primaryColor || '#5e112e';
  const a = landingPage.accentColor || '#f5c518';
  const c = landingPage.ctaBgColor || '#e11d48';
  const sc = landingPage.sectionColors || {};

  const { logoSrc, heroImg, benefitsImg, phoneNumber, unitPrice } = resolveLandingMedia(
    landingPage,
    product,
    storeInfo
  );
  const timeLeft = useCountdown(landingPage.countdownEnabled, landingPage.countdownEndDate);

  const heroBg = sc.heroBg || p;
  const heroTitleCol = sc.heroText || safeAccentOn(heroBg, a);
  const benefitsBg = sc.benefitsBg || '#ffffff';
  const compBg = sc.comparisonBg || p;
  const callBg = sc.callBannerBg || p;
  const checkoutBg = sc.checkoutBg || '#f5f0f2';

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans antialiased">
      {/* White Top Bar: Logo Left + Maroon Contact Pill Right */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {logoSrc ? (
            <img src={logoSrc} alt={storeInfo?.name || 'Store'} className="h-9 w-auto object-contain" />
          ) : (
            <span className="text-lg font-extrabold" style={{ color: p }}>
              {storeInfo?.name || 'Our Store'}
            </span>
          )}
          <a
            href={`tel:${phoneNumber}`}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs sm:text-sm font-bold shadow-xs transition hover:opacity-90"
            style={{ backgroundColor: p, color: safeTextOn(p) }}
          >
            <span>{landingPage.contactButtonText || 'Contact us'}</span>
          </a>
        </div>
      </header>

      {/* Deep Maroon Hero with Yellow Headline + Pedestal Product */}
      <section style={{ backgroundColor: heroBg }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-5 text-center md:text-left">
            <h1
              className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight"
              style={{ color: heroTitleCol }}
            >
              {landingPage.heroTitle}
            </h1>
            {landingPage.heroSubtitle && (
              <p className="text-sm sm:text-base leading-relaxed opacity-90" style={{ color: safeTextOn(heroBg) }}>
                {landingPage.heroSubtitle}
              </p>
            )}

            {landingPage.countdownEnabled && (
              <div className="flex justify-center md:justify-start gap-2">
                {[
                  { label: 'দিন', val: timeLeft.days },
                  { label: 'ঘণ্টা', val: timeLeft.hours },
                  { label: 'মিনিট', val: timeLeft.mins },
                  { label: 'সেকেন্ড', val: timeLeft.secs },
                ].map((t) => (
                  <div key={t.label} className="px-3 py-1.5 rounded-lg bg-black/25 border border-white/20 text-center">
                    <div className="text-base font-extrabold" style={{ color: a }}>
                      {String(t.val).padStart(2, '0')}
                    </div>
                    <div className="text-[10px] text-white/80">{t.label}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-1">
              <button
                type="button"
                onClick={scrollToOrder}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full font-bold text-sm sm:text-base border-2 border-white/90 shadow-lg transition hover:brightness-110 cursor-pointer"
                style={{ backgroundColor: c, color: safeTextOn(c) }}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{landingPage.heroCtaText || 'অর্ডার করুন'} {unitPrice > 0 ? `• ৳${unitPrice}` : ''}</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-5 flex flex-col items-center">
            <div className="relative">
              <img
                src={heroImg}
                alt={landingPage.heroTitle}
                className="w-60 sm:w-72 aspect-square object-cover rounded-2xl shadow-2xl relative z-10 border border-white/20"
              />
              {/* Golden Pedestal Disc */}
              <div
                className="w-64 h-6 rounded-full mx-auto -mt-3 blur-[1px] opacity-90"
                style={{ background: `linear-gradient(90deg, ${a}60, ${a}, ${a}60)` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section: Rounded Image Left + Checkmarks Right */}
      <section style={{ backgroundColor: benefitsBg, color: sc.benefitsText || '#1f2937' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold" style={{ color: sc.benefitsText || p }}>
              {landingPage.benefitsTitle || 'পণ্যের উপকারিতা'}
            </h2>
            {landingPage.benefitsSubtitle && (
              <p className="text-sm text-gray-600">{landingPage.benefitsSubtitle}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-md bg-white">
                <img src={benefitsImg} alt="Benefits" className="w-full aspect-[4/3] object-cover" />
              </div>
            </div>
            <div className="md:col-span-7 space-y-3">
              {(landingPage.benefitsList || []).map((item, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-sm sm:text-base font-medium">
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: p }} />
                  <span>{item}</span>
                </div>
              ))}
              <div className="pt-3">
                <button
                  type="button"
                  onClick={scrollToOrder}
                  className="inline-flex items-center gap-2 px-8 py-3 rounded-lg font-bold text-sm shadow-md transition hover:brightness-110 cursor-pointer"
                  style={{ backgroundColor: c, color: safeTextOn(c) }}
                >
                  {landingPage.benefitsCtaText || landingPage.heroCtaText || 'অর্ডার করুন'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Deep Maroon "আমরা VS অন্যান্য" with Yellow-Bordered Cards */}
      <section style={{ backgroundColor: compBg }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold" style={{ color: sc.comparisonText || a }}>
              {landingPage.comparisonTitle || 'আমরা VS অন্যান্য'}
            </h2>
            {landingPage.comparisonSubtitle && (
              <p className="text-sm text-white/85">{landingPage.comparisonSubtitle}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div
              className="rounded-lg p-6 border-2 bg-black/15"
              style={{ borderColor: a }}
            >
              <h3 className="text-lg font-bold text-center mb-4 pb-2 border-b border-white/15" style={{ color: a }}>
                {landingPage.ourTitle || 'আমাদের পণ্য'}
              </h3>
              <ul className="space-y-2.5 text-sm text-white/95">
                {(landingPage.ourPoints || []).map((pt, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <Dot className="w-5 h-5 shrink-0" style={{ color: a }} />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className="rounded-lg p-6 border-2 bg-black/15"
              style={{ borderColor: a }}
            >
              <h3 className="text-lg font-bold text-center mb-4 pb-2 border-b border-white/15" style={{ color: a }}>
                {landingPage.othersTitle || 'বাজারের অন্যান্য পণ্য'}
              </h3>
              <ul className="space-y-2.5 text-sm text-white/85">
                {(landingPage.othersPoints || []).map((pt, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <Dot className="w-5 h-5 shrink-0" style={{ color: a }} />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Maroon Call Box with Thin Yellow Border */}
      <section className="px-4 sm:px-6 py-10 bg-white">
        <div
          className="max-w-4xl mx-auto rounded-xl px-6 py-8 text-center space-y-4 border shadow-md"
          style={{ backgroundColor: callBg, borderColor: a, color: sc.callBannerText || '#ffffff' }}
        >
          <h3 className="text-xl sm:text-2xl font-bold">
            {landingPage.callBannerTitle || 'ফোনে অর্ডার করুন অথবা প্রয়োজনে কল করুন'}
          </h3>
          <a
            href={`tel:${phoneNumber}`}
            className="inline-flex items-center gap-2 px-7 py-2 rounded-full bg-white text-gray-900 font-bold text-sm shadow-xs hover:bg-gray-100 transition"
          >
            <Phone className="w-4 h-4" />
            <span>{landingPage.callBannerButtonText || 'ফোন করুন'}</span>
          </a>
        </div>
      </section>

      {/* Soft Blush Checkout */}
      <section id="order-section" style={{ backgroundColor: checkoutBg }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <LandingCheckoutSection
            landingPage={landingPage}
            product={product}
            accentBorderColor={p}
            headingColor={sc.checkoutText || p}
            buttonBgColor="#334155"
          />
        </div>
      </section>

      <footer className="bg-black text-white/75 py-5 text-center text-xs px-4">
        {landingPage.footerText || `© ${new Date().getFullYear()} ${storeInfo?.name || 'Our Store'}`}
      </footer>
    </div>
  );
}
