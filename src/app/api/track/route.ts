import { NextRequest } from 'next/server';
import { extractClientIp } from '@/utils/clientIp';
import { encodedJsonResponse } from '@/utils/apiPayload';

function minimizeOrder(order: any) {
  if (!order || typeof order !== 'object') return null;
  return {
    _id: order._id,
    orderId: order.orderId,
    status: order.status,
    customerName: order.customerName,
    shippingAddress: order.shippingAddress,
    isDeliveryChargePaid: order.isDeliveryChargePaid,
    totalPrice: order.totalPrice,
    subTotal: order.subTotal,
    shippingCharge: order.shippingCharge,
    discount: order.discount,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod,
    createdAt: order.createdAt,
    items: Array.isArray(order.items)
      ? order.items.map((item: any) => ({
          title: item?.title,
          name: item?.name,
          quantity: item?.quantity,
          price: item?.price,
          image: item?.image,
          variant: item?.variant,
          sku: item?.sku,
        }))
      : [],
  };
}

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const id = searchParams.get('id');

  if (!id) {
    return encodedJsonResponse({ success: false, message: 'Missing order ID' }, { status: 400 });
  }

  const phone = searchParams.get('phone');
  if (!phone) {
    return encodedJsonResponse({ success: false, message: 'Missing phone number' }, { status: 400 });
  }

  try {
    const apiBase = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';
    const url = new URL(`${apiBase}/orders/track/${encodeURIComponent(id)}`);
    url.searchParams.append('phone', phone);
    
    const clientIp = extractClientIp(req.headers);
    
    const originalHost = req.headers.get('host') || '';
    const userAgent = req.headers.get('user-agent') || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';
    const apiKey = process.env.STOREFRONT_API_KEY || process.env.NEXT_PUBLIC_STOREFRONT_API_KEY;

    const forwardHeaders: Record<string, string> = {
      'Host': originalHost,
      'X-Forwarded-Host': originalHost,
      'User-Agent': userAgent,
    };
    if (apiKey) {
      forwardHeaders['x-storefront-api-key'] = apiKey;
    }
    if (clientIp) {
      forwardHeaders['x-tenant-client-ip'] = clientIp;
    }

    const res = await fetch(url.toString(), {
      headers: forwardHeaders
    });
    const data = await res.json();

    const payload = res.ok
      ? {
          success: Boolean(data?.success ?? true),
          message: data?.message,
          data: minimizeOrder(data?.data),
        }
      : {
          success: false,
          message: data?.message || 'Order not found',
        };

    return encodedJsonResponse(payload, { status: res.status });
  } catch (error) {
    console.error('Track Order Proxy Error:', error);
    return encodedJsonResponse({ success: false, message: 'Internal server error' }, { status: 500 });
  }
}
