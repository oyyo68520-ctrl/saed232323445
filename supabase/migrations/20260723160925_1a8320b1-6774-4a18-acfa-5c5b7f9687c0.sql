DROP POLICY IF EXISTS "Anyone can insert visits" ON public.page_visits;
CREATE POLICY "Anyone can insert visits" ON public.page_visits
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    page IS NOT NULL
    AND length(page) BETWEEN 1 AND 200
    AND page ~ '^/[A-Za-z0-9/_\-\?\=\&\.]*$'
  );