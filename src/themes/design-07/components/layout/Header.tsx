import React from 'react';
import Link from 'next/link';
import { headers } from 'next/headers';
import HeaderCartIcon07 from '../ui/HeaderCartIcon';
import GlobalSearch07 from '../ui/GlobalSearch';
import { getTheme, getStoreInfo } from '@/core/api/store';
import { getCategories } from '@/core/api/category';
import HeaderNavClient07 from './HeaderNavClient';
import LanguageSwitcher from '@/components/ui/LanguageSwitcher';

export default async function Header07({ storeInfo }: { storeInfo?: any }) {
  const headersList = await headers();
  const tenantSlug = headersList.get('x-tenant-slug') || 'main';

  const [theme, categoriesData] = await Promise.all([
    getTheme(tenantSlug),
    getCategories(tenantSlug),
  ]);

  const language = theme?.language || 'bn';
  const isBn = language === 'bn';

  const info = storeInfo || (await getStoreInfo(tenantSlug));
  const categories = categoriesData || [];

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
      <div className="max-w-[1400px] mx-auto px-2.5 sm:px-6 lg:px-10 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4 min-w-0">
        <HeaderNavClient07
          info={info}
          tenantSlug={tenantSlug}
          categories={categories}
          theme={theme}
        />

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <div className="hidden lg:block w-56 xl:w-64">
            <GlobalSearch07 tenantSlug={tenantSlug} theme={theme} />
          </div>

          <Link
            href="/track-order"
            prefetch={false}
            aria-label={isBn ? 'অর্ডার ট্র্যাক করুন' : 'Track Order'}
            className="text-slate-700 hover:text-slate-950 p-1.5 sm:p-2 rounded-lg hover:bg-slate-100 transition-colors hidden sm:flex items-center justify-center"
            title={isBn ? 'অর্ডার ট্র্যাক করুন' : 'Track Order'}
          >
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </Link>

          <div className="hidden lg:flex items-center">
            <LanguageSwitcher compact />
          </div>

          <HeaderCartIcon07 />
        </div>
      </div>

      {/* Mobile Quick Search Bar */}
      <div className="lg:hidden px-2.5 pb-2">
        <GlobalSearch07 tenantSlug={tenantSlug} theme={theme} />
      </div>
    </header>
  );
}
