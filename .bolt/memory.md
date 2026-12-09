# Project memory

## Product intent & audience

- Coimbatore Chess Centre — a chess coaching academy in Tatabad, Coimbatore, India offering online and offline classes.
- Audience: chess students of various skill levels (beginner to advanced), all ages.
- Four coaching programs: Online Group of 8, Offline Group Classes, Online Group of 4, 1-on-1 Private Lessons.
- Trial booking via a 3-step form on the site; inquiries and bookings routed through WhatsApp (+91 9360287128).

## Brand personality & voice

- Professional, credible, and welcoming chess academy tone.
- Emphasis on flexible formats and personalized coaching rather than transactional pricing.
- Communication channels: WhatsApp for booking/inquiries, an embedded n8n chatbot for live chat.

## Visual design & UX direction

- Stack: Vite + React (JSX), Tailwind CSS, Lucide React icons; `@/` path alias maps to `src/`.
- Sections include: 3D hero, class-format/pricing cards, coach cards, gallery, 3-step trial booking form, chatbot widget, top bar.
- Top bar contains a timezone selector (retained); currency switcher was removed.
- Coaching cards: feature lists with batch size, frequency, platform/location, languages; each has a WhatsApp booking button.
- Subtle labels with Lucide sparkle icon used in place of removed price figures.
- Warm cream and amber color theme site-wide; amber is the accent for interactive elements.
- **Gallery (hero-style carousel):**
  - Featured photo (object-fit: contain, no cropping) on a soft neutral background so empty bars aren't jarring. Responsive frame: desktop ~50% page width (max ~640–720px, max-height 50vh), centered; tablet (768px) max-width 80%; mobile (390px) full width with max-height 40vh.
  - Prev/next arrows: gold/amber, vertically centered on the photo, positioned just outside the photo edges on desktop, overlaid inside the edges on mobile.
  - Category tag, caption, "n / total" counter, and dot indicators sit directly under the photo; caption and dots must be visible without scrolling on a laptop screen.
  - Floating phone and "Ask AI" buttons must never overlap the arrows.
  - Looping; fade/slide transitions; horizontally scrollable thumbnail row (lazy-loaded, active highlighted in amber); dot indicators; swipe on mobile, arrow-key support; optional 5s autoplay pausing on hover/touch; click-to-lightbox with swipe safeguard; alt text on all images.
  - Gallery photos, captions, category tags, and dates are existing content — never modify them.
- Aesthetic goal: beautiful, production-worthy, not cookie-cutter (per `.bolt/prompt`).

## Decisions, constraints & rationale

- All prices removed site-wide; replaced with "Fee Details on Request" labels — fees quoted privately via WhatsApp. WhatsApp pre-filled booking messages name the batch but never include prices.
- Currency switcher removed from TopBar (no prices to toggle).
- n8n chatbot webhook URL is fixed and must never be altered: `https://xesexi1002.app.n8n.cloud/webhook/cb70c9f5-8d7d-4c07-a71b-dd8179de1019/chat`.
- A hidden Admin button exists on the site — must be preserved in any edit.
- **Gallery ordering:** every entry in `src/data/gallery.ts` now has a `date` field (YYYY-MM-DD); slider and all filters ("All", "Tournament", "Trophy") sort descending by date — newest first; slider opens on the newest photo. User-provided placeholder dates (2026-09-27 → 2026-12-09) will be corrected later by the user.
- Scope discipline: user requests section-scoped changes; other sections, text, colors, and fonts must stay untouched (explicitly reaffirmed for gallery work).
- Deploy path: sync Bolt → GitHub → Vercel auto-deploy; user syncs via Bolt UI (no direct git from Bolt).
- Offline classes in Tatabad, Coimbatore; online classes via Zoom & Lichess.

## Open questions & assumptions

- Prices may be reintroduced later; currency switcher may need restoration.
- Exact languages per program assumed from existing card data; verify if programs change.
- Assumes the n8n chatbot does not independently surface prices.
- GitHub repo and Vercel project details not yet confirmed in memory.
- Gallery autoplay state (kept on/off) and exact easing preferences not user-confirmed beyond spec.
- Gallery dates are user-supplied placeholders ("I'll correct them later if needed"); confirm which of the two 2026-12-09 photos (mithran, harshi) actually exist in the data.
- Latest gallery resizing implemented without visual verification on real devices (1440/768/390px); user should confirm arrow placement, caption visibility on laptop, and no overlap with floating buttons.