'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ChevronRight, Truck, Home as HomeIcon, ShoppingBag, Grid } from 'lucide-react';
import { getStoreLogoUrl } from '@/utils/imageOptimizer';
import LanguageSwitcher from '@/components/ui/LanguageSwitcher';

export default function HeaderNavClient08({
  info,
  tenantSlug,
  categories = [],
  theme,
}: {
  info?: any;
  tenantSlug: string;
  categories?: any[];
  theme?: any;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const isBn = theme?.language === 'bn';

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const brandName = info?.name || tenantSlug || 'Store';
  const accentColor = theme?.primaryColor || '#ea580c';
  const brandTitleStyle: React.CSSProperties = {
    ...(theme?.storeTitleFont ? { fontFamily: `'${theme.storeTitleFont}', sans-serif` } : {}),
    ...(theme?.storeTitleColor ? { color: theme.storeTitleColor } : {}),
  };

  return (
    <>
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 lg:flex-initial">
        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open mobile menu"
          className="lg:hidden p-1.5 -ml-1 text-slate-800 hover:text-black rounded-lg hover:bg-slate-100 transition-colors flex items-center justify-center cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Brand Logo & Name */}
        <Link
          href="/"
          prefetch={false}
          className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1 lg:flex-initial group py-1"
        >
          {info?.logo ? (
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full overflow-hidden border border-slate-200 bg-white shrink-0 flex items-center justify-center">
              <img
                src={getStoreLogoUrl(info.logo)}
                alt={brandName}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-full text-white flex items-center justify-center font-bold text-[17px] shrink-0"
              style={{ backgroundColor: accentColor }}
            >
              {brandName.charAt(0).toUpperCase()}
            </div>
          )}
          <span
            className="store-title-font font-heading font-bold text-[13px] sm:text-[16px] md:text-[18px] lg:text-[20px] tracking-wide text-slate-900 truncate"
            style={brandTitleStyle}
          >
            {brandName}
          </span>
        </Link>
      </div>

      {/* Mobile Drawer */}
      {mounted &&
        mobileMenuOpen &&
        createPortal(
          <div className="fixed inset-0 z-[100] lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative w-[82%] max-w-[320px] bg-white h-full shadow-2xl flex flex-col z-10 overflow-hidden">
              {/* Drawer Header */}
              <div
                className="px-4 py-3.5 text-white flex items-center justify-between"
                style={{ backgroundColor: theme?.headerBgColor || '#0f2922' }}
              >
                <span className="font-heading font-bold text-[17px] truncate">{brandName}</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Links */}
              <div className="flex-1 overflow-y-auto py-3 px-3 space-y-1">
                <Link
                  href="/"
                  prefetch={false}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[17px] font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <HomeIcon className="w-4 h-4 text-slate-500" />
                  <span>{isBn ? 'হোম' : 'Home'}</span>
                </Link>
                <Link
                  href="/products"
                  prefetch={false}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[17px] font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <ShoppingBag className="w-4 h-4 text-slate-500" />
                  <span>{isBn ? 'সব পণ্য' : 'All Products'}</span>
                </Link>
                <Link
                  href="/categories"
                  prefetch={false}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[17px] font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Grid className="w-4 h-4 text-slate-500" />
                  <span>{isBn ? 'সকল ক্যাটাগরি' : 'All Categories'}</span>
                </Link>
                <Link
                  href="/track-order"
                  prefetch={false}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[17px] font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Truck className="w-4 h-4 text-slate-500" />
                  <span>{isBn ? 'অর্ডার ট্র্যাক' : 'Track Order'}</span>
                </Link>

                {categories.length > 0 && (
                  <div className="pt-3 mt-3 border-t border-slate-100">
                    <p className="px-3 text-[14px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      {isBn ? 'ক্যাটাগরি সমূহ' : 'Categories'}
                    </p>
                    {categories.map((cat: any) => (
                      <Link
                        key={cat._id || cat.slug}
                        href={`/category/${encodeURIComponent(cat.slug || cat._id)}`}
                        prefetch={false}
                        className="flex items-center justify-between px-3 py-2 rounded-lg text-[15px] font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <span className="truncate">{cat.name}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-3 border-t border-slate-100 flex items-center justify-between bg-slate-50">
                <span className="text-[15px] font-medium text-slate-600">
                  {isBn ? 'ভাষা' : 'Language'}
                </span>
                <LanguageSwitcher compact />
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
