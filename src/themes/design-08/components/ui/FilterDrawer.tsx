'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Filter, X } from 'lucide-react';
import FilterSidebar06 from './FilterSidebar';

export default function FilterDrawer06({
  categoryId,
  availableBrands = [],
  theme,
}: {
  categoryId?: string;
  availableBrands?: string[];
  theme?: any;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-full text-[13px] sm:text-[14px] font-semibold text-gray-800 hover:border-black transition-colors bg-white shadow-xs cursor-pointer"
      >
        <Filter className="w-4 h-4" />
        <span>Filters</span>
      </button>

      {mounted &&
        isOpen &&
        createPortal(
          <div className="fixed inset-0 z-[999999] flex">
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
              onClick={() => setIsOpen(false)}
            />

            <div className="relative ml-auto w-full max-w-xs sm:max-w-sm bg-white h-full shadow-2xl p-6 overflow-y-auto z-10 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-6">
                  <h3 className="font-bold text-[16px] text-gray-900">Filters</h3>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="p-1.5 rounded-full text-gray-500 hover:text-black hover:bg-gray-100 transition-colors cursor-pointer"
                    aria-label="Close filters"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <FilterSidebar06
                  categoryId={categoryId}
                  availableBrands={availableBrands}
                  theme={theme}
                  onApply={() => setIsOpen(false)}
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
