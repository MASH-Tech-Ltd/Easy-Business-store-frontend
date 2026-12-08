import { NextRequest } from 'next/server';
import { extractClientIp } from '@/utils/clientIp';
import { encodedJsonResponse } from '@/utils/apiPayload';

export async function GET(req: NextRequest) {
  try {
    const clientIp = extractClientIp(req.headers);
    const apiBase =
      process.env.API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      'http://localhost:8000/api/v1';
    const url = new URL(`${apiBase}/coupons/has-active`);

    const rawHost =
      req.headers.get('x-forwarded-host') || req.headers.get('host') || '';
    const originalHost = rawHost.split(',')[0]?.trim() || '';
    const apiKey =
      process.env.STOREFRONT_API_KEY ||
      process.env.NEXT_PUBLIC_STOREFRONT_API_KEY;

    const forwardHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Forwarded-Host': originalHost,
    };
    if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
      forwardHeaders['Host'] = originalHost;
    }
    if (apiKey) {
      forwardHeaders['x-storefront-api-key'] = apiKey;
    }
    if (clientIp) {
      forwardHeaders['x-tenant-client-ip'] = clientIp;
    }

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: forwardHeaders,
      cache: 'no-store',
    });

    const data = await response.json();
    return encodedJsonResponse(
      {
        success: Boolean(data?.success ?? response.ok),
        data: { hasActiveCoupons: Boolean(data?.data?.hasActiveCoupons) },
      },
      { status: response.status }
    );
  } catch (error) {
    console.error('Coupon Has-Active Proxy Error:', error);
    return encodedJsonResponse(
      { success: false, data: { hasActiveCoupons: false } },
      { status: 500 }
    );
  }
}
