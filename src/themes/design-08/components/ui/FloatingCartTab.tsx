'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';

interface FloatingCartTabProps {
  theme?: any;
}

export default function FloatingCartTab08({ theme }: FloatingCartTabProps) {
  const { totalItems, totalPrice } = useCart();
  const accentColor = theme?.primaryColor || '#ea580c';
  const currency = theme?.currencySymbol || '৳';
  const isBn = theme?.language === 'bn';

  return (
    <Link
      href="/cart"
      prefetch={false}
      aria-label={isBn ? 'শপিং কার্ট দেখুন' : 'View Shopping Cart'}
      className="hidden sm:flex fixed right-0 top-1/2 -translate-y-1/2 z-40 flex-col items-center rounded-l-xl overflow-hidden shadow-lg border border-r-0 border-black/10 transition-transform hover:-translate-x-0.5 cursor-pointer"
    >
      <div
        className="px-2.5 py-2 flex flex-col items-center justify-center text-white min-w-[66px]"
        style={{ backgroundColor: accentColor }}
      >
        <ShoppingBag className="w-4 h-4 mb-0.5" strokeWidth={2} />
        <span className="text-[14px] font-bold leading-tight whitespace-nowrap">
          {totalItems} {isBn ? 'টি পণ্য' : totalItems === 1 ? 'Item' : 'Items'}
        </span>
      </div>
      <div className="w-full bg-white px-2 py-1.5 text-center border-t border-slate-100">
        <span
          className="text-[14px] font-bold whitespace-nowrap"
          style={{ color: accentColor }}
        >
          {currency}
          {Number(totalPrice || 0).toLocaleString()}
        </span>
      </div>
    </Link>
  );
}
