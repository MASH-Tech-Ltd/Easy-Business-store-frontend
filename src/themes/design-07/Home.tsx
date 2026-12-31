import React from 'react';
import Link from 'next/link';
import { getCategoryCardImageUrl } from '@/utils/imageOptimizer';
import { getStoreInfo, getTheme } from '@/core/api/store';
import { getProducts, getBestsellingProducts, getNewArrivalsProducts } from '@/core/api/product';
import { getCategories } from '@/core/api/category';
import Header07 from './components/layout/Header';
import Footer07 from './components/layout/Footer';
import ProductCard07 from './components/ui/ProductCard';
import HeroBannerSlider07 from './components/ui/HeroBannerSlider';
import { ArrowRight } from 'lucide-react';

export default async function Design07Home({
  tenantSlug,
}: {
  tenantSlug: string;
}) {
  const [products, bestsellers, newArrivals, categories, storeInfo, theme] =
    await Promise.all([
      getProducts(tenantSlug, 'limit=25&sort=random'),
      getBestsellingProducts(tenantSlug, 10),
      getNewArrivalsProducts(tenantSlug, 10),
      getCategories(tenantSlug),
      getStoreInfo(tenantSlug),
      getTheme(tenantSlug),
    ]);

  const isBn = theme?.language === 'bn';

  if (tenantSlug === 'main') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <h1 className="font-heading text-2xl sm:text-4xl font-bold text-slate-900">
          {isBn ? 'অনলাইন স্টোরে স্বাগতম' : 'Welcome to Online Store'}
        </h1>
      </div>
    );
  }

  const displayCategories = categories && categories.length > 0 ? categories.slice(0, 6) : [];
  const displayBestsellers = (bestsellers || []).slice(0, 10);
  const displayNewArrivals = (newArrivals || []).slice(0, 10);
  const displayProducts = (products || []).slice(0, 10);
  const accentColor = theme?.primaryColor || '#2563eb';

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col text-slate-900 overflow-x-hidden">
      <Header07 storeInfo={storeInfo} />

      <main className="flex-1 pb-10 sm:pb-14">
        {/* 1. Left-Aligned Modern Hero Banner */}
        <HeroBannerSlider07 banner={theme?.banner} theme={theme} />

        {/* 2. Categories Grid (Title cleanly below image) */}
        {displayCategories.length > 0 && (
          <section className="px-2.5 sm:px-6 lg:px-10 pt-6 sm:pt-10 max-w-[1400px] mx-auto w-full">
            <div className="flex items-center justify-between mb-3 sm:mb-5 gap-2">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <span
                  className="w-1 h-4 sm:h-6 rounded-full shrink-0"
                  style={{ backgroundColor: accentColor }}
                />
                <h2 className="font-heading text-xs sm:text-xl font-bold text-slate-900 whitespace-nowrap truncate">
                  {isBn ? 'ক্যাটাগরি সমূহ' : 'Shop by Category'}
                </h2>
              </div>
              <Link
                prefetch={false}
                href="/categories"
                className="inline-flex items-center gap-1 text-[10px] sm:text-sm font-semibold text-slate-700 hover:text-slate-950 px-2 py-0.5 sm:px-3.5 sm:py-1.5 rounded-md sm:rounded-lg bg-white border border-slate-200 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{isBn ? 'সব দেখুন' : 'All Categories'}</span>
                <ArrowRight className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 shrink-0" />
              </Link>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3.5">
              {displayCategories.map((c: any) => {
                const img = c.image?.secure_url || c.image?.url || c.image;
                const linkHref = `/category/${encodeURIComponent(c.slug || c._id)}`;
                return (
                  <Link
                    prefetch={false}
                    key={c._id}
                    href={linkHref}
                    className="group bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-1.5 sm:p-2.5 flex flex-col items-center transition-colors"
                  >
                    <div className="w-full aspect-square rounded-lg bg-slate-50 overflow-hidden mb-1.5 sm:mb-2">
                      {img ? (
                        <img
                          src={getCategoryCardImageUrl(img)}
                          alt={c.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300 text-[10px] font-semibold">
                          {isBn ? 'ছবি নেই' : 'No Image'}
                        </div>
                      )}
                    </div>
                    <span className="text-[10px] sm:text-xs font-semibold text-slate-800 text-center line-clamp-1 w-full">
                      {c.name}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* 3. Featured Products */}
        <section className="px-2.5 sm:px-6 lg:px-10 pt-7 sm:pt-12 max-w-[1400px] mx-auto w-full">
          <div className="flex items-center justify-between mb-3.5 sm:mb-6 gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <span
                className="w-1 h-4 sm:h-6 rounded-full shrink-0"
                style={{ backgroundColor: accentColor }}
              />
              <div className="min-w-0">
                <h2 className="font-heading text-xs sm:text-xl font-bold text-slate-900 whitespace-nowrap truncate">
                  {isBn ? 'বিশেষ পণ্যসমূহ' : 'Featured Products'}
                </h2>
                <p className="text-[11px] sm:text-xs text-slate-500 hidden sm:block">
                  {isBn ? 'সেরা অফারে বাছাইকৃত পণ্য' : 'Handpicked products at great prices'}
                </p>
              </div>
            </div>
            <Link
              prefetch={false}
              href="/products"
              className="inline-flex items-center gap-1 text-[10px] sm:text-sm font-semibold text-slate-700 hover:text-slate-950 px-2 py-0.5 sm:px-3.5 sm:py-1.5 rounded-md sm:rounded-lg bg-white border border-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{isBn ? 'সব পণ্য' : 'View All'}</span>
              <ArrowRight className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 shrink-0" />
            </Link>
          </div>

          {displayProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-4">
              {displayProducts.map((p: any) => (
                <ProductCard07 key={p._id} product={p} theme={theme} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white border border-slate-200 rounded-xl p-6">
              <p className="text-slate-500 text-xs sm:text-sm">
                {isBn ? 'কোনো পণ্য পাওয়া যায়নি।' : 'No products found yet.'}
              </p>
            </div>
          )}
        </section>

        {/* 4. Best Selling Products */}
        {displayBestsellers.length > 0 && (
          <section className="px-2.5 sm:px-6 lg:px-10 pt-7 sm:pt-12 max-w-[1400px] mx-auto w-full">
            <div className="flex items-center justify-between mb-3.5 sm:mb-6 gap-2">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <span
                  className="w-1 h-4 sm:h-6 rounded-full shrink-0"
                  style={{ backgroundColor: accentColor }}
                />
                <h3 className="font-heading text-xs sm:text-xl font-bold text-slate-900 whitespace-nowrap truncate">
                  {isBn ? 'সেরা বিক্রিত পণ্য' : 'Best Selling'}
                </h3>
              </div>
              <Link
                prefetch={false}
                href="/products?sort=sales"
                className="inline-flex items-center gap-1 text-[10px] sm:text-sm font-semibold text-slate-700 hover:text-slate-950 px-2 py-0.5 sm:px-3.5 sm:py-1.5 rounded-md sm:rounded-lg bg-white border border-slate-200 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{isBn ? 'সব দেখুন' : 'View All'}</span>
                <ArrowRight className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 shrink-0" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-4">
              {displayBestsellers.map((p: any) => (
                <ProductCard07 key={p._id} product={p} isBestSelling={true} theme={theme} />
              ))}
            </div>
          </section>
        )}

        {/* 5. Latest Arrivals */}
        {displayNewArrivals.length > 0 && (
          <section className="px-2.5 sm:px-6 lg:px-10 pt-7 sm:pt-12 max-w-[1400px] mx-auto w-full">
            <div className="flex items-center justify-between mb-3.5 sm:mb-6 gap-2">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <span
                  className="w-1 h-4 sm:h-6 rounded-full shrink-0"
                  style={{ backgroundColor: accentColor }}
                />
                <h3 className="font-heading text-xs sm:text-xl font-bold text-slate-900 whitespace-nowrap truncate">
                  {isBn ? 'নতুন কালেকশন' : 'New Arrivals'}
                </h3>
              </div>
              <Link
                prefetch={false}
                href="/products?sort=newest"
                className="inline-flex items-center gap-1 text-[10px] sm:text-sm font-semibold text-slate-700 hover:text-slate-950 px-2 py-0.5 sm:px-3.5 sm:py-1.5 rounded-md sm:rounded-lg bg-white border border-slate-200 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{isBn ? 'সব দেখুন' : 'View All'}</span>
                <ArrowRight className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 shrink-0" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-4">
              {displayNewArrivals.map((p: any) => (
                <ProductCard07 key={p._id} product={p} theme={theme} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer07 storeInfo={storeInfo} theme={theme} />
    </div>
  );
}
