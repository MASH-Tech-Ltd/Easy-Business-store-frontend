'use client';

import React from 'react';
import { Phone, ShoppingBag, CheckCircle2, XCircle, Zap } from 'lucide-react';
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
 * LP-04: Dark Tech Spotlight
 * Sleek dark-slate showcase with centered spotlight stage, 2x2 bento feature grid,
 * high-contrast comparison cards, and clean checkout card.
 */
export default function Template04({
  landingPage,
  product,
  storeInfo,
}: LandingTemplateProps) {
  const p = landingPage.primaryColor || '#0f172a';
  const a = landingPage.accentColor || '#38bdf8';
  const c = landingPage.ctaBgColor || '#2563eb';
  const sc = landingPage.sectionColors || {};

  const { logoSrc, heroImg, benefitsImg, phoneNumber, unitPrice } = resolveLandingMedia(
    landingPage,
    product,
    storeInfo
  );
  const timeLeft = useCountdown(landingPage.countdownEnabled, landingPage.countdownEndDate);

  const heroBg = sc.heroBg || p;
  const heroTitleCol = sc.heroText || safeAccentOn(heroBg, a);
  const heroTextCol = sc.heroText || safeTextOn(heroBg);
  const benefitsBg = sc.benefitsBg || p;
  const benefitsTextCol = sc.benefitsText || safeTextOn(benefitsBg);
  const compBg = sc.comparisonBg || '#f8fafc';
  const callBg = sc.callBannerBg || p;
  const callTextCol = sc.callBannerText || safeTextOn(callBg);
  const checkoutBg = sc.checkoutBg || '#f1f5f9';

  return (
    <div className="min-h-screen font-sans antialiased" style={{ backgroundColor: heroBg, color: heroTextCol }}>
      <header className="border-b border-white/15 sticky top-0 z-40 backdrop-blur-xs" style={{ backgroundColor: heroBg }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {logoSrc ? (
            <img src={logoSrc} alt={storeInfo?.name || 'Store'} className="h-8 w-auto object-contain" />
          ) : (
            <span className="text-base sm:text-lg font-bold tracking-tight" style={{ color: heroTextCol }}>
              {storeInfo?.name || 'Tech Store'}
            </span>
          )}
          <a
            href={`tel:${phoneNumber}`}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg border border-white/25 text-xs sm:text-sm font-medium hover:bg-white/10 transition"
            style={{ color: heroTextCol }}
          >
            <Phone className="w-3.5 h-3.5" style={{ color: safeAccentOn(heroBg, a) }} />
            <span>{landingPage.contactButtonText || 'সাপোর্ট'}</span>
          </a>
        </div>
      </header>

      <section className="relative overflow-hidden" style={{ backgroundColor: heroBg, color: heroTextCol }}>
        <div
          className="absolute top-12 left-1/2 -translate-x-1/2 w-[520px] h-[320px] rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ backgroundColor: a }}
        />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-14 sm:py-20 text-center relative z-10 space-y-6">
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border border-white/20 bg-black/15"
            style={{ color: safeAccentOn(heroBg, a) }}
          >
            <Zap className="w-3.5 h-3.5" /> প্রিমিয়াম কোয়ালিটি
          </span>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight" style={{ color: heroTitleCol }}>
            {landingPage.heroTitle}
          </h1>

          {landingPage.heroSubtitle && (
            <p className="text-sm sm:text-lg opacity-90 max-w-2xl mx-auto leading-relaxed">
              {landingPage.heroSubtitle}
            </p>
          )}

          {landingPage.countdownEnabled && (
            <div className="flex justify-center gap-2.5">
              {[
                { label: 'দিন', val: timeLeft.days },
                { label: 'ঘণ্টা', val: timeLeft.hours },
                { label: 'মিনিট', val: timeLeft.mins },
                { label: 'সেকেন্ড', val: timeLeft.secs },
              ].map((t) => (
                <div key={t.label} className="min-w-14 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-center">
                  <div className="text-lg font-bold" style={{ color: a }}>{String(t.val).padStart(2, '0')}</div>
                  <div className="text-[10px] text-slate-400">{t.label}</div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-2">
            <button
              type="button"
              onClick={scrollToOrder}
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl font-bold text-base shadow-xl transition hover:brightness-110 cursor-pointer"
              style={{ backgroundColor: c, color: safeTextOn(c) }}
            >
              <ShoppingBag className="w-5 h-5" />
              <span>{landingPage.heroCtaText || 'অর্ডার করুন'} {unitPrice > 0 ? `• ৳${unitPrice}` : ''}</span>
            </button>
          </div>

          <div className="pt-4 max-w-lg mx-auto">
            <div className="rounded-2xl p-2 bg-slate-900/90 border shadow-2xl" style={{ borderColor: `${a}40` }}>
              <img src={heroImg} alt={landingPage.heroTitle} className="w-full aspect-[4/3] object-cover rounded-xl" />
            </div>
          </div>
        </div>
      </section>

      <section style={{ backgroundColor: benefitsBg, color: benefitsTextCol }} className="border-t border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold" style={{ color: sc.benefitsText || safeAccentOn(benefitsBg, a) }}>{landingPage.benefitsTitle || 'মূল ফিচার ও সুবিধা'}</h2>
            {landingPage.benefitsSubtitle && (
              <p className="text-sm sm:text-base opacity-80">{landingPage.benefitsSubtitle}</p>
            )}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(landingPage.benefitsList || []).map((item, idx) => (
                <div key={idx} className="p-5 rounded-xl bg-black/20 border border-white/15 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: safeAccentOn(benefitsBg, a) }} />
                  <span className="text-sm font-medium leading-relaxed">{item}</span>
                </div>
              ))}
            </div>
            <div className="lg:col-span-5">
              <img src={benefitsImg} alt="Feature showcase" className="w-full aspect-[4/3] object-cover rounded-2xl border border-white/20" />
            </div>
          </div>
        </div>
      </section>

      <section style={{ backgroundColor: compBg }} className="text-gray-900">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
          <div className="text-center mb-10 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold" style={{ color: p }}>{landingPage.comparisonTitle || 'তুলনামূলক পার্থক্য'}</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl p-6 border-2 shadow-sm" style={{ borderColor: p }}>
              <h3 className="text-base font-bold mb-4" style={{ color: p }}>{landingPage.ourTitle || 'আমাদের প্রোডাক্ট'}</h3>
              <ul className="space-y-3">
                {(landingPage.ourPoints || []).map((pt, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h3 className="text-base font-bold text-slate-600 mb-4">{landingPage.othersTitle || 'সাধারণ প্রোডাক্ট'}</h3>
              <ul className="space-y-3">
                {(landingPage.othersPoints || []).map((pt, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-500">
                    <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section style={{ backgroundColor: callBg, color: callTextCol }} className="border-y border-slate-800">
        <div className="max-w-4xl mx-auto px-4 py-10 text-center space-y-4">
          <h3 className="text-xl sm:text-2xl font-bold">{landingPage.callBannerTitle || 'অর্ডার করতে বা জানতে কল করুন'}</h3>
          <a
            href={`tel:${phoneNumber}`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm sm:text-base transition hover:brightness-110"
            style={{ backgroundColor: a, color: safeTextOn(a) }}
          >
            <Phone className="w-4 h-4" />
            <span>{landingPage.callBannerButtonText || `কল করুন • ${phoneNumber}`}</span>
          </a>
        </div>
      </section>

      <section id="order-section" style={{ backgroundColor: checkoutBg }} className="text-gray-900">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
          <LandingCheckoutSection
            landingPage={landingPage}
            product={product}
            accentBorderColor={p}
            headingColor={sc.checkoutText || '#0f172a'}
            buttonBgColor={c}
          />
        </div>
      </section>

      <footer className="bg-[#0b0f19] border-t border-slate-800 py-6 text-center text-xs text-slate-400 px-4">
        {landingPage.footerText || `© ${new Date().getFullYear()} ${storeInfo?.name || 'Our Store'}`}
      </footer>
    </div>
  );
}
