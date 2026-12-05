import { storefrontFetch, getStorefrontApiUrl } from "../../utils/storefrontFetch";
import { cache } from "react";

export const getProducts = cache(async (tenantSlug: string, searchParams?: string, clientIp?: string) => {
  try {
    const query = searchParams ? `?${searchParams}` : '?limit=50&sort=newest&inStock=true';
    const res = await storefrontFetch(
      `${getStorefrontApiUrl()}/storefront/${tenantSlug}/products${query}`,
      { next: { revalidate: 60, tags: [`tenant-${tenantSlug}-products`] } },
      clientIp
    );
    if (!res.ok) return [];
    const json = await res.json();
    const data = json?.data?.data || json?.data || [];
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error(`[Storefront API Error] getProducts for ${tenantSlug}:`, err);
    return [];
  }
});

export const getNewArrivalsProducts = cache(async (tenantSlug: string, limit: number = 8, clientIp?: string) => {
  try {
    const res = await storefrontFetch(
      `${getStorefrontApiUrl()}/storefront/${tenantSlug}/products/new-arrivals?limit=${limit}`,
      { next: { revalidate: 60, tags: [`tenant-${tenantSlug}-products`] } },
      clientIp
    );
    if (!res.ok) return [];
    const json = await res.json();
    return json?.data?.data || json?.data || [];
  } catch (err) {
    console.error(`[Storefront API Error] getNewArrivals for ${tenantSlug}:`, err);
    return [];
  }
});

export const getBestsellingProducts = cache(async (tenantSlug: string, limit: number = 8, clientIp?: string) => {
  try {
    const res = await storefrontFetch(
      `${getStorefrontApiUrl()}/storefront/${tenantSlug}/products/bestsellers?limit=${limit}`,
      { next: { revalidate: 60, tags: [`tenant-${tenantSlug}-products`] } },
      clientIp
    );
    if (!res.ok) return [];
    const json = await res.json();
    return json?.data?.data || json?.data || [];
  } catch (err) {
    console.error(`[Storefront API Error] getBestsellers for ${tenantSlug}:`, err);
    return [];
  }
});

export const getJustForYouProducts = cache(async (tenantSlug: string, limit: number = 8, clientIp?: string) => {
  try {
    const res = await storefrontFetch(
      `${getStorefrontApiUrl()}/storefront/${tenantSlug}/products/just-for-you?limit=${limit}`,
      { next: { revalidate: 60, tags: [`tenant-${tenantSlug}-products`] } },
      clientIp
    );
    if (!res.ok) return [];
    const json = await res.json();
    return json?.data?.data || json?.data || [];
  } catch (err) {
    console.error(`[Storefront API Error] getJustForYou for ${tenantSlug}:`, err);
    return [];
  }
});

export const getProductBySlug = cache(async (tenantSlug: string, productSlug: string, clientIp?: string) => {
  try {
    const safeSlug = encodeURIComponent(decodeURIComponent(productSlug || '').trim());
    const res = await storefrontFetch(
      `${getStorefrontApiUrl()}/storefront/${tenantSlug}/products/${safeSlug}`,
      { next: { revalidate: 60, tags: [`tenant-${tenantSlug}-product-${productSlug}`] } },
      clientIp
    );
    if (!res.ok) return null;
    const json = await res.json();
    return json.data;
  } catch (err) {
    console.error(`[Storefront API Error] getProductBySlug ${productSlug} for ${tenantSlug}:`, err);
    return null;
  }
});

export const getRelatedProducts = cache(async (
  tenantSlug: string,
  product: any,
  limit: number = 5
): Promise<any[]> => {
  if (!product) return [];
  const currentId = String(product._id || product.id || '');
  const categoryId =
    product.categoryId?._id ||
    product.categoryId ||
    product.category?._id ||
    product.category;

  let related: any[] = [];
  if (categoryId) {
    try {
      const res: any = await getProducts(tenantSlug, `categoryId=${categoryId}&limit=${limit + 1}`);
      const list = Array.isArray(res) ? res : [];
      related = list
        .filter((p: any) => String(p._id || p.id || '') !== currentId)
        .slice(0, limit);
    } catch {
      // ignore
    }
  }

  if (related.length === 0) {
    try {
      const res: any = await getProducts(tenantSlug, `limit=${limit + 1}&sort=random`);
      const list = Array.isArray(res) ? res : [];
      related = list
        .filter((p: any) => String(p._id || p.id || '') !== currentId)
        .slice(0, limit);
    } catch {
      // ignore
    }
  }

  return related;
});
