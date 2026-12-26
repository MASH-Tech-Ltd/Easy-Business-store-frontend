import { getStoreLogoUrl } from '@/utils/imageOptimizer';
import React from 'react';
import Link from 'next/link';
import { headers } from 'next/headers';
import HeaderCartIcon04 from '../ui/HeaderCartIcon';
import GlobalSearch04 from '../ui/GlobalSearch';
import { getTranslation } from '@/utils/translations';
import AnnouncementBar from '@/components/AnnouncementBar';
import { getStoreInfo, getTheme } from '@/core/api/store';
import { getCategories } from '@/core/api/category';
import MobileThemeDrawer from '@/components/ui/MobileThemeDrawer';
import LanguageSwitcher from '@/components/ui/LanguageSwitcher';

export default async function Header04({ storeInfo, theme: initialTheme }: { storeInfo?: any; theme?: any }) {
  const headersList = await headers();
  const tenantSlug = headersList.get('x-tenant-slug') || 'main';
  const [info, theme, categories] = await Promise.all([
    storeInfo ? Promise.resolve(storeInfo) : getStoreInfo(tenantSlug),
    initialTheme ? Promise.resolve(initialTheme) : getTheme(tenantSlug),
    getCategories(tenantSlug),
  ]);

  const language = theme?.language || 'en';
  const t = (key: any) => getTranslation(language, key);

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-2 lg:gap-6 min-w-0">
        {/* Mobile Header (like Theme 06): 3-line Menu + Logo + Search Icon + Cart */}
        <MobileThemeDrawer
          info={info}
          tenantSlug={tenantSlug}
          categories={categories}
          theme={theme}
        />

        {/* Desktop Logo (lg+) */}
        <Link prefetch={false} href="/" className="hidden lg:flex items-center gap-3 shrink-0">
          {info?.logo ? (
            <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 aspect-square flex items-center justify-center bg-gray-50 border border-gray-100 shadow-2xs">
              <img src={getStoreLogoUrl(info.logo)} alt={info?.name || 'Store'} className="w-full h-full object-cover rounded-full aspect-square" />
            </div>
          ) : null}
          <span
            style={{
              ...(theme?.storeTitleFont ? { fontFamily: `'${theme.storeTitleFont}', sans-serif` } : {}),
              ...(theme?.storeTitleColor ? { color: theme.storeTitleColor } : {}),
            }}
            className="store-title-font text-xl lg:text-2xl font-black tracking-tight text-gray-900 uppercase truncate"
          >
            {info?.name || tenantSlug}
          </span>
        </Link>

        {/* Desktop Navigation (lg+) */}
        <nav className="hidden lg:flex items-center gap-8 text-sm font-semibold text-gray-600">
          <Link prefetch={false} href="/" className="hover:text-gray-900 transition-colors">{t('home') || 'Home'}</Link>
          <Link prefetch={false} href="/products" className="hover:text-gray-900 transition-colors">{t('allProducts') || 'All Products'}</Link>
          <Link prefetch={false} href="/cart" className="hover:text-gray-900 transition-colors">{t('yourBag') || 'Your Bag'}</Link>
        </nav>

        {/* Search (Desktop) + Cart */}
        <div className="flex items-center gap-1 sm:gap-2.5 md:gap-3 shrink-0">
          <div className="hidden lg:block w-72">
            <GlobalSearch04 tenantSlug={tenantSlug} language={language} theme={theme} />
          </div>
          <div className="hidden lg:flex items-center">
            <LanguageSwitcher compact />
          </div>
          <HeaderCartIcon04 />
        </div>
      </div>
    </header>
  );
}
