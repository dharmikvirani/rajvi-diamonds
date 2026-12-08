CREATE TABLE IF NOT EXISTS public.request_rate_limits (
    request_key text PRIMARY KEY,
    window_start timestamptz NOT NULL,
    hit_count integer NOT NULL
);
ALTER TABLE public.request_rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.request_rate_limits FROM PUBLIC, anon, authenticated;
CREATE INDEX IF NOT EXISTS request_rate_limits_start_idx
ON public.request_rate_limits(window_start);

CREATE OR REPLACE FUNCTION public.consume_request_limit(p_key text, p_limit integer)
RETURNS boolean
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
    current_window timestamptz := pg_catalog.date_trunc('minute', pg_catalog.now());
    accepted integer;
BEGIN
    -- Occasionally remove expired buckets. The indexed scan is bounded by age.
    IF pg_catalog.random() < 0.01 THEN
        DELETE FROM public.request_rate_limits
        WHERE window_start < current_window - interval '1 hour';
    END IF;

    INSERT INTO public.request_rate_limits AS limits (request_key, window_start, hit_count)
    VALUES (p_key, current_window, 1)
    ON CONFLICT (request_key) DO UPDATE
    SET window_start = EXCLUDED.window_start,
        hit_count = CASE
            WHEN limits.window_start < EXCLUDED.window_start THEN 1
            ELSE limits.hit_count + 1
        END
    WHERE limits.window_start < EXCLUDED.window_start
        OR (limits.window_start = EXCLUDED.window_start AND limits.hit_count < p_limit)
    RETURNING hit_count INTO accepted;

    RETURN accepted IS NOT NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.consume_request_limit(text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_request_limit(text, integer) TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.request_rate_limits TO service_role;
