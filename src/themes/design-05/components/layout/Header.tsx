import { getStoreLogoUrl } from '@/utils/imageOptimizer';
import React from 'react';
import Link from 'next/link';
import { headers } from 'next/headers';
import HeaderCartIcon05 from '../ui/HeaderCartIcon';
import GlobalSearch05 from '../ui/GlobalSearch';
import { getTranslation } from '@/utils/translations';
import AnnouncementBar from '@/components/AnnouncementBar';
import { getTheme, getStoreInfo } from '@/core/api/store';
import { HiOutlineHome, HiOutlineBuildingStorefront, HiOutlineSquares2X2 } from 'react-icons/hi2';

export default async function Header05({ storeInfo }: { storeInfo?: any }) {
  const headersList = await headers();
  const tenantSlug = headersList.get('x-tenant-slug') || 'main';
  const theme = await getTheme(tenantSlug);
  
  const language = theme?.language || "en";
  const t = (key: any) => getTranslation(language || 'en', key);

  const info = storeInfo || await getStoreInfo(tenantSlug);

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 transition-all duration-300">
      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-12 py-3 sm:py-4 flex flex-col gap-3 sm:gap-4">
        <div className="flex items-center justify-between gap-2 sm:gap-4 lg:gap-8 h-12 min-w-0">
          {/* Brand */}
          <Link prefetch={false} href="/" className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 lg:flex-initial group">
            {info?.logo ? (
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full overflow-hidden shrink-0 aspect-square flex items-center justify-center bg-gray-50 border border-gray-100 shadow-2xs group-hover:scale-105 transition-transform">
                <img src={getStoreLogoUrl(info.logo)} alt={info?.name || 'Store'} className="w-full h-full object-cover rounded-full aspect-square" />
              </div>
            ) : (
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-slate-900 text-white rounded-full flex items-center justify-center font-bold text-xs sm:text-sm shadow-xs group-hover:scale-105 transition-transform shrink-0 aspect-square">
                {(info?.name || tenantSlug).charAt(0).toUpperCase()}
              </div>
            )}
            <span
              style={theme?.storeTitleFont ? { fontFamily: `'${theme.storeTitleFont}', sans-serif` } : undefined}
              className="store-title-font text-sm sm:text-lg md:text-xl font-bold tracking-tight text-gray-900 uppercase truncate"
            >
              {info?.name || tenantSlug}
            </span>
          </Link>

          {/* Small/Tablet Icon Navigation (<lg) */}
          <nav className="flex lg:hidden items-center gap-0.5 sm:gap-1.5 md:gap-2 text-gray-800 shrink-0">
            <Link prefetch={false} href="/" aria-label={t('discover') || 'Discover'} title={t('discover') || 'Discover'} className="p-1 sm:p-1.5 text-gray-700 hover:text-black transition-colors">
              <HiOutlineHome className="w-4 h-4 sm:w-[17px] sm:h-[17px] md:w-[18px] md:h-[18px]" strokeWidth={2} />
            </Link>
            <Link prefetch={false} href="/products" aria-label={t('collections') || 'Collection'} title={t('collections') || 'Collection'} className="p-1 sm:p-1.5 text-gray-700 hover:text-black transition-colors">
              <HiOutlineBuildingStorefront className="w-4 h-4 sm:w-[17px] sm:h-[17px] md:w-[18px] md:h-[18px]" strokeWidth={2} />
            </Link>
            <Link prefetch={false} href="/categories" aria-label={t('categories') || 'Categories'} title={t('categories') || 'Categories'} className="p-1 sm:p-1.5 text-gray-700 hover:text-black transition-colors">
              <HiOutlineSquares2X2 className="w-4 h-4 sm:w-[17px] sm:h-[17px] md:w-[18px] md:h-[18px]" strokeWidth={2} />
            </Link>
          </nav>

          {/* Desktop Navigation (lg+) */}
          <nav className="hidden lg:flex items-center gap-8 text-[15px] font-medium text-gray-500">
            <Link prefetch={false} href="/" className="hover:text-black transition-colors">{t('discover') || 'Discover'}</Link>
            <Link prefetch={false} href="/products" className="hover:text-black transition-colors">{t('collections') || 'Collection'}</Link>
            <Link prefetch={false} href="/categories" className="hover:text-black transition-colors">{t('categories') || 'Categories'}</Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-2.5 md:gap-4 shrink-0">
            <div className="hidden lg:block w-72">
              <GlobalSearch05 tenantSlug={tenantSlug} />
            </div>
            <div className="w-px h-6 bg-gray-200 hidden md:block"></div>
            <HeaderCartIcon05 />
          </div>
        </div>
        
        {/* Mobile Search */}
        <div className="block lg:hidden w-full">
          <GlobalSearch05 tenantSlug={tenantSlug} />
        </div>
      </div>
    </header>
  );
}
