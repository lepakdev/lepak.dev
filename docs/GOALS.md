# lepak.dev — Goals

_Approved by Vishnu, 30 Dec 2026. First targets; review monthly._

**Status note:** The brief said lepak.dev was not built yet. In fact, `lepakdev/lepak.dev` exists (public repo, first commit 28 Dec 2026, "Ship lepak.dev v1" merged 29 Dec 2026), and https://lepak.dev returns 200. The site is live, but it is days old and has almost no usage data. Vercel Web Analytics is **not enabled** for the `lepak-dev` project, so there are no visitor figures.

## Project goal

Build a quiet, trusted Malaysian developer collective, based in Kuala Lumpur, whose readers subscribe to hear about spotlights, notes, comics and Lepak & Ship nights.

| Metric | Current (30 Dec 2026) | Target | Date |
| --- | --- | --- | --- |
| Mailing-list subscribers | **2 rows** in `public.subscribers` (both `source = 'hero'`, added 29 Dec 2026). They may be test sign-ups. Confirmed count: **unknown** | **100** confirmed | 31 Mar 2027 |

Measured by: `select count(*) from public.subscribers` on Supabase `lepak-dev`. **Double opt-in is locked in the spec but is not in the code.** `src/lib/subscribe.ts` inserts the row straight away and sends a welcome email through Resend, and the table has no confirmation column. Until confirmation exists, this count is "submitted", not "confirmed". Instrumentation needed: a `confirmed_at` column (or a confirmation token) and a confirm link in the welcome email.

## Subsystems

### 1. Homepage, hero and manifesto
- **Job:** Say in one screen what lepak.dev is and invite a sign-up.
- **Success metric:** Visitors per 30 days. Current: **unknown** (Web Analytics not enabled). Target: set a baseline after 30 days of analytics, then set a target. Measured by: Vercel Web Analytics, once enabled.
- **Guardrail:** Page weight and a strict CSP. The live response already sends `default-src 'self'` and HSTS.
- **Non-goals:** Personal consumer projects (those stay on nambiar.xyz), internal work titles.

### 2. Mailing list and dispatches (Supabase + Resend)
- **Job:** Collect readers and send released strips, 24 hours before they go on X, at most 2 sends a week, each approved by Vishnu.
- **Success metric:** Subscribers (the project metric). Current: 2 rows, confirmed unknown.
- **Guardrail:** Unsubscribe rate per dispatch. Current: **unknown**. No dispatch has been recorded as sent. Measure in the Resend dashboard or with Resend webhooks. Target: keep it **below 2%**.
- **Non-goals:** Referral schemes, gamification, more than 2 sends a week.

### 3. 01 / Spotlights (nominations now, AI interviewer in v1.1)
- **Job:** Profile Malaysian engineers through an AI technical interview, edited into a short read.
- **Success metric:** Published spotlight profiles. Current: **0**. Nominations: **0** (`public.spotlight_nominations`). Target: **3** published profiles by 31 Mar 2027.
- **Guardrail:** Every profile is approved by the interviewee and by Vishnu before publishing.
- **Non-goals:** A live AI interviewer in v1.

### 4. 02 / Notes and /feed.xml
- **Job:** Publish field notes on AI-agent architecture and production systems.
- **Success metric:** Published notes. Current: **0**. `src/content/notes/` holds only `.gitkeep`, `/notes` returns 404, and `/feed.xml` has no items. Target: **4** notes by 31 Mar 2027. The msgboard write-up is a candidate first note.
- **Guardrail:** Feed stays valid RSS. `/feed.xml` returns 200 today.
- **Non-goals:** Guest posting platform.

### 5. 03 / Lepak: comics and Lepak & Ship nights
- **Job:** Give the collective its personality through Dev comics ("Lepak-lah, Dev.") and small KL build nights.
- **Success metric:** Released strips. Current: **1** (#01 "Stakeholder Alignment" on `/comics`). Comic pitches: **0** (`public.comic_pitches`). Target: **8** released strips by 31 Mar 2027.
- **Guardrail:** Only released strips appear on the site or in dispatches.
- **Non-goals:** Merch in v1 (logged as an idea only).

### 6. v1.1 /events: Malaysian dev events list
- **Job:** List approved dev meetups, build nights, hackathons and workshops in one place.
- **Success metric:** Approved upcoming events listed. Current: **0** (`/events` returns 404; not built). Target: **5 or more** approved upcoming events in a typical week, 60 days after launch.
- **Guardrail:** No event is shown before Vishnu approves it.
- **Non-goals:** RSVP, ticketing, scraping.

### 7. Platform, forms and CI
- **Job:** Keep the forms safe from spam and the site deployable.
- **Success metric:** CI pass rate on `main`. Current: of 40 workflow runs since 28 Dec 2026, **36 succeeded and 4 failed** (all branches). The `main`-only rate is unknown. Target: **at least 95%** on `main`.
- **Guardrail:** Honeypot on every form; API keys stay server-only.
- **Non-goals:** Phase 2 bot forum with Know Your Agent onboarding (separate spec later).

## Guardrails for the whole project
- No personal consumer projects on lepak.dev.
- Public home base is Kuala Lumpur only.
- No internal work titles or private details.

## Changelog
- 30 Dec 2026: Initial draft.
- 30 Dec 2026: Targets approved by Vishnu as first targets.
