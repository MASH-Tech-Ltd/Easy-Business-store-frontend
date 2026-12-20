'use client';

import React from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useTranslation } from '@/context/LanguageContext';
import { Minus, Plus, Trash2, ArrowLeft } from 'lucide-react';
import { getTranslation } from '@/utils/translations';
import { getCartThumbnailUrl } from '@/utils/imageOptimizer';
import { getContrastTextColor } from '@/utils/themeLabels';

export default function CartClient({ theme }: { theme?: any }) {

  const { cartItems, updateQuantity, removeFromCart, totalItems, totalPrice } = useCart();
  const { t } = useTranslation();

  return (
    <>
      <main className="max-w-[1400px] mx-auto px-3.5 sm:px-6 py-4 sm:py-12 flex-1 w-full">
        {cartItems.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-16 flex flex-col items-center justify-center text-center">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6 text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('yourCartIsEmpty')}</h2>
            <p className="text-gray-500 mb-8 max-w-md">{t('browseProducts')}</p>
            <Link prefetch={false} 
              href="/" 
              className="px-8 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary transition-colors shadow-md"
            >
              {t('startShopping')}
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-5 sm:gap-8">
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-4 py-3.5 sm:p-6 border-b border-gray-100">
                <h2 className="text-base sm:text-xl font-bold text-gray-900 leading-snug">{t('cartItems')} ({totalItems})</h2>
              </div>
              <div className="divide-y divide-gray-100">
                {cartItems.map((item) => (
                  <div key={item.id} className="p-4 sm:p-6 flex flex-row items-center gap-4 sm:gap-6 group hover:bg-gray-50 transition-colors">
                    <div className="w-16 h-16 sm:w-24 sm:h-24 bg-[#F8F9FA] rounded-md border border-gray-200 shrink-0 flex items-center justify-center overflow-hidden">
                      <img src={getCartThumbnailUrl(item.image)} alt={item.title} className="w-full h-full object-cover mix-blend-multiply" />
                    </div>
                    
                    <div className="flex-1 flex flex-col w-full text-left">
                      <h3 style={theme?.titleColor ? { color: theme.titleColor } : undefined} className="text-xs sm:text-base md:text-lg font-semibold text-gray-900 line-clamp-2 leading-snug mb-1 sm:mb-2">{item.title}</h3>
                      <div style={{ color: theme?.priceColor || theme?.primaryColor || '#111827' }} className="text-xs sm:text-lg font-bold leading-snug">{item.price.toLocaleString()} {theme?.currencySymbol || t('bdt')}</div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 sm:gap-6 shrink-0">
                      <div className="flex items-center border border-gray-200 rounded-md bg-white">
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
                        >
                          <Minus size={14} />
                        </button>
                        <div className="w-8 sm:w-12 text-center font-semibold text-gray-900 text-xs sm:text-sm">
                          {item.quantity}
                        </div>
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      
                      <button 
                        onClick={() => removeFromCart(item.id)}
                        className="p-1 sm:p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                        title="Remove item"
                      >
                        <Trash2 size={16} className="sm:w-5 sm:h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:w-96 shrink-0">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6 sticky top-28">
                <h2 className="text-base sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6 leading-snug">{t('orderSummary')}</h2>
                
                <div className="space-y-2.5 sm:space-y-4 mb-4 sm:mb-6 text-xs sm:text-sm leading-snug">
                  <div className="flex justify-between text-gray-600">
                    <span>{t('subtotal')} ({totalItems} {t('items')})</span>
                    <span className="font-semibold text-gray-900">{totalPrice.toLocaleString()} {t('bdt')}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>{t('shipping')}</span>
                    <span className="font-semibold text-gray-900">{t('calculatedAtCheckout')}</span>
                  </div>
                  <div className="h-px bg-gray-100 w-full my-2"></div>
                  <div className="flex justify-between text-sm sm:text-lg font-bold text-gray-900">
                    <span>{t('total')}</span>
                    <span style={{ color: theme?.priceColor || theme?.primaryColor || '#111827' }}>{totalPrice.toLocaleString()} {theme?.currencySymbol || t('bdt')}</span>
                  </div>
                </div>

                <Link prefetch={false} 
                  href="/checkout" 
                  style={{ backgroundColor: theme?.primaryColor || '#111827', color: getContrastTextColor(theme?.primaryColor || '#111827', theme?.primaryTextColor) }}
                  className="w-full py-2.5 sm:py-4 text-white text-xs sm:text-sm font-bold rounded-lg hover:opacity-90 transition-all shadow-sm flex justify-center items-center gap-2"
                >
                  {t('proceedToCheckout')}
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
