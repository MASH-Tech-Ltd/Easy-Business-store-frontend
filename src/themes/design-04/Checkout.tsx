import { getFreshStoreInfo, getTheme } from '@/core/api/store';
import React from 'react';
import { headers } from 'next/headers';
import CheckoutClient04 from './CheckoutClient';
import Footer04 from './components/layout/Footer';
import Header04 from './components/layout/Header';

export default async function CheckoutPage04({ tenantSlug: propTenantSlug }: { tenantSlug?: string } = {}) {
  const headersList = await headers();
  const tenantSlug = propTenantSlug || headersList.get('x-tenant-slug') || 'main';
  
  const [storeInfo, theme] = await Promise.all([
    getFreshStoreInfo(tenantSlug),
    getTheme(tenantSlug)
  ]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Header04 storeInfo={storeInfo} theme={theme} />
      <CheckoutClient04 storeInfo={storeInfo} theme={theme} />
      <Footer04 storeInfo={storeInfo} theme={theme} />
    </div>
  );
}
