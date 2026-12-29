'use client';

import React from 'react';
import { Phone, ShoppingBag, Check, X } from 'lucide-react';
import LandingCheckoutSection from '../LandingCheckoutSection';
import {
  resolveLandingMedia,
  safeTextOn,
  scrollToOrder,
  useCountdown,
} from '../templateUtils';
import type { LandingTemplateProps } from '../types';

/**
 * LP-05: Boutique Editorial Showcase
 * Warm cream (#faf7f2) editorial aesthetic, centered hairline brand header,
 * arch-framed product image on the left with serif headline on the right,
 * numbered feature rows, stone comparison cards, and stone-bordered checkout.
 */
export default function Template05({
  landingPage,
  product,
  storeInfo,
}: LandingTemplateProps) {
  const p = landingPage.primaryColor || '#7c2d12';
  const a = landingPage.accentColor || '#d97706';
  const c = landingPage.ctaBgColor || '#9a3412';
  const sc = landingPage.sectionColors || {};

  const { logoSrc, heroImg, benefitsImg, phoneNumber, unitPrice } = resolveLandingMedia(
    landingPage,
    product,
    storeInfo
  );
  const timeLeft = useCountdown(landingPage.countdownEnabled, landingPage.countdownEndDate);

  const heroBg = sc.heroBg || `${p}16`;
  const heroTitleCol = sc.heroText || p;
  const benefitsBg = sc.benefitsBg || '#ffffff';
  const benefitsTextCol = sc.benefitsText || '#292524';
  const compBg = sc.comparisonBg || `${p}10`;
  const callBg = sc.callBannerBg || p;
  const callTextCol = sc.callBannerText || safeTextOn(callBg);
  const checkoutBg = sc.checkoutBg || `${p}0d`;

  return (
    <div className="min-h-screen bg-white text-stone-900 font-sans antialiased" style={{ borderTop: `4px solid ${p}` }}>
      <header className="border-b border-stone-200/80" style={{ backgroundColor: `${p}0d` }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <span className="text-xs uppercase tracking-widest text-stone-500 hidden sm:inline">
            Exclusive Collection
          </span>
          <div className="flex items-center justify-center">
            {logoSrc ? (
              <img src={logoSrc} alt={storeInfo?.name || 'Boutique'} className="h-9 w-auto object-contain" />
            ) : (
              <span className="text-xl font-serif font-bold tracking-wide" style={{ color: p }}>
                {storeInfo?.name || 'Boutique'}
              </span>
            )}
          </div>
          <a
            href={`tel:${phoneNumber}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-full border transition hover:bg-stone-100"
            style={{ borderColor: `${p}40`, color: p }}
          >
            <Phone className="w-3.5 h-3.5" />
            <span>{landingPage.contactButtonText || 'যোগাযোগ'}</span>
          </a>
        </div>
      </header>

      <section style={{ backgroundColor: heroBg }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="md:col-span-5 flex justify-center">
            <div
              className="w-full max-w-sm p-2.5 bg-white border-2 shadow-md"
              style={{ borderColor: p, borderRadius: '9999px 9999px 16px 16px' }}
            >
              <img
                src={heroImg}
                alt={landingPage.heroTitle}
                className="w-full aspect-[4/5] object-cover bg-stone-100"
                style={{ borderRadius: '9999px 9999px 12px 12px' }}
              />
            </div>
          </div>

          <div className="md:col-span-7 space-y-5 text-center md:text-left">
            <span
              className="inline-block text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full"
              style={{ backgroundColor: a, color: safeTextOn(a) }}
            >
              হ্যান্ডপিকড কালেকশন
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold leading-tight" style={{ color: heroTitleCol }}>
              {landingPage.heroTitle}
            </h1>
            {landingPage.heroSubtitle && (
              <p className="text-sm sm:text-base text-stone-600 leading-relaxed max-w-xl">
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
                  <div key={t.label} className="min-w-13 px-2.5 py-2 rounded-lg bg-white border border-stone-200 text-center">
                    <div className="text-base font-bold" style={{ color: p }}>{String(t.val).padStart(2, '0')}</div>
                    <div className="text-[10px] text-stone-500">{t.label}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2">
              {unitPrice > 0 && (
                <div className="text-2xl font-serif font-bold" style={{ color: p }}>৳{unitPrice}</div>
              )}
              <button
                type="button"
                onClick={scrollToOrder}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-semibold text-sm sm:text-base shadow-md transition hover:brightness-110 cursor-pointer"
                style={{ backgroundColor: c, color: safeTextOn(c) }}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{landingPage.heroCtaText || 'এখনই অর্ডার করুন'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section style={{ backgroundColor: benefitsBg, color: benefitsTextCol }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-6 space-y-5 order-2 md:order-1">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold" style={{ color: sc.benefitsText || p }}>
              {landingPage.benefitsTitle || 'পণ্যের বিশেষত্ব'}
            </h2>
            <div className="space-y-3">
              {(landingPage.benefitsList || []).map((item, idx) => (
                <div key={idx} className="flex items-start gap-3 pb-3 border-b border-stone-100">
                  <span
                    className="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
                    style={{ backgroundColor: `${p}15`, color: p }}
                  >
                    {idx + 1}
                  </span>
                  <span className="text-sm sm:text-base leading-relaxed">{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="md:col-span-6 order-1 md:order-2">
            <div className="rounded-2xl overflow-hidden border border-stone-200 shadow-sm bg-stone-50">
              <img src={benefitsImg} alt="Editorial detail" className="w-full aspect-[4/3] object-cover" />
            </div>
          </div>
        </div>
      </section>

      <section style={{ backgroundColor: compBg }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold" style={{ color: sc.comparisonText || p }}>
              {landingPage.comparisonTitle || 'কেন আমাদের থেকে নিবেন?'}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 border-2 shadow-2xs" style={{ borderColor: p }}>
              <h3 className="font-serif font-bold text-lg mb-4" style={{ color: p }}>{landingPage.ourTitle || 'আমাদের কালেকশন'}</h3>
              <ul className="space-y-2.5">
                {(landingPage.ourPoints || []).map((pt, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-stone-700">
                    <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white/70 rounded-2xl p-6 border border-stone-200/80">
              <h3 className="font-serif font-bold text-lg mb-4 text-stone-600">{landingPage.othersTitle || 'সাধারণ মান'}</h3>
              <ul className="space-y-2.5">
                {(landingPage.othersPoints || []).map((pt, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-stone-500">
                    <X className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 px-4 text-center" style={{ backgroundColor: callBg, color: callTextCol }}>
        <div className="max-w-3xl mx-auto space-y-4">
          <h3 className="text-xl sm:text-2xl font-serif font-bold">{landingPage.callBannerTitle || 'পছন্দ অনুযায়ী অর্ডার করতে কল করুন'}</h3>
          <a
            href={`tel:${phoneNumber}`}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-stone-900 text-sm font-bold shadow-xs hover:bg-stone-100 transition"
          >
            <Phone className="w-4 h-4" />
            <span>{landingPage.callBannerButtonText || `কল করুন • ${phoneNumber}`}</span>
          </a>
        </div>
      </section>

      <section id="order-section" style={{ backgroundColor: checkoutBg }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
          <LandingCheckoutSection
            landingPage={landingPage}
            product={product}
            accentBorderColor={p}
            headingColor={sc.checkoutText || p}
            buttonBgColor={c}
          />
        </div>
      </section>

      <footer className="border-t border-stone-200 py-6 text-center text-xs text-stone-500 px-4">
        {landingPage.footerText || `© ${new Date().getFullYear()} ${storeInfo?.name || 'Boutique'}`}
      </footer>
    </div>
  );
}
