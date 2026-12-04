# Decisions log

Append new entries at the bottom: date, decision, reason. Claude reads this file, so a
decision written here won't be "forgotten" in a teammate's session.

## Confirmed 3 Dec 2026 (from requirements)
- Submission and defense: Thursday 24 Dec 2026. Feature freeze: 18 Dec 2026.
- Interface language: English.
- Allowed universities: UNSA, IUS, SSST, IBU.
- Styling: Bootstrap 5.
- No automated tests required; a teammate clicks through every feature before merge.
- External APIs: Google Maps JS API + Snazzy Maps style (free Maps Demo Key, no billing),
  Google Calendar event links, Calendarific holidays if time allows.
- Appointment times 07:00–22:00; each post sets its own session length.
- Dorm and scholarship applications are external links, not forms.
- Verification and reset emails go through Nodemailer from a team Gmail; links point to localhost.
- Ratings belong to the instructor; same average on all their posts.
- Students must log in to see any content. Prices are whole KM.

## Open questions
- [ ] Does the professor accept Google Calendar event links as a "calendar API", or expect a
      full API call? If the latter, the holiday API (INS-15) becomes a Must.
- [ ] Who creates the team Gmail account and its app password (needs 2-Step Verification)?
- [ ] Check the Maps Demo Key daily limit in Google Cloud (Phase 0).
- [ ] Which Snazzy Maps style? Record name + author here (needed for footer/README credit).
- [ ] Requirements §1 says "No email sending" under *Not a goal*, but AUTH-10–13 require
      verification/reset emails via Nodemailer. Assumed: email sending **is** in scope
      (the later, more specific sections win). Confirm and fix the requirements doc.

## Log
- 2026-12-04 — Prisma pinned to 6.19.x. Reason: Prisma 7+ moves the DB URL into a separate
  config file and needs a custom client output; 6 keeps everything in schema.prisma and is
  simpler to explain.
- 2026-12-04 — No `cors` package: Vite's dev proxy forwards /api and /uploads to :3000, so the
  browser only talks to :5173. Reason: one fewer library, no CORS config to explain.
- 2026-12-04 — Express 5. Reason: errors thrown in async route handlers reach the error
  handler automatically (no try/catch boilerplate).
- 2026-12-04 — Faculty coordinates in seed.js are approximate; verify each in Google Maps
  before DORM-03/06 work.
- 2026-12-04 — Scholarship.amount is free text (e.g. "200 KM/month") because amounts vary
  in form. Dorm roomTypes/amenities are plain text, one per line.
<!-- Example:
- 2026-12-05 — Store dorm roomTypes and amenities as plain text, one per line. Reason: no
  filtering on them is required; simpler admin form.
-->
