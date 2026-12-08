-- The application writes validated inquiries through the service role.
DROP POLICY IF EXISTS "Public can insert inquiries" ON public.inquiries;
REVOKE INSERT ON public.inquiries FROM PUBLIC, anon, authenticated;

-- The website reads this row server-side and serializes only published sections.
DROP POLICY IF EXISTS "Public site settings are viewable by everyone" ON public.site_settings;
CREATE POLICY "Public can read website settings"
ON public.site_settings FOR SELECT TO anon, authenticated
USING (setting_key <> 'cms_sections');

-- Legacy CMS rows can contain a draft alongside published fields.
DO $$
BEGIN
    IF to_regclass('public.cms_sections') IS NOT NULL THEN
        DROP POLICY IF EXISTS "Public read published sections" ON public.cms_sections;
    END IF;
END;
$$;

-- Membership is visible only to the member and only after MFA. This also
-- removes the self-referencing policy used by other admin table policies.
DROP POLICY IF EXISTS "Admins can view admin_users list" ON public.admin_users;
CREATE POLICY "Admins can view their own verified membership"
ON public.admin_users FOR SELECT TO authenticated
USING (auth_user_id = (SELECT auth.uid()) AND (SELECT auth.jwt() ->> 'aal') = 'aal2');
