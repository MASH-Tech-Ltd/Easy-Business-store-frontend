import { NextRequest } from 'next/server';
import { storefrontFetch } from '@/utils/storefrontFetch';
import { getTenantSlugFromReq } from '@/utils/tenant';
import { encodedJsonResponse } from '@/utils/apiPayload';

// Max search query length — prevents overly large payloads from being forwarded
const MAX_QUERY_LENGTH = 100;
// Allowed limit values — prevents arbitrary large DB scans
const MAX_LIMIT = 20;

function minimizeProduct(p: any) {
  if (!p || typeof p !== 'object') return null;
  const firstImage = p.images?.[0]?.secure_url
    ? [{ secure_url: p.images[0].secure_url }]
    : undefined;
  return {
    _id: p._id,
    slug: p.slug,
    title: p.title,
    brand: p.brand,
    discountedPrice: p.discountedPrice,
    originalPrice: p.originalPrice,
    price: p.price,
    ...(firstImage ? { images: firstImage } : {}),
    ...(p.image?.secure_url ? { image: { secure_url: p.image.secure_url } } : {}),
  };
}

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const tenantSlug = getTenantSlugFromReq(req);

  // Sanitize and validate query param
  const rawQuery = searchParams.get('query') || searchParams.get('search') || '';
  const query = rawQuery.trim().slice(0, MAX_QUERY_LENGTH);

  // Sanitize limit
  const rawLimit = parseInt(searchParams.get('limit') || '10', 10);
  const limit = Math.min(Math.max(1, isNaN(rawLimit) ? 10 : rawLimit), MAX_LIMIT);

  if (!tenantSlug || !query) {
    return encodedJsonResponse(
      { success: false, message: 'Missing required parameters' },
      { status: 400 }
    );
  }

  try {
    const apiBase = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
    const url = `${apiBase}/storefront/${encodeURIComponent(tenantSlug)}/products?search=${encodeURIComponent(query)}&limit=${limit}`;
    const res = await storefrontFetch(url);
    const data = await res.json();

    const rawItems = Array.isArray(data?.data?.data) ? data.data.data : [];
    const minimized = {
      success: Boolean(data?.success ?? res.ok),
      data: {
        data: rawItems.map(minimizeProduct).filter(Boolean),
      },
    };

    return encodedJsonResponse(minimized, { status: res.ok ? 200 : res.status });
  } catch (error) {
    console.error('[Search API] Error:', error);
    return encodedJsonResponse(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
