import { headers } from "next/headers";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ProductGallery from "@/components/ProductGallery";
import Header from "./components/layout/Header";
import AddToCartClient from "./AddToCartClient";
import type { Metadata, ResolvingMetadata } from "next";
import { getTranslation, TranslationKeys } from "@/utils/translations";
import { getStoreInfo, getTheme } from "@/core/api/store";
import { getProductBySlug, getRelatedProducts } from "@/core/api/product";
import ProductCard from "./components/ui/ProductCard";

export default async function ProductPage({
  params,
  tenantSlug: propTenantSlug,
  initialProduct,
  initialStoreInfo,
  initialTheme,
}: {
  params: Promise<{ slug: string }> | { slug: string };
  tenantSlug?: string;
  initialProduct?: any;
  initialStoreInfo?: any;
  initialTheme?: any;
}) {
  const resolvedParams = await params;
  let tenantSlug = propTenantSlug;
  if (!tenantSlug) {
    const headersList = await headers();
    tenantSlug = headersList.get("x-tenant-slug") || "main";
  }

  const [storeInfo, product, theme] = await Promise.all([
    initialStoreInfo !== undefined
      ? initialStoreInfo
      : getStoreInfo(tenantSlug),
    initialProduct !== undefined
      ? initialProduct
      : getProductBySlug(tenantSlug, resolvedParams.slug),
    initialTheme !== undefined ? initialTheme : getTheme(tenantSlug),
  ]);

  const language = theme?.language || "en";
  const t = (key: TranslationKeys) => getTranslation(language, key);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(tenantSlug, product, 5);

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <Header />
      <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 py-2.5 sm:py-3 border-b border-gray-100 flex items-center text-[10px] sm:text-xs text-gray-500 font-semibold gap-1.5 sm:gap-2 overflow-hidden">
        <Link
          prefetch={false}
          href="/"
          className="hover:text-gray-900 flex items-center gap-1 shrink-0"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="currentColor"
            viewBox="0 0 24 24"
            className="w-3.5 h-3.5 sm:w-4 sm:h-4"
          >
            <path d="M11.47 3.84a.75.75 0 011.06 0l8.99 9a.75.75 0 11-1.06 1.06l-4.635-4.643V20.25a.75.75 0 01-.75.75h-3.75v-4.5a.75.75 0 00-.75-.75h-3a.75.75 0 00-.75.75v4.5H3.75a.75.75 0 01-.75-.75V11.25l-2.025 2.025a.75.75 0 11-1.06-1.06l8.99-9zM12 5.093l-6.75 6.756v8.401h2.25v-4.5a2.25 2.25 0 012.25-2.25h4.5a2.25 2.25 0 012.25 2.25v4.5h2.25v-8.401L12 5.093z" />
          </svg>
          {t("home")}
        </Link>
        <span className="shrink-0">&rarr;</span>
        <span className="hover:text-gray-900 cursor-pointer shrink-0 max-w-[100px] sm:max-w-none truncate">
          {product.categoryId?.name || "Category"}
        </span>
        <span className="shrink-0">&rarr;</span>
        <span className="text-gray-900 truncate flex-1 min-w-0">
          {product.title}
        </span>
      </div>

      <main className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 py-5 sm:py-8 overflow-x-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-12 mb-10 sm:mb-16">
          {/* Image Gallery */}
          <ProductGallery
            images={product.images}
            image={product.image}
            title={product.title}
          />

          {/* Product Info */}
          <div className="flex flex-col">
            <h1 className="text-base sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 break-words">
              {product.title}
            </h1>
            <div className="text-sm text-gray-600 mb-6 pb-2 flex flex-wrap items-center gap-4">
              <span>
                {t("productId")}: {product.sku || product._id.slice(-6)}
              </span>
              <span className="text-gray-300">|</span>
              <span className="font-medium text-gray-800 flex items-center gap-1">
                <svg
                  className="w-4 h-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  ></path>
                </svg>
                {product.salesCount || 0} {t("sold")}
              </span>
              <span className="text-gray-300">|</span>
              {product.stock > 0 ? (
                <span className="font-medium text-green-600 flex items-center gap-1">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    ></path>
                  </svg>
                  {t("inStock")} ({product.stock})
                </span>
              ) : (
                <span className="font-medium text-red-500 flex items-center gap-1">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                    ></path>
                  </svg>
                  {t("outOfStock")}
                </span>
              )}
            </div>

            <div className="mb-6 flex items-center gap-4 flex-wrap">
              <div className="text-lg sm:text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
                {product.discountedPrice.toLocaleString()} {t("bdt")}
              </div>

              {product.originalPrice > product.discountedPrice && (
                <>
                  <div className="text-lg text-gray-400 line-through font-medium">
                    {product.originalPrice.toLocaleString()} {t("bdt")}
                  </div>
                  <div className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap">
                    {t("save")}{" "}
                    {(
                      product.originalPrice - product.discountedPrice
                    ).toLocaleString()}{" "}
                    {t("bdt")}
                  </div>
                </>
              )}
            </div>

            {/* Quick Overview */}
            {((product.features && product.features.length > 0) ||
              product.isAuthentic) && (
              <div className="mb-8">
                <div className="text-sm font-bold text-gray-900 mb-2">
                  {t("quickOverview")}
                </div>
                <ul className="text-sm text-gray-700 space-y-1 list-disc pl-4">
                  {product.features &&
                    product.features.map((feature: string, i: number) => (
                      <li key={`feature-${i}`}>{feature}</li>
                    ))}
                  {product.isAuthentic && (
                    <li className="font-semibold text-green-600 flex items-center gap-1.5 -ml-4 mt-2 list-none">
                      <svg
                        className="w-4 h-4"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"></path>
                      </svg>
                      {t("authenticProduct")}
                    </li>
                  )}
                </ul>
              </div>
            )}

            <AddToCartClient product={product} theme={theme} />

            {/* Short Description */}
            {product.shortDescription && (
              <div className="mt-8 pt-6 border-t border-gray-100">
                <div className="text-xs sm:text-sm font-bold text-gray-900 mb-1.5 sm:mb-2">
                  {t("shortDescription")}
                </div>
                <div className="text-xs sm:text-sm md:text-[15px] text-gray-600 leading-relaxed whitespace-pre-wrap">
                  {product.shortDescription}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Specifications Section */}
        <div className="mt-8 sm:mt-14">
          <div className="flex space-x-6 sm:space-x-8 border-b border-gray-200 mb-4 sm:mb-6 px-2">
            <button className="pb-2.5 sm:pb-3 font-bold text-[#7c3aed] border-b-2 border-[#7c3aed] text-xs sm:text-sm px-2 transition-all">
              {t("specifications") || "Specifications"}
            </button>
            <button className="pb-2.5 sm:pb-3 font-semibold text-gray-500 hover:text-gray-800 transition-colors text-xs sm:text-sm px-2">
              {t("reviews")}
            </button>
          </div>

          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden mt-4">
            <div className="flex flex-col gap-5 pt-3 pb-2">
              {product.specifications && product.specifications.length > 0 ? (
                product.specifications.map((spec: any, groupIndex: number) => (
                  <div key={groupIndex} className="bg-white">
                    {spec.group && (
                      <h3 className="text-sm sm:text-base md:text-lg font-bold text-gray-900 mb-2 sm:mb-3 px-3 sm:px-4">
                        {spec.group}
                      </h3>
                    )}
                    <div className="divide-y divide-gray-100">
                      {spec.entries?.map((entry: any, index: number) => (
                        <div
                          key={index}
                          className={`flex items-start gap-3 sm:gap-6 py-2.5 px-3 sm:px-5 text-xs sm:text-sm ${index % 2 === 0 ? "bg-white" : "bg-gray-50/60"}`}
                        >
                          <div className="w-24 sm:w-36 md:w-48 shrink-0 font-medium text-gray-500">
                            {entry.name}
                          </div>
                          <div className="flex-1 min-w-0 font-semibold text-gray-900 text-left break-words">
                            {entry.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-12 text-center text-gray-500 text-sm">
                  No specifications added yet for this product.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full Description Section */}
        {product.description && (
          <div className="mt-16 max-w-[1400px]">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 sm:p-10 shadow-xs">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                <span className="w-1.5 h-6 rounded-full bg-[#7c3aed]"></span>
                <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                  {t("productDescription") || "Product Description"}
                </h2>
              </div>
              <div
                className="rich-product-description"
                style={{ lineHeight: "2.2" }}
                dangerouslySetInnerHTML={{ __html: product.description }}
              />
            </div>
          </div>
        )}

        {/* External Videos Section */}
        {product.videos && product.videos.length > 0 && (
          <div className="mt-12 max-w-[1400px]">
            <h2 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 mb-4 sm:mb-6 border-b border-gray-100 pb-3 sm:pb-4">
              {t("productVideos")}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {product.videos.map((video: string, index: number) => {
                let embedUrl = video;
                try {
                  const url = new URL(video);
                  if (
                    url.hostname.includes("youtube.com") ||
                    url.hostname.includes("youtu.be")
                  ) {
                    const videoId = url.hostname.includes("youtu.be")
                      ? url.pathname.slice(1)
                      : url.searchParams.get("v");
                    if (videoId)
                      embedUrl = `https://www.youtube.com/embed/${videoId}`;
                  }
                } catch (e) {
                  // Ignore invalid URLs
                }

                return (
                  <div
                    key={index}
                    className="aspect-video bg-gray-100 rounded-xl overflow-hidden shadow-sm"
                  >
                    <iframe
                      src={embedUrl}
                      referrerPolicy="strict-origin-when-cross-origin"
                      loading="lazy"
                      title={`Product Video ${index + 1}`}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    ></iframe>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {/* Dynamic Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 pt-12 border-t border-gray-100">
            <div className="flex items-center justify-between mb-6 sm:mb-8">
              <h2 className="text-base sm:text-xl md:text-2xl font-bold text-gray-900 tracking-tight">
                {language === "bn"
                  ? "আপনার আরও পছন্দ হতে পারে"
                  : "You May Also Like"}
              </h2>
              <Link
                prefetch={false}
                href="/products"
                style={{ color: theme?.primaryColor || "#111827" }}
                className="text-xs sm:text-sm font-bold hover:opacity-80 transition-opacity"
              >
                {language === "bn" ? "সব দেখুন" : "View All"}
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-6">
              {relatedProducts.map((p: any) => (
                <ProductCard key={p._id || p.id} product={p} theme={theme} />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-12 mt-20 bg-white">
        <div className="max-w-[1400px] mx-auto px-6 text-center text-gray-500 text-sm font-medium">
          <p>
            &copy; {new Date().getFullYear()}{" "}
            {storeInfo?.name || tenantSlug.toUpperCase()}. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
