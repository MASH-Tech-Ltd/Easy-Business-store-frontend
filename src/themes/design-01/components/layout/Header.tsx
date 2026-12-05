import { getStoreLogoUrl } from '@/utils/imageOptimizer';
import React from 'react';
import Link from 'next/link';
import { headers } from 'next/headers';
import HeaderCartIcon from '../ui/HeaderCartIcon';
import GlobalSearch from '../ui/GlobalSearch';
import { getTranslation } from '@/utils/translations';
import AnnouncementBar from '@/components/AnnouncementBar';
import { getTheme, getStoreInfo } from '@/core/api/store';
import { HiOutlineHome, HiOutlineShoppingBag, HiOutlineSquares2X2 } from 'react-icons/hi2';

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
        <div className="flex justify-between items-center gap-2 w-full md:w-auto min-w-0">
          <Link prefetch={false} href="/" className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 md:flex-initial">
            {storeInfo?.logo && (
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full overflow-hidden shrink-0 aspect-square flex items-center justify-center bg-gray-50 border border-gray-100 shadow-2xs">
                <img src={getStoreLogoUrl(storeInfo.logo)} alt={storeInfo?.name || tenantSlug} className="w-full h-full object-cover rounded-full aspect-square" />
              </div>
            )}
            <h1
              style={theme?.storeTitleFont ? { fontFamily: `'${theme.storeTitleFont}', sans-serif` } : undefined}
              className="store-title-font text-sm sm:text-lg md:text-xl lg:text-2xl font-black tracking-tight text-gray-900 uppercase truncate"
            >
              {storeInfo?.name || tenantSlug}
            </h1>
          </Link>
          
          <nav className="flex md:hidden items-center gap-1.5 text-gray-700 shrink-0">
            <Link prefetch={false} href="/" aria-label={t('home') || 'Home'} title={t('home') || 'Home'} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-50 hover:bg-gray-100 border border-gray-200/70 text-gray-700 hover:text-gray-900 transition-all">
              <HiOutlineHome className="w-4 h-4" />
            </Link>
            <Link prefetch={false} href="/products" aria-label={t('allProducts') || 'All Products'} title={t('allProducts') || 'All Products'} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-50 hover:bg-gray-100 border border-gray-200/70 text-gray-700 hover:text-gray-900 transition-all">
              <HiOutlineShoppingBag className="w-4 h-4" />
            </Link>
            <Link prefetch={false} href="/categories" aria-label={t('categories') || 'Categories'} title={t('categories') || 'Categories'} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-50 hover:bg-gray-100 border border-gray-200/70 text-gray-700 hover:text-gray-900 transition-all">
              <HiOutlineSquares2X2 className="w-4 h-4" />
            </Link>
            <HeaderCartIcon />
          </nav>
        </div>

        {/* Search Bar - Full width on mobile, centered on desktop */}
        <div className="w-full md:flex-1 md:max-w-xl">
          <GlobalSearch tenantSlug={tenantSlug} />
        </div>
        
        {/* Tablet Icon Nav (md to <lg) */}
        <nav className="hidden md:flex lg:hidden items-center gap-2 text-gray-700 shrink-0">
          <Link prefetch={false} href="/" aria-label={t('home') || 'Home'} title={t('home') || 'Home'} className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-50 hover:bg-gray-100 border border-gray-200/70 text-gray-700 hover:text-gray-900 transition-all">
            <HiOutlineHome className="w-[18px] h-[18px]" />
          </Link>
          <Link prefetch={false} href="/products" aria-label={t('allProducts') || 'All Products'} title={t('allProducts') || 'All Products'} className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-50 hover:bg-gray-100 border border-gray-200/70 text-gray-700 hover:text-gray-900 transition-all">
            <HiOutlineShoppingBag className="w-[18px] h-[18px]" />
          </Link>
          <Link prefetch={false} href="/categories" aria-label={t('categories') || 'Categories'} title={t('categories') || 'Categories'} className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-50 hover:bg-gray-100 border border-gray-200/70 text-gray-700 hover:text-gray-900 transition-all">
            <HiOutlineSquares2X2 className="w-[18px] h-[18px]" />
          </Link>
          <HeaderCartIcon />
        </nav>

        {/* Desktop Nav (lg+) */}
        <nav className="hidden lg:flex items-center gap-6 font-semibold text-sm text-gray-600">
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