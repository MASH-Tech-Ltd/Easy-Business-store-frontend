'use client';

import React from 'react';
import { useCart } from '@/context/CartContext';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/context/LanguageContext';
import { getContrastTextColor } from '@/utils/themeLabels';

export default function ProductCardActions03({ product, theme }: { product: any; theme?: any }) {
  const { addToCart } = useCart();
  const router = useRouter();
  const { t, language } = useTranslation();

  const isOutOfStock = 
    product.isOutOfStock === true ||
    product.inStock === false ||
    product.status === 'out_of_stock' ||
    (typeof product.stock === 'number' && product.stock <= 0) ||
    (typeof product.quantity === 'number' && product.quantity <= 0);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart({
      id: product._id || product.id,
      title: product.title || product.name,
      price: product.discountedPrice || product.originalPrice || product.price,
      image: product.images?.[0]?.secure_url || product.image?.secure_url || 'https://placehold.co/400',
      tenantId: product.tenantId || 'main',
    }, 1);
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    handleAddToCart(e);
    router.push('/checkout');
  };

  const primaryColor = theme?.primaryColor || '#111827';
  const addToCartColor = theme?.buttonColors?.addToCart || primaryColor;
  const buyNowColor = theme?.buttonColors?.buyNow || primaryColor;

  return (
    <div className="flex flex-col gap-1.5 sm:gap-2 w-full bg-black/90 p-2 sm:p-4 border border-white/20 backdrop-blur-md shadow-2xl">
      <button
        onClick={isOutOfStock ? (e) => { e.preventDefault(); e.stopPropagation(); } : handleAddToCart}
        disabled={isOutOfStock}
        className={`w-full font-black py-1.5 sm:py-2 px-2 border transition-all text-[8px] sm:text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.2em] text-center ${isOutOfStock ? 'opacity-50 cursor-not-allowed bg-gray-900 border-gray-700 text-gray-400' : 'hover:opacity-90 cursor-pointer'}`}
        style={!isOutOfStock ? { backgroundColor: addToCartColor, borderColor: 'rgba(255,255,255,0.25)', color: getContrastTextColor(addToCartColor, theme?.buttonColors?.addToCartText || theme?.primaryTextColor) } : {}}
      >
        {language === 'bn' ? t('addToCart') : '[ ADD TO DATABANK ]'}
      </button>
      <button
        onClick={isOutOfStock ? (e) => { e.preventDefault(); e.stopPropagation(); } : handleBuyNow}
        disabled={isOutOfStock}
        className={`w-full font-black py-1.5 sm:py-2 px-2 border transition-all text-[8px] sm:text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.2em] text-center ${isOutOfStock ? 'opacity-50 cursor-not-allowed bg-gray-900 border-gray-700 text-gray-400' : 'hover:opacity-90 cursor-pointer'}`}
        style={!isOutOfStock ? { backgroundColor: buyNowColor, borderColor: 'rgba(255,255,255,0.25)', color: getContrastTextColor(buyNowColor, theme?.buttonColors?.buyNowText || theme?.primaryTextColor) } : {}}
      >
        {language === 'bn' ? t('buyNow') : '[ INITIATE PURCHASE ]'}
      </button>
    </div>
  );
}
