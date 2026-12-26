import { getFreshStoreInfo, getTheme } from '@/core/api/store';
import { headers } from "next/headers";
import Header03 from './components/layout/Header';
import Footer03 from './components/layout/Footer';
import CheckoutClient03 from './CheckoutClient';

export default async function Design03CheckoutPage({ tenantSlug: propTenantSlug }: { tenantSlug?: string } = {}) {
  const headersList = await headers();
  const tenantSlug = propTenantSlug || headersList.get('x-tenant-slug') || 'main';

  const [storeInfo, theme] = await Promise.all([
    getFreshStoreInfo(tenantSlug),
    getTheme(tenantSlug)
  ]);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans selection:bg-cyan-500/30">
      <Header03 storeInfo={storeInfo} />
      <div className="flex flex-col flex-1">
        <CheckoutClient03 storeInfo={storeInfo} theme={theme} />
        <div className="lg:ml-64">
          <Footer03 storeInfo={storeInfo} theme={theme} />
        </div>
      </div>
    </div>
  );
}
