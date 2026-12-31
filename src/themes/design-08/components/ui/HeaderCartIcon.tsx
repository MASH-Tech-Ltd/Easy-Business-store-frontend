'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function HeaderCartIcon08({
  accentColor = '#ea580c',
  isBn = false,
}: {
  accentColor?: string;
  isBn?: boolean;
}) {
  const { totalItems } = useCart();

  return (
    <Link
      prefetch={false}
      href="/cart"
      aria-label={isBn ? 'কার্ট' : 'Shopping Cart'}
      className="text-slate-800 hover:text-orange-600 transition-colors px-1.5 sm:px-2 py-1.5 rounded-lg hover:bg-slate-50 flex flex-row items-center gap-1.5 relative group cursor-pointer shrink-0"
    >
      <ShoppingCart
        className="w-5 h-5 sm:w-[22px] sm:h-[22px] text-slate-800 group-hover:text-orange-600 transition-colors shrink-0"
        strokeWidth={2}
      />
      <span
        style={{ backgroundColor: accentColor }}
        className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-white text-[10px] font-extrabold rounded-full leading-none shrink-0"
      >
        {totalItems > 99 ? '99+' : totalItems}
      </span>
      <span className="text-[11px] sm:text-[13px] font-semibold whitespace-nowrap">
        {isBn ? 'কার্ট' : 'Cart'}
      </span>
    </Link>
  );
}
