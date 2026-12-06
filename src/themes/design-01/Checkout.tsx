import { getFreshStoreInfo, getTheme } from '@/core/api/store';
import React from 'react';
import { headers } from 'next/headers';
import CheckoutClient from './CheckoutClient';
import Footer from './components/layout/Footer';
import Header from './components/layout/Header';

export default async function CheckoutPage({ tenantSlug: propTenantSlug }: { tenantSlug?: string } = {}) {
  const headersList = await headers();
  const tenantSlug = propTenantSlug || headersList.get('x-tenant-slug') || 'main';
  const [storeInfo, theme] = await Promise.all([
    getFreshStoreInfo(tenantSlug),
    getTheme(tenantSlug),
  ]);

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col font-sans">
      <Header />
      <CheckoutClient storeInfo={storeInfo} theme={theme} />
      <Footer />
    </div>
  );
}

