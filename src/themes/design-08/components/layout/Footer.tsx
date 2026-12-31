import { getStoreLogoUrl } from '@/utils/imageOptimizer';
import React from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin } from 'lucide-react';
import { cleanMetaDescription } from '@/utils/cleanText';
import PoweredByBadge from '@/components/PoweredByBadge';

const Facebook = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const Instagram = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const Youtube = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19.1C5.12 19.56 12 19.56 12 19.56s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.33 29 29 0 0 0-.46-5.33z" />
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
  </svg>
);

const Tiktok = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5v3a8 8 0 0 1-8-8H7v12a2 2 0 1 1-2-2 2 2 0 0 1 2 .5v-3.2a5 5 0 1 0 5 8.7V12z" />
  </svg>
);

export default function Footer08({
  storeInfo,
  theme,
  categories = [],
}: {
  storeInfo?: any;
  theme?: any;
  categories?: any[];
}) {
  const language = theme?.language || 'bn';
  const isBn = language === 'bn';
  const year = new Date().getFullYear();
  const footer = theme?.footer || {};
  const socialLinks = footer.socialLinks || {};
  const contactInfo = footer.contactInfo || {};
  const storeName = storeInfo?.name || 'Online Store';
  const copyrightText = `© ${year} ${storeName}. All rights reserved.`;
  const accentColor = theme?.primaryColor || '#ea580c';
  const topCategories = Array.isArray(categories) ? categories.slice(0, 6) : [];

  return (
    <footer className="bg-white border-t border-slate-200 text-slate-700 mt-auto">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 pt-10 sm:pt-12 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-8">
          {/* Brand & Contact Col */}
          <div className="md:col-span-5 lg:col-span-4 pr-0 lg:pr-6">
            <Link href="/" prefetch={false} className="inline-flex items-center gap-2.5 mb-3">
              {storeInfo?.logo ? (
                <div className="w-9 h-9 rounded-full overflow-hidden border border-slate-200 bg-white shrink-0">
                  <img
                    src={getStoreLogoUrl(storeInfo.logo)}
                    alt={storeName}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div
                  className="w-9 h-9 rounded-full text-white flex items-center justify-center font-bold text-[17px] shrink-0"
                  style={{ backgroundColor: accentColor }}
                >
                  {storeName.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="font-heading font-bold text-[16px] sm:text-[18px] md:text-[20px] lg:text-[22px] text-slate-900 tracking-tight">
                {storeName}
              </span>
            </Link>

            <p className="text-[12px] sm:text-[13px] md:text-[14px] lg:text-[15px] text-slate-500 leading-relaxed mb-4 max-w-sm">
              {cleanMetaDescription(
                footer.aboutText ||
                  storeInfo?.description ||
                  (isBn
                    ? 'আপনার বিশ্বস্ত অনলাইন শপ। খাঁটি ও মানসম্মত পণ্য সরাসরি পৌঁছে দেওয়া হয় আপনার দোরগোড়ায়।'
                    : 'Your trusted online store dedicated to providing quality, authentic products straight to your doorstep.')
              )}
            </p>

            <div className="space-y-2 text-[12px] sm:text-[13px] md:text-[14px] lg:text-[15px] text-slate-600 mb-4">
              {(contactInfo.address || storeInfo?.contactAddress || storeInfo?.address) && (
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <span>{contactInfo.address || storeInfo?.contactAddress || storeInfo?.address}</span>
                </div>
              )}
              {(contactInfo.phone || storeInfo?.contactPhone) && (
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                  <a href={`tel:${contactInfo.phone || storeInfo?.contactPhone}`} className="hover:text-orange-600 transition-colors">
                    {contactInfo.phone || storeInfo?.contactPhone}
                  </a>
                </div>
              )}
              {(contactInfo.email || storeInfo?.contactEmail || storeInfo?.email) && (
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <a href={`mailto:${contactInfo.email || storeInfo?.contactEmail || storeInfo?.email}`} className="truncate hover:text-orange-600 transition-colors">
                    {contactInfo.email || storeInfo?.contactEmail || storeInfo?.email}
                  </a>
                </div>
              )}
            </div>

            {/* Social Icons */}
            <div className="flex items-center gap-2">
              {socialLinks.facebook && (
                <a
                  href={socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-orange-600 hover:text-white text-slate-600 flex items-center justify-center transition-colors"
                >
                  <Facebook />
                </a>
              )}
              {socialLinks.instagram && (
                <a
                  href={socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-orange-600 hover:text-white text-slate-600 flex items-center justify-center transition-colors"
                >
                  <Instagram />
                </a>
              )}
              {socialLinks.youtube && (
                <a
                  href={socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-orange-600 hover:text-white text-slate-600 flex items-center justify-center transition-colors"
                >
                  <Youtube />
                </a>
              )}
              {socialLinks.tiktok && (
                <a
                  href={socialLinks.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-orange-600 hover:text-white text-slate-600 flex items-center justify-center transition-colors"
                >
                  <Tiktok />
                </a>
              )}
            </div>
          </div>

          {/* 3 Link Columns (Information, Shop By, Support & Policy) */}
          <div className="md:col-span-7 lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-8">
            <div>
              <h4 className="text-[11px] sm:text-[12px] md:text-[13px] lg:text-[14px] font-bold uppercase tracking-wider text-slate-900 mb-2.5 sm:mb-3">
                {isBn ? 'তথ্য' : 'Information'}
              </h4>
              <ul className="space-y-1.5 sm:space-y-2 text-[12px] sm:text-[13px] md:text-[14px] lg:text-[15px] text-slate-600">
                <li>
                  <Link href="/policies/about-us" prefetch={false} className="hover:text-orange-600 transition-colors block py-0.5">
                    {isBn ? 'আমাদের সম্পর্কে' : 'About Us'}
                  </Link>
                </li>
                <li>
                  <Link href="/products" prefetch={false} className="hover:text-orange-600 transition-colors block py-0.5">
                    {isBn ? 'সব পণ্য' : 'All Products'}
                  </Link>
                </li>
                <li>
                  <Link href="/categories" prefetch={false} className="hover:text-orange-600 transition-colors block py-0.5">
                    {isBn ? 'সকল ক্যাটাগরি' : 'Categories'}
                  </Link>
                </li>
                <li>
                  <Link href="/policies/terms-and-conditions" prefetch={false} className="hover:text-orange-600 transition-colors block py-0.5">
                    {isBn ? 'শর্তাবলী' : 'Terms & Conditions'}
                  </Link>
                </li>
                <li>
                  <Link href="/policies/privacy-policy" prefetch={false} className="hover:text-orange-600 transition-colors block py-0.5">
                    {isBn ? 'প্রাইভেসি পলিসি' : 'Privacy Policy'}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[11px] sm:text-[12px] md:text-[13px] lg:text-[14px] font-bold uppercase tracking-wider text-slate-900 mb-2.5 sm:mb-3">
                {isBn ? 'ক্যাটাগরি' : 'Shop By'}
              </h4>
              <ul className="space-y-1.5 sm:space-y-2 text-[12px] sm:text-[13px] md:text-[14px] lg:text-[15px] text-slate-600">
                {topCategories.length > 0 ? (
                  topCategories.map((c: any) => (
                    <li key={c._id || c.slug}>
                      <Link
                        href={`/category/${encodeURIComponent(c.slug || c._id)}`}
                        prefetch={false}
                        className="hover:text-orange-600 transition-colors block py-0.5 truncate"
                      >
                        {c.name}
                      </Link>
                    </li>
                  ))
                ) : (
                  <li>
                    <Link href="/products" prefetch={false} className="hover:text-orange-600 transition-colors block py-0.5">
                      {isBn ? 'জনপ্রিয় পণ্য' : 'Popular Items'}
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h4 className="text-[11px] sm:text-[12px] md:text-[13px] lg:text-[14px] font-bold uppercase tracking-wider text-slate-900 mb-2.5 sm:mb-3">
                {isBn ? 'সহায়তা ও পলিসি' : 'Support & Policy'}
              </h4>
              <ul className="space-y-1.5 sm:space-y-2 text-[12px] sm:text-[13px] md:text-[14px] lg:text-[15px] text-slate-600">
                <li>
                  <Link href="/track-order" prefetch={false} className="hover:text-orange-600 transition-colors block py-0.5">
                    {isBn ? 'অর্ডার ট্র্যাক করুন' : 'Track Order'}
                  </Link>
                </li>
                <li>
                  <Link href="/cart" prefetch={false} className="hover:text-orange-600 transition-colors block py-0.5">
                    {isBn ? 'শপিং কার্ট' : 'Shopping Cart'}
                  </Link>
                </li>
                <li>
                  <Link href="/checkout" prefetch={false} className="hover:text-orange-600 transition-colors block py-0.5">
                    {isBn ? 'চেকআউট' : 'Checkout'}
                  </Link>
                </li>
                <li>
                  <Link href="/policies/return-policy" prefetch={false} className="hover:text-orange-600 transition-colors block py-0.5">
                    {isBn ? 'রিটার্ন ও রিফান্ড পলিসি' : 'Return & Refund Policy'}
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="pt-5 pb-16 sm:pb-2 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] sm:text-[12px] lg:text-[13px] text-slate-500 text-center sm:text-left">
          <p>{copyrightText}</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] sm:text-[11px] lg:text-[12px] font-semibold text-slate-600">
              Cash on Delivery
            </span>
            <PoweredByBadge />
          </div>
        </div>
      </div>
    </footer>
  );
}
