'use client';

import React, { useState } from 'react';
import { trackEvent } from '@/utils/tracking';
import { parseEncodedResponse } from '@/utils/apiPayload';
import { useCheckoutLeadTracker } from '@/hooks/useCheckoutLeadTracker';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Banknote } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { bdLocations } from '@/data/locations';
import { computeShipping } from '@/utils/shipping';
import { z } from 'zod';
import { getTranslation } from '@/utils/translations';
import { getCheckoutThumbnailUrl } from '@/utils/imageOptimizer';
import { getSavedCustomerInfo, saveCustomerInfo } from '@/utils/customerStorage';
import { handleCheckoutError } from '@/utils/checkoutErrorHandler';
import CouponBox, { AppliedCouponInfo } from '@/components/CouponBox';

const checkoutSchema = z.object({
  phone: z.string().regex(/^(?:\+88|88)?01[3-9]\d{8}$/, { message: "Please enter a valid BD phone number (e.g. 01712345678)" }),
  fullName: z.string().min(3, { message: "Full name must be at least 3 characters long" }),
  address: z.string().min(5, { message: "Please provide a detailed address" }),
  division: z.string().min(1, { message: "Please select a division" }),
  district: z.string().min(1, { message: "Please select a district" }),
  upazila: z.string().min(1, { message: "Please select a subdistrict/thana" }),
});

export default function CheckoutClient04({ storeInfo, theme }: { storeInfo?: any; theme?: any }) {
  const language = storeInfo?.language || "en";
  const t = (key: any) => getTranslation(language || 'en', key);


  const { cartItems, totalItems, totalPrice, clearCart, removeFromCart } = useCart();
  const [status, setStatus] = useState<'idle' | 'processing' | 'success'>('idle');
  const [orderId, setOrderId] = useState<string | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  
  React.useEffect(() => {
    setMounted(true);
  }, []);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  
  const manualPaymentMethods = storeInfo?.settings?.manualPaymentMethods?.filter((m: any) => m?.isActive && Boolean(m?.number?.trim())) || [];
  
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [division, setDivision] = useState('Dhaka');
  const [district, setDistrict] = useState('');
  const [upazila, setUpazila] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCouponInfo | null>(null);

  // Auto-fill customer details from localStorage
  React.useEffect(() => {
    try {
      const info = getSavedCustomerInfo();
      if (info.phone) setPhone(info.phone);
      if (info.fullName) setFullName(info.fullName);
      if (info.address) setAddress(info.address);
      if (info.division) setDivision(info.division);
      if (info.district) setDistrict(info.district);
      if (info.upazila) setUpazila(info.upazila);
    } catch (error) {
      console.error("Failed to load customer info", error);
    }
  }, []);

  // Auto-save customer details to localStorage on change
  React.useEffect(() => {
    if (!phone && !fullName && !address) return;
    const timer = setTimeout(() => {
      saveCustomerInfo({
        phone,
        fullName,
        address,
        division,
        district,
        upazila,
      });
    }, 500);
    return () => clearTimeout(timer);
  }, [phone, fullName, address, division, district, upazila]);

  const divisionsList = bdLocations.map((d) => d.division);
  const districtsList = bdLocations.find((d) => d.division === division)?.districts || [];
  const upazilasList = districtsList.find((d) => d.district === district)?.upazilas || [];

  // Track & auto-update Checkout Leads on any field change
  useCheckoutLeadTracker({
    firstName: fullName.split(' ')[0] || fullName,
    lastName: fullName.split(' ').slice(1).join(' ') || undefined,
    phone,
    address,
    division,
    district,
    upazila,
    items: cartItems.map((item) => ({
      productId: item.productId || item.id,
      title: item.title,
      price: item.price,
      quantity: item.quantity,
      image: item.image,
      color: item.color,
      size: item.size,
    })),
    isSuccess: status === 'success',
    isProcessing: status === 'processing',
  });

  const { cost: deliveryCharge, zoneName: shippingZoneName } = computeShipping(division, district, theme?.shippingZones || [], theme?.defaultShippingCost ?? 120);
  const effectiveDeliveryCharge = appliedCoupon?.waivedShipping ? 0 : deliveryCharge;
  const couponDiscount = appliedCoupon?.discountAmount || 0;
  const grandTotal = totalPrice > 0 ? Math.max(0, totalPrice - couponDiscount) + effectiveDeliveryCharge : 0;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();

    const result = checkoutSchema.safeParse({ phone, fullName, address, division, district, upazila });
    if (!result.success) {
      setFieldErrors(result.error.flatten().fieldErrors as Record<string, string[]>);
      return;
    }
    setFieldErrors({});

    setStatus('processing');
    try {
      const payload = {
        customerName: fullName,
        customerPhone: phone,
        shippingAddress: `${address}, ${upazila}, ${district}, ${division}`,
        items: cartItems.map(item => ({
          productId: item.productId || item.id || (item as any)._id,
          variantId: item.variantId,
          color: item.color,
          size: item.size,
          title: item.title,
          price: item.price,
          quantity: item.quantity,
          image: item.image
        })),
        
        subTotal: totalPrice,
        shippingCharge: effectiveDeliveryCharge,
        totalPrice: grandTotal,
        ...(appliedCoupon ? { couponCode: appliedCoupon.code } : {}),
        paymentStatus: 'unpaid'
      };

      const res = await fetch(`/api/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await parseEncodedResponse(res);
      if (!res.ok) throw new Error(data.message || "Checkout failed");
      
      if (data?.data) {
        setOrderId(data.data.orderId);
      }

      // Save customer info for future auto-fill
      saveCustomerInfo({
        phone,
        fullName,
        address,
        division,
        district,
        upazila,
      });
      
      // Fire purchase event BEFORE clearCart so cart items are still available
      trackEvent('purchase', {
        orderId: data?.data?.orderId || data?.data?._id || '',
        value: grandTotal,
        currency: 'BDT',
        items: cartItems.map((item: any) => ({
          id: item.id,
          title: item.title,
          price: item.price,
          quantity: item.quantity,
        })),
      });
      setStatus('success');
      clearCart();
    } catch (e: any) {
      console.error(e);
      setStatus('idle');
      handleCheckoutError(e, cartItems, removeFromCart);
    }
  };

  React.useEffect(() => {
    if (status === 'success') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [status]);

  if (!mounted) return null;

  if (status === 'success') {
    return (
      <div className="bg-gray-50 flex justify-center py-10 sm:py-20 px-4 sm:px-6">
        <div className="bg-white p-6 sm:p-12 rounded-3xl shadow-sm text-center max-w-md w-full border border-gray-100">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
            <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 mb-2 sm:mb-4 tracking-tight">Order Confirmed!</h1>
          <p className="text-sm sm:text-base text-gray-500 mb-6 sm:mb-8 font-medium">Thank you for your purchase. We will process your order soon.</p>
          
          {orderId && (
            <div className="bg-gray-50 rounded-full py-3 px-6 mb-6 inline-block border border-gray-200">
              <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-0.5">Order Number</p>
              <p className="font-mono text-gray-900 font-bold">#{orderId}</p>
            </div>
          )}

          {manualPaymentMethods.length > 0 && (
            <div className="mb-8 text-left border border-purple-100 rounded-3xl overflow-hidden bg-white shadow-sm max-w-lg w-full mx-auto">
              <div className="bg-purple-50 p-5 border-b border-purple-100 text-center sm:text-left">
                <h3 className="font-bold text-purple-900 flex items-center justify-center sm:justify-start gap-2">
                  <Banknote className="w-5 h-5" /> Payment Instructions
                </h3>
                <p className="text-sm text-purple-700 mt-1 font-medium">Please complete your payment using one of the methods below.</p>
              </div>
              <div className="p-5 space-y-4">
                {manualPaymentMethods.map((method: any, idx: number) => (
                  <div key={idx} className="pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                    <div className="flex items-center gap-2 mb-2 justify-center sm:justify-start">
                      <span className="bg-[#5022C3] text-white text-xs font-bold px-3 py-1 rounded-full">{method.provider}</span>
                      <span className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">{method.type}</span>
                    </div>
                    <div className="flex items-center justify-center sm:justify-between gap-2 mb-2">
                      <p className="font-mono font-black text-xl text-gray-900 tracking-tight">{method.number}</p>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(method.number);
                          setCopiedIdx(idx);
                          setTimeout(() => setCopiedIdx(null), 2000);
                        }}
                        className="text-xs font-bold px-3 py-1.5 rounded-full bg-purple-50 text-purple-700 hover:bg-purple-100 transition-colors shrink-0 cursor-pointer"
                      >
                        {copiedIdx === idx ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    {method.instructions && (
                      <p className="text-sm text-gray-600 bg-gray-50 p-4 rounded-2xl border border-gray-100 text-center sm:text-left font-medium">{method.instructions}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3">
            {orderId && (
              <Link prefetch={false} href={`/track-order?id=${orderId}`} className="block w-full bg-black hover:bg-gray-800 transition-colors text-white font-bold py-4 px-8 rounded-full shadow-sm">
                Track Order
              </Link>
            )}
            <Link prefetch={false} href="/" className="block w-full bg-gray-100 hover:bg-gray-200 transition-colors text-gray-900 font-bold py-4 px-8 rounded-full shadow-sm">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-20">
      <main className="max-w-[1400px] mx-auto px-3.5 sm:px-6 py-4 sm:py-12 w-full">
        <div className="flex flex-col-reverse md:flex-col lg:flex-row gap-5 sm:gap-10">
          
          <div className="flex-1">
            <div className="bg-white rounded-2xl sm:rounded-3xl shadow-sm border border-gray-100 p-4 sm:p-8 lg:p-12">
              <h1 className="text-lg sm:text-2xl font-black text-gray-900 mb-4 sm:mb-8 tracking-tight leading-snug">{t('checkout') || 'Checkout'}</h1>
              <form id="checkout-form" onSubmit={handleCheckout} className="space-y-5 sm:space-y-8">
                <div>
                  <h2 className="text-xs sm:text-sm font-bold text-gray-900 uppercase tracking-wider leading-snug mb-2.5 sm:mb-4">{t('contact') || 'Contact'}</h2>
                  <input type="tel" value={phone} onChange={e => { setPhone(e.target.value); if (fieldErrors.phone) setFieldErrors(prev => ({ ...prev, phone: [] })) }} placeholder="Phone Number" className={`w-full bg-gray-50 border ${fieldErrors.phone?.length ? 'border-red-500' : 'border-gray-200'} rounded-xl px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm leading-snug focus:outline-none focus:ring-2 focus:ring-gray-900`} />
                  {fieldErrors.phone?.[0] && <p className="text-xs text-red-500 mt-1">{fieldErrors.phone[0]}</p>}
                </div>
                <div>
                  <h2 className="text-xs sm:text-sm font-bold text-gray-900 uppercase tracking-wider leading-snug mb-2.5 sm:mb-4">Shipping Address</h2>
                  <div className="space-y-3 sm:space-y-4">
                    <div>
                      <input type="text" value={fullName} onChange={e => { setFullName(e.target.value); if (fieldErrors.fullName) setFieldErrors(prev => ({ ...prev, fullName: [] })) }} placeholder="Full Name" className={`w-full bg-gray-50 border ${fieldErrors.fullName?.length ? 'border-red-500' : 'border-gray-200'} rounded-xl px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm leading-snug focus:outline-none focus:ring-2 focus:ring-gray-900`} />
                      {fieldErrors.fullName?.[0] && <p className="text-xs text-red-500 mt-1">{fieldErrors.fullName[0]}</p>}
                    </div>
                    <div>
                      <input type="text" value={address} onChange={e => { setAddress(e.target.value); if (fieldErrors.address) setFieldErrors(prev => ({ ...prev, address: [] })) }} placeholder="Street Address" className={`w-full bg-gray-50 border ${fieldErrors.address?.length ? 'border-red-500' : 'border-gray-200'} rounded-xl px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm leading-snug focus:outline-none focus:ring-2 focus:ring-gray-900`} />
                      {fieldErrors.address?.[0] && <p className="text-xs text-red-500 mt-1">{fieldErrors.address[0]}</p>}
                    </div>
                    <div>
                      <select value={division} onChange={e => { setDivision(e.target.value); setDistrict(''); setUpazila(''); if (fieldErrors.division) setFieldErrors(prev => ({ ...prev, division: [] })) }} className={`w-full bg-gray-50 border ${fieldErrors.division?.length ? 'border-red-500' : 'border-gray-200'} rounded-xl px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm leading-snug focus:outline-none focus:ring-2 focus:ring-gray-900 appearance-none`}>
                        <option value="" disabled>Select Division</option>
                        {divisionsList.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                      {fieldErrors.division?.[0] && <p className="text-xs text-red-500 mt-1">{fieldErrors.division[0]}</p>}
                    </div>
                    {division && (
                      <div>
                        <select value={district} onChange={e => { setDistrict(e.target.value); setUpazila(''); if (fieldErrors.district) setFieldErrors(prev => ({ ...prev, district: [] })) }} className={`w-full bg-gray-50 border ${fieldErrors.district?.length ? 'border-red-500' : 'border-gray-200'} rounded-xl px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm leading-snug focus:outline-none focus:ring-2 focus:ring-gray-900 appearance-none`}>
                          <option value="" disabled>Select District</option>
                          {districtsList.map(d => <option key={d.district} value={d.district}>{d.district}</option>)}
                        </select>
                        {fieldErrors.district?.[0] && <p className="text-xs text-red-500 mt-1">{fieldErrors.district[0]}</p>}
                      </div>
                    )}
                    {district && (
                      <div>
                        <select value={upazila} onChange={e => { setUpazila(e.target.value); if (fieldErrors.upazila) setFieldErrors(prev => ({ ...prev, upazila: [] })) }} className={`w-full bg-gray-50 border ${fieldErrors.upazila?.length ? 'border-red-500' : 'border-gray-200'} rounded-xl px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm leading-snug focus:outline-none focus:ring-2 focus:ring-gray-900 appearance-none`}>
                          <option value="" disabled>Select Subdistrict / Thana</option>
                          {upazilasList.map(u => <option key={u} value={u}>{u}</option>)}
                        </select>
                        {fieldErrors.upazila?.[0] && <p className="text-xs text-red-500 mt-1">{fieldErrors.upazila[0]}</p>}
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <h2 className="text-xs sm:text-sm font-bold text-gray-900 uppercase tracking-wider leading-snug mb-2.5 sm:mb-4">{t('paymentOptions') || 'Payment'}</h2>
                  <div className="border-2 border-gray-900 rounded-xl p-3 sm:p-4 flex items-center justify-between bg-gray-50">
                    <span className="font-bold text-xs sm:text-sm leading-snug text-gray-900">Cash on Delivery</span>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <span className="text-xs sm:text-sm font-bold text-gray-900 leading-snug">
                        {shippingZoneName ? `${shippingZoneName} ` : ''}+{totalPrice > 0 ? deliveryCharge.toLocaleString() : 0} {theme?.currencySymbol || '৳'}
                      </span>
                      <div className="w-6 h-6 bg-gray-900 rounded-full flex items-center justify-center text-white shrink-0"><CheckCircle2 size={14} /></div>
                    </div>
                  </div>

                  {(storeInfo?.settings?.checkoutNote || storeInfo?.checkoutNote) && (
                    <div className="mt-4 p-4 rounded-xl bg-gray-50 border border-gray-200 shadow-xs space-y-1">
                      <p className="text-md text-gray-700 whitespace-pre-line leading-relaxed font-medium">
                        ✨ {storeInfo?.settings?.checkoutNote || storeInfo?.checkoutNote}
                      </p>
                    </div>
                  )}
                </div>

                {/* Mobile Place Order Button */}
                <button type="submit" disabled={status === 'processing' || cartItems.length === 0} className="w-full lg:hidden mt-5 py-2.5 text-xs bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800 transition-colors shadow-sm disabled:opacity-50">
                  {status === 'processing' ? 'Processing...' : 'Place Order'}
                </button>
              </form>
            </div>
          </div>

          <div className="lg:w-96 shrink-0">
            <div className="bg-gray-900 rounded-2xl sm:rounded-3xl p-4 sm:p-8 text-white sticky top-28 shadow-xl">
              <h2 className="text-base sm:text-xl font-bold mb-4 sm:mb-8 leading-snug">{t('orderSummary') || 'Order Summary'}</h2>
              <div className="divide-y divide-gray-800 mb-8 max-h-[300px] overflow-y-auto">
                {cartItems.map((item) => (
                  <div key={item.id} className="py-4 flex gap-4 first:pt-0 items-center">
                    <img src={getCheckoutThumbnailUrl(item.image)} alt={item.title} className="w-12 h-12 rounded bg-white object-cover p-1" />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-white line-clamp-1">{item.title}</div>
                      <div className="text-xs text-gray-400">Qty: {item.quantity}</div>
                    </div>
                    <div className="font-bold">{theme?.currencySymbol || '৳'}{' '}{item.price.toLocaleString()}</div>
                  </div>
                ))}
              </div>
              <CouponBox
                dark
                wrapperClassName="mb-6"
                items={cartItems.map((item) => ({
                  productId: String(item.productId || item.id || (item as any)._id),
                  quantity: item.quantity,
                }))}
                customerPhone={phone}
                shippingCharge={deliveryCharge}
                appliedCoupon={appliedCoupon}
                onApply={(c) => setAppliedCoupon(c)}
                onRemove={() => setAppliedCoupon(null)}
              />
              <div className="space-y-2.5 sm:space-y-4 mb-5 sm:mb-8 text-xs sm:text-sm font-medium text-gray-300 border-t border-gray-800 pt-4 sm:pt-6 leading-snug">
                <div className="flex justify-between"><span>{t('subtotal') || 'Subtotal'}</span><span className="text-white">{theme?.currencySymbol || '৳'}{' '}{totalPrice.toLocaleString()}</span></div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-400"><span>Discount ({appliedCoupon?.code})</span><span>-{theme?.currencySymbol || '৳'}{' '}{couponDiscount.toLocaleString()}</span></div>
                )}
                <div className="flex justify-between"><span>{t('shipping') || 'Shipping'} {shippingZoneName ? `(${shippingZoneName})` : ''}</span><span className="text-white">{appliedCoupon?.waivedShipping ? 'Free' : `${theme?.currencySymbol || '৳'} ${effectiveDeliveryCharge.toLocaleString()}`}</span></div>
                <div className="h-px bg-gray-700 w-full my-4"></div>
                <div className="flex justify-between text-base sm:text-lg font-black text-white"><span>{t('total') || 'Total'}</span><span>{theme?.currencySymbol || '৳'}{' '}{grandTotal.toLocaleString()}</span></div>
              </div>
              <button form="checkout-form" type="submit" disabled={status === 'processing' || cartItems.length === 0} className="hidden lg:block w-full py-4 bg-white text-gray-900 font-bold rounded-full hover:bg-gray-200 transition-colors shadow-md disabled:opacity-50">
                {status === 'processing' ? 'Processing...' : 'Place Order'}
              </button>
            </div>
          </div>
          
        </div>
      </main>
    </div>
  );
}
