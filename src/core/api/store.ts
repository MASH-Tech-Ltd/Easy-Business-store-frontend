import { storefrontFetch, getStorefrontApiUrl } from "../../utils/storefrontFetch";
import { cache } from "react";
import { cookies } from "next/headers";

export const getStoreInfo = cache(async (tenantSlug: string, clientIp?: string) => {
  try {
    const res = await storefrontFetch(
      `${getStorefrontApiUrl()}/storefront/${tenantSlug}/info`,
      { next: { revalidate: 60, tags: [`tenant-${tenantSlug}`] } },
      clientIp,
    );
    if (!res.ok) return null;
    const json = await res.json();
    const themeData = json.data;
    try {
      const cookieStore = await cookies();
      const userLang = cookieStore.get("store_lang")?.value;
      if (userLang === "en" || userLang === "bn") {
        return themeData ? { ...themeData, language: userLang } : { language: userLang };
      }
    } catch {}
    return themeData;
  } catch (err) {
    console.error(`[Storefront API Error] info for ${tenantSlug}:`, err);
    return null;
  }
});

export const getFreshStoreInfo = async (tenantSlug: string, clientIp?: string) => {
  try {
    const res = await storefrontFetch(
      `${getStorefrontApiUrl()}/storefront/${tenantSlug}/info`,
      { cache: "no-store" },
      clientIp,
    );
    if (!res.ok) return null;
    const json = await res.json();
    const themeData = json.data;
    try {
      const cookieStore = await cookies();
      const userLang = cookieStore.get("store_lang")?.value;
      if (userLang === "en" || userLang === "bn") {
        return themeData ? { ...themeData, language: userLang } : { language: userLang };
      }
    } catch {}
    return themeData;
  } catch (err) {
    console.error(`[Storefront API Error] fresh info for ${tenantSlug}:`, err);
    return null;
  }
};

export const getTheme = cache(async (tenantSlug: string, clientIp?: string) => {
  try {
    const res = await storefrontFetch(
      `${getStorefrontApiUrl()}/storefront/${tenantSlug}/theme`,
      { next: { revalidate: 60, tags: [`tenant-${tenantSlug}`] } },
      clientIp,
    );
    if (!res.ok) return null;
    const json = await res.json();
    const themeData = json.data;
    try {
      const cookieStore = await cookies();
      const userLang = cookieStore.get("store_lang")?.value;
      if (userLang === "en" || userLang === "bn") {
        return themeData ? { ...themeData, language: userLang } : { language: userLang };
      }
    } catch {}
    return themeData;
  } catch (err) {
    console.error(`[Storefront API Error] theme for ${tenantSlug}:`, err);
    return null;
  }
});

export const getStoreStatus = cache(async (tenantSlug: string, clientIp?: string) => {
  try {
    const res = await storefrontFetch(
      `${getStorefrontApiUrl()}/storefront/${tenantSlug}/status`,
      { next: { revalidate: 60, tags: [`tenant-${tenantSlug}`] } },
      clientIp,
    );
    if (!res.ok) {
      if (res.status === 404) return { storeDown: true, reason: "Store not found" };
      return null;
    }
    const json = await res.json();
    return json.data;
  } catch (err) {
    console.error(`[Storefront API Error] status for ${tenantSlug}:`, err);
    return null;
  }
});

export const getTrackingConfig = cache(async (tenantSlug: string) => {
  try {
    const res = await storefrontFetch(
      `${getStorefrontApiUrl()}/storefront/${tenantSlug}/tracking`,
      { next: { revalidate: 60, tags: [`tenant-${tenantSlug}`] } },
    );
    if (!res.ok) return null;
    const json = await res.json();
    const themeData = json.data;
    try {
      const cookieStore = await cookies();
      const userLang = cookieStore.get("store_lang")?.value;
      if (userLang === "en" || userLang === "bn") {
        return themeData ? { ...themeData, language: userLang } : { language: userLang };
      }
    } catch {}
    return themeData;
  } catch (err) {
    console.error(`[Storefront API Error] tracking for ${tenantSlug}:`, err);
    return null;
  }
});
