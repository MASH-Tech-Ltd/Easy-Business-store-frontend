"use client";

import React from "react";
import { ShoppingCart, Zap } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useTranslation } from "@/context/LanguageContext";
import {
  getProductCardImageUrl,
  rememberLoadedProductImage,
  preloadProductMainImage,
} from "@/utils/imageOptimizer";
import { getTranslation } from "@/utils/translations";
import { formatDiscountBadge, getThemeLabel, getContrastTextColor } from "@/utils/themeLabels";
import { useProductTracker } from "@/hooks/useProductTracker";

interface ProductProps {
  product: {
    id?: number | string;
    _id?: string;
    slug?: string;
    title: string;
    image?: string | { secure_url: string };
    images?: Array<{ secure_url: string }>;
    originalPrice: number;
    discountedPrice: number;
    saveAmount?: number;
    shortDescription?: string;
    tenantId: string;
    salesCount?: number;
    stock?: number;
    quantity?: number;
    inStock?: boolean;
    isOutOfStock?: boolean;
    status?: string;
  };
  isList?: boolean;
  isBestSelling?: boolean;
  theme?: any;
}

export default function ProductCard({
  product,
  isList = false,
  isBestSelling = false,
  theme,
}: ProductProps) {
  const router = useRouter();
  const { addToCart } = useCart();
  const { t } = useTranslation();
  const productId = product._id || product.id;
  const productSlug = String(product.slug || productId || "");

  const { trackRef, handleProductClick } = useProductTracker({
    productId,
    tenantId: product.tenantId,
    sourceSection: isBestSelling ? "bestselling" : isList ? "listing" : "catalog",
  });

  // Handle both single image and images array structures
  let imageUrl = "";
  if (product.images && product.images.length > 0) {
    imageUrl = product.images[0].secure_url;
  } else if (product.image) {
    imageUrl =
      typeof product.image === "string"
        ? product.image
        : product.image.secure_url;
  }

  const savePercent =
    product.originalPrice > 0
      ? Math.round(
          ((product.originalPrice - product.discountedPrice) /
            product.originalPrice) *
            100,
        )
      : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent Link navigation
    e.stopPropagation();

    addToCart({
      id: String(productId),
      title: product.title,
      price: product.discountedPrice,
      image: imageUrl,
      tenantId: product.tenantId || "main",
    });
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent Link navigation
    e.stopPropagation();

    addToCart({
      id: String(productId),
      title: product.title,
      price: product.discountedPrice,
      image: imageUrl,
      tenantId: product.tenantId || "main",
    });
    router.push("/cart"); // Change to /cart instead of /checkout, user usually wants to see cart first or straight to checkout. We'll send them to cart to proceed.
  };

  const isOutOfStock = 
    product.isOutOfStock === true ||
    product.inStock === false ||
    product.status === 'out_of_stock' ||
    (typeof product.stock === 'number' && product.stock <= 0) ||
    (typeof product.quantity === 'number' && product.quantity <= 0);

  const handleMouseEnter = () => {
    if (imageUrl) {
      rememberLoadedProductImage(imageUrl, getProductCardImageUrl(imageUrl));
      preloadProductMainImage(imageUrl);
    }
    try {
      router.prefetch(`/product/${productSlug}`);
    } catch {}
  };

  return (
    <Link
      ref={trackRef}
      onClick={handleProductClick}
      prefetch={false}
      href={`/product/${productSlug}`}
      onMouseEnter={handleMouseEnter}
      onTouchStart={handleMouseEnter}
      className={`group flex bg-white rounded-2xl shadow-sm hover:shadow-md border border-gray-50 transition-all duration-300 overflow-hidden relative ${isList ? "flex-row" : "flex-col"}`}
    >
      {/* Image Container */}
      <div
        className={`relative bg-gray-50 flex items-center justify-center overflow-hidden shrink-0 ${isList ? "w-56 h-56" : "aspect-square w-full"}`}
      >
        <div className="absolute top-1.5 left-1.5 right-1.5 sm:top-2 sm:left-2 sm:right-2 flex items-start justify-between flex-wrap gap-1 z-10 pointer-events-none">
          {(savePercent > 0 || (product.saveAmount && product.saveAmount > 0)) && (
            <div
              style={{
                backgroundColor: theme?.discountBadgeColor || theme?.primaryColor || "#111827",
                color: getContrastTextColor(
                  theme?.discountBadgeColor || theme?.primaryColor || "#111827",
                  theme?.discountBadgeTextColor || theme?.primaryTextColor,
                ),
              }}
              className="text-[9px] sm:text-[11px] font-bold px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-full shadow-md flex items-center gap-0.5 sm:gap-1 whitespace-nowrap"
            >
              <Zap className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
              <span>
                {formatDiscountBadge({
                  theme,
                  language: theme?.language || "en",
                  originalPrice: product.originalPrice,
                  price: product.discountedPrice,
                  saveAmount: product.saveAmount,
                })}
              </span>
            </div>
          )}
          {isBestSelling && product.salesCount && product.salesCount > 20 && (
            <div className="bg-amber-500 text-white text-[9px] sm:text-[11px] font-extrabold px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-md shadow-md flex items-center gap-0.5 sm:gap-1 whitespace-nowrap ml-auto">
              🔥 {product.salesCount}+ Sold
            </div>
          )}
        </div>
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/30 backdrop-blur-[1px] flex items-center justify-center z-20 pointer-events-none">
            <span className="bg-gray-900/90 text-white text-[11px] sm:text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-lg border border-white/20 backdrop-blur-md">
              Out of Stock
            </span>
          </div>
        )}
        {imageUrl ? (
          <img
            src={getProductCardImageUrl(imageUrl)}
            alt={product.title}
            loading="lazy"
            decoding="async"
            onLoad={() =>
              rememberLoadedProductImage(imageUrl, getProductCardImageUrl(imageUrl))
            }
            className={`w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ${isOutOfStock ? "opacity-70 grayscale-[30%]" : ""}`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 font-medium">
            No image
          </div>
        )}
      </div>

      {/* Details Section */}
      {isList ? (
        <div className="flex flex-1 flex-row">
          {/* Main Info */}
          <div className="p-6 flex flex-col flex-1 border-r border-gray-100 justify-start">
            <h4
              style={theme?.titleColor ? { color: theme.titleColor } : undefined}
              className="text-xl font-bold text-gray-900 leading-snug mb-3 transition-colors line-clamp-2"
            >
              {product.title}
            </h4>
            {product.shortDescription && (
              <p className="text-sm text-gray-500 line-clamp-3 leading-relaxed">
                {product.shortDescription}
              </p>
            )}
          </div>

          {/* Pricing & Actions */}
          <div className="w-64 p-6 flex flex-col justify-center shrink-0 bg-gray-50/50">
            <div className="flex flex-col gap-1 mb-6 text-center">
              <span
                style={{ color: theme?.priceColor || theme?.primaryColor || "#111827" }}
                className="font-extrabold text-3xl"
              >
                {product.discountedPrice.toLocaleString()} {theme?.currencySymbol || t("bdt")}
              </span>
              {product.originalPrice > product.discountedPrice && (
                <span className="text-sm text-gray-400 line-through font-medium">
                  {product.originalPrice.toLocaleString()} {t("bdt")}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={isOutOfStock ? (e) => { e.preventDefault(); e.stopPropagation(); } : handleAddToCart}
                disabled={isOutOfStock}
                className={`w-full flex items-center justify-center space-x-2 py-3 border-2 rounded-xl font-bold transition-opacity ${isOutOfStock ? 'opacity-50 cursor-not-allowed bg-gray-100 border-gray-300 text-gray-400' : 'hover:opacity-80 cursor-pointer'}`}
                style={!isOutOfStock ? {
                  borderColor: theme?.buttonColors?.addToCart || theme?.primaryColor || '#111827',
                  color: theme?.buttonColors?.addToCart || theme?.primaryColor || '#111827',
                } : {}}
              >
                <ShoppingCart size={18} />
                <span>{t("addToCart")}</span>
              </button>
              <button
                onClick={isOutOfStock ? (e) => { e.preventDefault(); e.stopPropagation(); } : handleBuyNow}
                disabled={isOutOfStock}
                className={`w-full flex items-center justify-center space-x-2 py-3 rounded-xl font-bold transition-opacity shadow-md ${isOutOfStock ? 'opacity-50 cursor-not-allowed bg-gray-400 text-gray-200' : 'hover:opacity-90 cursor-pointer'}`}
                style={!isOutOfStock ? {
                  backgroundColor: theme?.buttonColors?.buyNow || theme?.primaryColor || '#111827',
                  color: getContrastTextColor(
                    theme?.buttonColors?.buyNow || theme?.primaryColor || '#111827',
                    theme?.buttonColors?.buyNowText || theme?.primaryTextColor,
                  ),
                } : {}}
              >
                <Zap size={18} />
                <span>{t("buyNow")}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-3 sm:p-5 flex flex-col flex-1">
          <h4
            style={theme?.titleColor ? { color: theme.titleColor } : undefined}
            className="text-xs sm:text-sm md:text-[15px] font-semibold text-gray-900 leading-snug mb-1.5 sm:mb-3 transition-colors line-clamp-2 min-h-[34px] sm:min-h-[44px]"
          >
            {product.title}
          </h4>

          <div className="flex items-center gap-1.5 sm:gap-2 mb-3 sm:mb-5">
            <span
              style={{ color: theme?.priceColor || theme?.primaryColor || "#111827" }}
              className="font-black text-sm sm:text-base md:text-lg"
            >
              {product.discountedPrice.toLocaleString()} {theme?.currencySymbol || t("bdt")}
            </span>
            {product.originalPrice > product.discountedPrice && (
              <span className="text-[11px] sm:text-[13px] text-gray-400 line-through font-medium">
                {product.originalPrice.toLocaleString()}
              </span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="mt-auto flex sm:grid sm:grid-cols-2 gap-1.5 sm:gap-2">
            <button
              onClick={isOutOfStock ? (e) => { e.preventDefault(); e.stopPropagation(); } : handleAddToCart}
              disabled={isOutOfStock}
              className={`flex items-center justify-center shrink-0 w-9 h-9 sm:w-full sm:h-auto sm:py-2.5 border-2 rounded-lg transition-opacity font-semibold ${isOutOfStock ? 'opacity-50 cursor-not-allowed bg-gray-100 border-gray-300 text-gray-400' : 'hover:opacity-80 cursor-pointer'}`}
              title="Add to Cart"
              style={!isOutOfStock ? {
                borderColor: theme?.buttonColors?.addToCart || theme?.primaryColor || '#111827',
                color: theme?.buttonColors?.addToCart || theme?.primaryColor || '#111827',
                backgroundColor: 'transparent'
              } : {}}
            >
              <ShoppingCart size={16} />
            </button>
            <button
              onClick={isOutOfStock ? (e) => { e.preventDefault(); e.stopPropagation(); } : handleBuyNow}
              disabled={isOutOfStock}
              className={`flex-1 sm:w-full flex items-center justify-center gap-1 sm:gap-2 py-1.5 sm:py-2.5 rounded-lg transition-opacity shadow-sm font-semibold text-[10px] sm:text-xs md:text-sm ${isOutOfStock ? 'opacity-50 cursor-not-allowed bg-gray-400 text-gray-200' : 'hover:opacity-90 cursor-pointer'}`}
              title="Buy Now"
              style={!isOutOfStock ? {
                backgroundColor: theme?.buttonColors?.buyNow || theme?.primaryColor || '#111827',
                color: theme?.buttonColors?.buyNowText || theme?.primaryTextColor || '#ffffff',
              } : {}}
            >
              <Zap size={14} className="shrink-0" />
              <span className="truncate">{t("buyNow")}</span>
            </button>
          </div>
        </div>
      )}
    </Link>
  );
}
