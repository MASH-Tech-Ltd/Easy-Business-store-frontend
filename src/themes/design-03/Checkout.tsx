import { getFreshStoreInfo, getTheme } from '@/core/api/store';
import { headers } from "next/headers";
import CheckoutClient03 from './CheckoutClient';

export default async function Design03CheckoutPage({ tenantSlug: propTenantSlug }: { tenantSlug?: string } = {}) {
  const headersList = await headers();
  const tenantSlug = propTenantSlug || headersList.get('x-tenant-slug') || 'main';

  const [storeInfo, theme] = await Promise.all([
    getFreshStoreInfo(tenantSlug),
    getTheme(tenantSlug)
  ]);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col font-sans">
      <header className="py-6 px-8 flex items-center justify-center border-b border-white/5 bg-[#0a0a0a]/80 backdrop-blur-md sticky top-0 z-50">
        <h1 className="text-2xl font-bold tracking-tight">Secure Checkout</h1>
      </header>

      <CheckoutClient03 storeInfo={storeInfo} theme={theme} />
    </div>
  );
}
