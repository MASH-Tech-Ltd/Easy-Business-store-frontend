import { getTranslation } from './translations';

export type DiscountBadgeStyle =
  | 'save_amount'
  | 'save_percent'
  | 'percent_off'
  | 'sale'
  | 'custom';

export interface ThemeCustomLabels {
  save?: string;
  discountBadgeText?: string;
  addToCart?: string;
  buyNow?: string;
  topCategories?: string;
  seeAllCategories?: string;
  collections?: string;
}

export function getThemeLabel(
  theme: any,
  key: keyof ThemeCustomLabels,
  fallback: string
): string {
  const custom = theme?.customLabels?.[key];
  if (typeof custom === 'string' && custom.trim().length > 0) {
    return custom.trim();
  }
  return fallback;
}

function parseHexBrightness(hex?: string): number | null {
  if (typeof hex !== 'string') return null;
  const clean = hex.trim().replace(/^#/, '');
  let r: number, g: number, b: number;
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    r = parseInt(clean[0] + clean[0], 16);
    g = parseInt(clean[1] + clean[1], 16);
    b = parseInt(clean[2] + clean[2], 16);
  } else if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    r = parseInt(clean.slice(0, 2), 16);
    g = parseInt(clean.slice(2, 4), 16);
    b = parseInt(clean.slice(4, 6), 16);
  } else {
    return null;
  }
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

/**
 * Returns a readable text color for a given background hex color.
 * If preferredTextColor has sufficient contrast against bgColor, it is preserved;
 * otherwise falls back to white on dark backgrounds and black on light backgrounds.
 */
export function getContrastTextColor(
  bgColor?: string,
  preferredTextColor?: string
): string {
  const bgL = parseHexBrightness(bgColor) ?? 0.1;
  const isBgDark = bgL < 0.55;
  const safeContrast = isBgDark ? '#ffffff' : '#111827';

  if (preferredTextColor) {
    const textL = parseHexBrightness(preferredTextColor);
    if (textL !== null && Math.abs(bgL - textL) >= 0.35) {
      return preferredTextColor;
    }
  }
  return safeContrast;
}

export function formatDiscountBadge({
  theme,
  language = 'en',
  originalPrice,
  price,
  saveAmount,
}: {
  theme?: any;
  language?: string;
  originalPrice: number;
  price: number;
  saveAmount?: number;
}): string {
  const orig = Number(originalPrice) || 0;
  const curr = Number(price) || 0;
  const amount =
    typeof saveAmount === 'number' && saveAmount > 0
      ? saveAmount
      : Math.max(0, orig - curr);
  const percent =
    orig > 0 && amount > 0 ? Math.round((amount / orig) * 100) : 0;

  if (amount <= 0 && percent <= 0) return '';

  const style: DiscountBadgeStyle = theme?.discountBadgeStyle || 'save_amount';
  const currency = theme?.currencySymbol || getTranslation(language, 'bdt') || '৳';
  const saveWord = getThemeLabel(theme, 'save', getTranslation(language, 'save'));

  if (style === 'custom') {
    const customText = theme?.customLabels?.discountBadgeText?.trim();
    if (customText) return customText;
  }

  if (style === 'sale') {
    return language === 'bn' ? 'সেল' : 'Sale';
  }

  if (style === 'percent_off' && percent > 0) {
    return language === 'bn' ? `${percent}% ছাড়` : `-${percent}% OFF`;
  }

  if (style === 'save_percent' && percent > 0) {
    return `${saveWord} ${percent}%`;
  }

  if (amount > 0) {
    return `${saveWord} ${amount.toLocaleString()} ${currency}`;
  }

  return percent > 0 ? `${saveWord} ${percent}%` : saveWord;
}
