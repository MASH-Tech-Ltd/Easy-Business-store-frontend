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
