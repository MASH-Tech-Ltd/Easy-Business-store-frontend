'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import Link from 'next/link';
import { getCartThumbnailUrl } from '@/utils/imageOptimizer';
import { parseEncodedResponse } from '@/utils/apiPayload';

export function TrackOrderContent({
  tenantId,
  dark = false,
}: {
  tenantId?: string;
  dark?: boolean;
}) {
  const searchParams = useSearchParams();
  const initialId = searchParams.get('id') || '';
  const [orderId, setOrderId] = useState(initialId);
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState('');

  const fetchOrder = async (id: string, phn: string) => {
    if (!id.trim() || !phn.trim()) {
      setError('Both Order ID and Phone Number are required');
      return;
    }
    setLoading(true);
    setError('');
    setOrder(null);
    try {
      const url = new URL('/api/track', window.location.origin);
      url.searchParams.append('id', id.trim());
      url.searchParams.append('phone', phn.trim());

      const res = await fetch(url.toString());
      const data = await parseEncodedResponse(res);
      if (!res.ok) {
        throw new Error(data.message || 'Order not found');
      }
      setOrder(data.data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch order');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Skip auto-fetch since phone verification is required
  }, [initialId]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrder(orderId, phone);
  };

  const getStatusBadge = (status: string) => {
    const key = status?.toLowerCase() || 'pending';
    const map: Record<string, { label: string; dot: string; light: string; dark: string }> = {
      pending: {
        label: 'Pending',
        dot: 'bg-amber-500',
        light: 'bg-amber-50/80 text-amber-800 border-amber-200/80',
        dark: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
      },
      confirmed: {
        label: 'Confirmed',
        dot: 'bg-blue-500',
        light: 'bg-blue-50/80 text-blue-800 border-blue-200/80',
        dark: 'bg-blue-500/10 text-blue-300 border-blue-500/30',
      },
      shipped: {
        label: 'Shipped',
        dot: 'bg-indigo-500',
        light: 'bg-indigo-50/80 text-indigo-800 border-indigo-200/80',
        dark: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30',
      },
      delivered: {
        label: 'Delivered',
        dot: 'bg-emerald-500',
        light: 'bg-emerald-50/80 text-emerald-800 border-emerald-200/80',
        dark: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
      },
      cancelled: {
        label: 'Cancelled',
        dot: 'bg-rose-500',
        light: 'bg-rose-50/80 text-rose-800 border-rose-200/80',
        dark: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
      },
      returned: {
        label: 'Returned',
        dot: 'bg-slate-400',
        light: 'bg-slate-100 text-slate-700 border-slate-200',
        dark: 'bg-white/10 text-gray-300 border-white/20',
      },
    };
    const cfg = map[key] || {
      label: status || 'Pending',
      dot: 'bg-gray-400',
      light: 'bg-gray-100 text-gray-700 border-gray-200',
      dark: 'bg-white/10 text-gray-300 border-white/20',
    };
    return (
      <span
        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold tracking-wide shrink-0 ${
          dark ? cfg.dark : cfg.light
        }`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
        <span>{cfg.label}</span>
      </span>
    );
  };

  return (
    <div
      className={`min-h-screen py-6 sm:py-10 lg:py-12 px-3 sm:px-6 lg:px-8 ${
        dark ? 'bg-[#050505] text-white' : 'bg-gray-50/70 text-gray-900'
      }`}
    >
      <div className="max-w-3xl mx-auto w-full">
        <div className="text-center mb-6 sm:mb-10">
          <h1
            className={`text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight ${
              dark ? 'text-white uppercase' : 'text-gray-900'
            }`}
          >
            Track Your Order
          </h1>
          <p className={`mt-2 sm:mt-3 text-sm sm:text-base max-w-md mx-auto ${dark ? 'text-gray-400' : 'text-gray-500'}`}>
            Enter your Order ID and phone number to check the current status of your shipment.
          </p>
        </div>

        <div
          className={`border rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8 ${
            dark
              ? 'bg-[#0c0c0c] border-white/15 shadow-none'
              : 'bg-white border-gray-200/80 shadow-xs'
          }`}
        >
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row md:items-end gap-4">
            <div className="flex-1 w-full min-w-0">
              <label
                htmlFor="orderId"
                className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${
                  dark ? 'text-gray-400' : 'text-gray-600'
                }`}
              >
                Order ID
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  id="orderId"
                  type="text"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  className={`block w-full pl-10 pr-3.5 py-2.5 sm:py-3 border rounded-xl text-sm !outline-none focus:!outline-none focus-visible:!outline-none focus:ring-0 transition-colors ${
                    dark
                      ? 'bg-[#141414] border-white/20 text-white placeholder-gray-500 focus:border-cyan-400'
                      : 'bg-gray-50/60 focus:bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-gray-900'
                  }`}
                  placeholder="e.g. 167221"
                  required
                />
              </div>
            </div>

            <div className="flex-1 w-full min-w-0">
              <label
                htmlFor="phone"
                className={`block text-xs font-semibold uppercase tracking-wider mb-2 ${
                  dark ? 'text-gray-400' : 'text-gray-600'
                }`}
              >
                Phone Number
              </label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`block w-full px-3.5 py-2.5 sm:py-3 border rounded-xl text-sm !outline-none focus:!outline-none focus-visible:!outline-none focus:ring-0 transition-colors ${
                  dark
                    ? 'bg-[#141414] border-white/20 text-white placeholder-gray-500 focus:border-cyan-400'
                    : 'bg-gray-50/60 focus:bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-gray-900'
                }`}
                placeholder="e.g. 01XXXXXXXXX"
                required
              />
            </div>

            <div className="w-full md:w-auto shrink-0">
              <button
                type="submit"
                disabled={loading}
                className={`w-full md:w-auto md:min-w-[120px] inline-flex items-center justify-center px-6 py-2.5 sm:py-3 text-sm font-semibold rounded-xl shadow-xs disabled:opacity-50 transition-colors cursor-pointer ${
                  dark
                    ? 'bg-white text-black hover:bg-cyan-400'
                    : 'bg-black text-white hover:bg-gray-800'
                }`}
              >
                {loading ? 'Searching...' : 'Track'}
              </button>
            </div>
          </form>
        </div>

        {error && (
          <div
            className={`border rounded-xl p-3.5 sm:p-4 mb-6 sm:mb-8 ${
              dark ? 'bg-red-950/40 border-red-500/40 text-red-300' : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            <p className="text-xs sm:text-sm font-medium">{error}</p>
          </div>
        )}

        {order && (
          <div
            className={`border overflow-hidden rounded-2xl ${
              dark ? 'bg-[#0c0c0c] border-white/15' : 'bg-white border-gray-200/80 shadow-xs'
            }`}
          >
            <div
              className={`px-4 py-4 sm:px-6 sm:py-5 border-b flex justify-between items-center flex-wrap gap-3 ${
                dark ? 'border-white/10' : 'border-gray-200'
              }`}
            >
              <div className="min-w-0">
                <h3 className={`text-base sm:text-lg font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>
                  Order Details
                </h3>
                <p className={`mt-0.5 text-xs sm:text-sm font-mono truncate ${dark ? 'text-gray-400' : 'text-gray-500'}`}>
                  ID: #{order.orderId || order._id}
                </p>
              </div>
              {getStatusBadge(order.status)}
            </div>

            <div className="px-4 py-2 sm:p-0">
              <dl className={`divide-y ${dark ? 'divide-white/10' : 'divide-gray-100 sm:divide-gray-200'}`}>
                <div className="py-3.5 sm:py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className={`text-xs sm:text-sm font-medium ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Customer</dt>
                  <dd className={`mt-1 text-sm font-medium sm:mt-0 sm:col-span-2 min-w-0 break-words ${dark ? 'text-white' : 'text-gray-900'}`}>
                    {order.customerName}
                  </dd>
                </div>

                <div className="py-3.5 sm:py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className={`text-xs sm:text-sm font-medium ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Shipping Address</dt>
                  <dd className={`mt-1 text-sm sm:mt-0 sm:col-span-2 min-w-0 break-words leading-relaxed ${dark ? 'text-gray-200' : 'text-gray-900'}`}>
                    {order.shippingAddress}
                  </dd>
                </div>

                <div className="py-3.5 sm:py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className={`text-xs sm:text-sm font-medium ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Items</dt>
                  <dd className="mt-2 sm:mt-0 sm:col-span-2 min-w-0">
                    <ul
                      role="list"
                      className={`border rounded-xl divide-y overflow-hidden ${
                        dark ? 'border-white/15 divide-white/10 bg-[#121212]' : 'border-gray-200 divide-gray-200 bg-white'
                      }`}
                    >
                      {order.items.map((item: any, idx: number) => (
                        <li
                          key={idx}
                          className="p-3 sm:px-4 sm:py-3 flex items-start sm:items-center justify-between gap-3 text-xs sm:text-sm min-w-0"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            {item.image && (
                              <img
                                src={getCartThumbnailUrl(item.image)}
                                alt={item.title}
                                className={`w-10 h-10 sm:w-11 sm:h-11 object-cover rounded-lg border shrink-0 ${
                                  dark ? 'border-white/10' : 'border-gray-100'
                                }`}
                              />
                            )}
                            <span className={`font-medium line-clamp-2 break-words min-w-0 ${dark ? 'text-white' : 'text-gray-900'}`}>
                              {item.title}
                            </span>
                          </div>
                          <div className={`shrink-0 text-right font-semibold whitespace-nowrap pt-0.5 sm:pt-0 ${dark ? 'text-cyan-400' : 'text-gray-800'}`}>
                            {item.quantity} × {Number(item.price || 0).toLocaleString()} BDT
                          </div>
                        </li>
                      ))}
                    </ul>

                    {order.isDeliveryChargePaid && (
                      <div className="mt-6 mb-2 flex justify-center sm:justify-start">
                        <div className="border-4 border-green-500 text-green-500 font-black px-5 py-1.5 rounded-lg transform -rotate-6 inline-block shadow-sm opacity-90 select-none bg-white">
                          <div className="text-center leading-tight">
                            <div className="text-xl sm:text-2xl tracking-widest uppercase">PAID</div>
                            <div className="text-xs sm:text-sm tracking-widest uppercase">Delivery Charge</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </dd>
                </div>

                <div
                  className={`py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 -mx-4 px-4 sm:mx-0 ${
                    dark ? 'bg-white/5' : 'bg-gray-50'
                  }`}
                >
                  <dt className={`text-sm sm:text-base font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>Total Amount</dt>
                  <dd className={`mt-1 text-base sm:text-lg font-extrabold sm:mt-0 sm:col-span-2 ${dark ? 'text-cyan-400' : 'text-gray-900'}`}>
                    {Number(order.totalPrice || 0).toLocaleString()} BDT
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        )}

        <div className="mt-8 sm:mt-12 text-center">
          <Link
            prefetch={false}
            href="/"
            className={`inline-flex items-center justify-center px-5 py-2.5 sm:px-6 sm:py-3 border shadow-xs text-sm sm:text-base font-medium rounded-full transition-all duration-200 ${
              dark
                ? 'border-white/20 bg-white/5 text-white hover:bg-white/10'
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 hover:text-black'
            }`}
          >
            <svg className="mr-2 h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Return to Store
          </Link>
        </div>
      </div>
    </div>
  );
}
