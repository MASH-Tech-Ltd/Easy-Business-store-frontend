'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, ChevronRight, LayoutGrid } from 'lucide-react';
import { getContrastTextColor } from '@/utils/themeLabels';

interface MobileCategorySidebarProps {
  categories: any[];
  activeCategoryId?: string;
  title?: string;
  theme?: any;
  dark?: boolean;
}

export default function MobileCategorySidebar({
  categories = [],
  activeCategoryId,
  title = 'All Products',
  theme,
  dark = false,
}: MobileCategorySidebarProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    if (open) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [open]);

  const primaryColor = theme?.primaryColor || '#111827';
  const primaryText = getContrastTextColor(primaryColor, theme?.primaryTextColor);

  return (
    <>
      {/* Compact single-line mobile top bar with 3-line menu trigger */}
      <div
        className={`sm:hidden flex items-center justify-between gap-2 px-3 py-2 border-b ${
          dark
            ? 'bg-black border-white/10 text-white'
            : 'bg-white border-gray-100 text-gray-900'
        }`}
      >
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
            dark
              ? 'border-white/20 bg-[#111] text-white hover:bg-white/10'
              : 'border-gray-200 bg-gray-50 text-gray-800 hover:bg-gray-100'
          }`}
          aria-label="Open categories menu"
        >
          <Menu className="w-4 h-4 shrink-0" />
          <span>Categories</span>
        </button>

        <span
          className={`text-xs font-bold truncate ${
            dark ? 'text-cyan-400 font-mono uppercase' : 'text-gray-700'
          }`}
        >
          {title}
        </span>
      </div>

      {/* Slide-in Sidebar Drawer */}
      {open && (
        <div
          className="fixed inset-0 z-50 sm:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Categories"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setOpen(false)}
          />

          {/* Sidebar Panel */}
          <aside
            className={`relative z-10 w-72 max-w-[82vw] h-full flex flex-col shadow-2xl ${
              dark
                ? 'bg-[#0a0a0a] text-white border-r border-white/15'
                : 'bg-white text-gray-900 border-r border-gray-100'
            }`}
          >
            <div
              className={`flex items-center justify-between px-4 py-3.5 border-b ${
                dark ? 'border-white/10' : 'border-gray-100'
              }`}
            >
              <div className="flex items-center gap-2">
                <LayoutGrid className="w-4 h-4 opacity-70" />
                <span className="text-sm font-bold tracking-tight">Categories</span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  dark
                    ? 'text-gray-400 hover:text-white hover:bg-white/10'
                    : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'
                }`}
                aria-label="Close categories menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              <Link
                prefetch={false}
                href="/products"
                onClick={() => setOpen(false)}
                style={
                  !activeCategoryId
                    ? { backgroundColor: primaryColor, color: primaryText }
                    : undefined
                }
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                  !activeCategoryId
                    ? 'shadow-xs'
                    : dark
                      ? 'text-gray-300 hover:bg-white/10 hover:text-white'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <span>All Products</span>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </Link>

              {categories.map((c: any) => {
                const isActive =
                  Boolean(activeCategoryId) &&
                  (c._id === activeCategoryId || c.slug === activeCategoryId);
                return (
                  <Link
                    prefetch={false}
                    key={c._id}
                    href={`/category/${c.slug || c._id}`}
                    onClick={() => setOpen(false)}
                    style={
                      isActive
                        ? { backgroundColor: primaryColor, color: primaryText }
                        : undefined
                    }
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                      isActive
                        ? 'font-semibold shadow-xs'
                        : dark
                          ? 'text-gray-300 hover:bg-white/10 hover:text-white'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <span className="truncate">{c.name}</span>
                    <ChevronRight className="w-3.5 h-3.5 opacity-50 shrink-0" />
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}
