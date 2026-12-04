ALTER TABLE public.inquiries ADD COLUMN IF NOT EXISTS diamond_name text;
ALTER TABLE public.diamonds ADD COLUMN IF NOT EXISTS available_colors text[] DEFAULT '{}';
ALTER TABLE public.diamonds ADD COLUMN IF NOT EXISTS available_clarities text[] DEFAULT '{}';
ALTER TABLE public.diamonds ADD COLUMN IF NOT EXISTS availability_status text NOT NULL DEFAULT 'Available';
ALTER TABLE public.diamonds ADD COLUMN IF NOT EXISTS video_url text;
ALTER TABLE public.diamond_images ADD COLUMN IF NOT EXISTS view_tag text NOT NULL DEFAULT 'general';

CREATE OR REPLACE FUNCTION public.save_diamond_with_details(
    p_id uuid,
    p_diamond jsonb,
    p_images jsonb,
    p_sizes jsonb
) RETURNS jsonb
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
    original public.diamonds;
    edited public.diamonds;
    removed_image_ids jsonb := '[]';
BEGIN
    IF p_id IS NOT NULL THEN
        SELECT * INTO STRICT original FROM public.diamonds WHERE id = p_id FOR UPDATE;
    END IF;

    edited := jsonb_populate_record(original, p_diamond);
    edited.specifications := coalesce(original.specifications, '{}') || coalesce(p_diamond->'specifications', '{}');

    IF p_id IS NULL THEN
        INSERT INTO public.diamonds (
            category_id, name, product_name, slug, short_description, description, shape,
            diamond_shape, color, clarity, purity, specifications, is_featured, is_active,
            seo_title, seo_description, display_order, available_colors, available_clarities,
            availability_status, video_url, images
        ) VALUES (
            edited.category_id, edited.name, edited.name, edited.slug, edited.short_description,
            edited.description, edited.shape, edited.shape, edited.color, edited.clarity,
            edited.clarity, edited.specifications, edited.is_featured, edited.is_active,
            edited.seo_title, edited.seo_description, edited.display_order, edited.available_colors,
            edited.available_clarities, edited.availability_status, edited.video_url, coalesce(p_images, '[]')
        ) RETURNING * INTO edited;
    ELSE
        UPDATE public.diamonds SET
            category_id = edited.category_id,
            name = edited.name,
            product_name = edited.name,
            slug = edited.slug,
            short_description = edited.short_description,
            description = edited.description,
            shape = edited.shape,
            diamond_shape = edited.shape,
            color = edited.color,
            clarity = edited.clarity,
            purity = edited.clarity,
            specifications = edited.specifications,
            is_featured = edited.is_featured,
            is_active = edited.is_active,
            seo_title = edited.seo_title,
            seo_description = edited.seo_description,
            display_order = edited.display_order,
            available_colors = edited.available_colors,
            available_clarities = edited.available_clarities,
            availability_status = edited.availability_status,
            video_url = edited.video_url,
            images = coalesce(p_images, edited.images),
            updated_at = now()
        WHERE id = p_id
        RETURNING * INTO edited;
    END IF;

    IF p_images IS NOT NULL THEN
        SELECT coalesce(jsonb_agg(DISTINCT old.cloudinary_public_id), '[]')
        INTO removed_image_ids
        FROM public.diamond_images AS old
        WHERE old.diamond_id = edited.id
            AND old.cloudinary_public_id IS NOT NULL
            AND NOT EXISTS (
                SELECT 1 FROM jsonb_populate_recordset(NULL::public.diamond_images, p_images) AS incoming
                WHERE incoming.cloudinary_public_id = old.cloudinary_public_id
            );

        DELETE FROM public.diamond_images WHERE diamond_id = edited.id;
        INSERT INTO public.diamond_images (
            diamond_id, image_url, cloudinary_public_id, alt_text, is_primary, display_order, view_tag
        )
        SELECT edited.id, image_url, cloudinary_public_id, alt_text, is_primary, display_order, view_tag
        FROM jsonb_populate_recordset(NULL::public.diamond_images, p_images);
    END IF;

    IF p_sizes IS NOT NULL THEN
        INSERT INTO public.diamond_sizes (diamond_id, size_mm, is_available, display_order)
        SELECT edited.id, size_mm, is_available, display_order
        FROM jsonb_populate_recordset(NULL::public.diamond_sizes, p_sizes)
        ON CONFLICT (diamond_id, size_mm) DO UPDATE SET
            is_available = excluded.is_available,
            display_order = excluded.display_order,
            updated_at = now();

        DELETE FROM public.diamond_sizes AS saved
        WHERE saved.diamond_id = edited.id
            AND NOT EXISTS (
                SELECT 1 FROM jsonb_populate_recordset(NULL::public.diamond_sizes, p_sizes) AS incoming
                WHERE incoming.size_mm = saved.size_mm
            );
    END IF;

    RETURN jsonb_build_object(
        'diamond', to_jsonb(edited) || jsonb_build_object(
            'category', (SELECT to_jsonb(c) FROM public.categories AS c WHERE c.id = edited.category_id),
            'diamond_images', (
                SELECT coalesce(jsonb_agg(i ORDER BY i.display_order), '[]')
                FROM public.diamond_images AS i WHERE i.diamond_id = edited.id
            ),
            'sizes', (
                SELECT coalesce(jsonb_agg(s ORDER BY s.size_mm), '[]')
                FROM public.diamond_sizes AS s WHERE s.diamond_id = edited.id
            )
        ),
        'removed_image_ids', removed_image_ids
    );
END;
$$;

REVOKE ALL ON FUNCTION public.save_diamond_with_details(uuid, jsonb, jsonb, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.save_diamond_with_details(uuid, jsonb, jsonb, jsonb) TO service_role;
