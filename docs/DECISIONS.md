# Decisions from Excel Anbieter (11 Oct 2026)

- Go live directly on www.excelanbieter.com (Hostinger), deployed together via hPanel in the browser.
- Sender mailbox: noreply@excelanbieter.com. **All** form/chat enquiries go to sales@excelanbieter.com. Visitors get an English auto-reply.
- Brands for now: Microsoft, Dell Technologies (EMC), HP, Kaspersky. Product lines and prices are placeholders, edited after launch (src/data/site.ts).
- Partner tiers: not stated until confirmed with each vendor; neutral partner labels are shown (site.ts → partnerStatus, `tier` field ready).
- Microsoft: "Microsoft Cloud Solution Provider (CSP) partner". CSP licences bought direct (note: the old site said "Tier-2", which is the indirect model — confirm and update partnerLine if needed).
- Pricing: from Microsoft Partner Center (no CSV upload), shown in USD, with a GST/withholding note (no tax calculation).
- AI assistant: free tier (Groq) + built-in FAQ fallback; no discount promises or custom prices; WhatsApp +92 332 3923062 for people.
- Renewal/cancellation policy: modelled on how CSP partners present Microsoft NCE rules (7-day window, 20% monthly premium, auto-renew, reductions at renewal).
- Content: founded 2014 everywhere; no invented client/project numbers; leadership section removed; testimonials only from real, approved client feedback.
- Logo: current EA logo, redrawn as a crisp SVG. Colours: red, black, white (logo palette). English only.
- Company profile: rebuilt as /company-profile/ with a downloadable PDF (tools/make-profile-pdf.mjs).
