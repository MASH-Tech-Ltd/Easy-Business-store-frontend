import React from 'react';
import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageTopHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs: BreadcrumbItem[];
  dark?: boolean;
  maxWidthClass?: string;
}

export default function PageTopHeader({
  title,
  subtitle,
  breadcrumbs,
  dark = false,
  maxWidthClass = 'max-w-[1400px]',
}: PageTopHeaderProps) {
  return (
    <div
      className={`border-b ${
        dark
          ? 'bg-black border-white/10 text-white'
          : 'bg-gray-50/70 border-gray-100 text-gray-900'
      }`}
    >
      <div
        className={`${maxWidthClass} mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-4 flex flex-col gap-1 sm:gap-1.5`}
      >
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className={`flex items-center flex-wrap gap-1.5 text-[11px] sm:text-xs font-medium ${
            dark ? 'text-gray-400 font-mono uppercase tracking-wider' : 'text-gray-500'
          }`}
        >
          {breadcrumbs.map((item, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <React.Fragment key={`${item.label}-${idx}`}>
                {idx > 0 && (
                  <ChevronRight
                    className={`w-3 h-3 shrink-0 ${
                      dark ? 'text-white/25' : 'text-gray-400'
                    }`}
                  />
                )}
                {item.href && !isLast ? (
                  <Link
                    prefetch={false}
                    href={item.href}
                    className={`inline-flex items-center gap-1 transition-colors ${
                      dark ? 'hover:text-cyan-400' : 'hover:text-gray-900'
                    }`}
                  >
                    {idx === 0 && <Home className="w-3 h-3 shrink-0" />}
                    <span>{item.label}</span>
                  </Link>
                ) : (
                  <span
                    className={`font-semibold truncate max-w-[200px] sm:max-w-none ${
                      dark ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    {item.label}
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {/* Page Title (single, never duplicated) */}
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
          <h1
            className={`text-base sm:text-xl lg:text-2xl font-bold tracking-tight ${
              dark ? 'text-cyan-400 uppercase font-black tracking-tighter' : 'text-gray-900'
            }`}
          >
            {title}
          </h1>
          {subtitle && (
            <p
              className={`hidden sm:block text-xs sm:text-sm truncate max-w-xl ${
                dark ? 'text-gray-400 font-mono' : 'text-gray-500'
              }`}
            >
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
