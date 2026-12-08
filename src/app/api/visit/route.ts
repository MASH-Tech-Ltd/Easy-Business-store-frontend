import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { extractClientIp } from '@/utils/clientIp';
import { encodedJsonResponse } from '@/utils/apiPayload';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const headersList = await headers();

    const clientIp = extractClientIp(headersList);

    // Build forwarded headers to pass real IP to the backend.
    // Use x-tenant-client-ip (custom header) instead of x-forwarded-for / x-real-ip
    // because Cloudflare overwrites those standard headers on the outbound hop.
    // x-tenant-client-ip is unknown to Cloudflare and passes through unmodified.
    const userAgent = headersList.get('user-agent') || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';
    const apiKey = process.env.STOREFRONT_API_KEY || process.env.NEXT_PUBLIC_STOREFRONT_API_KEY;

    const forwardHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      'User-Agent': userAgent,
    };
    if (apiKey) {
      forwardHeaders['x-storefront-api-key'] = apiKey;
    }
    if (clientIp) {
      forwardHeaders['x-tenant-client-ip'] = clientIp;
    }

    // Forward the request to the real backend, keeping the domain hidden from the client
    const apiBase = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
    const response = await fetch(`${apiBase}/analytics/visit`, {
      method: 'POST',
      headers: forwardHeaders,
      body: JSON.stringify(body),
    });

    const data = await response.json().catch(() => ({ success: response.ok }));
    
    return encodedJsonResponse(
      { success: Boolean(data?.success ?? response.ok) },
      {
        status: response.status,
        headers: {
          'X-Robots-Tag': 'noindex, nofollow, noarchive',
        },
      }
    );
  } catch (error) {
    return encodedJsonResponse(
      { success: false, message: 'Server error' },
      {
        status: 500,
        headers: {
          'X-Robots-Tag': 'noindex, nofollow, noarchive',
        },
      }
    );
  }
}

export async function GET() {
  return new NextResponse(null, {
    status: 404,
    headers: {
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
    },
  });
}

export async function HEAD() {
  return new NextResponse(null, {
    status: 404,
    headers: {
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
    },
  });
}
