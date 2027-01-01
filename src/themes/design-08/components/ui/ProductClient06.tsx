'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ShoppingBag, Star, Check, ZoomIn } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useRouter } from 'next/navigation';
import { getTranslation } from '@/utils/translations';
import { getContrastTextColor } from '@/utils/themeLabels';
import {
  getProductMainImageUrl,
  getOptimizedImageUrl,
  preloadProductMainImage,
} from '@/utils/imageOptimizer';
import { useProductTracker } from '@/hooks/useProductTracker';
import CompactProductCard08 from './CompactProductCard';

const getYouTubeEmbedUrl = (rawUrl: string): string => {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  let str = rawUrl.trim();
  if (!str) return '';

  // If already embed URL
  if (str.includes('/embed/')) {
    const match = str.match(/\/embed\/([a-zA-Z0-9_-]{11})/);
    if (match?.[1]) return `https://www.youtube-nocookie.com/embed/${match[1]}?rel=0`;
    return str;
  }

  // Bare 11-character video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(str)) {
    return `https://www.youtube-nocookie.com/embed/${str}?rel=0`;
  }

  if (!/^https?:\/\//i.test(str)) {
    str = 'https://' + str;
  }

  try {
    const parsed = new URL(str);
    let videoId: string | null = null;

    if (parsed.hostname.includes('youtu.be')) {
      videoId = parsed.pathname.split('/')[1] || null;
    } else if (parsed.hostname.includes('youtube.com')) {
      if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/')[2] || null;
      } else if (parsed.pathname.startsWith('/live/')) {
        videoId = parsed.pathname.split('/')[2] || null;
      } else {
        videoId = parsed.searchParams.get('v');
      }
    }

    if (videoId) {
      videoId = videoId.split('?')[0].split('&')[0];
      return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`;
    }
  } catch {
    const regExp = /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([a-zA-Z0-9_-]{11})/;
    const match = str.match(regExp);
    if (match?.[1]) {
      return `https://www.youtube-nocookie.com/embed/${match[1]}?rel=0`;
    }
  }

  return str;
};

export default function ProductClient06({
  product,
  theme,
  storeInfo,
  relatedProducts = [],
}: {
  product: any;
  theme?: any;
  storeInfo?: any;
  relatedProducts?: any[];
}) {
  const language = theme?.language || 'bn';
  const t = (key: any) => getTranslation(language, key);
  const [isZooming, setIsZooming] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [detailTab, setDetailTab] = useState<'details' | 'specs'>('details');

  // Variant resolution
  const hasVariants = Boolean(
    product?.hasVariants &&
    Array.isArray(product?.variants) &&
    product.variants.length > 0
  );

  const availableColors = useMemo(() => {
    if (!hasVariants) return [];
    return Array.from(
      new Set(product.variants.map((v: any) => v.color?.trim()).filter(Boolean))
    ) as string[];
  }, [hasVariants, product?.variants]);

  const availableSizes = useMemo(() => {
    if (!hasVariants) return [];
    return Array.from(
      new Set(product.variants.map((v: any) => v.size?.trim()).filter(Boolean))
    ) as string[];
  }, [hasVariants, product?.variants]);

  const [selectedColor, setSelectedColor] = useState<string>(
    () => availableColors[0] || ''
  );
  const [selectedSize, setSelectedSize] = useState<string>(
    () => availableSizes[0] || ''
  );

  // Dynamic Features list
  const featuresList: string[] = useMemo(() => {
    if (!product?.features) return [];
    if (Array.isArray(product.features)) {
      return product.features.filter(
        (f: any) => typeof f === 'string' && f.trim().length > 0
      );
    }
    if (typeof product.features === 'string') {
      try {
        const parsed = JSON.parse(product.features);
        if (Array.isArray(parsed)) {
          return parsed.filter(
            (f: any) => typeof f === 'string' && f.trim().length > 0
          );
        }
      } catch {
        return product.features.trim() ? [product.features.trim()] : [];
      }
    }
    return [];
  }, [product?.features]);

  // Find currently matched variant
  const matchedVariant = useMemo(() => {
    if (!hasVariants) return null;
    return (
      product.variants.find((v: any) => {
        const matchColor =
          !availableColors.length ||
          v.color?.trim().toLowerCase() === selectedColor.trim().toLowerCase();
        const matchSize =
          !availableSizes.length ||
          v.size?.trim().toLowerCase() === selectedSize.trim().toLowerCase();
        return matchColor && matchSize;
      }) || null
    );
  }, [hasVariants, product?.variants, selectedColor, selectedSize, availableColors.length, availableSizes.length]);

  // Dynamic stock calculations
  const currentStock = hasVariants
    ? matchedVariant
      ? Number(matchedVariant.stock) || 0
      : 0
    : typeof product?.stock === 'number'
    ? product.stock
    : 999;

  const [quantity, setQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'desc' | 'specs'>('desc');

  const { addToCart } = useCart();
  const router = useRouter();

  // Dynamic images list
  const allImages: string[] = useMemo(() => {
    const list: string[] = [];
    if (Array.isArray(product?.images) && product.images.length > 0) {
      product.images.forEach((img: any) => {
        const url = typeof img === 'string' ? img : img?.secure_url || img?.url;
        if (url && !list.includes(url)) list.push(url);
      });
    }
    const single =
      product?.image?.secure_url ||
      product?.image?.url ||
      (typeof product?.image === 'string' ? product?.image : '');
    if (single && !list.includes(single)) {
      list.unshift(single);
    }
    return list;
  }, [product?.images, product?.image]);

  const [selectedImage, setSelectedImage] = useState<string>(() => allImages[0] || '');

  // Preload secondary images for instant gallery switching
  useEffect(() => {
    if (allImages.length <= 1) return;
    const timer = setTimeout(() => {
      allImages.slice(1).forEach((imgUrl) => {
        preloadProductMainImage(imgUrl);
      });
    }, 200);
    return () => clearTimeout(timer);
  }, [allImages]);

  // Dynamic Prices
  const basePrice =
    matchedVariant?.price ||
    product?.discountedPrice ||
    product?.discountPrice ||
    product?.originalPrice ||
    product?.price ||
    0;
  const originalPrice = matchedVariant?.originalPrice || product?.originalPrice || 0;
  const hasDiscount = originalPrice > basePrice;
  const savePercent = hasDiscount
    ? Math.round(((originalPrice - basePrice) / originalPrice) * 100)
    : 0;

  const isOutOfStock =
    product?.isOutOfStock === true ||
    product?.inStock === false ||
    product?.status === 'out_of_stock' ||
    currentStock <= 0;
  const inStock = !isOutOfStock;

  // Tracking
  const { trackRef } = useProductTracker({
    productId: product?._id || product?.id,
    tenantId: product?.tenantId,
    sourceSection: 'details',
  });

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    const cartItemId = matchedVariant?._id
      ? `${product._id || product.id}-${matchedVariant._id}`
      : `${product._id || product.id}${selectedColor ? `-${selectedColor}` : ''}${selectedSize ? `-${selectedSize}` : ''}`;

    addToCart(
      {
        id: cartItemId,
        productId: product._id || product.id,
        variantId: matchedVariant?._id,
        color: selectedColor || undefined,
        size: selectedSize || undefined,
        title: product.title || product.name,
        price: basePrice,
        image: selectedImage || allImages[0] || '',
        tenantId: product.tenantId || 'main',
        maxStock: currentStock,
      },
      quantity
    );
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    handleAddToCart();
    router.push('/checkout');
  };

  // Dynamic Badges (Real data only & Merchant Dashboard Primary Color)
  const displayBadge = useMemo(() => {
    if (isOutOfStock) return language === 'bn' ? 'স্টকে নেই' : 'Out of Stock';
    if (hasDiscount) return language === 'bn' ? `${savePercent}% ছাড়` : `${savePercent}% OFF`;
    if (product?.badgeText) return product.badgeText;
    if (product?.badge) return product.badge;
    if (product?.isBestSelling) return language === 'bn' ? 'বেস্ট সেলার' : 'Best Seller';
    return null;
  }, [isOutOfStock, hasDiscount, savePercent, product?.badgeText, product?.badge, product?.isBestSelling, language]);

  // Dynamic Specifications
  const hasSpecifications = Array.isArray(product?.specifications) && product.specifications.length > 0;

  // Dynamic Product Videos
  const rawVideoList: string[] = useMemo(() => {
    const list: string[] = [];
    if (Array.isArray(product?.videos)) {
      list.push(...product.videos.filter((v: any) => typeof v === 'string' && v.trim()));
    } else if (typeof product?.videos === 'string' && product.videos.trim()) {
      list.push(product.videos.trim());
    }
    if (product?.video) {
      if (Array.isArray(product.video)) {
        list.push(...product.video.filter((v: any) => typeof v === 'string' && v.trim()));
      } else if (typeof product.video === 'string' && product.video.trim()) {
        list.push(product.video.trim());
      }
    }
    if (typeof product?.videoUrl === 'string' && product.videoUrl.trim()) {
      list.push(product.videoUrl.trim());
    }
    if (typeof product?.youtubeUrl === 'string' && product.youtubeUrl.trim()) {
      list.push(product.youtubeUrl.trim());
    }
    return Array.from(new Set(list));
  }, [product?.videos, product?.video, product?.videoUrl, product?.youtubeUrl]);

  // Category name and slug
  const categoryName =
    product?.categoryId?.name ||
    product?.category?.name ||
    (typeof product?.category === 'string' ? product.category : null) ||
    '';
  const categorySlug =
    product?.categoryId?.slug ||
    product?.category?.slug ||
    product?.categoryId?._id ||
    product?.category?._id ||
    product?.categoryId ||
    product?.category ||
    '';

  return (
    <div ref={trackRef} className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12 py-8 sm:py-12 w-full">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 sm:gap-2 text-[13px] sm:text-[15px] font-medium text-gray-400 mb-4 sm:mb-8 overflow-hidden whitespace-nowrap w-full min-w-0">
        <Link href="/" className="hover:text-black transition-colors shrink-0">
          {t('home') || 'হোম'}
        </Link>
        <span className="shrink-0">/</span>
        <Link href="/products" className="hover:text-black transition-colors shrink-0">
          {t('allProducts') || (language === 'bn' ? 'সব পণ্য' : 'Shop')}
        </Link>
        {categoryName && (
          <>
            <span className="shrink-0">/</span>
            <Link
              href={`/category/${encodeURIComponent(categorySlug)}`}
              className="hover:text-black transition-colors shrink-0 max-w-[90px] sm:max-w-none truncate"
            >
              {categoryName}
            </Link>
          </>
        )}
        <span className="shrink-0">/</span>
        <span className="text-gray-900 truncate flex-1 min-w-0">{product?.title || product?.name}</span>
      </nav>

      {/* Main Product Showcase Card */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-xs p-3.5 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Left: Gallery with Bottom Thumbnails (5 cols on lg) */}
          <div className="lg:col-span-5 flex flex-col gap-3 w-full lg:sticky lg:top-24">
            {/* Main Photo (Strict 1:1 Square with 2x Hover Zoom) */}
            <div
              className="w-full aspect-square relative rounded-xl overflow-hidden bg-slate-50 border border-slate-100 group cursor-zoom-in"
              onMouseEnter={() => selectedImage && setIsZooming(true)}
              onMouseLeave={() => setIsZooming(false)}
              onMouseMove={(e) => {
                if (!selectedImage) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
                const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
                setZoomOrigin({ x, y });
              }}
            >
              {/* Dynamic Badge Container */}
              <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 items-start pointer-events-none">
                {displayBadge && (
                  <span
                    style={{
                      backgroundColor: theme?.discountBadgeColor || '#059669',
                      color: '#ffffff',
                    }}
                    className="text-[13px] font-bold px-2.5 py-1 rounded-md tracking-wide shadow-xs"
                  >
                  {displayBadge}
                </span>
              )}
            </div>

            {/* Hover Zoom Indicator Icon */}
            {selectedImage && (
              <div className="hidden sm:flex absolute top-3 right-3 z-10 items-center justify-center w-8 h-8 rounded-lg bg-slate-900/75 text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                <ZoomIn className="w-4 h-4" />
              </div>
            )}

            {selectedImage ? (
              <img
                src={getProductMainImageUrl(selectedImage)}
                alt={product?.title || 'Product'}
                style={{
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                  transform: isZooming ? 'scale(2)' : 'scale(1)',
                }}
                className="w-full h-full object-cover transition-transform duration-150 ease-out aspect-square select-none"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300 text-[15px] font-bold uppercase">
                {t('noImage') || (language === 'bn' ? 'কোন ছবি নেই' : 'No Image')}
              </div>
            )}
          </div>

          {/* Bottom Horizontal Thumbnails */}
          {allImages.length > 1 && (
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1 scrollbar-none">
              {allImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  aria-label={`View image ${idx + 1}`}
                  style={selectedImage === img ? { borderColor: theme?.primaryColor || '#ea580c' } : undefined}
                  className={`w-14 h-14 sm:w-16 sm:h-16 aspect-square rounded-lg overflow-hidden border-2 transition-all shrink-0 bg-slate-50 cursor-pointer ${
                    selectedImage === img ? 'shadow-xs' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <img
                    src={getOptimizedImageUrl(img, 120)}
                    alt={`${product?.title || 'Product'} thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover aspect-square"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Details (7 cols on lg) */}
        <div className="lg:col-span-7 flex flex-col justify-start">
          {product?.brand && (
            <span className="text-[15px] font-bold tracking-widest uppercase text-gray-400 mb-2">
              {product.brand}
            </span>
          )}

          <h1
            style={theme?.titleColor ? { color: theme.titleColor } : undefined}
            className="font-heading text-[19px] sm:text-[23px] md:text-[26px] lg:text-[30px] font-bold text-gray-900 tracking-tight mb-2 break-words"
          >
            {product?.title || product?.name}
          </h1>

          {/* SKU, Stock & Sales metadata */}
          <div className="flex flex-wrap items-center gap-3 text-[13px] text-gray-500 mb-4 pb-3 border-b border-gray-100">
            {(product?.sku || product?._id) && (
              <span>
                {t('productId') || (language === 'bn' ? 'প্রোডাক্ট আইডি' : 'SKU')}:{' '}
                <span className="font-semibold text-gray-800">{product.sku || product._id?.slice(-6)}</span>
              </span>
            )}
            {Boolean(product?.salesCount && product.salesCount > 0) && (
              <>
                <span className="text-gray-300">|</span>
                <span className="font-medium text-gray-700 flex items-center gap-1">
                  <ShoppingBag className="w-3.5 h-3.5 text-gray-400" />
                  {product.salesCount} {t('sold') || (language === 'bn' ? 'বিক্রি হয়েছে' : 'sold')}
                </span>
              </>
            )}
            <span className="text-gray-300">|</span>
            {inStock ? (
              <span className="font-medium text-emerald-600 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                {t('inStock') || (language === 'bn' ? 'স্টকে আছে' : 'In Stock')}{' '}
                {currentStock > 0 && currentStock < 999 ? `(${currentStock})` : ''}
              </span>
            ) : (
              <span className="font-medium text-rose-600 flex items-center gap-1">
                {t('outOfStock') || (language === 'bn' ? 'স্টকে নেই' : 'Out of Stock')}
              </span>
            )}
          </div>

          {/* Price Block */}
          <div className="flex items-baseline gap-3 mb-5 pb-4 border-b border-gray-100 flex-wrap">
            <span
              style={theme?.priceColor || theme?.primaryColor ? { color: theme?.priceColor || theme?.primaryColor } : undefined}
              className="font-bold text-[20px] sm:text-[24px] md:text-[26px] text-gray-900"
            >
              {theme?.currencySymbol || '৳'}{' '}{basePrice.toLocaleString()}
            </span>
            {hasDiscount && (
              <span className="text-[16px] text-gray-400 line-through">
                {theme?.currencySymbol || '৳'}{' '}{originalPrice.toLocaleString()}
              </span>
            )}
            {hasDiscount && (
              <span
                style={{
                  backgroundColor: theme?.discountBadgeColor || '#ecfdf5',
                  color: theme?.discountBadgeColor
                    ? getContrastTextColor(theme.discountBadgeColor, theme?.discountBadgeTextColor || '#ffffff')
                    : '#059669',
                }}
                className="text-[13px] sm:text-[14px] font-bold px-2.5 py-1 rounded-full"
              >
                {language === 'bn'
                  ? `সাশ্রয় ${theme?.currencySymbol || '৳'} ${(originalPrice - basePrice).toLocaleString()} (${savePercent}%)`
                  : `Save ${theme?.currencySymbol || '৳'} ${(originalPrice - basePrice).toLocaleString()} (${savePercent}%)`}
              </span>
            )}
          </div>

          {/* Short Description */}
          {product?.shortDescription && (
            <p className="order-3 lg:order-2 text-[14px] sm:text-[15px] text-gray-600 leading-relaxed mb-5 whitespace-pre-line">
              {product.shortDescription}
            </p>
          )}

          {/* Dynamic Highlights / Key Features if provided in DB */}
          {featuresList.length > 0 && (
            <div className="order-4 lg:order-3 mb-5 p-4 sm:p-5 bg-[#FAFAFA] rounded-2xl border border-gray-100">
              <h3 className="text-[13px] font-bold text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                <span
                  style={{ backgroundColor: theme?.primaryColor || '#ea580c' }}
                  className="w-1.5 h-3.5 rounded-full"
                />
                {t('keyHighlights') || (language === 'bn' ? 'মূল বৈশিষ্ট্য' : 'Key Highlights')}
              </h3>
              <ul className="space-y-2">
                {featuresList.map((feature: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2.5 text-[13px] sm:text-[14px] text-gray-700 leading-relaxed">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" strokeWidth={2.5} />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Color Selection */}
          {availableColors.length > 0 && (
            <div className="mb-6">
              <label className="block text-[15px] font-bold uppercase tracking-wider text-gray-700 mb-2.5">
                {language === 'bn' ? 'রং:' : 'Color:'} <span className="font-normal text-gray-900">{selectedColor}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {availableColors.map((color) => {
                  const isSelected = selectedColor.toLowerCase() === color.toLowerCase();
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => {
                        setSelectedColor(color);
                        setQuantity(1);
                      }}
                      style={
                        isSelected
                          ? {
                              backgroundColor: theme?.primaryColor || '#ea580c',
                              borderColor: theme?.primaryColor || '#ea580c',
                              color: '#ffffff',
                            }
                          : undefined
                      }
                      className={`px-4 py-2 rounded-lg text-[13px] sm:text-[14px] font-medium border transition-all cursor-pointer ${
                        isSelected
                          ? 'shadow-xs'
                          : 'border-gray-200 text-gray-800 hover:border-gray-400 bg-white'
                      }`}
                    >
                      {color}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selection */}
          {availableSizes.length > 0 && (
            <div className="mb-6">
              <label className="block text-[15px] font-bold uppercase tracking-wider text-gray-700 mb-2.5">
                {language === 'bn' ? 'সাইজ:' : 'Size:'} <span className="font-normal text-gray-900">{selectedSize}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {availableSizes.map((size) => {
                  const isSelected = selectedSize.toLowerCase() === size.toLowerCase();
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setSelectedSize(size);
                        setQuantity(1);
                      }}
                      style={
                        isSelected
                          ? {
                              backgroundColor: theme?.primaryColor || '#ea580c',
                              borderColor: theme?.primaryColor || '#ea580c',
                              color: '#ffffff',
                            }
                          : undefined
                      }
                      className={`min-w-[48px] h-10 px-3.5 rounded-lg text-[13px] sm:text-[14px] font-semibold border transition-all flex items-center justify-center cursor-pointer ${
                        isSelected
                          ? 'shadow-xs'
                          : 'border-gray-200 text-gray-800 hover:border-gray-400 bg-white'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Dynamic Variant Stock Status */}
          {hasVariants && (
            <div className="mb-6 text-[15px] font-medium">
              {currentStock > 0 ? (
                <span className="text-emerald-600 font-semibold flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" />{' '}
                  {language === 'bn'
                    ? `স্টকে আছে (${currentStock} টি উপলব্ধ)`
                    : `In Stock (${currentStock} available)`}
                </span>
              ) : (
                <span className="text-rose-600 font-semibold">
                  ✕ {language === 'bn' ? 'এই ভ্যারিয়েন্ট স্টকে নেই' : 'Out of Stock for this variant'}
                </span>
              )}
            </div>
          )}

          {/* Quantity Selector + Action Buttons (shown right below price on mobile, below highlights on desktop) */}
          <div className="order-2 lg:order-4 space-y-3.5 pt-1 mb-5 lg:mb-0">
            <div className="flex items-center gap-4">
              <span className="text-[13px] sm:text-[14px] font-bold uppercase tracking-wider text-gray-700">
                {t('quantity') || (language === 'bn' ? 'পরিমাণ' : 'Quantity')}
              </span>
              <div
                className={`flex items-center border border-gray-200 rounded-full bg-gray-50/50 p-1 ${
                  !inStock ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={!inStock || quantity <= 1}
                  className="w-8 h-8 rounded-full bg-white hover:bg-gray-100 flex items-center justify-center text-[17px] font-bold text-gray-700 shadow-xs cursor-pointer disabled:cursor-not-allowed"
                >
                  -
                </button>
                <span className="w-10 text-center text-[17px] font-bold text-gray-900">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => (q < currentStock ? q + 1 : q))}
                  disabled={!inStock || quantity >= currentStock}
                  className="w-8 h-8 rounded-full bg-white hover:bg-gray-100 flex items-center justify-center text-[17px] font-bold text-gray-700 shadow-xs cursor-pointer disabled:cursor-not-allowed"
                >
                  +
                </button>
              </div>
            </div>

            {/* Dynamic Action Buttons */}
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 pt-1">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!inStock}
                style={
                  inStock
                    ? theme?.buttonColors?.addToCart
                      ? {
                          backgroundColor: theme.buttonColors.addToCart,
                          borderColor: theme.buttonColors.addToCart,
                          color: getContrastTextColor(
                            theme.buttonColors.addToCart,
                            theme?.buttonColors?.addToCartText || theme?.primaryTextColor
                          ),
                        }
                      : {
                          borderColor: theme?.primaryColor || '#ea580c',
                          color: theme?.primaryColor || '#ea580c',
                        }
                    : {}
                }
                className={`w-full py-2.5 sm:py-3 px-3 sm:px-5 rounded-lg font-semibold text-[13px] sm:text-[14px] transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer border-2 ${
                  !inStock
                    ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                    : theme?.buttonColors?.addToCart
                      ? 'hover:opacity-90'
                      : 'bg-white hover:bg-slate-50'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="truncate">{!inStock ? t('outOfStock') || (language === 'bn' ? 'স্টকে নেই' : 'Out of Stock') : t('addToCart') || (language === 'bn' ? 'কার্টে যোগ করুন' : 'Add to Cart')}</span>
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={!inStock}
                style={
                  inStock
                    ? {
                        backgroundColor: theme?.buttonColors?.buyNow || theme?.primaryColor || '#ea580c',
                        color: getContrastTextColor(
                          theme?.buttonColors?.buyNow || theme?.primaryColor || '#ea580c',
                          theme?.buttonColors?.buyNowText || theme?.primaryTextColor
                        ),
                      }
                    : {}
                }
                className={`w-full py-2.5 sm:py-3 px-3 sm:px-5 rounded-lg font-semibold text-[13px] sm:text-[14px] transition-all duration-200 shadow-sm flex items-center justify-center gap-1.5 cursor-pointer ${
                  !inStock
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'text-white hover:opacity-90'
                }`}
              >
                <span className="truncate">{!inStock ? t('outOfStock') || (language === 'bn' ? 'স্টকে নেই' : 'Out of Stock') : t('buyNow') || (language === 'bn' ? 'এখনই কিনুন' : 'Buy Now')}</span>
              </button>
            </div>
          </div>
        </div>
        </div>
      </div>

      {/* Tabbed Product Details & Specifications Card */}
      <div className="mt-6 sm:mt-8 bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden">
        <div className="flex items-center border-b border-slate-200 px-3 sm:px-6 bg-slate-50/50 gap-2 sm:gap-6">
          <button
            type="button"
            onClick={() => setDetailTab('details')}
            style={
              detailTab === 'details'
                ? {
                    color: theme?.primaryColor || '#ea580c',
                    borderColor: theme?.primaryColor || '#ea580c',
                  }
                : undefined
            }
            className={`py-3 px-2 text-[14px] sm:text-[15px] font-bold border-b-2 transition-colors cursor-pointer ${
              detailTab === 'details'
                ? ''
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {language === 'bn' ? 'পণ্যের বিবরণ' : (t('productDetails') || 'Product Details')}
          </button>

          {(hasSpecifications || product?.brand || product?.sku || product?.warranty) && (
            <button
              type="button"
              onClick={() => setDetailTab('specs')}
              style={
                detailTab === 'specs'
                  ? {
                      color: theme?.primaryColor || '#ea580c',
                      borderColor: theme?.primaryColor || '#ea580c',
                    }
                  : undefined
              }
              className={`py-3 px-2 text-[14px] sm:text-[15px] font-bold border-b-2 transition-colors cursor-pointer ${
                detailTab === 'specs'
                  ? ''
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {t('specifications') || (language === 'bn' ? 'বৈশিষ্ট্যসমূহ' : 'Specifications')}
            </button>
          )}
        </div>

        <div className="p-4 sm:p-6">
          {detailTab === 'details' ? (
            <div
              className="prose prose-sm max-w-none text-[13px] sm:text-[14px] text-slate-700 leading-relaxed rich-product-description"
              dangerouslySetInnerHTML={{
                __html:
                  product?.description ||
                  product?.shortDescription ||
                  (language === 'bn' ? 'এই পণ্যের বিস্তারিত বিবরণ উপরে দেওয়া হয়েছে।' : 'Detailed information for this item is provided above.'),
              }}
            />
          ) : (
            <div className="space-y-5">
              {hasSpecifications ? (
                product.specifications.map((group: any, gIdx: number) => (
                  <div key={gIdx} className="space-y-2">
                    {group.group && (
                      <h3 className="font-bold text-[13px] uppercase tracking-wider text-slate-900 pb-1">
                        {group.group}
                      </h3>
                    )}
                    <div className="border border-slate-200 rounded-lg overflow-hidden divide-y divide-slate-200">
                      {group.entries?.map((entry: any, eIdx: number) => (
                        <div
                          key={eIdx}
                          className="grid grid-cols-12 gap-3 px-3 py-2 sm:px-4 sm:py-2.5 odd:bg-slate-50/70 text-[13px] sm:text-[14px]"
                        >
                          <div className="col-span-5 sm:col-span-4 text-slate-500 font-medium">
                            {entry.name}
                          </div>
                          <div className="col-span-7 sm:col-span-8 font-semibold text-slate-900 break-words">
                            {entry.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="border border-slate-200 rounded-lg overflow-hidden divide-y divide-slate-200 text-[15px] sm:text-[17px]">
                  {product?.brand && (
                    <div className="grid grid-cols-12 gap-3 px-3 py-2 sm:px-4 sm:py-2.5 odd:bg-slate-50/70">
                      <div className="col-span-5 sm:col-span-4 text-slate-500 font-medium">
                        {language === 'bn' ? 'ব্র্যান্ড' : 'Brand'}
                      </div>
                      <div className="col-span-7 sm:col-span-8 font-semibold text-slate-900">{product.brand}</div>
                    </div>
                  )}
                  {categoryName && (
                    <div className="grid grid-cols-12 gap-3 px-3 py-2 sm:px-4 sm:py-2.5 odd:bg-slate-50/70">
                      <div className="col-span-5 sm:col-span-4 text-slate-500 font-medium">
                        {language === 'bn' ? 'ক্যাটাগরি' : 'Category'}
                      </div>
                      <div className="col-span-7 sm:col-span-8 font-semibold text-slate-900">{categoryName}</div>
                    </div>
                  )}
                  {product?.sku && (
                    <div className="grid grid-cols-12 gap-3 px-3 py-2 sm:px-4 sm:py-2.5 odd:bg-slate-50/70">
                      <div className="col-span-5 sm:col-span-4 text-slate-500 font-medium">
                        {language === 'bn' ? 'এসকিউ (SKU)' : 'SKU'}
                      </div>
                      <div className="col-span-7 sm:col-span-8 font-semibold text-slate-900">{product.sku}</div>
                    </div>
                  )}
                  {product?.warranty && (
                    <div className="grid grid-cols-12 gap-3 px-3 py-2 sm:px-4 sm:py-2.5 odd:bg-slate-50/70">
                      <div className="col-span-5 sm:col-span-4 text-slate-500 font-medium">
                        {language === 'bn' ? 'ওয়ারেন্টি' : 'Warranty'}
                      </div>
                      <div className="col-span-7 sm:col-span-8 font-semibold text-slate-900">{product.warranty}</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Dynamic Product Videos (if any) */}
      {rawVideoList.length > 0 && (
        <div className="mt-16 pt-12 border-t border-gray-100">
          <h2 className="font-heading text-[21px] sm:text-[27px] font-bold text-gray-900 mb-5 sm:mb-8 text-center">
            {t('productVideos') || (language === 'bn' ? 'পণ্যের ভিডিও' : 'Product Videos')}
          </h2>
          <div
            className={
              rawVideoList.length === 1
                ? 'max-w-3xl mx-auto'
                : 'grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto'
            }
          >
            {rawVideoList.map((video: string, index: number) => {
              const embedUrl = getYouTubeEmbedUrl(video);
              if (!embedUrl) return null;
              return (
                <div
                  key={index}
                  className="aspect-video w-full bg-black rounded-2xl overflow-hidden border border-gray-100 shadow-md relative"
                >
                  <iframe
                    src={embedUrl}
                    title={`Product Video ${index + 1}`}
                    className="w-full h-full"
                    referrerPolicy="strict-origin-when-cross-origin"
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Dynamic Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-10 pt-8 border-t border-slate-200">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-heading text-[18px] sm:text-[22px] font-bold tracking-tight text-slate-900">
              {language === 'bn' ? 'আপনার আরও পছন্দ হতে পারে' : 'You May Also Like'}
            </h2>
            <Link
              href="/products"
              prefetch={false}
              style={{ color: theme?.primaryColor || '#ea580c' }}
              className="text-[13px] sm:text-[14px] font-bold uppercase tracking-wide hover:opacity-80 cursor-pointer"
            >
              {language === 'bn' ? 'সব দেখুন →' : 'VIEW ALL →'}
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-4">
            {relatedProducts.map((p: any) => (
              <CompactProductCard08 key={p._id} product={p} theme={theme} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
