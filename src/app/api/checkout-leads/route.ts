import { NextRequest } from 'next/server';
import { extractClientIp } from '@/utils/clientIp';
import { encodedJsonResponse } from '@/utils/apiPayload';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawPhone = typeof body?.phone === 'string' ? body.phone.replace(/[\s\-\(\)]/g, '') : '';
    const phoneMatch = rawPhone.match(/^(?:\+?88)?(01[3-9]\d{8})$/);
    if (!phoneMatch) {
      return encodedJsonResponse({ success: false, skipped: true, message: 'Valid 11-digit BD phone required' }, { status: 200 });
    }
    body.phone = phoneMatch[1];
    
    const clientIp = extractClientIp(req.headers);
    
    const apiBase = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
    const url = new URL(`${apiBase}/checkout-leads/track`);
    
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

    return encodedJsonResponse(
      {
        success: Boolean(data?.success ?? response.ok),
        leadId: data?.data?._id || data?.leadId,
      },
      { status: response.status }
    );
  } catch (error) {
    console.error('Checkout Leads Proxy Error:', error);
    return encodedJsonResponse({ success: false, message: 'Internal Server Error' }, { status: 500 });
  }
}
