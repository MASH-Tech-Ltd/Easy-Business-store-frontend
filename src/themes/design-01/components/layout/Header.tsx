import { getStoreLogoUrl } from '@/utils/imageOptimizer';
import React from 'react';
import Link from 'next/link';
import { headers } from 'next/headers';
import HeaderCartIcon from '../ui/HeaderCartIcon';
import GlobalSearch from '../ui/GlobalSearch';
import { getTranslation } from '@/utils/translations';
import AnnouncementBar from '@/components/AnnouncementBar';
import { getTheme, getStoreInfo } from '@/core/api/store';
import { getCategories } from '@/core/api/category';
import MobileThemeDrawer from '@/components/ui/MobileThemeDrawer';
import LanguageSwitcher from '@/components/ui/LanguageSwitcher';

export default async function Header({
  storeInfo: initialStoreInfo,
  theme: initialTheme,
}: {
  storeInfo?: any;
  theme?: any;
} = {}) {
  const headersList = await headers();
  const tenantSlug = headersList.get('x-tenant-slug') || 'main';
  const [storeInfo, theme, categories] = await Promise.all([
    initialStoreInfo ? Promise.resolve(initialStoreInfo) : getStoreInfo(tenantSlug),
    initialTheme ? Promise.resolve(initialTheme) : getTheme(tenantSlug),
    getCategories(tenantSlug),
  ]);

  const language = theme?.language || "en";
  const t = (key: any) => getTranslation(language, key);
  const brandTitleStyle: React.CSSProperties = {
    ...(theme?.storeTitleFont ? { fontFamily: `'${theme.storeTitleFont}', sans-serif` } : {}),
    ...(theme?.storeTitleColor ? { color: theme.storeTitleColor } : {}),
  };
  return (
    <>
      <header id="main-header" className="bg-white border-b border-gray-100 py-3 lg:py-5 sticky top-0 z-50 shadow-sm">
      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 flex items-center gap-2 lg:gap-4 justify-between">
        
        {/* Mobile Header (like Theme 06): 3-line Menu + Logo + Search Icon + Cart */}
        <MobileThemeDrawer
          info={storeInfo}
          tenantSlug={tenantSlug}
          categories={categories}
          theme={theme}
        />
        <div className="flex lg:hidden items-center shrink-0">
          <HeaderCartIcon />
        </div>

        {/* Desktop Logo (lg+) */}
        <Link prefetch={false} href="/" className="hidden lg:flex items-center gap-3 shrink-0">
          {storeInfo?.logo && (
            <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 aspect-square flex items-center justify-center bg-gray-50 border border-gray-100 shadow-2xs">
              <img src={getStoreLogoUrl(storeInfo.logo)} alt={storeInfo?.name || tenantSlug} className="w-full h-full object-cover rounded-full aspect-square" />
            </div>
          )}
          <span
            style={brandTitleStyle}
            className="store-title-font text-xl lg:text-2xl font-black tracking-tight text-gray-900 uppercase truncate"
          >
            {storeInfo?.name || tenantSlug}
          </span>
        </Link>

        {/* Desktop Search Bar (lg+) */}
        <div className="hidden lg:block flex-1 max-w-xl">
          <GlobalSearch tenantSlug={tenantSlug} />
        </div>

        {/* Desktop Nav (lg+) */}
        <nav className="hidden lg:flex items-center gap-6 font-semibold text-sm text-gray-600">
          <Link prefetch={false} href="/" className="hover:text-gray-900 transition-colors">{t('home') || 'Home'}</Link>
          <Link prefetch={false} href="/products" className="hover:text-gray-900 transition-colors">{t('allProducts') || 'All Products'}</Link>
          <Link prefetch={false} href="/categories" className="hover:text-gray-900 transition-colors">{t('categories') || 'Categories'}</Link>
          <LanguageSwitcher compact />
          <HeaderCartIcon />
        </nav>

      </div>
    </header>
    </>
  );
}

// trigger reload