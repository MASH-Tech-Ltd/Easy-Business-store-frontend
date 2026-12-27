'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, Search, ChevronRight, Loader2 } from 'lucide-react';
import { HiOutlineHome, HiOutlineBuildingStorefront, HiOutlineSquares2X2 } from 'react-icons/hi2';
import { getStoreLogoUrl, getSearchThumbnailUrl } from '@/utils/imageOptimizer';
import { parseEncodedResponse } from '@/utils/apiPayload';
import LanguageSwitcher from '@/components/ui/LanguageSwitcher';

interface MobileThemeDrawerProps {
  info?: any;
  tenantSlug: string;
  categories?: any[];
  theme?: any;
  dark?: boolean;
  showMobileLogo?: boolean;
}

export default function MobileThemeDrawer({
  info,
  tenantSlug,
  categories = [],
  theme,
  dark = false,
  showMobileLogo = true,
}: MobileThemeDrawerProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const isBn = theme?.language === 'bn';
  const brandName = info?.name || tenantSlug || 'Store';
  const brandTitleStyle: React.CSSProperties = {
    ...(theme?.storeTitleFont ? { fontFamily: `'${theme.storeTitleFont}', sans-serif` } : {}),
    ...(theme?.storeTitleColor ? { color: theme.storeTitleColor } : {}),
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen || mobileSearchOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen, mobileSearchOpen]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    let cancelled = false;
    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?query=${encodeURIComponent(trimmed)}&limit=8`);
        const json = await parseEncodedResponse(res);
        if (!cancelled) {
          setSearchResults(Array.isArray(json?.data?.data) ? json.data.data : []);
        }
      } catch {
        if (!cancelled) setSearchResults([]);
      } finally {
        if (!cancelled) setIsSearching(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, tenantSlug]);

  const closeAllAndClear = () => {
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    setSearchQuery('');
    setSearchResults([]);
  };

  const renderSearchResults = (compact = false) => {
    const trimmed = searchQuery.trim();
    if (!trimmed) return null;

    return (
      <div
        className={`mt-2.5 rounded-xl border overflow-hidden ${
          dark ? 'bg-[#111] border-white/15 text-white' : 'bg-white border-gray-200 text-gray-900'
        }`}
      >
        <div className={`${compact ? 'max-h-[240px]' : 'max-h-[55vh]'} overflow-y-auto divide-y ${dark ? 'divide-white/10' : 'divide-gray-100'}`}>
          {isSearching ? (
            <div className="p-4 flex items-center justify-center gap-2 text-xs sm:text-sm text-gray-400">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>{isBn ? 'খোঁজা হচ্ছে...' : 'Searching...'}</span>
            </div>
          ) : searchResults.length > 0 ? (
            <>
              {searchResults.map((product: any) => {
                const imgUrl = product.images?.[0]?.secure_url || product.image?.secure_url || product.image;
                const price = product.discountedPrice || product.originalPrice || product.price || 0;
                const slug = product.slug || product._id || product.id;
                return (
                  <Link
                    key={product._id || product.id || slug}
                    href={`/product/${slug}`}
                    prefetch={false}
                    onClick={closeAllAndClear}
                    className={`flex items-center gap-3 p-2.5 transition-colors ${
                      dark ? 'hover:bg-white/5' : 'hover:bg-gray-50'
                    }`}
                  >
                    <div
                      className={`w-11 h-11 rounded-lg overflow-hidden shrink-0 border ${
                        dark ? 'bg-black border-white/15' : 'bg-gray-50 border-gray-100'
                      }`}
                    >
                      {imgUrl ? (
                        <img
                          src={getSearchThumbnailUrl(imgUrl)}
                          alt={product.title || product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400">
                          No img
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs sm:text-sm font-semibold truncate ${dark ? 'text-white' : 'text-gray-900'}`}>
                        {product.title || product.name}
                      </p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={`text-xs font-bold ${dark ? 'text-cyan-400' : 'text-gray-900'}`}>
                          {theme?.currencySymbol || '৳'} {Number(price).toLocaleString()}
                        </span>
                        {product.originalPrice && product.originalPrice > price && (
                          <span className="text-[11px] text-gray-400 line-through">
                            {theme?.currencySymbol || '৳'} {Number(product.originalPrice).toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
              <Link
                href={`/products?search=${encodeURIComponent(trimmed)}`}
                prefetch={false}
                onClick={closeAllAndClear}
                className={`block p-2.5 text-center text-xs font-semibold transition-colors ${
                  dark
                    ? 'bg-white/5 text-cyan-400 hover:bg-white/10'
                    : 'bg-gray-50 text-gray-800 hover:bg-gray-100'
                }`}
              >
                {isBn ? `"${trimmed}" এর সব ফলাফল দেখুন` : `View all results for "${trimmed}"`}
              </Link>
            </>
          ) : (
            <div className="p-4 text-center text-xs sm:text-sm text-gray-400">
              {isBn ? `"${trimmed}" এর কোনো পণ্য পাওয়া যায়নি` : `No products found for "${trimmed}"`}
            </div>
          )}
        </div>
      </div>
    );
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    router.push(`/products?search=${encodeURIComponent(q)}`);
  };

  const validCategories = React.useMemo(() => {
    if (!Array.isArray(categories)) return [];
    return categories.filter(
      (c: any) => c && typeof c.name === 'string' && c.name.trim() && (c.slug || c._id)
    );
  }, [categories]);

  return (
    <>
      {/* Mobile Left: 3-line Hamburger + Optional Logo/Name */}
      <div className="flex lg:hidden items-center gap-2 min-w-0 flex-1">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open mobile menu"
          className={`p-1.5 -ml-1 rounded-xl transition-colors flex items-center justify-center cursor-pointer active:scale-95 shrink-0 ${
            dark
              ? 'text-white hover:text-cyan-400 hover:bg-white/10'
              : 'text-gray-800 hover:text-black hover:bg-gray-100'
          }`}
        >
          <Menu className="w-5 h-5" />
        </button>

        {showMobileLogo && (
          <Link
            href="/"
            prefetch={false}
            className="flex items-center gap-2 min-w-0 flex-1 group py-0.5"
          >
            {info?.logo ? (
              <div
                className={`w-8 h-8 rounded-full overflow-hidden shrink-0 aspect-square flex items-center justify-center border ${
                  dark ? 'border-white/20 bg-white/5' : 'border-gray-200/90 bg-gray-50 shadow-2xs'
                }`}
              >
                <img
                  src={getStoreLogoUrl(info.logo)}
                  alt={brandName}
                  className="w-full h-full object-cover rounded-full aspect-square"
                />
              </div>
            ) : (
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs aspect-square shrink-0 ${
                  dark ? 'bg-white/10 text-white border border-white/20' : 'bg-black text-white shadow-2xs'
                }`}
              >
                {(brandName || 'S').charAt(0).toUpperCase()}
              </div>
            )}
            <span
              style={brandTitleStyle}
              className={`store-title-font text-sm font-bold tracking-wider uppercase truncate ${
                dark ? 'text-white' : 'text-gray-900'
              }`}
            >
              {brandName}
            </span>
          </Link>
        )}
      </div>

      {/* Mobile Quick Nav Icons + Search Icon Toggle */}
      <div className="flex lg:hidden items-center gap-0.5 sm:gap-1 shrink-0">
        <Link
          href="/"
          prefetch={false}
          aria-label={isBn ? 'হোম' : 'Home'}
          title={isBn ? 'হোম' : 'Home'}
          className={`p-1.5 rounded-lg transition-colors ${
            dark
              ? 'text-white hover:text-cyan-400'
              : 'text-gray-700 hover:text-black hover:bg-gray-100'
          }`}
        >
          <HiOutlineHome className="w-[17px] h-[17px]" strokeWidth={2} />
        </Link>
        <Link
          href="/products"
          prefetch={false}
          aria-label={isBn ? 'সব পণ্য' : 'All Products'}
          title={isBn ? 'সব পণ্য' : 'All Products'}
          className={`p-1.5 rounded-lg transition-colors ${
            dark
              ? 'text-white hover:text-cyan-400'
              : 'text-gray-700 hover:text-black hover:bg-gray-100'
          }`}
        >
          <HiOutlineBuildingStorefront className="w-[17px] h-[17px]" strokeWidth={2} />
        </Link>
        <Link
          href="/categories"
          prefetch={false}
          aria-label={isBn ? 'ক্যাটাগরি' : 'Categories'}
          title={isBn ? 'ক্যাটাগরি' : 'Categories'}
          className={`p-1.5 rounded-lg transition-colors ${
            dark
              ? 'text-white hover:text-cyan-400'
              : 'text-gray-700 hover:text-black hover:bg-gray-100'
          }`}
        >
          <HiOutlineSquares2X2 className="w-[17px] h-[17px]" strokeWidth={2} />
        </Link>
        <button
          type="button"
          onClick={() => setMobileSearchOpen(true)}
          aria-label="Open search"
          className={`p-1.5 rounded-lg transition-colors flex items-center justify-center cursor-pointer active:scale-95 ${
            dark
              ? 'text-white hover:text-cyan-400 hover:bg-white/10'
              : 'text-gray-700 hover:text-black hover:bg-gray-100'
          }`}
        >
          <Search className="w-[17px] h-[17px]" />
        </button>
      </div>

      {/* Full-Screen Mobile Search Modal */}
      {mounted &&
        mobileSearchOpen &&
        createPortal(
          <div className="fixed inset-0 z-[999999] bg-black/60 backdrop-blur-xs flex flex-col justify-start p-3 sm:p-6">
            <div
              className={`rounded-2xl shadow-2xl p-4 w-full max-w-lg mx-auto ${
                dark ? 'bg-[#0a0a0a] border border-white/15 text-white' : 'bg-white text-gray-900'
              }`}
            >
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      isBn ? 'পণ্য বা ক্যাটাগরি খুঁজুন...' : 'Search products, categories...'
                    }
                    autoFocus
                    className={`w-full pl-10 pr-9 py-2.5 rounded-full border text-sm focus:outline-none ${
                      dark
                        ? 'bg-[#111] border-white/20 text-white placeholder:text-gray-500 focus:border-cyan-400'
                        : 'bg-gray-50 border-gray-200 text-gray-900 placeholder:text-gray-400 focus:border-gray-900'
                    }`}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSearchResults([]);
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-gray-400 hover:text-gray-600 cursor-pointer"
                      aria-label="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setMobileSearchOpen(false)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                    dark
                      ? 'bg-white/10 hover:bg-white/20 text-white'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                  aria-label="Close search"
                >
                  <X className="w-5 h-5" />
                </button>
              </form>
              {renderSearchResults(false)}
            </div>
            <div className="flex-1 w-full" onClick={() => setMobileSearchOpen(false)} />
          </div>,
          document.body
        )}

      {/* Mobile Slide-Out Drawer Menu (matches Theme 06 design) */}
      {mounted &&
        mobileMenuOpen &&
        createPortal(
          <div className="fixed inset-0 z-[999999] flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/60 transition-opacity"
              onClick={() => setMobileMenuOpen(false)}
            />

            <div
              className={`relative w-[85%] max-w-sm h-full min-h-[100dvh] shadow-2xl flex flex-col justify-between z-10 overflow-y-auto ${
                dark ? 'bg-[#050505] text-white border-r border-white/15' : 'bg-white text-gray-900'
              }`}
            >
              <div>
                {/* Drawer Header */}
                <div
                  className={`p-4 sm:p-5 border-b flex items-center justify-between ${
                    dark ? 'border-white/10' : 'border-gray-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {info?.logo ? (
                      <div
                        className={`w-9 h-9 rounded-full overflow-hidden border aspect-square shrink-0 flex items-center justify-center ${
                          dark ? 'border-white/20 bg-white/5' : 'border-gray-200 bg-gray-50'
                        }`}
                      >
                        <img
                          src={getStoreLogoUrl(info.logo)}
                          alt={brandName}
                          className="w-full h-full object-cover rounded-full aspect-square"
                        />
                      </div>
                    ) : (
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs aspect-square shrink-0 ${
                          dark ? 'bg-white/10 text-white' : 'bg-black text-white'
                        }`}
                      >
                        {(brandName || 'S').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span
                      style={brandTitleStyle}
                      className={`store-title-font text-base font-bold tracking-wider uppercase truncate ${
                        dark ? 'text-white' : 'text-gray-900'
                      }`}
                    >
                      {brandName}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                      dark
                        ? 'bg-white/10 hover:bg-white/20 text-white'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                    aria-label="Close menu"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Drawer Quick Search */}
                <div className={`p-4 border-b ${dark ? 'border-white/10' : 'border-gray-100'}`}>
                  <form onSubmit={handleSearchSubmit} className="relative">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={
                        isBn ? 'পণ্য বা ক্যাটাগরি খুঁজুন...' : 'Search products, categories...'
                      }
                      className={`w-full pl-10 pr-9 py-2 rounded-full border text-xs sm:text-sm focus:outline-none ${
                        dark
                          ? 'bg-[#111] border-white/20 text-white placeholder:text-gray-500 focus:border-cyan-400'
                          : 'bg-gray-50/70 border-gray-200 text-gray-900 placeholder:text-gray-400 focus:border-gray-900'
                      }`}
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSearchResults([]);
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-gray-400 hover:text-gray-600 cursor-pointer"
                        aria-label="Clear search"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </form>
                  {renderSearchResults(true)}
                </div>

                {/* Drawer Navigation Links */}
                <div className="p-4 space-y-1">
                  <Link
                    href="/"
                    prefetch={false}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between p-3 rounded-xl text-sm font-semibold transition-colors ${
                      pathname === '/'
                        ? dark
                          ? 'bg-white/10 text-cyan-400'
                          : 'bg-gray-100 text-black'
                        : dark
                          ? 'text-gray-200 hover:bg-white/5'
                          : 'text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <span>{isBn ? 'হোম' : 'Home'}</span>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </Link>

                  <Link
                    href="/products"
                    prefetch={false}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between p-3 rounded-xl text-sm font-semibold transition-colors ${
                      pathname.startsWith('/products')
                        ? dark
                          ? 'bg-white/10 text-cyan-400'
                          : 'bg-gray-100 text-black'
                        : dark
                          ? 'text-gray-200 hover:bg-white/5'
                          : 'text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <span>{isBn ? 'সব পণ্য' : 'Shop Collection'}</span>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </Link>

                  <Link
                    href="/categories"
                    prefetch={false}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between p-3 rounded-xl text-sm font-semibold transition-colors ${
                      pathname.startsWith('/categories')
                        ? dark
                          ? 'bg-white/10 text-cyan-400'
                          : 'bg-gray-100 text-black'
                        : dark
                          ? 'text-gray-200 hover:bg-white/5'
                          : 'text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <span>{isBn ? 'সকল ক্যাটাগরি' : 'All Categories'}</span>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </Link>

                  <Link
                    href="/track-order"
                    prefetch={false}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between p-3 rounded-xl text-sm font-semibold transition-colors ${
                      pathname.startsWith('/track-order')
                        ? dark
                          ? 'bg-white/10 text-cyan-400'
                          : 'bg-gray-100 text-black'
                        : dark
                          ? 'text-gray-200 hover:bg-white/5'
                          : 'text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    <span>{isBn ? 'অর্ডার ট্র্যাক করুন' : 'Track Your Order'}</span>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </Link>
                </div>

                {/* Shop by Category */}
                {validCategories.length > 0 && (
                  <div className={`p-4 border-t ${dark ? 'border-white/10' : 'border-gray-100'}`}>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 px-3 block mb-2">
                      {isBn ? 'ক্যাটাগরি সমূহ' : 'Shop by Category'}
                    </span>
                    <div className="space-y-1">
                      {validCategories.slice(0, 10).map((c: any) => {
                        const cSlug = c.slug || c._id;
                        const cUrl = `/category/${encodeURIComponent(cSlug)}`;
                        return (
                          <Link
                            key={c._id}
                            href={cUrl}
                            prefetch={false}
                            onClick={() => setMobileMenuOpen(false)}
                            className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                              dark
                                ? 'text-gray-300 hover:text-cyan-400 hover:bg-white/5'
                                : 'text-gray-700 hover:text-black hover:bg-gray-50'
                            }`}
                          >
                            <span className="truncate">{c.name}</span>
                            <ChevronRight className="w-3.5 h-3.5 text-gray-300 shrink-0" />
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Drawer Footer */}
              <div
                className={`p-4 sm:p-5 border-t ${
                  dark ? 'border-white/10 bg-black' : 'border-gray-100 bg-gray-50/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className={`text-xs font-semibold ${dark ? 'text-gray-300' : 'text-gray-600'}`}>
                    {isBn ? 'ভাষা / Language' : 'Language'}
                  </span>
                  <LanguageSwitcher dark={dark} compact />
                </div>
                {info?.contactPhone && (
                  <p className={`text-xs mb-1 ${dark ? 'text-gray-300' : 'text-gray-600'}`}>
                    📞 {isBn ? 'হটলাইন:' : 'Hotline:'}{' '}
                    <a
                      href={`tel:${info.contactPhone}`}
                      className={`font-semibold hover:underline ${
                        dark ? 'text-white' : 'text-gray-900'
                      }`}
                    >
                      {info.contactPhone}
                    </a>
                  </p>
                )}
                <p className="text-[11px] text-gray-400 mt-1">
                  {isBn ? 'সারা দেশে দ্রুত ডেলিভারি' : 'Fast Delivery Across Bangladesh'}
                </p>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
