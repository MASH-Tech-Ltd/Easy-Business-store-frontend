import { getFreshStoreInfo, getTheme } from '@/core/api/store';
import React from 'react';
import CheckoutClient05 from './components/ui/CheckoutClient05';
import Header05 from './components/layout/Header';
import Footer05 from './components/layout/Footer';
import { headers } from 'next/headers';

export default async function Checkout05({ tenantSlug: propTenantSlug }: { tenantSlug?: string } = {}) {
  const headersList = await headers();
  const tenantSlug = propTenantSlug || headersList.get('x-tenant-slug') || 'main';

  const [storeInfo, theme] = await Promise.all([
    getFreshStoreInfo(tenantSlug),
    getTheme(tenantSlug)
  ]);

  return (
    <div className="min-h-screen bg-white font-sans flex flex-col">
      <Header05 storeInfo={storeInfo} />
      <CheckoutClient05 theme={theme} storeInfo={storeInfo} />
      <Footer05 storeInfo={storeInfo} theme={theme} />
    </div>
  );
}
