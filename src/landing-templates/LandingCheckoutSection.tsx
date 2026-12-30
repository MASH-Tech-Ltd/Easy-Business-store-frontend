'use client';

import React, { useState } from 'react';
import { Lock, Minus, Plus, Check, AlertCircle } from 'lucide-react';
import { parseEncodedResponse } from '@/utils/apiPayload';
import { bdLocations } from '@/data/locations';
import type { LandingPageData, LandingProductData } from './types';

interface LandingCheckoutSectionProps {
  landingPage: LandingPageData;
  product: LandingProductData;
  accentBorderColor?: string;
  headingColor?: string;
  buttonBgColor?: string;
}

export default function LandingCheckoutSection({
  landingPage,
  product,
  accentBorderColor,
  headingColor,
  buttonBgColor,
}: LandingCheckoutSectionProps) {
  const primaryColor = accentBorderColor || landingPage.primaryColor || '#5e112e';
  const titleColor = headingColor || landingPage.primaryColor || '#5e112e';
  const submitBg = buttonBgColor || '#1e293b';

  const unitPrice =
    typeof landingPage.customPrice === 'number' && landingPage.customPrice > 0
      ? landingPage.customPrice
      : product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price
        ? product.discountPrice
        : product.price;

  const productImg = product.images?.[0] || '/placeholder.png';

  const [quantity, setQuantity] = useState(1);
  const [shippingZone, setShippingZone] = useState<'inside' | 'outside'>('inside');

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [division, setDivision] = useState('Dhaka');
  const [district, setDistrict] = useState('');
  const [upazila, setUpazila] = useState('');

  const divisionsList = bdLocations.map((d) => d.division);
  const districtsList = bdLocations.find((d) => d.division === division)?.districts || [];
  const upazilasList = districtsList.find((d) => d.district === district)?.upazilas || [];

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [orderSuccess, setOrderSuccess] = useState<{
    orderId: string;
    totalPrice: number;
  } | null>(null);

  const insideFee = Number(landingPage.insideDhakaShipping ?? 80);
  const outsideFee = Number(landingPage.outsideDhakaShipping ?? 120);
  const shippingCharge = shippingZone === 'inside' ? insideFee : outsideFee;
  const subTotal = unitPrice * quantity;
  const totalPrice = subTotal + shippingCharge;

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!customerName.trim()) {
      setErrorMsg('আপনার নাম লিখুন');
      return;
    }
    const cleanedPhone = customerPhone.replace(/[\s\-\(\)]/g, '');
    const bdPhoneMatch = cleanedPhone.match(/^(?:\+?88|88)?(01[3-9]\d{8})$/);
    if (!bdPhoneMatch) {
      setErrorMsg('সঠিক ১১ ডিজিটের বাংলাদেশি মোবাইল নাম্বার দিন (যেমন: 017XXXXXXXX)');
      return;
    }
    const validPhone = bdPhoneMatch[1];
    if (!shippingAddress.trim()) {
      setErrorMsg('আপনার সম্পূর্ণ ঠিকানা লিখুন');
      return;
    }
    if (!division || !district || !upazila) {
      setErrorMsg('অনুগ্রহ করে আপনার বিভাগ, জেলা এবং উপজেলা নির্বাচন করুন');
      return;
    }
    setSubmitting(true);
    try {
      const paymentLabel = 'Cash on Delivery';

      const note = `Landing Page: /lp/${landingPage.slug} | Shipping: ${
        shippingZone === 'inside' ? 'ঢাকার ভেতরে' : 'সারা বাংলাদেশ'
      } | Payment: ${paymentLabel}`;

      const payload = {
        customerName: customerName.trim(),
        customerPhone: validPhone,
        shippingAddress: `${shippingAddress.trim()}, ${upazila}, ${district}, ${division}`,
        note,
        subTotal,
        shippingCharge,
        totalPrice,
        paymentStatus: 'unpaid',
        items: [
          {
            productId: product._id,
            title: product.title,
            price: unitPrice,
            quantity,
            image: productImg,
          },
        ],
      };

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await parseEncodedResponse<{
        success: boolean;
        message?: string;
        data?: { orderId?: string; _id?: string; totalPrice?: number };
      }>(res);

      if (!res.ok || !data?.success) {
        setErrorMsg(data?.message || 'অর্ডার সম্পন্ন করা যায়নি, আবার চেষ্টা করুন।');
        return;
      }

      setOrderSuccess({
        orderId: data.data?.orderId || data.data?._id || 'CONFIRMED',
        totalPrice: data.data?.totalPrice ?? totalPrice,
      });
    } catch {
      setErrorMsg('নেটওয়ার্ক সমস্যা হয়েছে, অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="lp-checkout-form" className="py-12 sm:py-16 bg-gray-100 flex-1">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div
          className="bg-white rounded-2xl shadow-md border-2 p-5 sm:p-8 lg:p-10"
          style={{ borderColor: primaryColor }}
        >
          <h2
            className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-center mb-8"
            style={{ color: titleColor }}
          >
            {landingPage.checkoutTitle || 'অর্ডার করতে নিচের ফর্মটি পূরণ করুন'}
          </h2>

          {orderSuccess ? (
            <div className="max-w-lg mx-auto text-center py-8 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <Check className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900">
                আপনার অর্ডারটি সফলভাবে গৃহীত হয়েছে!
              </h3>
              <p className="text-gray-600 text-sm sm:text-base">
                খুব শীঘ্রই আমাদের প্রতিনিধি আপনার সাথে যোগাযোগ করবেন।
              </p>
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-500">Order ID:</span>
                  <span className="font-bold text-gray-900">#{orderSuccess.orderId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Total Amount:</span>
                  <span className="font-bold text-gray-900">
                    {orderSuccess.totalPrice.toFixed(2)}৳
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOrderSuccess(null);
                  setCustomerName('');
                  setCustomerPhone('');
                  setShippingAddress('');
                }}
                className="mt-2 inline-flex items-center px-5 py-2.5 rounded-lg text-white text-sm font-semibold cursor-pointer"
                style={{ backgroundColor: primaryColor }}
              >
                আরেকটি অর্ডার করুন
              </button>
            </div>
          ) : (
            <form onSubmit={handleOrderSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12">
              {/* Left Column: Storefront-matched Contact & Delivery Info */}
              <div className="lg:col-span-6 space-y-5">
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-gray-900 mb-3">যোগাযোগ</h3>
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                    মোবাইল নাম্বার <span className="text-red-500">*</span>
                  </label>
                  <div className="flex rounded-lg border border-gray-200 bg-white overflow-hidden focus-within:ring-1 focus-within:ring-gray-900">
                    <div className="flex items-center px-3 border-r border-gray-200 bg-gray-50 shrink-0">
                      <span className="text-xs sm:text-sm font-medium text-gray-700 flex items-center gap-1.5">
                        <span className="w-3.5 h-3.5 bg-green-700 rounded-full flex items-center justify-center overflow-hidden">
                          <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                        </span>
                        (+880)
                      </span>
                    </div>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="flex-1 min-w-0 px-3.5 py-2.5 text-sm focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-xs sm:text-sm font-bold text-gray-900">ব্যক্তিগত তথ্য</h3>
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                      আপনার নাম <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="আপনার সম্পূর্ণ নাম লিখুন"
                      className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-gray-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                      সম্পূর্ণ ঠিকানা <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="বাড়ি নং, রোড, এলাকা"
                      className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-gray-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                      বিভাগ (Division) <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={division}
                      required
                      onChange={(e) => {
                        const nextDiv = e.target.value;
                        setDivision(nextDiv);
                        setDistrict('');
                        setUpazila('');
                        setShippingZone(nextDiv === 'Dhaka' ? 'inside' : 'outside');
                      }}
                      className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-gray-900"
                    >
                      <option value="" disabled>বিভাগ নির্বাচন করুন</option>
                      {divisionsList.map((div) => (
                        <option key={div} value={div}>{div}</option>
                      ))}
                    </select>
                  </div>

                  {division && (
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                        জেলা (District) <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={district}
                        required
                        onChange={(e) => {
                          const nextDist = e.target.value;
                          setDistrict(nextDist);
                          setUpazila('');
                          setShippingZone(nextDist === 'Dhaka' ? 'inside' : 'outside');
                        }}
                        className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-gray-900"
                      >
                        <option value="" disabled>জেলা নির্বাচন করুন</option>
                        {districtsList.map((dist) => (
                          <option key={dist.district} value={dist.district}>{dist.district}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {district && (
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                        উপজেলা / থানা (Subdistrict) <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={upazila}
                        required
                        onChange={(e) => setUpazila(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-gray-900"
                      >
                        <option value="" disabled>উপজেলা / থানা নির্বাচন করুন</option>
                        {upazilasList.map((u) => (
                          <option key={u} value={u}>{u}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-gray-900 mb-2">ডেলিভারি এলাকা</h4>
                  <div className="border border-gray-200 rounded-lg divide-y divide-gray-200 bg-white">
                    <label className="flex items-center justify-between px-3.5 py-2.5 cursor-pointer hover:bg-gray-50">
                      <span className="flex items-center gap-2 text-sm text-gray-800">
                        <input
                          type="radio"
                          name="shippingZone"
                          checked={shippingZone === 'inside'}
                          onChange={() => setShippingZone('inside')}
                          className="accent-gray-900"
                        />
                        ঢাকার ভেতরে
                      </span>
                      <span className="text-sm font-semibold text-gray-900">
                        {insideFee.toFixed(2)}৳
                      </span>
                    </label>
                    <label className="flex items-center justify-between px-3.5 py-2.5 cursor-pointer hover:bg-gray-50">
                      <span className="flex items-center gap-2 text-sm text-gray-800">
                        <input
                          type="radio"
                          name="shippingZone"
                          checked={shippingZone === 'outside'}
                          onChange={() => setShippingZone('outside')}
                          className="accent-gray-900"
                        />
                        সারা বাংলাদেশ
                      </span>
                      <span className="text-sm font-semibold text-gray-900">
                        {outsideFee.toFixed(2)}৳
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Right Column: Storefront-matched Order Summary */}
              <div className="lg:col-span-6 space-y-4">
                <h3 className="text-xs sm:text-sm font-bold text-gray-900">আপনার অর্ডার</h3>

                <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
                  <div className="flex justify-between px-4 py-2.5 bg-gray-50 text-xs font-bold text-gray-600 border-b border-gray-200">
                    <span>পণ্য</span>
                    <span>সাবটোটাল</span>
                  </div>

                  <div className="p-3.5 sm:p-4 flex items-start sm:items-center justify-between gap-3 border-b border-gray-100">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <img
                        src={productImg}
                        alt={product.title}
                        className="w-12 h-12 rounded-lg object-cover border border-gray-200 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-gray-900 line-clamp-2 leading-snug">
                          {product.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <button
                            type="button"
                            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                            className="w-6 h-6 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-bold w-5 text-center">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => setQuantity((q) => q + 1)}
                            className="w-6 h-6 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-gray-900 shrink-0">
                      {subTotal.toFixed(2)}৳
                    </span>
                  </div>

                  <div className="px-4 py-2.5 flex justify-between text-sm border-b border-gray-100">
                    <span className="text-gray-600">সাবটোটাল</span>
                    <span className="font-semibold text-gray-900">{subTotal.toFixed(2)}৳</span>
                  </div>
                  <div className="px-4 py-2.5 flex justify-between text-sm border-b border-gray-100">
                    <span className="text-gray-600">ডেলিভারি চার্জ</span>
                    <span className="text-gray-800">
                      {shippingZone === 'inside' ? 'ঢাকার ভেতরে' : 'সারা বাংলাদেশ'}:{' '}
                      <strong className="font-semibold">{shippingCharge.toFixed(2)}৳</strong>
                    </span>
                  </div>
                  <div className="px-4 py-3 flex justify-between text-base font-extrabold bg-gray-50">
                    <span>মোট</span>
                    <span>{totalPrice.toFixed(2)}৳</span>
                  </div>
                </div>

                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                  <label className="flex items-center gap-2.5 text-sm font-semibold text-gray-800">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked
                      readOnly
                      className="accent-gray-900"
                    />
                    <span>ক্যাশ অন ডেলিভারি (পণ্য হাতে পেয়ে পেমেন্ট)</span>
                  </label>
                </div>

                {errorMsg && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  style={{ backgroundColor: submitBg }}
                  className="w-full py-3.5 px-6 rounded-xl text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md hover:opacity-95 transition disabled:opacity-60 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>
                    {submitting
                      ? 'অর্ডার প্রসেস হচ্ছে...'
                      : `${landingPage.checkoutButtonText || 'অর্ডার কনফার্ম করুন'} ${totalPrice.toFixed(2)}৳`}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
