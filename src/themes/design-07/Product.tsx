import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import ProductClient06 from './components/ui/ProductClient06';
import Header06 from './components/layout/Header';
import Footer06 from './components/layout/Footer';
import { getStoreInfo, getTheme } from '@/core/api/store';
import { getProductBySlug, getRelatedProducts } from '@/core/api/product';

export default async function ProductPage06({
  tenantSlug,
  params,
  initialProduct,
  initialStoreInfo,
  initialTheme,
}: {
  tenantSlug: string;
  params: Promise<{ slug: string }> | { slug: string };
  initialProduct?: any;
  initialStoreInfo?: any;
  initialTheme?: any;
}) {
  const resolvedParams = await params;

  const [storeInfo, product, theme] = await Promise.all([
    initialStoreInfo !== undefined ? initialStoreInfo : getStoreInfo(tenantSlug),
    initialProduct !== undefined ? initialProduct : getProductBySlug(tenantSlug, resolvedParams.slug),
    initialTheme !== undefined ? initialTheme : getTheme(tenantSlug),
  ]);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(tenantSlug, product, 5);

  return (
    <div className="min-h-screen flex flex-col bg-white font-sans text-gray-900">
      <Header06 storeInfo={storeInfo} />
      <ProductClient06
        product={product}
        theme={theme}
        storeInfo={storeInfo}
        relatedProducts={relatedProducts}
      />
      <Footer06 storeInfo={storeInfo} theme={theme} />
    </div>
  );
}
