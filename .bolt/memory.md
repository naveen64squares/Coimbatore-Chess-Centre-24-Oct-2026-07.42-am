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
- Aesthetic goal: beautiful, production-worthy, not cookie-cutter (per `.bolt/prompt`).

## Decisions, constraints & rationale

- All numeric prices and currency amounts (INR and USD) removed site-wide; replaced with "Fee Details on Request" labels — business decision to quote fees privately via WhatsApp.
- Currency switcher (INR/USD) removed from TopBar because it no longer has prices to toggle.
- WhatsApp pre-filled booking messages must name the selected batch but must never include price numbers.
- n8n chatbot webhook URL is fixed and must never be altered: `https://xesexi1002.app.n8n.cloud/webhook/cb70c9f5-8d7d-4c07-a71b-dd8179de1019/chat`.
- Deploy path: sync Bolt → GitHub → Vercel auto-deploy. Git commands cannot be run directly from Bolt; user syncs via Bolt UI.
- Offline classes located in Tatabad, Coimbatore; online classes via Zoom & Lichess.

## Open questions & assumptions

- Whether prices will be reintroduced later (currently fully hidden by design); if so, currency switcher may need restoration.
- Exact set of languages offered per program assumed from existing card data; verify if programs change.
- Assumes the n8n chatbot does not independently surface prices; only the site code was audited.
- GitHub repo and Vercel project details not yet confirmed in memory.