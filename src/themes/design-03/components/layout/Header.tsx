import { getStoreLogoUrl } from '@/utils/imageOptimizer';
import Link from 'next/link';
import { headers } from 'next/headers';
import { ShoppingCart, Home, Grid, ChevronRight } from 'lucide-react';
import GlobalSearch03 from '../ui/GlobalSearch';
import { getTranslation } from '@/utils/translations';
import AnnouncementBar from '@/components/AnnouncementBar';
import { getTheme, getStoreInfo } from '@/core/api/store';
import { HiOutlineHome, HiOutlineShoppingBag, HiOutlineSquares2X2 } from 'react-icons/hi2';

export default async function Header03({ storeInfo }: { storeInfo?: any }) {
  const headersList = await headers();
  const tenantSlug = headersList.get('x-tenant-slug') || 'main';
  const theme = await getTheme(tenantSlug);
  const language = theme?.language || "en";
  const t = (key: any) => getTranslation(language, key);

  return (
    <>
      {/* Mobile Top Bar */}
      <header className="lg:hidden flex flex-col p-4 border-b border-white/10 bg-[#050505] sticky top-0 z-50 gap-4">
        <div className="flex items-center justify-between">
          <Link prefetch={false} href="/" className="flex items-center gap-2.5">
            {storeInfo?.logo && (
              <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 aspect-square flex items-center justify-center border border-white/20 bg-white/5">
                <img src={getStoreLogoUrl(storeInfo.logo)} alt="Logo" className="w-full h-full object-cover rounded-full aspect-square" />
              </div>
            )}
            <span
              style={theme?.storeTitleFont ? { fontFamily: `'${theme.storeTitleFont}', sans-serif` } : undefined}
              className="store-title-font font-bold tracking-widest uppercase text-sm text-white"
            >
              {storeInfo?.name || 'Store'}
            </span>
          </Link>
          <div className="flex items-center gap-1.5 shrink-0">
            <Link prefetch={false} href="/" aria-label="Home" title="Home" className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-white hover:text-cyan-400 transition-all">
              <HiOutlineHome className="w-4 h-4" />
            </Link>
            <Link prefetch={false} href="/products" aria-label="Products" title="Products" className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-white hover:text-cyan-400 transition-all">
              <HiOutlineShoppingBag className="w-4 h-4" />
            </Link>
            <Link prefetch={false} href="/categories" aria-label="Categories" title="Categories" className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-white hover:text-cyan-400 transition-all">
              <HiOutlineSquares2X2 className="w-4 h-4" />
            </Link>
            <Link prefetch={false} href="/cart" aria-label="Cart" title="Cart" className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/15 border border-white/10 text-white hover:text-cyan-400 transition-all">
              <ShoppingCart className="w-4 h-4" />
            </Link>
          </div>
        </div>
        <GlobalSearch03 tenantSlug={tenantSlug} />
      </header>

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 h-screen fixed left-0 top-0 border-r border-white/10 bg-[#050505] z-50 py-8 px-6 overflow-y-auto font-sans">
        <div className="mb-8">
          <Link prefetch={false} href="/" className="flex flex-col gap-4 group">
            {storeInfo?.logo ? (
              <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 aspect-square flex items-center justify-center border border-white/20 p-1 bg-white/5 group-hover:border-cyan-400 transition-colors">
                <img src={getStoreLogoUrl(storeInfo.logo)} alt="Logo" className="w-full h-full object-cover rounded-full aspect-square" />
              </div>
            ) : (
              <div className="w-14 h-14 border border-white/20 bg-white/5 flex items-center justify-center font-bold text-xl group-hover:border-cyan-400 transition-colors shrink-0 aspect-square rounded-full">03</div>
            )}
            <span
              style={theme?.storeTitleFont ? { fontFamily: `'${theme.storeTitleFont}', sans-serif` } : undefined}
              className="store-title-font font-black text-sm sm:text-lg md:text-xl tracking-tighter uppercase leading-none text-white group-hover:text-cyan-400 transition-colors truncate max-w-[160px] sm:max-w-none"
            >
              {storeInfo?.name || 'Premium Store'}
            </span>
          </Link>
        </div>

        <div className="mb-8">
          <GlobalSearch03 tenantSlug={tenantSlug} />
        </div>

        <nav className="flex flex-col gap-1 flex-1">
          <h4 className="text-[10px] uppercase tracking-[0.2em] text-gray-500 font-bold mb-4">Navigation</h4>
          <Link prefetch={false} href="/" className="flex items-center justify-between group py-3 border-b border-white/5 hover:border-cyan-400 transition-colors">
            <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-gray-400 group-hover:text-white transition-colors">
              <Home className="w-4 h-4 text-cyan-400 opacity-50 group-hover:opacity-100" />
              <span>{t('home') || 'Home'}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
          </Link>
          <Link prefetch={false} href="/products" className="flex items-center justify-between group py-3 border-b border-white/5 hover:border-cyan-400 transition-colors">
            <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-gray-400 group-hover:text-white transition-colors">
              <Grid className="w-4 h-4 text-cyan-400 opacity-50 group-hover:opacity-100" />
              <span>{t('allProducts') || 'All Products'}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
          </Link>
          <Link prefetch={false} href="/categories" className="flex items-center justify-between group py-3 border-b border-white/5 hover:border-cyan-400 transition-colors">
            <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-gray-400 group-hover:text-white transition-colors">
              <Grid className="w-4 h-4 text-cyan-400 opacity-50 group-hover:opacity-100" />
              <span>{t('categories') || 'Categories'}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
          </Link>
          <div className="mt-auto pt-8">
            <Link prefetch={false} href="/cart" className="flex items-center justify-between group py-3 border-t border-b border-white/5 hover:border-cyan-400 transition-colors">
              <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-gray-400 group-hover:text-white transition-colors">
                <ShoppingCart className="w-4 h-4 text-cyan-400 opacity-50 group-hover:opacity-100" />
                <span>Cart</span>
              </div>
              <div className="w-1.5 h-1.5 bg-cyan-400 rounded-none shadow-[0_0_8px_#22d3ee] group-hover:scale-150 transition-all" />
            </Link>
          </div>
        </nav>

        <div className="mt-8 pt-8 border-t border-white/10 text-[9px] uppercase tracking-widest text-gray-600 font-mono">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-none animate-pulse" />
            SYS.STATUS: ONLINE
          </div>
          <div>VERSION: 3.0.0</div>
        </div>
      </aside>
    </>
  );
}
