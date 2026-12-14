ALTER TABLE public.service_catalog_items
  ADD COLUMN price_max_kes integer;

ALTER TABLE public.service_catalog_items
  ADD CONSTRAINT service_catalog_price_range_valid
  CHECK (price_max_kes IS NULL OR price_max_kes >= price_kes);

CREATE UNIQUE INDEX service_catalog_items_catalog_type_name_idx
  ON public.service_catalog_items (catalog_type, name);

INSERT INTO public.service_catalog_items
  (catalog_type, name, description, price_kes, price_max_kes, billing_label, vat_rate, discount_type, discount_value, is_public, is_active, sort_order)
VALUES
  ('website_design', 'Landing page website', 'Indicative Kenya market planning range for a focused, mobile-first landing page with an enquiry path. Final scope and quote are agreed before work begins.', 25000, 60000, 'per project', 16, NULL, 0, true, true, 10),
  ('website_design', 'Business website', 'Indicative planning range for a small-to-mid sized business website with a tailored design, core pages, enquiry forms, and basic search setup. Final scope and quote are agreed before work begins.', 45000, 150000, 'per project', 16, NULL, 0, true, true, 20),
  ('website_design', 'E-commerce website', 'Indicative planning range for an online shop with product management and checkout; M-Pesa, inventory, and integration requirements affect the final scope.', 80000, 300000, 'per project', 16, NULL, 0, true, true, 30),
  ('service', 'Custom software and web applications', 'Indicative planning range from a focused MVP through a multi-workflow business system. User roles, integrations, data migration, security, and reporting determine the final scope.', 300000, 3000000, 'per project', 16, NULL, 0, true, true, 10),
  ('service', 'Cloud migration and architecture', 'Indicative planning range for cloud readiness, architecture, infrastructure setup, or migration. Workload count, compliance, cutover, and third-party cloud charges affect final costs.', 150000, 1800000, 'per project', 16, NULL, 0, true, true, 20),
  ('service', 'Managed cloud operations', 'Indicative monthly planning range for monitoring, patching, backups, cost reviews, and agreed support coverage. Cloud consumption and licensing are separate unless stated in a quote.', 40000, 180000, 'per month', 16, NULL, 0, true, true, 30),
  ('service', 'Data engineering and dashboards', 'Indicative planning range for reporting, data pipelines, or business dashboards. Number of sources, data quality, refresh needs, and access controls determine the final scope.', 60000, 380000, 'per project', 16, NULL, 0, true, true, 40),
  ('service', 'M-Pesa and payment integrations', 'Indicative planning range from a focused STK Push flow to a broader payment and reconciliation integration. Safaricom approvals, callbacks, existing systems, and transaction reporting affect the quote.', 25000, 450000, 'per project', 16, NULL, 0, true, true, 50),
  ('service', 'Cybersecurity and compliance assessment', 'Indicative planning range for a scoped security review through a broader vulnerability or compliance assessment. Systems, user roles, test depth, and reporting requirements determine the scope.', 40000, 300000, 'per engagement', 16, NULL, 0, true, true, 60),
  ('service', 'Managed IT support', 'Indicative planning range for support plans priced by managed user. Coverage hours, response targets, device count, backups, and security tools determine the agreed plan.', 4500, 12000, 'per user / month', 16, NULL, 0, true, true, 70)
ON CONFLICT (catalog_type, name) DO NOTHING;