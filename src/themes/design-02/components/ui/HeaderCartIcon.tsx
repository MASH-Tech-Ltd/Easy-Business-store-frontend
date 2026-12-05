'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function HeaderCartIcon02() {
  const { totalItems } = useCart();

  return (
    <Link prefetch={false} href="/cart" className="relative text-gray-900 hover:text-gray-500 transition-colors p-1 sm:p-1.5 lg:p-2 flex items-center">
      <ShoppingCart className="w-4 h-4 sm:w-[17px] sm:h-[17px] md:w-[18px] md:h-[18px] lg:w-6 lg:h-6" />
      {totalItems > 0 && (
        <span className="absolute top-0 right-0 -mt-1 -mr-1 flex items-center justify-center w-3.5 h-3.5 sm:w-4 sm:h-4 lg:w-5 lg:h-5 bg-gray-900 text-white text-[8px] sm:text-[9px] lg:text-[10px] font-bold rounded-full border-2 border-white shadow-sm">
          {totalItems > 99 ? '99+' : totalItems}
        </span>
      )}
    </Link>
  );
}
