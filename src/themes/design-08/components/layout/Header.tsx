import React from 'react';
import Link from 'next/link';
import { headers } from 'next/headers';
import { Truck } from 'lucide-react';
import HeaderCartIcon08 from '../ui/HeaderCartIcon';
import GlobalSearch08 from '../ui/GlobalSearch';
import { getTheme, getStoreInfo } from '@/core/api/store';
import { getCategories } from '@/core/api/category';
import HeaderNavClient08 from './HeaderNavClient';
import LanguageSwitcher from '@/components/ui/LanguageSwitcher';

export default async function Header08({ storeInfo }: { storeInfo?: any }) {
  const headersList = await headers();
  const tenantSlug = headersList.get('x-tenant-slug') || 'main';

  const [theme, categoriesData] = await Promise.all([
    getTheme(tenantSlug),
    getCategories(tenantSlug),
  ]);

  const language = theme?.language || 'bn';
  const isBn = language === 'bn';

  const info = storeInfo || (await getStoreInfo(tenantSlug));
  const categories = Array.isArray(categoriesData)
    ? categoriesData.filter((c: any) => c && c.name && (c.slug || c._id))
    : [];

  const navBgColor = theme?.headerBgColor || '#0f2922';

  return (
    <header className="sticky top-0 z-50 bg-white shadow-xs">
      {/* Row 1: Logo, Search, Actions */}
      <div className="max-w-[1400px] mx-auto px-2.5 sm:px-6 lg:px-10 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4 min-w-0">
        <HeaderNavClient08
          info={info}
          tenantSlug={tenantSlug}
          categories={categories}
          theme={theme}
        />

        {/* Center Desktop Search */}
        <div className="hidden lg:block flex-1 max-w-md mx-4">
          <GlobalSearch08 tenantSlug={tenantSlug} theme={theme} />
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-4 shrink-0">
          <Link
            href="/track-order"
            prefetch={false}
            aria-label={isBn ? 'অর্ডার ট্র্যাক' : 'Track Order'}
            className="hidden sm:flex flex-row items-center gap-1.5 text-slate-700 hover:text-orange-600 transition-colors px-2 py-1.5 rounded-lg hover:bg-slate-50"
          >
            <Truck className="w-5 h-5 sm:w-[21px] sm:h-[21px] shrink-0" strokeWidth={1.85} />
            <span className="text-[12px] sm:text-[13px] font-semibold whitespace-nowrap">
              {isBn ? 'ট্র্যাক অর্ডার' : 'Track Order'}
            </span>
          </Link>

          <div className="hidden lg:flex items-center">
            <LanguageSwitcher compact />
          </div>

          <HeaderCartIcon08 accentColor={theme?.primaryColor || '#ea580c'} isBn={isBn} />
        </div>
      </div>

      {/* Row 2: Desktop Dark Green Category Navigation Bar */}
      <nav
        aria-label="Primary Categories"
        style={{ backgroundColor: navBgColor }}
        className="hidden lg:block text-white border-t border-white/10"
      >
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 h-10 flex items-center gap-5 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          <Link
            href="/"
            prefetch={false}
            className="text-[15px] font-semibold text-white/95 hover:text-orange-300 transition-colors whitespace-nowrap shrink-0"
          >
            {isBn ? 'হোম' : 'Home'}
          </Link>
          <Link
            href="/products"
            prefetch={false}
            className="text-[15px] font-semibold text-white/95 hover:text-orange-300 transition-colors whitespace-nowrap shrink-0"
          >
            {isBn ? 'সব পণ্য' : 'All Products'}
          </Link>
          {categories.slice(0, 12).map((cat: any) => (
            <Link
              key={cat._id || cat.slug}
              href={`/category/${encodeURIComponent(cat.slug || cat._id)}`}
              prefetch={false}
              className="text-[15px] font-medium text-white/85 hover:text-orange-300 transition-colors whitespace-nowrap shrink-0"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </nav>

      {/* Mobile Quick Search Bar */}
      <div className="lg:hidden px-2.5 pb-2 bg-white border-b border-slate-100">
        <GlobalSearch08 tenantSlug={tenantSlug} theme={theme} />
      </div>
    </header>
  );
}
