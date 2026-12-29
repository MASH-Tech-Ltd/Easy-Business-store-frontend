import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getRequestContext, getStoreName } from '@/utils/seo';
import { getPublicLandingPage } from '@/core/api/landingPage';
import { getLandingTemplate } from '@/landing-templates/registry';

interface LandingPageRouteProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: LandingPageRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const { tenantSlug } = await getRequestContext();
  const data = await getPublicLandingPage(tenantSlug, slug);

  if (!data) {
    return {
      title: 'Landing Page Not Found',
      robots: { index: false, follow: false },
    };
  }

  const { landingPage, storeInfo } = data;
  const storeName =
    storeInfo?.name?.trim() || getStoreName(storeInfo, storeInfo?.slug || tenantSlug);
  const title = `${landingPage.heroTitle || landingPage.title} | ${storeName}`;
  const storeLogo = landingPage.logoUrl || storeInfo?.logo;

  return {
    title: { absolute: title },
    robots: {
      index: false,
      follow: false,
      nocache: true,
      googleBot: {
        index: false,
        follow: false,
      },
    },
    ...(storeLogo
      ? {
          icons: {
            icon: storeLogo,
            shortcut: storeLogo,
            apple: storeLogo,
          },
        }
      : {}),
  };
}

export default async function StandaloneLandingPage({
  params,
}: LandingPageRouteProps) {
  const { slug } = await params;
  const { tenantSlug } = await getRequestContext();

  const data = await getPublicLandingPage(tenantSlug, slug);
  if (!data) {
    notFound();
  }

  const TemplateComponent = getLandingTemplate(data.landingPage.templateId);

  return (
    <TemplateComponent
      landingPage={data.landingPage}
      product={data.product}
      storeInfo={data.storeInfo}
      tenantSlug={tenantSlug}
    />
  );
}
