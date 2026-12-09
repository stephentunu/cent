CREATE TABLE public.service_catalog_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  catalog_type text NOT NULL CHECK (catalog_type IN ('service', 'website_design')),
  name text NOT NULL,
  description text NOT NULL,
  price_kes integer NOT NULL CHECK (price_kes >= 0),
  billing_label text NOT NULL DEFAULT 'per project',
  vat_rate numeric(5,2) NOT NULL CHECK (vat_rate >= 0 AND vat_rate <= 100),
  discount_type text CHECK (discount_type IS NULL OR discount_type IN ('percentage', 'fixed')),
  discount_value numeric(12,2) NOT NULL DEFAULT 0 CHECK (discount_value >= 0),
  is_public boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT service_catalog_discount_percentage_max CHECK (discount_type <> 'percentage' OR discount_value <= 100),
  CONSTRAINT service_catalog_discount_fixed_max CHECK (discount_type <> 'fixed' OR discount_value <= price_kes)
);

GRANT SELECT ON public.service_catalog_items TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.service_catalog_items TO authenticated;
GRANT ALL ON public.service_catalog_items TO service_role;

ALTER TABLE public.service_catalog_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public reads published service catalogue" ON public.service_catalog_items
  FOR SELECT TO anon
  USING (is_public AND is_active);

CREATE POLICY "users read public catalogue and admins read all" ON public.service_catalog_items
  FOR SELECT TO authenticated
  USING ((is_public AND is_active) OR (select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "admins add service catalogue entries" ON public.service_catalog_items
  FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "admins edit service catalogue entries" ON public.service_catalog_items
  FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "admins remove service catalogue entries" ON public.service_catalog_items
  FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE INDEX service_catalog_items_order_idx
  ON public.service_catalog_items (catalog_type, is_active, is_public, sort_order, name);

CREATE TRIGGER service_catalog_items_touch_updated_at
  BEFORE UPDATE ON public.service_catalog_items
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();