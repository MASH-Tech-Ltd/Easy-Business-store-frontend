import { getCategoryCardImageUrl } from '@/utils/imageOptimizer';
import { getStorefrontApiUrl } from '@/utils/storefrontFetch';
﻿import { storefrontFetch } from "../../utils/storefrontFetch";
import Link from 'next/link';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import { getTheme } from '@/core/api/store';
import { getTranslation } from '@/utils/translations';

async function getCategories(tenantSlug: string) {
  try {
    const res = await storefrontFetch(`${getStorefrontApiUrl()}/storefront/${tenantSlug}/categories`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    const json = await res.json();
    const data = json?.data?.data || json?.data || [];
    return Array.isArray(data) ? data : [];
  } catch (error) {
    return [];
  }
}

async function getStoreInfo(tenantSlug: string) {
  try {
    const res = await storefrontFetch(`${getStorefrontApiUrl()}/storefront/${tenantSlug}/info`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data;
  } catch (error) {
    return null;
  }
}

export default async function Design02Categories({ tenantSlug }: { tenantSlug: string }) {

  const [categories, storeInfo, theme] = await Promise.all([
    getCategories(tenantSlug),
    getStoreInfo(tenantSlug),
    getTheme(tenantSlug)
  ]);
  const language = storeInfo?.language || "en";
  const t = (key: any) => getTranslation(language || 'en', key);

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col font-sans">
      <Header storeInfo={storeInfo} />

      {/* Breadcrumb & Title Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 sm:py-8 lg:py-12 text-center border-b border-gray-50">
        <div className="text-xs font-medium text-gray-400 mb-6 uppercase tracking-widest">
          <Link prefetch={false} href="/" className="hover:text-gray-900 transition-colors">{t('home') || 'Home'}</Link>
          <span className="mx-3">/</span>
          <span className="text-gray-900">Collections</span>
        </div>
        <h1 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-light tracking-tight">Shop by Category</h1>
        <p className="mt-4 text-gray-500 font-light max-w-2xl mx-auto">
          Explore our curated collections designed for modern living.
        </p>
      </div>

      <main className="max-w-7xl mx-auto px-3 sm:px-8 py-4 sm:py-10 lg:py-16 flex-1 w-full">
        {categories.length === 0 ? (
          <div className="text-center py-24 text-gray-400 font-light text-lg">
            No categories found.
          </div>
        ) : (
          <div className="grid grid-cols-2 min-[400px]:grid-cols-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-4 lg:gap-6">
            {categories.map((cat: any) => (
              <Link prefetch={false} 
                href={`/category/${cat.slug || cat._id}`} 
                key={cat._id} 
                className="group block text-center border border-transparent hover:border-gray-100 p-2 sm:p-4 lg:p-6 rounded-xl transition-all duration-300 hover:shadow-sm"
              >
                <div className="w-14 h-14 sm:w-20 sm:h-20 lg:w-28 lg:h-28 mx-auto mb-2 sm:mb-4 rounded-full overflow-hidden bg-gray-50 flex items-center justify-center transform group-hover:scale-105 transition-transform duration-500">
                  {cat.image?.secure_url ? (
                    <img src={getCategoryCardImageUrl(cat.image?.secure_url)} alt={cat.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-gray-400 font-light text-[10px] sm:text-xs">No Image</span>
                  )}
                </div>
                <h3 className="text-[11px] sm:text-sm lg:text-base font-medium text-gray-900 uppercase tracking-wider leading-snug break-words">{cat.name}</h3>
                {cat.description && (
                  <p className="hidden sm:block text-xs text-gray-500 font-light line-clamp-1 mt-1">{cat.description}</p>
                )}
              </Link>
            ))}
          </div>
        )}
      </main>

      <Footer storeInfo={storeInfo} theme={theme} />
    </div>
  );
}
