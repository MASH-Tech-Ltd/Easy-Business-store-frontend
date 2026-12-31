import { storefrontFetch } from '../../utils/storefrontFetch';
import { getStoreInfo, getTheme } from '@/core/api/store';
import { getCategories } from '@/core/api/category';
import { headers } from 'next/headers';
import Link from 'next/link';
import FilterSidebar06 from './components/ui/FilterSidebar';
import SortSelect06 from './components/ui/SortSelect';
import ViewToggle06 from './components/ui/ViewToggle';
import Pagination06 from './components/ui/Pagination';
import ProductCard06 from './components/ui/ProductCard';
import CompactProductCard08 from './components/ui/CompactProductCard';
import FloatingCartTab08 from './components/ui/FloatingCartTab';
import Header06 from './components/layout/Header';
import Footer06 from './components/layout/Footer';
import FilterDrawer06 from './components/ui/FilterDrawer';
import PageTopHeader from '@/components/ui/PageTopHeader';
import { getTranslation } from '@/utils/translations';

export default async function CategoryPage06({ params, searchParams }: any) {
  const resolvedParams = await (params || {});
  const resolvedSearchParams = await (searchParams || {});
  const rawCategoryId = resolvedParams.slug || resolvedParams.categoryId;
  const categoryId = rawCategoryId ? decodeURIComponent(rawCategoryId) : '';

  const headersList = await headers();
  const tenantSlug = headersList.get('x-tenant-slug') || 'main';

  const [storeInfo, theme, categoriesDataRaw] = await Promise.all([
    getStoreInfo(tenantSlug),
    getTheme(tenantSlug),
    getCategories(tenantSlug),
  ]);
  const categoriesData = Array.isArray(categoriesDataRaw) ? categoriesDataRaw : [];

  const categoryData = categoriesData.find(
    (c: any) => c.slug === categoryId || c._id === categoryId
  );
  const realCategoryId = categoryData?._id || categoryId;

  const fetchCategoryProducts = async (cId: string) => {
    try {
      const query = new URLSearchParams();
      if (resolvedSearchParams.minPrice) query.set('minPrice', resolvedSearchParams.minPrice);
      if (resolvedSearchParams.maxPrice) query.set('maxPrice', resolvedSearchParams.maxPrice);
      if (resolvedSearchParams.search) query.set('search', resolvedSearchParams.search);
      if (resolvedSearchParams.page) query.set('page', resolvedSearchParams.page);
      query.set('limit', '24');
      const safeSort = resolvedSearchParams.sort === 'price-asc' ? 'price_asc' : resolvedSearchParams.sort === 'price-desc' ? 'price_desc' : resolvedSearchParams.sort;
      if (safeSort) query.set('sort', safeSort);
      if (resolvedSearchParams.brand) query.set('brand', resolvedSearchParams.brand);
      if (resolvedSearchParams.inStock) query.set('inStock', resolvedSearchParams.inStock);

      if (cId) query.set('categoryId', cId);

      const res = await storefrontFetch(
        `${process.env.NEXT_PUBLIC_API_URL}/storefront/${tenantSlug}/products?${query.toString()}`,
        { next: { revalidate: 60 } }
      );
      if (!res.ok) return { data: [], pagination: { total: 0, page: 1, totalPages: 1 } };
      return (await res.json()).data || { data: [], pagination: { total: 0, page: 1, totalPages: 1 } };
    } catch {
      return { data: [], pagination: { total: 0, page: 1, totalPages: 1 } };
    }
  };

  const productResponse = await fetchCategoryProducts(realCategoryId);
  const products = productResponse.data || [];
  const pagination = productResponse.pagination || { total: 0, page: 1, totalPages: 1 };
  const isListView = resolvedSearchParams.view === 'list';

  // Extract available brands
  const brands = Array.from(new Set(products.map((p: any) => p.brand).filter(Boolean))) as string[];

  const isBn = theme?.language === 'bn';
  const categoryName = categoryData?.name || (isBn ? 'কালেকশন' : 'Collection');
  const accentColor = theme?.primaryColor || '#ea580c';

  return (
    <div className="min-h-screen bg-[#f8f9fa] font-sans flex flex-col text-gray-900">
      <Header06 storeInfo={storeInfo} />

      <PageTopHeader
        title={categoryName}
        breadcrumbs={[
          { label: isBn ? 'হোম' : 'Home', href: '/' },
          { label: isBn ? 'ক্যাটাগরি' : 'Categories', href: '/categories' },
          { label: categoryName },
        ]}
      />

      <main className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-12 py-3 sm:py-8 flex-1 w-full">
        {/* Toolbar */}
        <div className="flex items-center justify-between pb-4 sm:pb-6 mb-5 sm:mb-8 border-b border-gray-100 gap-2 sm:gap-4">
          <div className="lg:hidden">
            <FilterDrawer06
              categoryId={categoryId}
              availableBrands={brands}
              theme={theme}
            />
          </div>

          <div className="flex items-center gap-2 sm:gap-3 ml-auto">
            <SortSelect06 theme={theme} />
            <ViewToggle06 view={isListView ? 'list' : 'grid'} />
          </div>
        </div>

        {/* Content Layout */}
        <div className="flex gap-8">
          {/* Desktop Filter Sidebar (291px) */}
          <aside className="hidden lg:block w-[291px] shrink-0">
            <FilterSidebar06
              categoryId={categoryId}
              availableBrands={brands}
              theme={theme}
            />
          </aside>

          {/* Product Grid / List */}
          <div className="flex-1 min-w-0">
            {products.length === 0 ? (
              <div className="py-24 text-center bg-gray-50 rounded-2xl p-8">
                <h3 className="font-heading text-[17px] font-bold text-gray-900 mb-2">{isBn ? 'কোনো পণ্য পাওয়া যায়নি' : 'No products found'}</h3>
                <p className="text-gray-500 text-[14px] mb-6">
                  {isBn ? 'ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।' : 'Try adjusting your filters or search criteria.'}
                </p>
                <Link
                  href={`/category/${categoryId}`}
                  style={{ backgroundColor: accentColor }}
                  className="inline-block px-6 py-2.5 text-white text-[13px] font-semibold rounded-full hover:opacity-90 transition-opacity"
                >
                  {isBn ? 'ফিল্টার রিসেট করুন' : 'Clear Filters'}
                </Link>
              </div>
            ) : isListView ? (
              <div className="space-y-4">
                {products.map((p: any) => (
                  <ProductCard06 key={p._id} product={p} isList={true} theme={theme} />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4">
                {products.map((p: any) => (
                  <CompactProductCard08 key={p._id} product={p} theme={theme} />
                ))}
              </div>
            )}

            {/* Pagination */}
            <Pagination06
              currentPage={Number(resolvedSearchParams.page) || 1}
              totalPages={pagination.totalPages || 1}
              theme={theme}
            />

            <p className="mt-3 text-center text-[13px] sm:text-[14px] text-gray-500 font-medium">
              Showing <span className="font-semibold text-gray-900">{products.length}</span> of{' '}
              <span className="font-semibold text-gray-900">{pagination.total || products.length}</span> products
            </p>
          </div>
        </div>
      </main>

      <FloatingCartTab08 theme={theme} />
      <Footer06 storeInfo={storeInfo} theme={theme} categories={categoriesData} />
    </div>
  );
}
