# lepak.dev design principles

For anyone designing, building or reviewing lepak.dev, a high-signal Malaysian developer collective and technical lab, started in Kuala Lumpur, for engineers who ship real production systems.

This file is the source of truth for design decisions. Principles are ranked. When two conflict, the higher one wins.

Colour, type and spacing tokens live in the style guide, `docs/STYLE_GUIDE.md` (to follow), not here.

## 1. Signal over spectacle

The site should read as a senior technical lab: dark graphite, plain structure, and no gamification, bootcamp noise, corporate fluff or hacker cliché. Anything that shouts costs signal. Personal consumer projects stay off the site.

**We give up:** gradients, glow, neon effects, a light-mode toggle, and playful chrome that would make the lab look like a course landing page.

**Example:** The hero stays pure typography plus the mailing-list signup. The Dev mascot sits in the LEPAK band, not the hero, so the first screen keeps the senior-lab signal.

## 2. Publish real work, or publish nothing

A section appears only when it has something real to show. No placeholder profiles, no "coming soon" bands, and no empty cards standing in for content.

**We give up:** looking complete at launch, and teasing sections that are not ready.

**Example:** `02 / NOTES` showed "Dispatches publishing soon" with links that went nowhere. The band was hidden and `/notes` returns 404 until the first real note exists. Spotlights explains the format and offers a nomination form instead of showing fake profiles.

## 3. One accent, one primary action

The single amber accent marks the most important action and a few structural cues. A second amber button on the same page makes both look primary.

**We give up:** using the accent to make every button feel important.

**Example:** The nomination submit button is white, so it does not compete with the amber hero subscribe button. Amber stays on the one primary action, the section index numbers, focus rings and the dot in the `lepak.dev` wordmark.

## 4. Let type and structure do the work

Geist headings and prose, JetBrains Mono markers, numbered sections and hairline rules carry the layout. If a label or a rule can organise the page, do not add a graphic.

**We give up:** illustration, badges and ornamental frames in the interface itself.

**Example:** The hero heading was set in monospace, all white. It changed to Geist with only the dot in amber, matching the social preview card lockup.

## 5. Keep personality inside Dev and the comics

Dev and the comic strips carry the humour, including "Lepak-lah, Dev." The surrounding interface stays quiet so the joke and the lab can coexist.

**We give up:** spreading mascot art, comic styling or speech-bubble UI across navigation, forms and the hero.

**Example:** Dev sits in a square panel in the LEPAK card, on a transparent background, as monochrome line art in the site's ink with at most one tiny amber accent, captioned in monospace. The artwork arrives from Kartun · Comic artist as a drop-in asset. Comic strips keep their own white paper; that paper is artwork, not a UI surface.

## 6. Keep forms quiet

Show as few forms as the page needs, and never stack them until the page feels like a signup wall. Abuse protection stays invisible unless real abuse forces a visible check.

**We give up:** a visible challenge widget on day one, and showing every form open at once.

**Example:** Subscribe, nominate and "Pitch a strip" were three forms on one page. The pitch form moved behind a closed "Pitch a strip" disclosure in the LEPAK card. Rate limiting at the firewall plus a hidden honeypot were chosen over a visible Turnstile widget, so the forms stay uncluttered and the site loads only its own scripts.

## 7. Read as well on a phone, and in the inbox

A phone layout is not a squeezed desktop, and the newsletter is not a miniature of the dark site. The strip, the forms and the wordmark have to stay readable wherever they are opened.

**We give up:** keeping a desktop column structure on a narrow screen, and forcing the dark site palette into email clients that invert colours.

**Example:** On a phone, the open pitch form was squeezed into a narrow column until it dropped onto its own full-width row, with inputs large enough to stop iOS zooming in and header links large enough to tap. The dispatch email carries one square strip image linked to the strip page, with alt text that tells the joke panel by panel, on a light background that survives inversion, and the wordmark as live text rather than an image.

## Changelog

- 2026-12-30: First version, drafted by Rupa · Design from decisions to date.
