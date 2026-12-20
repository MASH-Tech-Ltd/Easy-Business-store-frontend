import React from 'react';
import CartClient from './CartClient';
import Footer from './components/layout/Footer';
import Header from './components/layout/Header';
import { getTheme } from '@/core/api/store';

export default async function CartPage({ tenantSlug, theme: propTheme }: { tenantSlug?: string; theme?: any }) {
  const theme = propTheme || (tenantSlug ? await getTheme(tenantSlug) : undefined);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Header />
      <CartClient theme={theme} />
      <Footer />
    </div>
  );
}
