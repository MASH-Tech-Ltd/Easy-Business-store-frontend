import { storefrontFetch, getStorefrontApiUrl } from '@/utils/storefrontFetch';
import type { PublicLandingPageResponse } from '@/landing-templates/types';

export async function getPublicLandingPage(
  tenantSlug: string,
  slug: string
): Promise<PublicLandingPageResponse | null> {
  if (!tenantSlug || !slug) return null;
  try {
    const apiBase = getStorefrontApiUrl();
    const url = `${apiBase}/storefront/${encodeURIComponent(tenantSlug)}/landing-pages/${encodeURIComponent(slug)}`;
    const res = await storefrontFetch(url, { cache: 'no-store' });
    if (!res.ok) return null;
    const json = await res.json();
    if (!json?.data?.landingPage) return null;
    return json.data as PublicLandingPageResponse;
  } catch (err) {
    console.error('Failed to fetch public landing page:', err);
    return null;
  }
}
