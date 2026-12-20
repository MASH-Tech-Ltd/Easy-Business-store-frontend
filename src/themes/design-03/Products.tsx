import { storefrontFetch } from "../../utils/storefrontFetch";
import { getStorefrontApiUrl } from '@/utils/storefrontFetch';
import { headers } from 'next/headers';
import Link from 'next/link';
import FilterSidebar03 from './components/ui/FilterSidebar';
import SortSelect03 from './components/ui/SortSelect';
import ViewToggle03 from './components/ui/ViewToggle';
import PageTopHeader from '@/components/ui/PageTopHeader';
import Pagination03 from './components/ui/Pagination';
import FilterDrawer from './components/ui/FilterDrawer';
import Design03ProductCard from './components/ui/ProductCard';
import Header03 from './components/layout/Header';
import Footer03 from './components/layout/Footer';
import { getStoreInfo, getTheme } from '@/core/api/store';

async function getAllProducts(tenantSlug: string, searchParams: any) {
  try {
    const query = new URLSearchParams();
    if (searchParams.minPrice) query.set('minPrice', searchParams.minPrice);
    if (searchParams.maxPrice) query.set('maxPrice', searchParams.maxPrice);
    if (searchParams.search) query.set('search', searchParams.search);
    if (searchParams.page) query.set('page', searchParams.page);
    if (searchParams.limit) query.set('limit', searchParams.limit || '20');
    if (searchParams.sort) query.set('sort', searchParams.sort);
    if (searchParams.brand) query.set('brand', searchParams.brand);
    if (searchParams.inStock) query.set('inStock', searchParams.inStock);

    const res = await storefrontFetch(
      `${getStorefrontApiUrl()}/storefront/${tenantSlug}/products?${query.toString()}`,
      { next: { revalidate: 60 } }
    );
    if (!res.ok) return { data: [], pagination: { total: 0, page: 1, totalPages: 1 } };
    return (await res.json()).data || { data: [], pagination: { total: 0, page: 1, totalPages: 1 } };
  } catch {
    return { data: [], pagination: { total: 0, page: 1, totalPages: 1 } };
  }
}

export default async function Design03ProductsPage({ searchParams }: any) {
  const resolvedSearchParams = await (searchParams || {});
  const headersList = await headers();
  const tenantSlug = headersList.get('x-tenant-slug') || 'main';

  const [storeInfo, theme, productResponse, brandsRes, categoriesRes] = await Promise.all([
    getStoreInfo(tenantSlug),
    getTheme(tenantSlug),
    getAllProducts(tenantSlug, resolvedSearchParams),
    storefrontFetch(`${getStorefrontApiUrl()}/storefront/${tenantSlug}/brands`, { next: { revalidate: 60 } })
      .then(res => res.json())
      .catch(() => ({ data: [] })),
    storefrontFetch(`${getStorefrontApiUrl()}/storefront/${tenantSlug}/categories`, { next: { revalidate: 60 } })
      .then(res => res.json())
      .catch(() => ({ data: [] }))
  ]);

  const products = productResponse.data || [];
  const availableBrands = brandsRes?.data || [];
  const categories = categoriesRes?.data || [];
  const pagination = productResponse.pagination || { total: 0, page: 1, totalPages: 1 };
  const currentPage = pagination.page || 1;
  const totalPages = pagination.totalPages || 1;
  const isListView = resolvedSearchParams.view === 'list';

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans selection:bg-cyan-500/30">
      <Header03 storeInfo={storeInfo} />

      <main className="lg:ml-64 flex flex-col min-h-screen border-l border-white/10 bg-[#050505]">
        <PageTopHeader
          title="ALL PRODUCTS"
          subtitle="Browse our complete system database of hardware and electronics."
          breadcrumbs={[
            { label: 'ROOT', href: '/' },
            { label: 'ALL_PRODUCTS' },
          ]}
          dark
          maxWidthClass="max-w-full"
        />

        {/* Categories Bar (Desktop) */}
        {categories.length > 0 && (
          <div className="hidden sm:flex border-b border-white/10 bg-[#080808] px-8 py-3 items-center gap-2 overflow-x-auto">
            <Link
              prefetch={false}
              href="/products"
              className="px-3 py-1 text-xs font-mono uppercase tracking-widest bg-cyan-400 text-black font-bold whitespace-nowrap"
            >
              [ ALL ]
            </Link>
            {categories.map((c: any) => (
              <Link
                prefetch={false}
                key={c._id}
                href={`/category/${c.slug || c._id}`}
                className="px-3 py-1 text-xs font-mono uppercase tracking-widest text-gray-400 hover:text-white border border-white/10 hover:border-cyan-400 transition-colors whitespace-nowrap"
              >
                {c.name}
              </Link>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] flex-1">
          {/* Sidebar */}
          <aside className="hidden lg:block border-r border-white/10 bg-black">
            <FilterSidebar03 categoryId="" availableBrands={availableBrands} theme={theme} />
          </aside>

          {/* Mobile Filter Drawer Toggle */}
          <div className="lg:hidden">
            <FilterDrawer categoryId="" availableBrands={availableBrands} theme={theme} />
          </div>

          {/* Product Grid */}
          <section className="flex flex-col h-full bg-[#050505]">
            <div className="p-4 md:px-8 border-b border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 sm:gap-4 bg-black/50">
              <div className="text-[10px] font-mono uppercase tracking-widest text-cyan-400">
                [ RECORDS LOCATED: {products.length} / {pagination.total} ]
              </div>
              <div className="flex items-center gap-4">
                <SortSelect03 />
                <ViewToggle03 />
              </div>
            </div>

            {products.length === 0 ? (
              <div className="text-center py-24 text-red-500 font-mono text-xs uppercase tracking-widest flex items-center justify-center flex-col gap-4">
                <span className="text-4xl">!</span>
                QUERY RETURNED 0 RESULTS
              </div>
            ) : (
              <div className="flex flex-col flex-1">
                <div className={isListView ? 'flex flex-col border-b border-white/10' : 'grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 border-b border-white/10'}>
                  {products.map((product: any, idx: number) => (
                    <div key={product._id || product.id} className={isListView ? 'border-b border-white/10 last:border-b-0' : `border-b sm:border-r border-white/10 ${idx % 3 === 2 ? 'lg:border-r-0' : ''}`}>
                      <Design03ProductCard product={product} isList={isListView} theme={theme} />
                    </div>
                  ))}
                </div>
                {totalPages > 0 && (
                  <div className="p-8 flex justify-center bg-black border-t border-white/10 mt-auto">
                    <Pagination03 currentPage={currentPage} totalPages={totalPages} />
                  </div>
                )}
              </div>
            )}
          </section>
        </div>

        <Footer03 storeInfo={storeInfo} theme={theme} />
      </main>
    </div>
  );
}
