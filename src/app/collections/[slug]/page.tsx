import { serializeJsonLd } from '@/lib/utils';
import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Header from '@/components/public/Header';
import Footer from '@/components/public/Footer';
import DiamondDetailClient from '@/components/public/DiamondDetailClient';
import {
  getDiamondBySlug,
  getDiamonds,
  getSiteSettings,
  getHeaderSettings,
  getFooterSettings,
  getWebsiteNavigation,
} from '@/lib/db';

interface DiamondDetailPageProps {
  params: {
    slug: string;
  };
  searchParams?: {
    view?: string;
  };
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }: DiamondDetailPageProps): Promise<Metadata> {
  const diamond = await getDiamondBySlug(params.slug);
  if (!diamond) {
    return {
      title: 'Diamond Not Found | Rajvi Diamonds',
    };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.rajvidiamonds.com';
  const primaryImg =
    diamond.images.find((i) => i.is_primary)?.image_url ||
    diamond.images[0]?.image_url ||
    '/rajvi-diamonds-logo.png';

  return {
    title: diamond.seo_title || `${diamond.name} Fancy Diamond Cut`,
    description:
      diamond.seo_description ||
      diamond.short_description ||
      `Explore the ${diamond.name} fancy cut diamond by Rajvi Diamonds. Precision faceting and calibrated sizes.`,
    alternates: {
      canonical: `${siteUrl}/collections/${diamond.slug}`,
    },
    openGraph: {
      title: `${diamond.name} Fancy Diamond Cut | Rajvi Diamonds`,
      description: diamond.short_description,
      url: `${siteUrl}/collections/${diamond.slug}`,
      type: 'article',
      images: [
        {
          url: primaryImg,
          width: 1200,
          height: 1200,
          alt: diamond.name,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${diamond.name} Fancy Diamond Cut | Rajvi Diamonds`,
      description: diamond.short_description,
      images: [primaryImg],
    },
  };
}

export default async function DiamondDetailPage({ params, searchParams }: DiamondDetailPageProps) {
  const [
    settings,
    diamond,
    allDiamonds,
    headerSettings,
    navLinks,
    footerSettings,
    footerColNav,
    footerNav,
  ] = await Promise.all([
    getSiteSettings(),
    getDiamondBySlug(params.slug),
    getDiamonds(),
    getHeaderSettings(),
    getWebsiteNavigation('header'),
    getFooterSettings(),
    getWebsiteNavigation('footer_collections'),
    getWebsiteNavigation('footer_navigation'),
  ]);

  if (!diamond) {
    notFound();
  }

  const relatedDiamonds = allDiamonds
    .filter((d) => d.id !== diamond.id)
    .slice(0, 4);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.rajvidiamonds.com';
  const productUrl = `${siteUrl}/collections/${diamond.slug}`;

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: diamond.name,
    image: (diamond.images || []).map((i) => i.image_url),
    description: diamond.short_description || diamond.description,
    category: diamond.category?.name || 'Fancy Cut Diamonds',
    material: 'Diamond',
    brand: {
      '@type': 'Brand',
      name: settings.brand_name || 'Rajvi Diamonds',
    },
    url: productUrl,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Collections', item: `${siteUrl}/collections` },
      { '@type': 'ListItem', position: 3, name: diamond.name, item: productUrl },
    ],
  };

  return (
    <div className="min-h-screen bg-rajvi-offWhite text-rajvi-textDark flex flex-col pb-24 md:pb-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />

      <Header
        whatsappNumber={settings.whatsapp_number}
        brandName={settings.brand_name}
        logoUrl={headerSettings.logo_url}
        navLinks={navLinks}
        showCta={headerSettings.show_cta}
        ctaLabel={headerSettings.cta_label}
        ctaHref={headerSettings.cta_href}
        showWhatsApp={headerSettings.show_whatsapp}
        instagramUrl={settings.instagram_url}
        facebookUrl={settings.facebook_url}
      />

      <main className="flex-grow">
        <DiamondDetailClient
          diamond={diamond}
          relatedDiamonds={relatedDiamonds}
          settings={settings}
          siteUrl={siteUrl}
          initialMedia={
            searchParams?.view === '360'
              ? 'spin360'
              : searchParams?.view === 'video'
              ? 'video'
              : 'image'
          }
        />
      </main>

      <Footer
        settings={settings}
        footerSettings={footerSettings}
        collectionLinks={footerColNav}
        navigationLinks={footerNav}
      />
    </div>
  );
}
