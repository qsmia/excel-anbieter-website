# Open content items (editable after launch)

All in `src/data/site.ts` unless noted. Edit → `npm run build` → upload.

| Item | Current | To do |
|------|---------|-------|
| Office address & map | Karachi, Pakistan | Add street address + Google Maps link (`company.address`, `company.mapUrl`) |
| Microsoft wording | "Microsoft Cloud Solution Provider (CSP) partner" | Old site said "Tier-2" (indirect); answer said "Direct". Confirm, and add Partner ID if wanted (`company.partnerLine`) |
| Partner tiers | Neutral labels | Fill `partnerStatus[...].tier` once confirmed with Dell, HP, Kaspersky |
| Service starting prices | Placeholders ($12.50 / $10 / $5 per user) | Update the solution prices and Website → Pages → Chat assistant knowledge in the portal |
| Support plans | Placeholders ($99 / $199 / $399) | Update `supportPlans` and the chat assistant knowledge (portal) |
| Product lines per brand | Full placeholder catalogue | Trim/extend `brands[].lines` |
| Team certifications | 4 Microsoft certifications listed (`src/pages/about.astro`) | Confirm |
| Testimonials | Section ready, hidden while empty | Add real, approved quotes to `testimonials` |
| Privacy policy & terms | Drafts (`privacy.astro`, `terms.astro`) | Review |
| Company profile PDF | Generated from `/company-profile/` | After edits: `npm run dev` + `node tools/make-profile-pdf.mjs` |
