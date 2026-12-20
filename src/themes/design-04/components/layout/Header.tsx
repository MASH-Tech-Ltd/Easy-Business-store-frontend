import { getStoreLogoUrl } from '@/utils/imageOptimizer';
import React from 'react';
import Link from 'next/link';
import { headers } from 'next/headers';
import HeaderCartIcon04 from '../ui/HeaderCartIcon';
import GlobalSearch04 from '../ui/GlobalSearch';
import { getTranslation } from '@/utils/translations';
import AnnouncementBar from '@/components/AnnouncementBar';
import { getStoreInfo, getTheme } from '@/core/api/store';
import { HiOutlineHome, HiOutlineBuildingStorefront, HiOutlineSquares2X2 } from 'react-icons/hi2';

export default async function Header04({ storeInfo, theme: initialTheme }: { storeInfo?: any; theme?: any }) {
  const headersList = await headers();
  const tenantSlug = headersList.get('x-tenant-slug') || 'main';
  const info = storeInfo || await getStoreInfo(tenantSlug);
  const theme = initialTheme || await getTheme(tenantSlug);

  const language = theme?.language || 'en';
  const t = (key: any) => getTranslation(language, key);

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50">

      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 py-3 sm:py-4 flex flex-col gap-3 sm:gap-4">
        <div className="flex items-center justify-between gap-2 sm:gap-4 lg:gap-6 min-w-0">
          {/* Logo */}
          <Link prefetch={false} href="/" className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 lg:flex-initial">
            {info?.logo ? (
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full overflow-hidden shrink-0 aspect-square flex items-center justify-center bg-gray-50 border border-gray-100 shadow-2xs">
                <img src={getStoreLogoUrl(info.logo)} alt={info?.name || 'Store'} className="w-full h-full object-cover rounded-full aspect-square" />
              </div>
            ) : null}
            <span
              style={theme?.storeTitleFont ? { fontFamily: `'${theme.storeTitleFont}', sans-serif` } : undefined}
              className="store-title-font text-sm sm:text-lg md:text-xl lg:text-2xl font-black tracking-tight text-gray-900 uppercase truncate"
            >
              {info?.name || tenantSlug}
            </span>
          </Link>

          {/* Small/Tablet Icon Navigation (<lg) */}
          <nav className="flex lg:hidden items-center gap-0.5 sm:gap-1.5 md:gap-2 text-gray-800 shrink-0">
            <Link prefetch={false} href="/" aria-label={t('home') || 'Home'} title={t('home') || 'Home'} className="p-1 sm:p-1.5 text-gray-700 hover:text-black transition-colors">
              <HiOutlineHome className="w-4 h-4 sm:w-[17px] sm:h-[17px] md:w-[18px] md:h-[18px]" strokeWidth={2} />
            </Link>
            <Link prefetch={false} href="/products" aria-label={t('allProducts') || 'All Products'} title={t('allProducts') || 'All Products'} className="p-1 sm:p-1.5 text-gray-700 hover:text-black transition-colors">
              <HiOutlineBuildingStorefront className="w-4 h-4 sm:w-[17px] sm:h-[17px] md:w-[18px] md:h-[18px]" strokeWidth={2} />
            </Link>
            <Link prefetch={false} href="/categories" aria-label={t('categories') || 'Categories'} title={t('categories') || 'Categories'} className="p-1 sm:p-1.5 text-gray-700 hover:text-black transition-colors">
              <HiOutlineSquares2X2 className="w-4 h-4 sm:w-[17px] sm:h-[17px] md:w-[18px] md:h-[18px]" strokeWidth={2} />
            </Link>
          </nav>

          {/* Desktop Navigation (lg+) */}
          <nav className="hidden lg:flex items-center gap-8 text-sm font-semibold text-gray-600">
            <Link prefetch={false} href="/" className="hover:text-gray-900 transition-colors">{t('home') || 'Home'}</Link>
            <Link prefetch={false} href="/products" className="hover:text-gray-900 transition-colors">{t('allProducts') || 'All Products'}</Link>
            <Link prefetch={false} href="/cart" className="hover:text-gray-900 transition-colors">{t('yourBag') || 'Your Bag'}</Link>
          </nav>

          {/* Search + Cart */}
          <div className="flex items-center gap-1 sm:gap-2.5 md:gap-3 shrink-0">
            <div className="hidden sm:block w-48 md:w-56 lg:w-72">
              <GlobalSearch04 tenantSlug={tenantSlug} language={language} theme={theme} />
            </div>
            <HeaderCartIcon04 />
          </div>
        </div>

        {/* Mobile Search */}
        <div className="block sm:hidden w-full">
          <GlobalSearch04 tenantSlug={tenantSlug} language={language} theme={theme} />
        </div>
      </div>
    </header>
  );
}
