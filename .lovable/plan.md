# Centerbolt commercial workspace and founder profiles

## Goal
Connect client details, the service catalogue, and branded quotation → invoice → receipt documents; add accurate website-design and founder information.

## Changes
- Add a guided admin workflow with school and general-organisation profile templates; each profile fills the quotation, the quotation carries its approved details into an invoice, and the invoice supplies the receipt.
- Add an admin-managed service catalogue with descriptions, KES prices, VAT, discounts, and a public-visibility switch; use approved public entries for the website-design pricing section.
- Replace unverified public service prices with approved catalogue values, and add the website-design details to the public Services page.
- Add a founder section to About using the company-approved names, roles, biographies, and photos supplied by the user.
- Generate branded PDFs for quotations, invoices, and receipts; keep client profiles and document financial details in the browser rather than persisting them.
- Add focused tests for document inheritance, totals, and receipt balances; verify the admin workflow and public display.

## Technical details
- Use existing shadcn controls, Centerbolt branding, KES formatting, and shared commercial calculations.
- Store only the company service catalogue in Lovable Cloud with explicit admin write access and public reads limited to entries marked for publication.
- Validate profile, catalogue, and document inputs with Zod. Do not invent prices, VAT/discount policy, founder biographies, or photos while the requested details are pending.