import { getFreshStoreInfo, getTheme } from '@/core/api/store';
import React from 'react';
import CheckoutClient06 from './components/ui/CheckoutClient06';
import Header06 from './components/layout/Header';
import Footer06 from './components/layout/Footer';
import { headers } from 'next/headers';

export default async function Checkout06({ tenantSlug: propTenantSlug }: { tenantSlug?: string } = {}) {
  const headersList = await headers();
  const tenantSlug = propTenantSlug || headersList.get('x-tenant-slug') || 'main';

  const [storeInfo, theme] = await Promise.all([
    getFreshStoreInfo(tenantSlug),
    getTheme(tenantSlug),
  ]);

  return (
    <div className="min-h-screen bg-white font-sans flex flex-col text-gray-900">
      <Header06 storeInfo={storeInfo} />
      <CheckoutClient06 theme={theme} storeInfo={storeInfo} />
      <Footer06 storeInfo={storeInfo} theme={theme} />
    </div>
  );
}
