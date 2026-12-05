import { getTranslation } from "../../utils/translations";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import Link from "next/link";
import ProductGallery from "@/components/ProductGallery";
import AddToCartClient03 from "./AddToCartClient";
import { getTheme, getStoreInfo } from "@/core/api/store";
import { getProductBySlug, getRelatedProducts } from "@/core/api/product";
import ProductCard03 from "./components/ui/ProductCard";
import Header03 from "./components/layout/Header";
import Footer03 from "./components/layout/Footer";

export default async function Design03ProductPage({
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
    initialStoreInfo !== undefined ? initialStoreInfo : getStoreInfo(tenantSlug),
    initialProduct !== undefined ? initialProduct : getProductBySlug(tenantSlug, resolvedParams.slug),
    initialTheme !== undefined ? initialTheme : getTheme(tenantSlug),
  ]);

  const language = theme?.language || "en";
  const t = (key: any) => getTranslation(language, key);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(tenantSlug, product, 4);

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-cyan-500/30 flex flex-col">
      <Header03 storeInfo={storeInfo} />

      <main className="lg:ml-64 flex flex-col min-h-screen border-l border-white/10 bg-[#050505] overflow-x-hidden">
        {/* Breadcrumbs - Brutalist */}
        <div className="w-full px-4 sm:px-8 py-3 sm:py-4 flex items-center text-[10px] sm:text-xs font-mono uppercase tracking-wider sm:tracking-widest text-gray-500 gap-2 sm:gap-3 border-b border-white/10 bg-black overflow-hidden">
          <Link
            prefetch={false}
            href="/"
            className="hover:text-cyan-400 transition-colors shrink-0"
          >
            ROOT
          </Link>
          <span className="text-white/20 shrink-0">/</span>
          <span className="hover:text-cyan-400 transition-colors cursor-pointer shrink-0 max-w-[100px] sm:max-w-none truncate">
            {product.categoryId?.name || "CATALOG"}
          </span>
          <span className="text-white/20 shrink-0">/</span>
          <span className="text-white truncate flex-1 min-w-0">
            ITEM_
            {product._id?.substring(0, 6) || product.id?.substring(0, 6) || "X"}
          </span>
        </div>

        {/* Product Top Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 border-b border-white/10 bg-black">
          <div className="lg:order-1 min-w-0 relative bg-[#0a0a0a] border-b lg:border-b-0 lg:border-r border-white/10 p-4 sm:p-8 md:p-16 flex items-center justify-center">
            {/* Tech crosshairs */}
            <div className="absolute top-8 left-8 w-4 h-4 border-t-2 border-l-2 border-cyan-400/50" />
            <div className="absolute top-8 right-8 w-4 h-4 border-t-2 border-r-2 border-cyan-400/50" />
            <div className="absolute bottom-8 left-8 w-4 h-4 border-b-2 border-l-2 border-cyan-400/50" />
            <div className="absolute bottom-8 right-8 w-4 h-4 border-b-2 border-r-2 border-cyan-400/50" />

            <div className="w-full max-w-lg aspect-square relative mix-blend-luminosity hover:mix-blend-normal transition-all duration-700">
              <ProductGallery images={product.images} image={product.image} title={product.title} />
            </div>
          </div>

          <div className="lg:order-2 min-w-0 flex flex-col bg-[#050505]">
            <div className="p-4 sm:p-8 md:p-12 border-b border-white/10">
              {/* Badges */}
              {(product.brand || product.isAuthentic || product.badgeText) && (
                <div className="flex flex-wrap gap-2 mb-6 font-mono text-[10px] uppercase tracking-widest">
                  {product.brand && (
                    <span className="text-cyan-400 border border-cyan-400/30 bg-cyan-400/10 px-3 py-1">
                      [ BR: {product.brand} ]
                    </span>
                  )}
                  {product.isAuthentic && (
                    <span className="text-green-400 border border-green-400/30 bg-green-400/10 px-3 py-1">
                      [ AUTHENTICATED ]
                    </span>
                  )}
                  {product.badgeText && (
                    <span className="text-white border border-white/30 bg-white/10 px-3 py-1">
                      [ {product.badgeText} ]
                    </span>
                  )}
                </div>
              )}

              <h1 className="text-xl sm:text-3xl lg:text-5xl font-black tracking-tighter leading-[1.05] uppercase mb-4 sm:mb-8 break-words">
                {product.title}
              </h1>

              {/* Price */}
              <div className="flex items-end gap-4">
                <span className="text-2xl sm:text-3xl md:text-5xl font-black text-cyan-400 tracking-tighter">
                  {theme?.currencySymbol || "৳"}{" "}
                  {product.discountedPrice ||
                    product.originalPrice ||
                    product.price}
                </span>
                {product.originalPrice > (product.discountedPrice || 0) && (
                  <span className="text-sm sm:text-lg md:text-xl text-gray-600 line-through font-mono mb-1">
                    {theme?.currencySymbol || "৳"} {product.originalPrice}
                  </span>
                )}
              </div>
            </div>

            {/* Availability & SKU */}
            <div className="grid grid-cols-2 text-xs font-mono uppercase tracking-widest border-b border-white/10 bg-black">
              <div className="p-8 border-r border-white/10">
                <div className="text-gray-600 mb-2">STATUS</div>
                <div
                  className={`font-bold ${product.stock > 0 ? "text-green-500 flex items-center gap-2" : "text-red-500 flex items-center gap-2"}`}
                >
                  <span
                    className={`w-2 h-2 ${product.stock > 0 ? "bg-green-500" : "bg-red-500"}`}
                  />
                  {product.stock > 0
                    ? "READY / IN STOCK"
                    : "OFFLINE / OUT OF STOCK"}
                </div>
              </div>
              <div className="p-8">
                <div className="text-gray-600 mb-2">IDENTIFIER (SKU)</div>
                <div className="text-white font-bold">
                  {product.sku || product._id?.slice(-8) || "N/A"}
                </div>
              </div>
            </div>

            {/* Features */}
            {product.features && product.features.length > 0 && (
              <div className="p-8 md:p-12 border-b border-white/10">
                <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-6 border-b border-white/10 pb-2">
                  {t("keyHighlights") || "SPEC / HIGHLIGHTS"}
                </h3>
                <ul className="space-y-4">
                  {product.features.map((feature: string, i: number) => (
                    <li
                      key={i}
                      className="flex items-start gap-4 text-xs font-mono text-gray-300 uppercase"
                    >
                      <span className="text-cyan-400 mt-0.5">]</span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="p-8 md:p-12 mt-auto bg-black">
              <AddToCartClient03 product={product} theme={theme} />
            </div>
          </div>
        </div>

        {/* Short Description */}
        {product.shortDescription && (
          <div className="p-8 md:p-16 border-b border-white/10 bg-black text-gray-400 font-mono text-sm leading-relaxed uppercase border-l-4 border-l-cyan-400">
            {product.shortDescription}
          </div>
        )}

        {/* Specifications */}
        {product.specifications && product.specifications.length > 0 && (
          <div className="border-b border-white/10">
            <div className="p-8 md:p-12 border-b border-white/10 bg-[#050505]">
              <h3 className="text-lg sm:text-xl md:text-2xl font-black text-white uppercase tracking-tighter">
                {t("specifications") || "SPECIFICATIONS"}
              </h3>
            </div>
            <div className="bg-black">
              {product.specifications.map((group: any, gIdx: number) => (
                <div
                  key={gIdx}
                  className={`grid grid-cols-1 md:grid-cols-4 ${gIdx > 0 ? "border-t border-white/10" : ""}`}
                >
                  <div className="md:col-span-1 p-6 md:p-8 bg-[#0a0a0a] border-b md:border-b-0 md:border-r border-white/10 flex items-center">
                    <h4 className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">
                      {group.group}
                    </h4>
                  </div>
                  <div className="md:col-span-3 p-6 md:p-8">
                    <dl className="grid grid-cols-1 gap-y-4">
                      {group.entries.map((entry: any, eIdx: number) => (
                        <div
                          key={eIdx}
                          className="grid grid-cols-2 text-xs font-mono uppercase tracking-widest border-b border-white/5 pb-4 last:border-b-0 last:pb-0"
                        >
                          <dt className="text-gray-600">{entry.name}</dt>
                          <dd className="text-white text-right">
                            {entry.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Description */}
        {product.description && (
          <div className="p-6 md:p-12 bg-[#050505] border-b border-white/10">
            <div className="max-w-4xl mx-auto bg-white/5 border border-white/10 rounded-2xl p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
                <span className="w-1.5 h-5 rounded-full bg-cyan-400"></span>
                <h3 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest">
                  DETAILED BRIEFING
                </h3>
              </div>
              <div
                className="rich-product-description dark-theme font-mono text-sm leading-relaxed"
                dangerouslySetInnerHTML={{ __html: product.description }}
              />
            </div>
          </div>
        )}

        {/* External Videos Section */}
        {product.videos && product.videos.length > 0 && (
          <div className="p-8 md:p-16 bg-[#050505] border-b border-white/10">
            <h3 className="text-[10px] font-black text-cyan-400 uppercase tracking-widest mb-8 border-b border-white/10 pb-4">
              VIDEO ARCHIVE
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl">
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
                } catch (e) {}
                return (
                  <div
                    key={index}
                    className="aspect-video bg-[#0a0a0a] border border-white/10 overflow-hidden"
                  >
                    <iframe
                      src={embedUrl}
                      referrerPolicy="strict-origin-when-cross-origin"
                      loading="lazy"
                      title={`Product Video ${index + 1}`}
                      className="w-full h-full grayscale hover:grayscale-0 transition-all duration-500"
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
          <section className="w-full px-4 sm:px-8 py-12 sm:py-16 border-t border-white/10">
            <div className="flex items-center justify-between mb-6 sm:mb-8">
              <h2 className="text-lg sm:text-2xl lg:text-3xl font-black uppercase tracking-tighter text-white">
                {language === "bn" ? "আপনার আরও পছন্দ হতে পারে" : "You May Also Like"}
              </h2>
              <Link
                prefetch={false}
                href="/products"
                className="text-xs font-mono uppercase tracking-widest text-cyan-400 hover:text-white transition-colors"
              >
                {language === "bn" ? "সব দেখুন" : "View All"} &rarr;
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.map((p: any) => (
                <ProductCard03 key={p._id || p.id} product={p} theme={theme} />
              ))}
            </div>
          </section>
        )}

        <Footer03 storeInfo={storeInfo} theme={theme} />
      </main>
    </div>
  );
}
