import { getStoreLogoUrl } from '@/utils/imageOptimizer';
import React from 'react';
import Link from 'next/link';
import { headers } from 'next/headers';
import HeaderCartIcon from '../ui/HeaderCartIcon';
import GlobalSearch from '../ui/GlobalSearch';
import { getTranslation } from '@/utils/translations';
import AnnouncementBar from '@/components/AnnouncementBar';
import { getTheme, getStoreInfo } from '@/core/api/store';

export default async function Header() {
  const headersList = await headers();
  const tenantSlug = headersList.get('x-tenant-slug') || 'main';
  const [storeInfo, theme] = await Promise.all([getStoreInfo(tenantSlug), getTheme(tenantSlug)]);

  const language = theme?.language || "en";
  const t = (key: any) => getTranslation(language, key);
  return (
    <>
      <header id="main-header" className="bg-white border-b border-gray-100 py-4 sm:py-6 sticky top-0 z-50 shadow-sm">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row gap-4 justify-between items-center">
        
        {/* Top Row on Mobile: Logo + Mobile Nav */}
        <div className="flex justify-between items-center w-full md:w-auto">
          <Link prefetch={false} href="/" className="flex items-center gap-3">
            {storeInfo?.logo && (
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden shrink-0 aspect-square flex items-center justify-center bg-gray-50 border border-gray-100 shadow-2xs">
                <img src={getStoreLogoUrl(storeInfo.logo)} alt={storeInfo?.name || tenantSlug} className="w-full h-full object-cover rounded-full aspect-square" />
              </div>
            )}
            <h1
              style={theme?.storeTitleFont ? { fontFamily: `'${theme.storeTitleFont}', sans-serif` } : undefined}
              className="store-title-font text-sm sm:text-lg md:text-xl lg:text-2xl font-black tracking-tight text-gray-900 uppercase truncate max-w-[140px] xs:max-w-[180px] sm:max-w-none"
            >
              {storeInfo?.name || tenantSlug}
            </h1>
          </Link>
          
          <nav className="flex md:hidden items-center gap-3 font-semibold text-xs sm:text-sm text-gray-600">
            <Link prefetch={false} href="/" className="hover:text-gray-900 transition-colors">{t('home') || 'Home'}</Link>
            <Link prefetch={false} href="/products" className="hover:text-gray-900 transition-colors">{t('allProducts') || 'All Products'}</Link>
            <HeaderCartIcon />
          </nav>
        </div>

        {/* Search Bar - Full width on mobile, centered on desktop */}
        <div className="w-full md:flex-1 md:max-w-xl">
          <GlobalSearch tenantSlug={tenantSlug} />
        </div>
        
        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6 font-semibold text-sm text-gray-600">
          <Link prefetch={false} href="/" className="hover:text-gray-900 transition-colors">{t('home') || 'Home'}</Link>
          <Link prefetch={false} href="/products" className="hover:text-gray-900 transition-colors">{t('allProducts') || 'All Products'}</Link>
          <Link prefetch={false} href="/categories" className="hover:text-gray-900 transition-colors">{t('categories') || 'Categories'}</Link>
          <HeaderCartIcon />
        </nav>

      </div>
    </header>
    </>
  );
}

// trigger reload