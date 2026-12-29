export interface LandingPageData {
  _id: string;
  tenantId: string;
  productId: string;
  templateId: string;
  slug: string;
  title: string;
  isPublished: boolean;
  primaryColor: string;
  accentColor: string;
  ctaBgColor: string;
  logoUrl?: string;
  contactButtonText: string;
  contactPhone?: string;
  heroTitle: string;
  heroSubtitle?: string;
  heroCtaText: string;
  heroImage?: string;
  benefitsTitle?: string;
  benefitsSubtitle?: string;
  benefitsImage?: string;
  benefitsList: string[];
  benefitsCtaText: string;
  comparisonTitle?: string;
  comparisonSubtitle?: string;
  ourTitle: string;
  ourPoints: string[];
  othersTitle: string;
  othersPoints: string[];
  callBannerTitle?: string;
  callBannerButtonText?: string;
  checkoutTitle: string;
  checkoutButtonText: string;
  insideDhakaShipping: number;
  outsideDhakaShipping: number;
  customPrice?: number;
  countdownEnabled?: boolean;
  countdownEndDate?: string;
  sectionColors?: {
    heroBg?: string;
    heroText?: string;
    benefitsBg?: string;
    benefitsText?: string;
    comparisonBg?: string;
    comparisonText?: string;
    callBannerBg?: string;
    callBannerText?: string;
    checkoutBg?: string;
    checkoutText?: string;
  };
  footerText?: string;
}

export interface LandingProductData {
  _id: string;
  title: string;
  slug?: string;
  price: number;
  discountPrice?: number;
  images?: string[];
  stock?: number;
}

export interface LandingStoreInfo {
  _id?: string;
  name?: string;
  slug?: string;
  logo?: string;
  phone?: string;
  email?: string;
}

export interface PublicLandingPageResponse {
  landingPage: LandingPageData;
  product: LandingProductData;
  storeInfo: LandingStoreInfo;
}

export interface LandingTemplateProps {
  landingPage: LandingPageData;
  product: LandingProductData;
  storeInfo: LandingStoreInfo;
  tenantSlug: string;
}
