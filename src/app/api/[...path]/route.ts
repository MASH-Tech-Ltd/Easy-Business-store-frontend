import { NextRequest, NextResponse } from 'next/server';
import { sanitizeAndSetForwardIp } from '@/utils/clientIp';
import { encodeApiBinary } from '@/utils/apiPayload';

const BACKEND_URL =
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:8000/api/v1';

const STOREFRONT_API_KEY =
  process.env.STOREFRONT_API_KEY ||
  process.env.NEXT_PUBLIC_STOREFRONT_API_KEY ||
  '954073a93e924516a98d0fe2ef0a7ed1600f45a02a72054c16f5629f3715aca9';

const ALLOWED_PROXY_PREFIXES = [
  'storefront/',
  'auth/',
  'orders/',
  'products/',
  'categories/',
  'coupons/',
  'analytics/',
  'customers/',
  'reviews/',
];

async function handleProxy(req: NextRequest) {
  try {
    // 1. Get the path after /api/ and enforce allowlist
    const path = req.nextUrl.pathname.replace(/^\/api\//, '');
    const isAllowed = ALLOWED_PROXY_PREFIXES.some((prefix) =>
      path.startsWith(prefix)
    );
    if (!isAllowed || path.includes('..')) {
      return NextResponse.json(
        { success: false, message: 'Forbidden proxy path' },
        { status: 403 }
      );
    }

    // 2. Construct the backend URL
    const url = new URL(`${BACKEND_URL}/${path}${req.nextUrl.search}`);

    // 3. Prepare headers
    const headers = new Headers(req.headers);
    if (!headers.has('x-storefront-api-key')) {
      headers.set('x-storefront-api-key', STOREFRONT_API_KEY);
    }

    // Strip any client-supplied forwarding headers and set verified visitor IP
    sanitizeAndSetForwardIp(headers, req.headers);

    headers.delete('host'); // Let fetch set the correct host header

    // Attach the auth tokens from cookies if present
    const accessToken = req.cookies.get('accessToken')?.value;
    if (accessToken && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${accessToken}`);
    }

    // 4. Forward the request
    const response = await fetch(url.toString(), {
      method: req.method,
      headers,
      body: req.method !== 'GET' && req.method !== 'HEAD' ? await req.text() : undefined,
      redirect: 'manual',
    });

    // 5. Prepare the response to send back to the client
    const responseHeaders = new Headers(response.headers);
    responseHeaders.delete('content-length');

    const data = await response.text();
    let parsedData: any = null;
    let isJson = false;
    try {
      parsedData = JSON.parse(data);
      isJson = true;
    } catch {
      // It's not JSON
    }

    // 6. Extract tokens BEFORE building the response body so they are never leaked in JSON
    const interceptedAccessToken = parsedData?.data?.accessToken;
    const interceptedRefreshToken = parsedData?.data?.refreshToken;
    if (interceptedAccessToken) {
      delete parsedData.data.accessToken;
    }
    if (interceptedRefreshToken) {
      delete parsedData.data.refreshToken;
    }

    const responseBody: BodyInit = isJson
      ? (encodeApiBinary(parsedData) as unknown as BodyInit)
      : data;

    if (isJson) {
      responseHeaders.set('Content-Type', 'application/octet-stream');
      responseHeaders.set('Cache-Control', 'no-store');
      responseHeaders.set('X-Content-Type-Options', 'nosniff');
    }

    const nextResponse = new NextResponse(responseBody, {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
    });

    if (interceptedAccessToken) {
      nextResponse.cookies.set('accessToken', interceptedAccessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
      });
    }

    if (interceptedRefreshToken) {
      nextResponse.cookies.set('refreshToken', interceptedRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
      });
    }

    return nextResponse;
  } catch (error) {
    console.error('BFF Proxy Error:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error (Proxy)' }, { status: 500 });
  }
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;
export const OPTIONS = handleProxy;
