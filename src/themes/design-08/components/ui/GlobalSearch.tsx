'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Search, X, Loader2 } from 'lucide-react';
import { getSearchThumbnailUrl } from '@/utils/imageOptimizer';
import { parseEncodedResponse } from '@/utils/apiPayload';

export default function GlobalSearch06({
  tenantSlug,
  theme,
  autoFocus = false,
  onSelect,
}: {
  tenantSlug: string;
  theme?: any;
  autoFocus?: boolean;
  onSelect?: () => void;
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isBn = theme?.language === 'bn';

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const searchProducts = async () => {
      if (!query.trim()) {
        setResults([]);
        setIsOpen(false);
        return;
      }
      setIsLoading(true);
      setIsOpen(true);
      try {
        const res = await fetch(`/api/search?query=${encodeURIComponent(query)}&limit=8`);
        const json = await parseEncodedResponse(res);
        if (json.data?.data) setResults(json.data.data);
      } catch {
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    };
    const t = setTimeout(searchProducts, 350);
    return () => clearTimeout(t);
  }, [query, tenantSlug]);

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div className="relative group flex items-center gap-2 h-9 sm:h-10 px-3.5 bg-gray-50/90 hover:bg-gray-100/90 border border-gray-200/90 rounded-full focus-within:border-slate-400 focus-within:bg-white transition-all">
        <Search className="w-4 h-4 text-gray-400 group-hover:text-gray-700 transition-colors shrink-0 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => { if (query.trim()) setIsOpen(true); }}
          placeholder={isBn ? 'পণ্য খুঁজুন...' : 'Search products, categories...'}
          className="flex-1 min-w-0 bg-transparent border-0 outline-none text-xs sm:text-[13px] font-medium text-gray-900 placeholder:text-gray-400 placeholder:text-xs sm:placeholder:text-[13px]"
        />
        {query && (
          <button
            type="button"
            onClick={() => { setQuery(''); setResults([]); setIsOpen(false); }}
            className="p-0.5 text-gray-400 hover:text-gray-700 shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          {isLoading ? (
            <div className="p-6 flex items-center justify-center gap-2 text-[17px] text-gray-500">
              <Loader2 className="w-4 h-4 animate-spin text-gray-700" />
              <span>{isBn ? 'পণ্য খোঁজা হচ্ছে...' : 'Searching products...'}</span>
            </div>
          ) : results.length > 0 ? (
            <div className="max-h-[360px] overflow-y-auto divide-y divide-gray-50">
              {results.map((product) => {
                const img = product.images?.[0]?.secure_url || product.image?.secure_url || product.image;
                const price = product.discountedPrice || product.originalPrice || product.price || 0;
                const slug = product.slug || product._id;
                return (
                  <Link
                    key={product._id}
                    href={`/product/${slug}`}
                    onClick={() => {
                      setIsOpen(false);
                      onSelect?.();
                    }}
                    className="flex items-center gap-3.5 p-3 hover:bg-gray-50/80 transition-colors group"
                  >
                    <div className="w-12 h-14 bg-gray-50 rounded-lg overflow-hidden shrink-0 border border-gray-100">
                      {img ? (
                        <img src={getSearchThumbnailUrl(img)} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[12px] text-gray-300 font-bold uppercase">No Pic</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[15px] sm:text-[17px] font-medium text-gray-900 group-hover:text-black truncate">{product.title || product.name}</p>
                      <p className="text-[15px] font-semibold text-gray-900 mt-0.5">
                        {theme?.currencySymbol || '৳'}{' '}{price.toLocaleString()}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : query.trim() ? (
            <div className="p-6 text-center text-[17px] text-gray-500">
              {isBn ? `"${query}" এর কোনো পণ্য পাওয়া যায়নি` : `No products found matching "${query}"`}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
