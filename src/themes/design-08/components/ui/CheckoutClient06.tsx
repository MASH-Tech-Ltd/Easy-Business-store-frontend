'use client';

import React, { useState } from 'react';
import { trackEvent } from '@/utils/tracking';
import { parseEncodedResponse } from '@/utils/apiPayload';
import { useCheckoutLeadTracker } from '@/hooks/useCheckoutLeadTracker';
import { useCart } from '@/context/CartContext';
import Link from 'next/link';
import { Check, ShieldCheck, ChevronRight, Banknote, Truck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { bdLocations } from '@/data/locations';
import { z } from 'zod';
import { getTranslation } from '@/utils/translations';
import { getCheckoutThumbnailUrl } from '@/utils/imageOptimizer';
import { computeShipping } from '@/utils/shipping';
import {
  getSavedCustomerInfo,
  saveCustomerInfo,
} from '@/utils/customerStorage';
import { handleCheckoutError } from '@/utils/checkoutErrorHandler';
import CouponBox, { AppliedCouponInfo } from '@/components/CouponBox';

const checkoutSchema = z.object({
  email: z
    .string()
    .email({ message: 'Please enter a valid email address' })
    .optional()
    .or(z.literal('')),
  phone: z.string().regex(/^(?:\+88|88)?01[3-9]\d{8}$/, {
    message: 'Please enter a valid BD phone number (e.g. 01712345678)',
  }),
  fullName: z
    .string()
    .trim()
    .min(3, { message: 'Full name must be at least 3 characters long' }),
  address: z.string().min(5, { message: 'Please provide a detailed address' }),
  division: z.string().min(1, { message: 'Please select a division' }),
  district: z.string().min(1, { message: 'Please select a district' }),
  upazila: z.string().min(1, { message: 'Please select a subdistrict/thana' }),
});

export default function CheckoutClient06({
  theme,
  storeInfo,
}: {
  theme?: any;
  storeInfo?: any;
}) {
  const language = theme?.language || storeInfo?.language || 'bn';
  const isBn = language === 'bn';
  const t = (key: any) => getTranslation(language || 'en', key);

  const {
    cartItems: items,
    totalPrice: subtotal,
    clearCart,
    removeFromCart,
    isInitialized,
  } = useCart();
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCouponInfo | null>(null);

  const manualPaymentMethods =
    storeInfo?.settings?.manualPaymentMethods?.filter((m: any) => m?.isActive && Boolean(m?.number?.trim())) || [];

  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [division, setDivision] = useState('Dhaka');
  const [district, setDistrict] = useState('');
  const [upazila, setUpazila] = useState('');

  // Auto-fill customer details from localStorage
  React.useEffect(() => {
    try {
      const saved = getSavedCustomerInfo();
      if (saved) {
        if (saved.email) setEmail(saved.email);
        if (saved.phone) setPhone(saved.phone);
        const savedFullName =
          saved.fullName ||
          [saved.firstName, saved.lastName].filter(Boolean).join(' ').trim();
        if (savedFullName) setFullName(savedFullName);
        if (saved.address) setAddress(saved.address);
        if (saved.division) setDivision(saved.division);
        if (saved.district) setDistrict(saved.district);
        if (saved.upazila) setUpazila(saved.upazila);
      }
    } catch {}
  }, []);

  // Location lists
  const divisionsList = bdLocations.map((d) => d.division);
  const districtsList =
    bdLocations.find((d) => d.division === division)?.districts || [];
  const upazilasList =
    districtsList.find((d) => d.district === district)?.upazilas || [];

  // Shipping calculation
  const { cost: shippingEstimate } = computeShipping(
    division,
    district,
    theme?.shippingZones || [],
    theme?.defaultShippingCost ?? 120
  );
  const effectiveShippingEstimate = appliedCoupon?.waivedShipping ? 0 : shippingEstimate;
  const couponDiscount = appliedCoupon?.discountAmount || 0;
  const total = Math.round(Math.max(0, subtotal - couponDiscount) + effectiveShippingEstimate);

  // Lead tracker
  useCheckoutLeadTracker({
    firstName: fullName.trim().split(/\s+/)[0] || fullName,
    lastName: fullName.trim().split(/\s+/).slice(1).join(' ') || undefined,
    email,
    phone,
    address,
    division,
    district,
    upazila,
    items: items.map((item) => ({
      productId: item.productId || item.id,
      title: item.title,
      price: item.price,
      quantity: item.quantity,
      image: item.image,
      color: item.color,
      size: item.size,
    })),
    isSuccess,
    isProcessing,
  });

  const handleDivisionChange = (newDivision: string) => {
    setDivision(newDivision);
    setDistrict('');
    setUpazila('');
  };

  const handleDistrictChange = (newDistrict: string) => {
    setDistrict(newDistrict);
    setUpazila('');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const result = checkoutSchema.safeParse({
      email,
      phone,
      fullName,
      address,
      division,
      district,
      upazila,
    });
    if (!result.success) {
      setFieldErrors(result.error.flatten().fieldErrors as Record<string, string[]>);
      return;
    }
    setFieldErrors({});

    setIsProcessing(true);
    try {
      const payload = {
        customerName: fullName.trim(),
        customerPhone: phone,
        customerEmail: email || undefined,
        shippingAddress: `${address}, ${upazila}, ${district}, ${division}`,
        items: items.map((item) => ({
          productId: item.productId || item.id,
          variantId: item.variantId,
          color: item.color,
          size: item.size,
          title: item.title,
          price: item.price,
          quantity: item.quantity,
          image: item.image || (item as any).images?.[0]?.secure_url,
        })),
        subTotal: subtotal,
        shippingCharge: effectiveShippingEstimate,
        totalPrice: total,
        ...(appliedCoupon ? { couponCode: appliedCoupon.code } : {}),
        paymentStatus: 'unpaid',
      };

      const res = await fetch(`/api/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await parseEncodedResponse(res);
      if (!res.ok) throw new Error(data.message || 'Checkout failed');

      if (data?.data) {
        setOrderId(data.data.orderId);
      }

      saveCustomerInfo({
        email,
        phone,
        fullName: fullName.trim(),
        address,
        division,
        district,
        upazila,
      });

      trackEvent('purchase', {
        orderId: data?.data?.orderId || data?.data?._id || '',
        value: total,
        currency: 'BDT',
        items: items.map((item: any) => ({
          id: item.id,
          title: item.title,
          price: item.price,
          quantity: item.quantity,
        })),
      });

      setIsProcessing(false);
      setIsSuccess(true);
      clearCart();
    } catch (error) {
      console.error(error);
      setIsProcessing(false);
      handleCheckoutError(error, items, removeFromCart);
    }
  };

  React.useEffect(() => {
    if (isInitialized && items.length === 0 && !isSuccess) {
      router.push('/cart');
    }
  }, [items.length, isSuccess, router, isInitialized]);

  if (isSuccess) {
    return (
      <div className="flex-1 bg-white flex flex-col items-center justify-center p-6 text-center py-20">
        <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-6 border border-green-100">
          <Check className="w-10 h-10 text-green-600" strokeWidth={3} />
        </div>
        <h1 className="font-heading text-[24px] sm:text-[26px] font-bold text-gray-900 mb-3 tracking-tight">
          Order Placed Successfully!
        </h1>
        <p className="text-gray-500 text-[14px] max-w-md mx-auto mb-8 leading-relaxed">
          Thank you for choosing our boutique collection. We have received your order and our concierge team will dispatch it shortly.
        </p>

        {orderId && (
          <div className="bg-[#FAFAFA] rounded-2xl py-4 px-8 mb-8 inline-block border border-gray-200">
            <p className="text-[12px] text-gray-400 uppercase tracking-widest mb-1 font-bold">
              Your Order Number
            </p>
            <p className="font-mono text-gray-900 font-bold text-[17px]">
              #{orderId}
            </p>
          </div>
        )}

        {manualPaymentMethods.length > 0 && (
          <div className="mb-8 text-left border border-gray-200 rounded-2xl overflow-hidden bg-white shadow-xs max-w-md w-full mx-auto">
            <div className="bg-gray-50 p-4 border-b border-gray-200">
              <h3 className="font-bold text-gray-900 flex items-center gap-2 text-[14px]">
                <Banknote className="w-4 h-4 text-black" /> Payment Instructions
              </h3>
              <p className="text-[13px] text-gray-500 mt-1">
                Please complete your payment using one of the methods below.
              </p>
            </div>
            <div className="p-4 space-y-3">
              {manualPaymentMethods.map((method: any, idx: number) => (
                <div key={idx} className="pb-3 border-b border-gray-100 last:border-0 last:pb-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span
                      style={{ backgroundColor: theme?.primaryColor || '#ea580c' }}
                      className="text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                    >
                      {method.provider}
                    </span>
                    <span className="text-[11px] font-semibold text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
                      {method.type}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono font-bold text-[15px] text-gray-900">
                      {method.number}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(method.number);
                        setCopiedIdx(idx);
                        setTimeout(() => setCopiedIdx(null), 2000);
                      }}
                      className="text-[12px] font-semibold px-2.5 py-1 rounded-full bg-gray-100 text-gray-800 hover:bg-gray-200 transition-colors shrink-0 cursor-pointer"
                    >
                      {copiedIdx === idx ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  {method.instructions && (
                    <p className="text-[13px] text-gray-600 mt-1">
                      {method.instructions}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center w-full max-w-sm">
          {orderId && (
            <Link
              prefetch={false}
              href={`/track-order?id=${orderId}`}
              style={{ backgroundColor: theme?.primaryColor || '#ea580c' }}
              className="text-white px-8 py-3.5 rounded-lg text-[13px] sm:text-[14px] font-semibold hover:opacity-90 transition-opacity shadow-sm"
            >
              Track Order
            </Link>
          )}
          <Link
            prefetch={false}
            href="/"
            className="bg-gray-100 text-gray-800 px-8 py-3.5 rounded-full text-[13px] sm:text-[14px] font-semibold hover:bg-gray-200 transition-colors"
          >
            {isBn ? 'হোমে ফিরে যান' : 'Return to Home'}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#f8f9fa] py-4 sm:py-10">
      <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 lg:px-12">
        <h1 className="font-heading text-[16px] sm:text-[20px] md:text-[24px] font-bold text-gray-900 mb-3 sm:mb-8 tracking-tight leading-snug">
          {isBn ? 'চেকআউট' : 'Checkout'}
        </h1>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 lg:gap-12">
          {/* Customer & Shipping Form (7 cols) */}
          <div className="lg:col-span-7 space-y-3 sm:space-y-5">
            <div className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-6 border border-slate-100 shadow-xs space-y-3 sm:space-y-4">
              <h2 className="font-heading text-[13px] sm:text-[15px] font-bold text-gray-900 pb-2 border-b border-gray-200 leading-snug">
                {isBn ? '১. ডেলিভারির তথ্য' : '1. Delivery Details'}
              </h2>

              <div>
                <label className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-700 block mb-1 leading-tight">
                  {isBn ? 'পুরো নাম *' : 'Full Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Fatima Rahman"
                  className="w-full px-2.5 py-1.5 sm:px-3.5 sm:py-2.5 bg-white border border-gray-200 rounded-lg sm:rounded-xl text-[11px] sm:text-[13px] leading-snug focus:outline-none focus:border-slate-400"
                />
                {fieldErrors.fullName && (
                  <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.fullName[0]}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4">
                <div>
                  <label className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-700 block mb-1 leading-tight">
                    {isBn ? 'মোবাইল নম্বর *' : 'Mobile Phone Number *'}
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full px-2.5 py-1.5 sm:px-3.5 sm:py-2.5 bg-white border border-gray-200 rounded-lg sm:rounded-xl text-[11px] sm:text-[13px] leading-snug focus:outline-none focus:border-slate-400"
                  />
                  {fieldErrors.phone && (
                    <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.phone[0]}</p>
                  )}
                </div>

                <div>
                  <label className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-700 block mb-1 leading-tight">
                    {isBn ? 'ইমেইল (ঐচ্ছিক)' : 'Email Address (Optional)'}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-2.5 py-1.5 sm:px-3.5 sm:py-2.5 bg-white border border-gray-200 rounded-lg sm:rounded-xl text-[11px] sm:text-[13px] leading-snug focus:outline-none focus:border-slate-400"
                  />
                  {fieldErrors.email && (
                    <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.email[0]}</p>
                  )}
                </div>
              </div>

              {/* Bangladesh Location Selectors */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                <div>
                  <label className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-700 block mb-1 leading-tight">
                    {isBn ? 'বিভাগ *' : 'Division *'}
                  </label>
                  <select
                    value={division}
                    onChange={(e) => handleDivisionChange(e.target.value)}
                    className="w-full px-2.5 py-1.5 sm:px-3 sm:py-2.5 bg-white border border-gray-200 rounded-lg sm:rounded-xl text-[11px] sm:text-[13px] leading-snug focus:outline-none focus:border-slate-400 cursor-pointer"
                  >
                    {divisionsList.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-700 block mb-1 leading-tight">
                    {isBn ? 'জেলা *' : 'District *'}
                  </label>
                  <select
                    value={district}
                    onChange={(e) => handleDistrictChange(e.target.value)}
                    required
                    className="w-full px-2.5 py-1.5 sm:px-3 sm:py-2.5 bg-white border border-gray-200 rounded-lg sm:rounded-xl text-[11px] sm:text-[13px] leading-snug focus:outline-none focus:border-slate-400 cursor-pointer"
                  >
                    <option value="">{isBn ? 'জেলা নির্বাচন করুন' : 'Select District'}</option>
                    {districtsList.map((d) => (
                      <option key={d.district} value={d.district}>{d.district}</option>
                    ))}
                  </select>
                  {fieldErrors.district && (
                    <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.district[0]}</p>
                  )}
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-700 block mb-1 leading-tight">
                    {isBn ? 'থানা / উপজেলা *' : 'Thana / Upazila *'}
                  </label>
                  <select
                    value={upazila}
                    onChange={(e) => setUpazila(e.target.value)}
                    required
                    disabled={!district}
                    className="w-full px-2.5 py-1.5 sm:px-3 sm:py-2.5 bg-white border border-gray-200 rounded-lg sm:rounded-xl text-[11px] sm:text-[13px] leading-snug focus:outline-none focus:border-slate-400 cursor-pointer disabled:bg-gray-100"
                  >
                    <option value="">{isBn ? 'থানা নির্বাচন করুন' : 'Select Thana'}</option>
                    {upazilasList.map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                  {fieldErrors.upazila && (
                    <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.upazila[0]}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-700 block mb-1 leading-tight">
                  {isBn ? 'বিস্তারিত ঠিকানা (বাসা, রোড, এলাকা) *' : 'Detailed Address (House, Road, Area) *'}
                </label>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House 12, Road 4, Sector 7, Uttara, Dhaka"
                  className="w-full px-2.5 py-1.5 sm:px-3.5 sm:py-2.5 bg-white border border-gray-200 rounded-lg sm:rounded-xl text-[11px] sm:text-[13px] focus:outline-none focus:border-slate-400"
                />
                {fieldErrors.address && (
                  <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.address[0]}</p>
                )}
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-[#FAFAFA] rounded-2xl p-6 sm:p-8 border border-gray-100 shadow-xs space-y-4">
              <h2 className="font-heading text-[17px] font-bold text-gray-900 pb-3 border-b border-gray-200">
                {isBn ? '২. পেমেন্ট পদ্ধতি' : '2. Payment Method'}
              </h2>
              <div
                style={{ borderColor: theme?.primaryColor || '#ea580c' }}
                className="border-2 rounded-xl p-4 bg-white flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div
                    style={{ borderColor: theme?.primaryColor || '#ea580c' }}
                    className="w-5 h-5 rounded-full border-4 flex items-center justify-center"
                  />
                  <div>
                    <h4 className="font-bold text-[13px] sm:text-[14px] text-gray-900">{isBn ? 'ক্যাশ অন ডেলিভারি (COD)' : 'Cash on Delivery (COD)'}</h4>
                    <p className="text-[13px] text-gray-500">Pay cash upon receiving your boutique parcel.</p>
                  </div>
                </div>
                <Truck className="w-5 h-5 text-gray-800" />
              </div>
            </div>
          </div>

          {/* Order Summary & Submit Button (5 cols) */}
          <div className="lg:col-span-5">
            <div className="bg-[#FAFAFA] rounded-2xl p-4 sm:p-8 border border-gray-100 shadow-xs space-y-4 sm:space-y-6 sticky top-28">
              <h3 className="font-heading text-[14px] sm:text-[16px] font-bold text-gray-900 pb-2.5 sm:pb-3 border-b border-gray-200 leading-snug">
                {isBn ? `অর্ডার রিভিউ (${items.length} টি পণ্য)` : `Order Review (${items.length} items)`}
              </h3>

              {/* Items preview */}
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1 divide-y divide-gray-100">
                {items.map((it) => (
                  <div key={it.id} className="pt-3 first:pt-0 flex gap-3 items-center">
                    <div className="w-12 h-14 bg-white rounded-lg overflow-hidden shrink-0 border border-gray-100">
                      {it.image ? (
                        <img src={getCheckoutThumbnailUrl(it.image)} alt={it.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[11px] text-gray-300">Pic</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-gray-900 truncate">{it.title}</p>
                      {(it.color || it.size) && (
                        <p className="text-[11px] text-gray-500">
                          {it.color ? `Color: ${it.color}` : ''}
                          {it.color && it.size ? ' • ' : ''}
                          {it.size ? `Size: ${it.size}` : ''}
                        </p>
                      )}
                      <p className="text-[13px] text-gray-600 mt-0.5">
                        {isBn ? 'পরিমাণ:' : 'Qty:'} {it.quantity} × {theme?.currencySymbol || '৳'} {it.price.toLocaleString()}
                      </p>
                    </div>
                    <span className="text-[13px] font-bold text-gray-900">
                      {theme?.currencySymbol || '৳'} {(it.price * it.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>

              <CouponBox
                wrapperClassName="pt-3 border-t border-gray-200"
                items={items.map((item) => ({
                  productId: String(item.productId || item.id),
                  quantity: item.quantity,
                }))}
                customerPhone={phone}
                shippingCharge={shippingEstimate}
                appliedCoupon={appliedCoupon}
                onApply={(c) => setAppliedCoupon(c)}
                onRemove={() => setAppliedCoupon(null)}
              />

              {/* Price Calculations */}
              <div className="space-y-2.5 pt-4 border-t border-gray-200 text-[13px] sm:text-[14px] text-gray-600">
                <div className="flex justify-between">
                  <span>{isBn ? 'সাবটোটাল' : 'Subtotal'}</span>
                  <span className="font-semibold text-gray-900">
                    {theme?.currencySymbol || '৳'}{' '}{subtotal.toLocaleString()}
                  </span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span className="font-semibold">
                      -{theme?.currencySymbol || '৳'}{' '}{couponDiscount.toLocaleString()}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>{isBn ? `ডেলিভারি (${division})` : `Shipping (${division})`}</span>
                  <span className="font-semibold text-gray-900">
                    {appliedCoupon?.waivedShipping
                      ? 'Free'
                      : effectiveShippingEstimate > 0
                        ? `${theme?.currencySymbol || '৳'} ${effectiveShippingEstimate.toLocaleString()}`
                        : (isBn ? 'ফ্রি' : 'Free')}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-gray-200 text-[14px] sm:text-[15px] font-bold text-gray-900">
                  <span>{isBn ? 'সর্বমোট' : 'Total Amount'}</span>
                  <span className="text-[15px] sm:text-[17px]">
                    {theme?.currencySymbol || '৳'}{' '}{total.toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                style={{ backgroundColor: theme?.buttonColors?.buyNow || theme?.primaryColor || '#ea580c' }}
                className="w-full py-3.5 sm:py-4 hover:opacity-90 text-white rounded-lg font-semibold text-[13px] sm:text-[14px] transition-opacity shadow-sm flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isProcessing ? (isBn ? 'অর্ডার প্রসেস হচ্ছে...' : 'Processing Order...') : (isBn ? 'অর্ডার নিশ্চিত করুন (ক্যাশ অন ডেলিভারি)' : 'Confirm Order (Cash on Delivery)')}
              </button>

              <div className="flex items-center justify-center gap-2 text-[13px] text-gray-500 pt-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>{isBn ? 'নিরাপদ ও যাচাইকৃত ক্যাশ অন ডেলিভারি' : 'SSL Secured & Verified Cash on Delivery'}</span>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
