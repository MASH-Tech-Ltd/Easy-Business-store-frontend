import { getStoreLogoUrl } from '@/utils/imageOptimizer';
import Link from 'next/link';
import { headers } from 'next/headers';
import GlobalSearch from '../ui/GlobalSearch';
import HeaderCartIcon02 from '../ui/HeaderCartIcon';
import { getTranslation } from '@/utils/translations';
import AnnouncementBar from '@/components/AnnouncementBar';
import { getTheme } from '@/core/api/store';
import { getCategories } from '@/core/api/category';
import MobileThemeDrawer from '@/components/ui/MobileThemeDrawer';
import LanguageSwitcher from '@/components/ui/LanguageSwitcher';

export default async function Header({ storeInfo }: { storeInfo: any }) {
  const headersList = await headers();
  const tenantSlug = headersList.get('x-tenant-slug') || 'main';
  const [theme, categories] = await Promise.all([
    getTheme(tenantSlug),
    getCategories(tenantSlug),
  ]);
  const language = theme?.language || 'en';
  const t = (key: any) => getTranslation(language, key);

  return (
    <>
      <header className="py-3 lg:py-4 border-b border-gray-100 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-8 flex items-center gap-2 lg:gap-4 justify-between">
          {/* Mobile Header (like Theme 06): 3-line Menu + Logo + Search Icon + Cart */}
          <MobileThemeDrawer
            info={storeInfo}
            tenantSlug={tenantSlug}
            categories={categories}
            theme={theme}
          />
          <div className="flex lg:hidden items-center shrink-0">
            <HeaderCartIcon02 />
          </div>

          {/* Desktop Logo (lg+) */}
          <div className="hidden lg:block text-xl lg:text-2xl font-bold tracking-tight shrink-0">
            <Link prefetch={false} href="/" className="flex items-center gap-3">
              {storeInfo?.logo && (
                <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 aspect-square flex items-center justify-center bg-gray-50 border border-gray-100 shadow-2xs">
                  <img src={getStoreLogoUrl(storeInfo.logo)} alt={storeInfo?.name || 'Minimal Store'} className="w-full h-full object-cover rounded-full aspect-square" />
                </div>
              )}
              <span
                style={{
                  ...(theme?.storeTitleFont ? { fontFamily: `'${theme.storeTitleFont}', sans-serif` } : {}),
                  ...(theme?.storeTitleColor ? { color: theme.storeTitleColor } : {}),
                }}
                className="store-title-font uppercase tracking-wider text-gray-900 truncate"
              >
                {storeInfo?.name || 'Minimal Store'}
              </span>
            </Link>
          </div>
          
          {/* Desktop Search Bar (lg+) */}
          <div className="hidden lg:block flex-1 max-w-xl mx-4">
            <GlobalSearch tenantSlug={tenantSlug} />
          </div>
          <nav className="hidden lg:flex items-center space-x-6 text-sm font-medium">
            <Link prefetch={false} href="/" className="hover:text-gray-500 transition-colors">{t('home') || 'Home'}</Link>
            <Link prefetch={false} href="/products" className="hover:text-gray-500 transition-colors">{t('shop') || 'Shop'}</Link>
            <LanguageSwitcher compact />
            <HeaderCartIcon02 />
          </nav>
        </div>
      </header>
    </>
  );
}
