import { NextRequest } from 'next/server';
import { extractClientIp } from '@/utils/clientIp';
import { encodedJsonResponse } from '@/utils/apiPayload';

export async function POST(req: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return encodedJsonResponse(
        { success: false, message: 'Invalid JSON body' },
        { status: 400 }
      );
    }

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return encodedJsonResponse(
        { success: false, message: 'Invalid request body' },
        { status: 400 }
      );
    }

    const clientIp = extractClientIp(req.headers);
    const apiBase =
      process.env.API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      'http://localhost:8000/api/v1';
    const url = new URL(`${apiBase}/coupons/validate`);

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
      method: 'POST',
      headers: forwardHeaders,
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return encodedJsonResponse(data, { status: response.status });
  } catch (error) {
    console.error('Coupon Validate Proxy Error:', error);
    return encodedJsonResponse(
      { success: false, message: 'Failed to validate coupon' },
      { status: 500 }
    );
  }
}
