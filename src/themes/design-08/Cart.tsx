import React from 'react';
import { headers } from 'next/headers';
import { getStoreInfo, getTheme } from '@/core/api/store';
import { getCategories } from '@/core/api/category';
import CartClient06 from './components/ui/CartClient06';
import Header06 from './components/layout/Header';
import Footer06 from './components/layout/Footer';

export default async function Cart06() {
  const headersList = await headers();
  const tenantSlug = headersList.get('x-tenant-slug') || 'main';

  const [storeInfo, theme, categories] = await Promise.all([
    getStoreInfo(tenantSlug),
    getTheme(tenantSlug),
    getCategories(tenantSlug),
  ]);

  return (
    <div className="min-h-screen bg-[#f8f9fa] font-sans flex flex-col text-gray-900">
      <Header06 storeInfo={storeInfo} />
      <CartClient06 theme={theme} />
      <Footer06 storeInfo={storeInfo} theme={theme} categories={categories} />
    </div>
  );
}
