import React from 'react';
import Link from 'next/link';
import { getStoreInfo, getTheme } from '@/core/api/store';
import { getProducts, getBestsellingProducts, getNewArrivalsProducts } from '@/core/api/product';
import { getCategories } from '@/core/api/category';
import Header08 from './components/layout/Header';
import Footer08 from './components/layout/Footer';
import ProductCard08 from './components/ui/ProductCard';
import CompactProductCard08 from './components/ui/CompactProductCard';
import HeroBannerSlider08 from './components/ui/HeroBannerSlider';
import CategoryCarousel08 from './components/ui/CategoryCarousel';
import FloatingCartTab08 from './components/ui/FloatingCartTab';
import { ArrowRight, Flame } from 'lucide-react';

export default async function Design08Home({
  tenantSlug,
}: {
  tenantSlug: string;
}) {
  const [products, bestsellers, newArrivals, categories, storeInfo, theme] =
    await Promise.all([
      getProducts(tenantSlug, 'limit=30&sort=random'),
      getBestsellingProducts(tenantSlug, 8),
      getNewArrivalsProducts(tenantSlug, 10),
      getCategories(tenantSlug),
      getStoreInfo(tenantSlug),
      getTheme(tenantSlug),
    ]);

  const isBn = theme?.language === 'bn';

  if (tenantSlug === 'main') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8f9fa]">
        <h1 className="font-heading text-[27px] sm:text-[39px] font-bold text-slate-900">
          {isBn ? 'অনলাইন স্টোরে স্বাগতম' : 'Welcome to Online Store'}
        </h1>
      </div>
    );
  }

  const allCategories = Array.isArray(categories) ? categories : [];
  const allProducts = Array.isArray(products) ? products : [];
  const displayBestsellers = (bestsellers || []).slice(0, 6);
  const displayNewArrivals = (newArrivals || []).slice(0, 5);
  const accentColor = theme?.primaryColor || '#ea580c';

  // Discounted deals for the warm cream Highlight Box (fallback to top products if none discounted)
  const discountedDeals = allProducts.filter((p: any) => {
    const pPrice = p.discountedPrice || p.originalPrice || p.price || 0;
    return p.originalPrice && p.originalPrice > pPrice;
  });
  const dealProducts = (discountedDeals.length > 0 ? discountedDeals : allProducts).slice(0, 5);

  // Fetch up to 3 top category shelves dynamically using existing getProducts API
  const shelfCategories = allCategories.slice(0, 3);
  const categoryShelves = await Promise.all(
    shelfCategories.map(async (cat: any) => {
      const catSlugOrId = cat.slug || cat._id;
      const catProducts = await getProducts(
        tenantSlug,
        `category=${encodeURIComponent(catSlugOrId)}&limit=5`
      );
      return {
        category: cat,
        products: Array.isArray(catProducts) ? catProducts.slice(0, 5) : [],
      };
    })
  );
  const validShelves = categoryShelves.filter((s) => s.products.length > 0);

  // "Just For You" 10-item 5x2 grid
  const justForYouProducts = allProducts.slice(0, 10);

  return (
    <div className="min-h-screen bg-[#f8f9fa] font-sans flex flex-col text-slate-900 overflow-x-hidden">
      <Header08 storeInfo={storeInfo} />

      <main className="flex-1 pb-10 sm:pb-14">
        {/* 1. Split Hero Banner */}
        <HeroBannerSlider08 banner={theme?.banner} theme={theme} />

        {/* 2. Featured Categories (Centered Heading + Horizontal Carousel) */}
        {allCategories.length > 0 && (
          <section className="px-2.5 sm:px-6 lg:px-10 pt-7 sm:pt-10 max-w-[1400px] mx-auto w-full">
            <h2 className="font-heading text-[18px] sm:text-[22px] font-bold text-slate-900 text-center mb-4 sm:mb-6">
              {isBn ? 'জনপ্রিয় ক্যাটাগরি' : 'Featured Categories'}
            </h2>
            <CategoryCarousel08 categories={allCategories} theme={theme} />
          </section>
        )}

        {/* 3. Top Selling Products (2-Column Horizontal Split Cards) */}
        {displayBestsellers.length > 0 && (
          <section className="px-2.5 sm:px-6 lg:px-10 pt-8 sm:pt-12 max-w-[1400px] mx-auto w-full">
            <h2 className="font-heading text-[18px] sm:text-[22px] font-bold text-slate-900 text-center mb-4 sm:mb-6">
              {isBn ? 'সেরা বিক্রিত পণ্য' : 'Top Selling Products'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-5">
              {displayBestsellers.map((p: any) => (
                <ProductCard08
                  key={p._id}
                  product={p}
                  isBestSelling={true}
                  theme={theme}
                />
              ))}
            </div>
          </section>
        )}

        {/* 4. New Arrivals (5-Column Compact Row) */}
        {displayNewArrivals.length > 0 && (
          <section className="px-2.5 sm:px-6 lg:px-10 pt-8 sm:pt-12 max-w-[1400px] mx-auto w-full">
            <div className="flex items-center justify-between mb-3.5 sm:mb-5 gap-2">
              <h2 className="font-heading text-[16px] sm:text-[19px] font-bold text-slate-900 whitespace-nowrap truncate">
                {isBn ? 'নতুন কালেকশন' : 'New Arrivals'}
              </h2>
              <Link
                prefetch={false}
                href="/products?sort=newest"
                className="inline-flex items-center gap-1 text-[11px] sm:text-[12px] font-bold uppercase tracking-wide text-slate-600 hover:text-orange-600 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{isBn ? 'সব দেখুন' : 'VIEW ALL ITEMS'}</span>
                <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-4">
              {displayNewArrivals.map((p: any, idx: number) => (
                <CompactProductCard08
                  key={p._id}
                  product={p}
                  theme={theme}
                  badgeLabel={isBn ? 'নতুন' : 'New Arrival'}
                  className={idx === 4 ? 'hidden lg:flex' : ''}
                />
              ))}
            </div>
          </section>
        )}

        {/* 5. Exclusive Deals Warm Highlight Box */}
        {dealProducts.length > 0 && (
          <section className="px-2.5 sm:px-6 lg:px-10 pt-8 sm:pt-12 max-w-[1400px] mx-auto w-full">
            <div className="bg-[#fdf4e7] border border-orange-100 rounded-2xl p-3 sm:p-6">
              <div className="flex items-center justify-between mb-3.5 sm:mb-5 gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    style={{ backgroundColor: accentColor }}
                    className="w-6 h-6 sm:w-7 sm:h-7 rounded-md text-white flex items-center justify-center shrink-0"
                  >
                    <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
                  </span>
                  <h2 className="font-heading text-[16px] sm:text-[19px] font-bold text-slate-900 whitespace-nowrap truncate">
                    {isBn ? 'বিশেষ ডিলসমূহ' : 'Exclusive Deals'}
                  </h2>
                </div>
                <Link
                  prefetch={false}
                  href="/products"
                  style={{ backgroundColor: accentColor }}
                  className="inline-flex items-center gap-1 text-[11px] sm:text-[12px] font-bold text-white px-2.5 py-1.5 sm:px-3.5 sm:py-1.5 rounded-md hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                >
                  <span>{isBn ? 'সব ডিল দেখুন' : 'View all Deals'}</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-4">
                {dealProducts.map((p: any, idx: number) => (
                  <CompactProductCard08
                    key={p._id}
                    product={p}
                    theme={theme}
                    variant="deal"
                    className={idx === 4 ? 'hidden lg:flex' : ''}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 6. Dynamic Category Shelves (up to 3 categories, 5-column rows) */}
        {validShelves.map(({ category, products: catProducts }) => (
          <section
            key={category._id || category.slug}
            className="px-2.5 sm:px-6 lg:px-10 pt-8 sm:pt-12 max-w-[1400px] mx-auto w-full"
          >
            <div className="flex items-center justify-between mb-3.5 sm:mb-5 gap-2">
              <h2 className="font-heading text-[16px] sm:text-[19px] font-bold text-slate-900 whitespace-nowrap truncate">
                {category.name}
              </h2>
              <Link
                prefetch={false}
                href={`/category/${encodeURIComponent(category.slug || category._id)}`}
                className="inline-flex items-center gap-1 text-[11px] sm:text-[12px] font-bold uppercase tracking-wide text-slate-600 hover:text-orange-600 transition-colors whitespace-nowrap shrink-0"
              >
                <span>{isBn ? 'সব দেখুন' : 'VIEW ALL ITEMS'}</span>
                <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-4">
              {catProducts.map((p: any, idx: number) => (
                <CompactProductCard08
                  key={p._id}
                  product={p}
                  theme={theme}
                  className={idx === 4 ? 'hidden lg:flex' : ''}
                />
              ))}
            </div>
          </section>
        ))}

        {/* 7. Just For You (5x2 Compact Grid + View All Pill) */}
        <section className="px-2.5 sm:px-6 lg:px-10 pt-8 sm:pt-12 max-w-[1400px] mx-auto w-full">
          <div className="flex items-center justify-between mb-3.5 sm:mb-5 gap-2">
            <h2 className="font-heading text-[16px] sm:text-[19px] font-bold text-slate-900 whitespace-nowrap truncate">
              {isBn ? 'আপনার জন্য বাছাইকৃত' : 'Just For You'}
            </h2>
            <Link
              prefetch={false}
              href="/products"
              className="inline-flex items-center gap-1 text-[11px] sm:text-[12px] font-bold uppercase tracking-wide text-slate-600 hover:text-orange-600 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{isBn ? 'সব পণ্য' : 'VIEW ALL PRODUCTS'}</span>
              <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </Link>
          </div>

          {justForYouProducts.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-4">
                {justForYouProducts.map((p: any) => (
                  <CompactProductCard08 key={p._id} product={p} theme={theme} />
                ))}
              </div>

              <div className="mt-6 text-center">
                <Link
                  prefetch={false}
                  href="/products"
                  style={{ borderColor: accentColor, color: accentColor }}
                  className="inline-flex items-center justify-center px-6 py-2 rounded-full border text-[12px] sm:text-[13px] font-bold uppercase tracking-wider hover:bg-orange-50 transition-colors"
                >
                  {isBn ? 'আরও পণ্য দেখুন' : 'View All Products'}
                </Link>
              </div>
            </>
          ) : (
            <div className="text-center py-12 bg-white border border-slate-200 rounded-xl p-6">
              <p className="text-slate-500 text-[15px] sm:text-[17px]">
                {isBn ? 'কোনো পণ্য পাওয়া যায়নি।' : 'No products found yet.'}
              </p>
            </div>
          )}
        </section>
      </main>

      <FloatingCartTab08 theme={theme} />
      <Footer08 storeInfo={storeInfo} theme={theme} categories={allCategories} />
    </div>
  );
}
