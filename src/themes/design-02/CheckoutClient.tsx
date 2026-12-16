"use client";

import React, { useState } from "react";
import { trackEvent } from '@/utils/tracking';
import { parseEncodedResponse } from '@/utils/apiPayload';
import { useCheckoutLeadTracker } from '@/hooks/useCheckoutLeadTracker';
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Minus, Plus, Trash2, Check, Banknote } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useTranslation } from "@/context/LanguageContext";
import { z } from "zod";
import { bdLocations } from "@/data/locations";
import { computeShipping } from "@/utils/shipping";
import { getTranslation } from '@/utils/translations';
import { getCheckoutThumbnailUrl } from '@/utils/imageOptimizer';
import { getSavedCustomerInfo, saveCustomerInfo } from '@/utils/customerStorage';
import { handleCheckoutError } from '@/utils/checkoutErrorHandler';
import CouponBox, { AppliedCouponInfo } from '@/components/CouponBox';

const checkoutSchema = z.object({
  phone: z.string().regex(/^(?:\+88|88)?01[3-9]\d{8}$/, { message: "Please enter a valid BD phone number (e.g. 01712345678)" }),
  fullName: z
    .string()
    .min(3, { message: "Full name must be at least 3 characters long" }),
  address: z.string().min(5, { message: "Please provide a detailed address" }),
  division: z.string().min(1, { message: "Please select a division" }),
  district: z.string().min(1, { message: "Please select a district" }),
  upazila: z.string().min(1, { message: "Please select a subdistrict/thana" }),
});

export default function Design02CheckoutClient({ theme,
  storeInfo,
}: {
  storeInfo?: any; theme?: any;
}) {


  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    totalItems,
    totalPrice,
    clearCart,
  } = useCart();
  const { t } = useTranslation();
  const [status, setStatus] = useState<"idle" | "processing" | "success">(
    "idle",
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [mounted, setMounted] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const router = useRouter();

  const manualPaymentMethods = storeInfo?.settings?.manualPaymentMethods?.filter((m: any) => m?.isActive && Boolean(m?.number?.trim())) || [];

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const [phone, setPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [address, setAddress] = useState("");
  const [division, setDivision] = useState("Dhaka");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [deliveryNote, setDeliveryNote] = useState("");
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
      if (info.deliveryNote) setDeliveryNote(info.deliveryNote);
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
        deliveryNote,
      });
    }, 500);
    return () => clearTimeout(timer);
  }, [phone, fullName, address, division, district, upazila, deliveryNote]);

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

  // Scroll to top when checkout is successful
  React.useEffect(() => {
    if (status === "success") {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [status]);

  // Static Location Derived Data
  const divisionsList = bdLocations.map((d) => d.division);
  const districtsList =
    bdLocations.find((d) => d.division === division)?.districts || [];
  const upazilasList =
    districtsList.find((d) => d.district === district)?.upazilas || [];

  const { cost: deliveryCharge, zoneName: shippingZoneName } = computeShipping(division, district, theme?.shippingZones || [], theme?.defaultShippingCost ?? 120);
  const effectiveDeliveryCharge = appliedCoupon?.waivedShipping ? 0 : deliveryCharge;
  const couponDiscount = appliedCoupon?.discountAmount || 0;
  const grandTotal = totalPrice > 0 ? Math.max(0, totalPrice - couponDiscount) + effectiveDeliveryCharge : 0;

  const handleCheckout = async () => {
    const result = checkoutSchema.safeParse({
      phone,
      fullName,
      address,
      division,
      district,
      upazila,
    });
    if (!result.success) {
      setFieldErrors(
        result.error.flatten().fieldErrors as Record<string, string[]>,
      );
      
      // Auto-scroll to the first field with an error
      setTimeout(() => {
        const firstErrorElement = document.querySelector('.border-red-500');
        if (firstErrorElement) {
          firstErrorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
      
      return;
    }

    setFieldErrors({});
    setStatus("processing");
    try {
      const payload = {
        customerName: fullName,
        customerPhone: phone,
        shippingAddress: `${address}, ${upazila}, ${district}, ${division}`,
        note: deliveryNote,
        items: cartItems.map((item) => ({
          productId: item.productId || item.id || (item as any)._id,
          variantId: item.variantId,
          color: item.color,
          size: item.size,
          title: item.title,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
        })),
        
        subTotal: totalPrice,
        shippingCharge: effectiveDeliveryCharge,
        totalPrice: grandTotal,
        ...(appliedCoupon ? { couponCode: appliedCoupon.code } : {}),
        paymentStatus: "unpaid",
      };

      const res = await fetch(
        `/api/checkout`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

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
        deliveryNote,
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
      setStatus("success");
      clearCart();
    } catch (e: any) {
      console.error(e);
      setStatus("idle");
      handleCheckoutError(e, cartItems, removeFromCart);
    }
  };

  if (!mounted) return null;

  if (status === "success") {
    return (
      <main className="max-w-7xl mx-auto px-6 sm:px-8 py-6 md:py-32 flex-1 w-full flex flex-col items-center justify-center text-center">
        <div className="w-12 h-12 md:w-20 md:h-20 bg-gray-100 text-gray-900 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-8">
          <CheckCircle2 className="w-6 h-6 md:w-10 md:h-10" />
        </div>
        <h1 className="text-2xl md:text-4xl font-light tracking-tight text-gray-900 mb-2 md:mb-4">
          {t("orderConfirmed") || "Order Confirmed!"}
        </h1>
        <p className="text-gray-500 mb-8 max-w-md mx-auto">
          {t("thankYouPurchase") || "Thank you for your purchase."}
        </p>

        {orderId && (
          <div className="mb-8">
            <p className="text-sm text-gray-500 mb-1 uppercase tracking-wider text-[10px] font-bold">Order ID</p>
            <p className="font-mono text-lg text-gray-900">#{orderId}</p>
          </div>
        )}

        {manualPaymentMethods.length > 0 && (
          <div className="mb-8 text-left border border-purple-100 rounded-xl overflow-hidden bg-white shadow-sm max-w-lg w-full mx-auto">
            <div className="bg-purple-50 p-4 border-b border-purple-100 text-center sm:text-left">
              <h3 className="font-bold text-purple-900 flex items-center justify-center sm:justify-start gap-2">
                <Banknote className="w-5 h-5" /> Payment Instructions
              </h3>
              <p className="text-sm text-purple-700 mt-1">Please complete your payment using one of the methods below.</p>
            </div>
            <div className="p-4 space-y-4">
              {manualPaymentMethods.map((method: any, idx: number) => (
                <div key={idx} className="pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                  <div className="flex items-center gap-2 mb-2 justify-center sm:justify-start">
                    <span className="bg-gray-900 text-white text-xs font-bold px-2 py-1 rounded">{method.provider}</span>
                    <span className="text-sm font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">{method.type}</span>
                  </div>
                  <div className="flex items-center justify-center sm:justify-between gap-2 mb-2">
                    <p className="font-mono font-bold text-lg text-gray-900">{method.number}</p>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(method.number);
                        setCopiedIdx(idx);
                        setTimeout(() => setCopiedIdx(null), 2000);
                      }}
                      className="text-xs font-semibold px-2.5 py-1 rounded-md bg-gray-100 text-gray-800 hover:bg-gray-200 transition-colors shrink-0 cursor-pointer"
                    >
                      {copiedIdx === idx ? "Copied" : "Copy"}
                    </button>
                  </div>
                  {method.instructions && (
                    <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg border border-gray-100 text-center sm:text-left">{method.instructions}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
          {orderId && (
            <Link prefetch={false}
              href={`/track-order?id=${orderId}`}
              className="px-8 py-4 bg-gray-900 text-white rounded-md text-sm font-medium hover:bg-gray-800 transition-colors w-full sm:w-auto"
            >
              Track Order
            </Link>
          )}
          <Link prefetch={false}
            href="/"
            className="px-8 py-4 bg-white text-gray-900 border border-gray-200 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors w-full sm:w-auto"
          >
            {t("continueShopping") || "Continue Shopping"}
          </Link>
        </div>
      </main>
    );
  }

    return (
      <main className="max-w-7xl mx-auto px-3.5 sm:px-4 md:px-8 py-4 sm:py-8 md:py-20 flex-1 w-full">
        <h2 className="text-lg sm:text-2xl md:text-3xl font-light tracking-tight leading-snug text-gray-900 mb-4 sm:mb-6 md:mb-12">
          {t("checkout") || "Checkout"}
        </h2>
  
        <div className="flex flex-col lg:flex-row gap-6 sm:gap-8 lg:gap-16">
          {/* Form Section */}
          <div className="flex-1 space-y-5 sm:space-y-8 md:space-y-12">
            <section>
              <h3 className="text-xs sm:text-base md:text-lg font-medium text-gray-900 mb-2.5 sm:mb-4 md:mb-6 uppercase tracking-wider leading-snug">
                {t("contact") || "Contact"}
              </h3>
              <div className="space-y-3 sm:space-y-4">
                <div className="flex flex-col">
                  <label className="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wider leading-tight mb-1 sm:mb-2">
                    {t("phoneNumber") || "Phone Number"}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (fieldErrors.phone)
                        setFieldErrors((prev) => ({ ...prev, phone: [] }));
                    }}
                    placeholder="e.g. 01700000000"
                    className={`w-full bg-gray-50 border ${fieldErrors.phone?.length ? "border-red-500" : "border-transparent focus:border-gray-300"} rounded px-3 py-2.5 sm:p-4 text-xs sm:text-sm leading-snug focus:outline-none transition-colors`}
                  />
                  {fieldErrors.phone?.[0] && (
                    <p className="text-xs text-red-500 mt-2">
                      {fieldErrors.phone[0]}
                    </p>
                  )}
                </div>
              </div>
            </section>
  
            <section>
              <h3 className="text-xs sm:text-lg font-medium text-gray-900 mb-3 sm:mb-6 uppercase tracking-wider leading-snug">
                {t("personalInfo") || "Personal Info"}
              </h3>
              <div className="space-y-3 sm:space-y-6">
                <div className="flex flex-col">
                  <label className="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wider leading-tight mb-1 sm:mb-2">
                    {t("fullName") || "Full Name"}
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (fieldErrors.fullName)
                        setFieldErrors((prev) => ({ ...prev, fullName: [] }));
                    }}
                    placeholder="Your Full Name"
                    className={`w-full bg-gray-50 border ${fieldErrors.fullName?.length ? "border-red-500" : "border-transparent focus:border-gray-300"} rounded px-3 py-2.5 sm:p-4 text-xs sm:text-sm leading-snug focus:outline-none transition-colors`}
                  />
                  {fieldErrors.fullName?.[0] && (
                    <p className="text-xs text-red-500 mt-1.5 sm:mt-2">
                      {fieldErrors.fullName[0]}
                    </p>
                  )}
                </div>
  
                <div className="flex flex-col">
                  <label className="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wider leading-tight mb-1 sm:mb-2">
                    {t("address") || "Address"}
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      if (fieldErrors.address)
                        setFieldErrors((prev) => ({ ...prev, address: [] }));
                    }}
                    placeholder="Street Address, Area"
                    className={`w-full bg-gray-50 border ${fieldErrors.address?.length ? "border-red-500" : "border-transparent focus:border-gray-300"} rounded px-3 py-2.5 sm:p-4 text-xs sm:text-sm leading-snug focus:outline-none transition-colors`}
                  />
                  {fieldErrors.address?.[0] && (
                    <p className="text-xs text-red-500 mt-1.5 sm:mt-2">
                      {fieldErrors.address[0]}
                    </p>
                  )}
                </div>
  
                <div className="flex flex-col">
                  <label className="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wider leading-tight mb-1 sm:mb-2">
                    {t("selectDivision") || "Division"}
                  </label>
                  <select
                    value={division}
                    onChange={(e) => {
                      setDivision(e.target.value);
                      setDistrict("");
                      setUpazila("");
                      if (fieldErrors.division)
                        setFieldErrors((prev) => ({ ...prev, division: [] }));
                    }}
                    className={`w-full bg-gray-50 border ${fieldErrors.division?.length ? "border-red-500" : "border-transparent focus:border-gray-300"} rounded px-3 py-2.5 sm:p-4 text-xs sm:text-sm leading-snug focus:outline-none transition-colors appearance-none`}
                  >
                    <option value="" disabled>
                      {t("selectDivision") || "Select Division"}
                    </option>
                    {divisionsList.map((div) => (
                      <option key={div} value={div}>
                        {div}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.division?.[0] && (
                    <p className="text-xs text-red-500 mt-2">
                      {fieldErrors.division[0]}
                    </p>
                  )}
                </div>
  
                {division && (
                  <div className="flex flex-col">
                    <label className="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wider leading-tight mb-1 sm:mb-2">
                      {t("selectDistrict") || "Select District"}
                    </label>
                    <select
                      value={district}
                      onChange={(e) => {
                        setDistrict(e.target.value);
                        setUpazila("");
                        if (fieldErrors.district)
                          setFieldErrors((prev) => ({ ...prev, district: [] }));
                      }}
                      className={`w-full bg-gray-50 border ${fieldErrors.district?.length ? "border-red-500" : "border-transparent focus:border-gray-300"} rounded px-3 py-2.5 sm:p-4 text-xs sm:text-sm leading-snug focus:outline-none transition-colors appearance-none`}
                    >
                      <option value="" disabled>{t("selectDistrict") || "Select District"}</option>
                      {districtsList.map((dist) => (
                        <option key={dist.district} value={dist.district}>
                          {dist.district}
                        </option>
                      ))}
                    </select>
                    {fieldErrors.district?.[0] && (
                      <p className="text-xs text-red-500 mt-2">
                        {fieldErrors.district[0]}
                      </p>
                    )}
                  </div>
                )}
  
                {district && (
                  <div className="flex flex-col">
                    <label className="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wider leading-tight mb-1 sm:mb-2">
                      {t("selectSubdistrict") || "Select Subdistrict / Thana"}
                    </label>
                    <select
                      value={upazila}
                      onChange={(e) => {
                        setUpazila(e.target.value);
                        if (fieldErrors.upazila)
                          setFieldErrors((prev) => ({ ...prev, upazila: [] }));
                      }}
                      className={`w-full bg-gray-50 border ${fieldErrors.upazila?.length ? "border-red-500" : "border-transparent focus:border-gray-300"} rounded px-3 py-2.5 sm:p-4 text-xs sm:text-sm leading-snug focus:outline-none transition-colors appearance-none`}
                    >
                      <option value="" disabled>{t("selectSubdistrict") || "Select Subdistrict / Thana"}</option>
                      {upazilasList.map((upz) => (
                        <option key={upz} value={upz}>
                          {upz}
                        </option>
                      ))}
                    </select>
                    {fieldErrors.upazila?.[0] && (
                      <p className="text-xs text-red-500 mt-2">
                        {fieldErrors.upazila[0]}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </section>
  
            <section>
              <h3 className="text-xs sm:text-lg font-medium text-gray-900 mb-3 sm:mb-6 uppercase tracking-wider leading-snug">
                {t("paymentOptions") || "Payment"}
              </h3>
              <div className="border border-gray-900 bg-white rounded p-3.5 sm:p-6 flex items-center justify-between shadow-sm cursor-pointer">
                <span className="font-medium text-xs sm:text-sm leading-snug text-gray-900">
                  {t("cashOnDelivery") || "Cash on Delivery"}
                </span>
                <div className="flex items-center gap-2 sm:gap-3">
                  <span className="text-xs sm:text-sm font-bold text-gray-900 leading-snug">
                    {shippingZoneName ? `${shippingZoneName} ` : ''}+{totalPrice > 0 ? deliveryCharge.toLocaleString() : 0} {theme?.currencySymbol || '৳'}
                  </span>
                  <div className="w-6 h-6 bg-gray-900 rounded-full flex items-center justify-center text-white shrink-0">
                    <Check size={14} strokeWidth={3} />
                  </div>
                </div>
              </div>

              {(storeInfo?.settings?.checkoutNote || storeInfo?.checkoutNote) && (
                <div className="mt-6 p-5 rounded-lg bg-gray-50 border border-gray-200 shadow-xs">
                  <p className="text-md text-gray-700 whitespace-pre-line leading-relaxed font-medium">
                    ✨ {storeInfo?.settings?.checkoutNote || storeInfo?.checkoutNote}
                  </p>
                </div>
              )}
            </section>
          </div>
  
          {/* Order Summary Section */}
          <div className="lg:w-[420px] shrink-0">
            <div className="bg-gray-50 p-4 sm:p-8 rounded-xl sticky top-28">
              <h3 className="text-xs sm:text-lg font-medium text-gray-900 mb-4 sm:mb-8 uppercase tracking-wider leading-snug">
                {t("orderSummary") || "Order Summary"}
              </h3>
  
              <div className="space-y-6 mb-8 max-h-[400px] overflow-y-auto pr-2">
                {cartItems.length === 0 ? (
                  <div className="text-gray-500 text-sm">
                    {t("yourCartIsEmpty") || "Your Cart is Empty"}
                  </div>
                ) : (
                  cartItems.map((item) => (
                    <div key={item.id} className="flex gap-4 items-start">
                      <div className="w-16 h-16 bg-white rounded overflow-hidden shrink-0">
                        {item.image ? (
                          <img
                            src={getCheckoutThumbnailUrl(item.image)}
                            alt={item.title}
                            className="w-full h-full object-cover mix-blend-multiply"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                            <span className="text-[10px] text-gray-400">
                              No Img
                            </span>
                          </div>
                        )}
                      </div>
  
                      <div className="flex-1 min-w-0 pt-1">
                        <h4 className="text-sm font-medium text-gray-900 line-clamp-1">
                          {item.title}
                        </h4>
                        {(item.color || item.size) && (
                          <p className="text-[11px] font-medium text-gray-600 mt-0.5">
                            {item.color ? `Color: ${item.color}` : ''}
                            {item.color && item.size ? ' • ' : ''}
                            {item.size ? `Size: ${item.size}` : ''}
                          </p>
                        )}
                        <p className="text-xs text-gray-500 mt-1">
                          Qty: {item.quantity}
                        </p>
                      </div>
                      <div className="text-sm font-medium text-gray-900 pt-1">
                        {theme?.currencySymbol || '৳'}{' '}{(item.price * item.quantity).toLocaleString()}
                      </div>
                    </div>
                  ))
                )}
              </div>
  
              <CouponBox
                wrapperClassName="pt-4 border-t border-gray-200"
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

              <div className="space-y-2.5 sm:space-y-4 pt-4 sm:pt-6 border-t border-gray-200 text-xs sm:text-sm leading-snug">
                <div className="flex justify-between text-gray-600">
                  <span>{t("subTotal") || "Subtotal"}</span>
                  <span className="font-medium text-gray-900">
                    {theme?.currencySymbol || '৳'}{' '}{totalPrice.toLocaleString()}
                  </span>
                </div>
                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span className="font-medium">
                      -{theme?.currencySymbol || '৳'}{' '}{couponDiscount.toLocaleString()}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-gray-600">
                  <span>{t("deliveryCharge") || "Delivery"} {shippingZoneName ? `(${shippingZoneName})` : ''}</span>
                  <span className="font-medium text-gray-900">
                    {appliedCoupon?.waivedShipping
                      ? 'Free'
                      : `${theme?.currencySymbol || '৳'} ${totalPrice > 0 ? effectiveDeliveryCharge.toLocaleString() : 0}`}
                  </span>
                </div>
                <div className="pt-3 sm:pt-4 flex justify-between text-base sm:text-lg font-medium text-gray-900 border-t border-gray-200">
                  <span>{t("total") || "Total"}</span>
                  <span>{theme?.currencySymbol || '৳'}{' '}{grandTotal.toLocaleString()}</span>
                </div>
              </div>
  
              <div className="mt-5 sm:mt-8">
                <label className="text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 sm:mb-2 block leading-tight">
                  {t("addNote") || "Note"}
                </label>
                <textarea
                  value={deliveryNote}
                  onChange={(e) => setDeliveryNote(e.target.value)}
                  placeholder={t("deliveryInstructions") || "Optional delivery instructions"}
                  className="w-full bg-white border border-transparent focus:border-gray-300 rounded p-2.5 sm:p-4 text-xs sm:text-sm leading-snug focus:outline-none transition-colors h-16 sm:h-24 resize-none"
                ></textarea>
              </div>
  
              <button
                onClick={handleCheckout}
                disabled={
                  !mounted || status === "processing" || cartItems.length === 0
                }
                className="w-full mt-5 sm:mt-8 bg-gray-900 hover:bg-gray-800 text-white font-medium py-2.5 sm:py-4 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-sm"
              >
                {status === "processing"
                  ? (t("processing") || "Processing...")
                  : (t("confirmOrder") || "Confirm Order")}
              </button>
          </div>
        </div>
      </div>
    </main>
  );
}
