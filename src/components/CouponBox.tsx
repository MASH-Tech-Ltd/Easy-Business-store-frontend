'use client';

import { useState, useEffect, useRef } from 'react';
import { Tag, X, CheckCircle2, Loader2 } from 'lucide-react';
import { parseEncodedResponse } from '@/utils/apiPayload';

export interface AppliedCouponInfo {
  code: string;
  discountAmount: number;
  waivedShipping: boolean;
  message: string;
}

interface CouponBoxProps {
  items: Array<{ productId: string; quantity: number }>;
  customerPhone?: string;
  shippingCharge: number;
  appliedCoupon: AppliedCouponInfo | null;
  onApply: (coupon: AppliedCouponInfo) => void;
  onRemove: () => void;
  dark?: boolean;
  wrapperClassName?: string;
}

export default function CouponBox({
  items,
  customerPhone,
  shippingCharge,
  appliedCoupon,
  onApply,
  onRemove,
  dark = false,
  wrapperClassName = '',
}: CouponBoxProps) {
  const [hasActiveCoupons, setHasActiveCoupons] = useState<boolean | null>(null);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const checkActive = async () => {
      try {
        const res = await fetch('/api/coupons/has-active', { cache: 'no-store' });
        const json = await parseEncodedResponse(res);
        const active = Boolean(json?.data?.hasActiveCoupons);
        if (!cancelled) setHasActiveCoupons(active);
      } catch {
        if (!cancelled) setHasActiveCoupons(false);
      }
    };
    void checkActive();
    return () => {
      cancelled = true;
    };
  }, []);

  const itemsSignature = items.map((i) => `${i.productId}:${i.quantity}`).join('|');
  const prevSigRef = useRef(`${itemsSignature}::${shippingCharge}`);

  const validateAndApply = async (targetCode: string, silent = false) => {
    const trimmed = targetCode.trim().toUpperCase();
    if (!trimmed) {
      if (!silent) setError('Please enter a coupon code.');
      return;
    }
    if (!items || items.length === 0) {
      if (!silent) setError('Your cart is empty.');
      return;
    }

    if (!silent) setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: trimmed,
          items,
          customerPhone: customerPhone?.trim() || undefined,
          shippingCharge,
        }),
      });
      const json = await parseEncodedResponse(res);
      const isOk =
        res.ok &&
        (json?.status === 'ok' || json?.success === true) &&
        Boolean(json?.data?.valid);

      if (!isOk) {
        if (silent) {
          onRemove();
        }
        setError(json?.message || 'Invalid coupon code.');
        return;
      }

      const data = json.data;
      onApply({
        code: data.code,
        discountAmount: Number(data.discountAmount || 0),
        waivedShipping: Boolean(data.waivedShipping),
        message: data.message || 'Coupon applied!',
      });
      if (!silent) setCode('');
    } catch {
      if (!silent) setError('Could not validate coupon. Please try again.');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  // Re-validate automatically when cart items/quantities or shipping charge change
  useEffect(() => {
    const nextSig = `${itemsSignature}::${shippingCharge}`;
    if (prevSigRef.current === nextSig) return;
    prevSigRef.current = nextSig;
    if (appliedCoupon?.code) {
      void validateAndApply(appliedCoupon.code, true);
    }
  }, [itemsSignature, shippingCharge]);

  const handleApply = () => {
    void validateAndApply(code, false);
  };

  if (!hasActiveCoupons && !appliedCoupon) {
    return null;
  }

  if (appliedCoupon) {
    return (
      <div className={wrapperClassName}>
        <div
          className={`rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-xs border ${
          dark
            ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
            : 'bg-emerald-50/90 border-emerald-200 text-emerald-800'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <CheckCircle2
            className={`w-4 h-4 shrink-0 ${dark ? 'text-emerald-400' : 'text-emerald-600'}`}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-mono font-bold tracking-wide">
                {appliedCoupon.code}
              </span>
              <span
                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                  dark
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {appliedCoupon.waivedShipping
                  ? 'Free Shipping'
                  : `-৳${appliedCoupon.discountAmount.toLocaleString()}`}
              </span>
            </div>
            <p
              className={`text-[11px] truncate mt-0.5 ${
                dark ? 'text-emerald-300/80' : 'text-emerald-700'
              }`}
            >
              {appliedCoupon.message}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setError('');
            onRemove();
          }}
          className={`p-1 rounded-lg cursor-pointer shrink-0 transition-colors ${
            dark
              ? 'text-emerald-300 hover:bg-emerald-500/20'
              : 'text-emerald-700 hover:bg-emerald-100'
          }`}
          title="Remove coupon"
        >
          <X className="w-4 h-4" />
        </button>
        </div>
      </div>
    );
  }

  return (
    <div className={wrapperClassName}>
      <div className="space-y-1.5">
      <label
        className={`text-[11px] font-bold uppercase tracking-wide flex items-center gap-1.5 ${
          dark ? 'text-gray-300' : 'text-gray-700'
        }`}
      >
        <Tag className={`w-3.5 h-3.5 ${dark ? 'text-cyan-400' : 'text-primary'}`} />
        <span>Promo / Coupon Code</span>
      </label>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            if (error) setError('');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleApply();
            }
          }}
          placeholder="Enter promo code (e.g. SAVE20)"
          className={`flex-1 border rounded-lg px-3 py-2 text-xs font-mono uppercase focus:outline-none focus:ring-1 transition-colors ${
            dark
              ? 'bg-white/5 border-white/15 text-white placeholder:text-gray-500 focus:ring-cyan-400 focus:border-cyan-400'
              : 'bg-white border-gray-200 text-gray-900 placeholder:text-gray-400 focus:ring-primary focus:border-primary'
          }`}
        />
        <button
          type="button"
          onClick={handleApply}
          disabled={loading}
          className={`px-4 py-2 text-xs font-bold rounded-lg transition-all disabled:opacity-60 flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs ${
            dark
              ? 'bg-cyan-400 hover:bg-white text-black'
              : 'bg-primary hover:opacity-90 text-white'
          }`}
        >
          {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          <span>Apply</span>
        </button>
      </div>
      {error && (
        <p className={`text-[11px] font-medium ${dark ? 'text-rose-400' : 'text-red-600'}`}>
          {error}
        </p>
      )}
      </div>
    </div>
  );
}
