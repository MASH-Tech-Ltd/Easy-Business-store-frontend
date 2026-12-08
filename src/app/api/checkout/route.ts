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

    // Basic body sanity check — must be a plain object
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return encodedJsonResponse(
        { success: false, message: 'Invalid request body' },
        { status: 400 }
      );
    }

    const clientIp = extractClientIp(req.headers);

    const apiBase = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
    const url = new URL(`${apiBase}/orders/create-order`);

    // Pass the original host header so the backend tenant middleware can resolve both subdomains and custom domains
    const rawHost = req.headers.get('x-forwarded-host') || req.headers.get('host') || '';
    const originalHost = rawHost.split(',')[0]?.trim() || '';

    const userAgent = req.headers.get('user-agent') || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';
    const apiKey = process.env.STOREFRONT_API_KEY || process.env.NEXT_PUBLIC_STOREFRONT_API_KEY;

    const forwardHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Forwarded-Host': originalHost,
      'User-Agent': userAgent,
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

    const minimized = response.ok
      ? {
          success: Boolean(data?.success ?? true),
          message: data?.message,
          data: data?.data
            ? {
                orderId: data.data.orderId,
                _id: data.data._id,
                totalPrice: data.data.totalPrice,
              }
            : undefined,
        }
      : {
          success: false,
          message: data?.message || 'Checkout failed',
        };

    return encodedJsonResponse(minimized, { status: response.status });
  } catch (error) {
    console.error('Checkout Proxy Error:', error);
    return encodedJsonResponse(
      { success: false, message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
