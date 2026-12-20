import { getStoreLogoUrl } from '@/utils/imageOptimizer';
import Link from 'next/link';
import { headers } from 'next/headers';
import GlobalSearch from '../ui/GlobalSearch';
import HeaderCartIcon02 from '../ui/HeaderCartIcon';
import { getTranslation } from '@/utils/translations';
import AnnouncementBar from '@/components/AnnouncementBar';
import { getTheme } from '@/core/api/store';
import { HiOutlineHome, HiOutlineBuildingStorefront, HiOutlineSquares2X2 } from 'react-icons/hi2';

export default async function Header({ storeInfo }: { storeInfo: any }) {
  const headersList = await headers();
  const theme = await getTheme(headersList.get('x-tenant-slug') || 'main');
  const tenantSlug = headersList.get('x-tenant-slug') || 'main';
  const language = theme?.language || 'en';
  const t = (key: any) => getTranslation(language, key);

  return (
    <>
      <header className="py-4 border-b border-gray-100 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col md:flex-row items-center gap-4 justify-between">
          <div className="flex w-full md:w-auto items-center justify-between gap-2 min-w-0">
            <div className="text-sm sm:text-lg md:text-xl lg:text-2xl font-bold tracking-tight min-w-0 flex-1 md:flex-initial">
              <Link prefetch={false} href="/" className="flex items-center gap-2 sm:gap-3 min-w-0">
                {storeInfo?.logo && (
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full overflow-hidden shrink-0 aspect-square flex items-center justify-center bg-gray-50 border border-gray-100 shadow-2xs">
                    <img src={getStoreLogoUrl(storeInfo.logo)} alt={storeInfo?.name || 'Minimal Store'} className="w-full h-full object-cover rounded-full aspect-square" />
                  </div>
                )}
                <span
                  style={theme?.storeTitleFont ? { fontFamily: `'${theme.storeTitleFont}', sans-serif` } : undefined}
                  className="store-title-font uppercase tracking-wider truncate"
                >
                  {storeInfo?.name || 'Minimal Store'}
                </span>
              </Link>
            </div>
            <div className="md:hidden flex items-center gap-0.5 sm:gap-1.5 text-gray-800 shrink-0">
              <Link prefetch={false} href="/" aria-label={t('home') || 'Home'} title={t('home') || 'Home'} className="p-1 sm:p-1.5 text-gray-700 hover:text-black transition-colors">
                <HiOutlineHome className="w-4 h-4 sm:w-[17px] sm:h-[17px]" strokeWidth={2} />
              </Link>
              <Link prefetch={false} href="/products" aria-label={t('shop') || 'Shop'} title={t('shop') || 'Shop'} className="p-1 sm:p-1.5 text-gray-700 hover:text-black transition-colors">
                <HiOutlineBuildingStorefront className="w-4 h-4 sm:w-[17px] sm:h-[17px]" strokeWidth={2} />
              </Link>
              <Link prefetch={false} href="/categories" aria-label={t('categories') || 'Categories'} title={t('categories') || 'Categories'} className="p-1 sm:p-1.5 text-gray-700 hover:text-black transition-colors">
                <HiOutlineSquares2X2 className="w-4 h-4 sm:w-[17px] sm:h-[17px]" strokeWidth={2} />
              </Link>
              <HeaderCartIcon02 />
            </div>
          </div>
          
          {/* Search Bar - Full width on mobile, centered on desktop */}
          <div className="w-full md:flex-1 md:max-w-xl mx-0 md:mx-4">
            <GlobalSearch tenantSlug={tenantSlug} />
          </div>
          <nav className="hidden md:flex lg:hidden items-center gap-1.5 text-gray-800 shrink-0">
            <Link prefetch={false} href="/" aria-label={t('home') || 'Home'} title={t('home') || 'Home'} className="p-1 text-gray-700 hover:text-black transition-colors">
              <HiOutlineHome className="w-[18px] h-[18px]" strokeWidth={2} />
            </Link>
            <Link prefetch={false} href="/products" aria-label={t('shop') || 'Shop'} title={t('shop') || 'Shop'} className="p-1 text-gray-700 hover:text-black transition-colors">
              <HiOutlineBuildingStorefront className="w-[18px] h-[18px]" strokeWidth={2} />
            </Link>
            <Link prefetch={false} href="/categories" aria-label={t('categories') || 'Categories'} title={t('categories') || 'Categories'} className="p-1 text-gray-700 hover:text-black transition-colors">
              <HiOutlineSquares2X2 className="w-[18px] h-[18px]" strokeWidth={2} />
            </Link>
            <HeaderCartIcon02 />
          </nav>
          <nav className="hidden lg:flex items-center space-x-8 text-sm font-medium">
            <Link prefetch={false} href="/" className="hover:text-gray-500 transition-colors">{t('home') || 'Home'}</Link>
            <Link prefetch={false} href="/products" className="hover:text-gray-500 transition-colors">{t('shop') || 'Shop'}</Link>
            <HeaderCartIcon02 />
          </nav>
        </div>
      </header>
    </>
  );
}
