'use client';

import { useEffect, useState } from 'react';
import type { LandingPageData, LandingProductData, LandingStoreInfo } from './types';

export function isLightHex(hex?: string): boolean {
  if (!hex || !hex.startsWith('#')) return false;
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  return 0.299 * r + 0.587 * g + 0.114 * b > 165;
}

export function safeTextOn(bgHex: string): string {
  return isLightHex(bgHex) ? '#111827' : '#ffffff';
}

export function safeAccentOn(bgHex: string, accentHex: string): string {
  return isLightHex(bgHex) === isLightHex(accentHex)
    ? isLightHex(bgHex)
      ? '#111827'
      : '#ffffff'
    : accentHex;
}

export function scrollToOrder() {
  document.getElementById('order-section')?.scrollIntoView({ behavior: 'smooth' });
}

export function resolveLandingMedia(
  landingPage: LandingPageData,
  product: LandingProductData,
  storeInfo: LandingStoreInfo
) {
  const logoSrc = landingPage.logoUrl || storeInfo.logo || '';
  const heroImg = landingPage.heroImage || product?.images?.[0] || '/placeholder.png';
  const benefitsImg =
    landingPage.benefitsImage ||
    product?.images?.[1] ||
    product?.images?.[0] ||
    landingPage.heroImage ||
    '/placeholder.png';
  const phoneNumber = landingPage.contactPhone || storeInfo.phone || '01700000000';

  const unitPrice =
    typeof landingPage.customPrice === 'number' && landingPage.customPrice > 0
      ? landingPage.customPrice
      : product?.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price
        ? product.discountPrice
        : product?.price || 0;

  const regPrice =
    product?.price && product.price > unitPrice
      ? product.price
      : Math.round(unitPrice * 1.3);

  return { logoSrc, heroImg, benefitsImg, phoneNumber, unitPrice, regPrice };
}

export function useCountdown(enabled?: boolean, endDate?: string) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  useEffect(() => {
    if (!enabled) return;
    const target = endDate ? new Date(endDate).getTime() : Date.now() + 2 * 86400000;
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        mins: Math.floor((diff % 3600000) / 60000),
        secs: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [enabled, endDate]);

  return timeLeft;
}
