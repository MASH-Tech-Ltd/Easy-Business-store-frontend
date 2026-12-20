'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/context/LanguageContext';

export default function LanguageSwitcher({
  dark = false,
  compact = false,
}: {
  dark?: boolean;
  compact?: boolean;
}) {
  const router = useRouter();
  const translation = useTranslation() as any;
  const language = translation?.language === 'bn' ? 'bn' : 'en';

  const handleChangeLanguage = (lang: 'en' | 'bn') => {
    if (typeof translation?.setLanguage === 'function') {
      translation.setLanguage(lang);
      return;
    }
    if (typeof document !== 'undefined') {
      document.cookie = `store_lang=${lang}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = lang;
    }
    router.refresh();
  };

  return (
    <div
      className={`inline-flex items-center rounded-full p-0.5 border text-[11px] font-bold shrink-0 ${
        dark
          ? 'bg-white/5 border-white/20 text-gray-300'
          : 'bg-gray-100 border-gray-200/80 text-gray-600'
      }`}
      role="group"
      aria-label="Language switcher"
    >
      <button
        type="button"
        onClick={() => handleChangeLanguage('en')}
        className={`rounded-full transition-all cursor-pointer ${
          compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
        } ${
          language === 'en'
            ? dark
              ? 'bg-cyan-400 text-black shadow-2xs'
              : 'bg-gray-900 text-white shadow-2xs'
            : dark
              ? 'hover:text-white'
              : 'hover:text-gray-900'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => handleChangeLanguage('bn')}
        className={`rounded-full transition-all cursor-pointer ${
          compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
        } ${
          language === 'bn'
            ? dark
              ? 'bg-cyan-400 text-black shadow-2xs'
              : 'bg-gray-900 text-white shadow-2xs'
            : dark
              ? 'hover:text-white'
              : 'hover:text-gray-900'
        }`}
      >
        বাং
      </button>
    </div>
  );
}
