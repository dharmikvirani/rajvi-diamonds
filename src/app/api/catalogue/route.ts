import { NextResponse } from 'next/server';
import { getCategories, getDiamonds, getHeaderSettings, getSiteSettings } from '@/lib/db';
import { isSupabaseConfigured } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

const specificationLabels = {
  cut_grade: 'Cut grade',
  symmetry: 'Symmetry',
  polish: 'Polish',
  fluorescence: 'Fluorescence',
  table_percentage: 'Table',
  depth_percentage: 'Depth',
  facet_count: 'Facets',
  culet: 'Culet',
  girdle: 'Girdle',
  crafting_origin: 'Origin',
} as const;

export async function GET() {
  try {
    const requireDatabase = isSupabaseConfigured() || process.env.VERCEL_ENV === 'production';
    const [categories, diamonds, header, settings] = await Promise.all([
      getCategories({ requireDatabase }),
      getDiamonds(undefined, { requireDatabase }),
      getHeaderSettings(),
      getSiteSettings(),
    ]);

    return NextResponse.json(
      {
        categories: categories.map(({ id, name, slug, description, image_url }) => ({
          id, name, slug, description, imageUrl: image_url,
        })),
        diamonds: diamonds.map((diamond) => {
          const specifications = new Map<string, string>();
          for (const [key, label] of Object.entries(specificationLabels)) {
            const value = diamond.specifications[key];
            if (typeof value === 'number' || (typeof value === 'string' && value.trim())) {
              specifications.set(label, String(value));
            }
          }
          for (const [label, value] of Object.entries(diamond.specifications.custom_attributes ?? {})) {
            if (typeof value === 'string' && value.trim() && !specifications.has(label)) {
              specifications.set(label, value);
            }
          }

          return {
            id: diamond.id,
            slug: diamond.slug,
            categoryId: diamond.category_id,
            name: diamond.name,
            shape: diamond.shape,
            description: diamond.short_description,
            details: diamond.description,
            availability: diamond.availability_status,
            featured: diamond.is_featured,
            colours: diamond.available_colors,
            clarities: diamond.available_clarities,
            sizes: diamond.sizes.filter((size) => size.is_available).map((size) => Number(size.size_mm)),
            specifications: Object.fromEntries(specifications),
            images: diamond.images.map(({ image_url, alt_text }) => ({ url: image_url, alt: alt_text })),
            videos: diamond.video_urls?.map(({ url, title }) => ({ url, title })) ?? [],
          };
        }),
        brand: {
          logoUrl: header.logo_url,
          whatsapp: settings.whatsapp_number,
          email: settings.contact_email,
        },
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    console.error('Catalogue API failed:', error);
    return NextResponse.json(
      { error: 'Catalogue unavailable.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
