# Webrivio — project rules

Static site. No build step. `git push` to `master` deploys to Vercel automatically.

**Before you finish any change to this repo, run:**

```bash
python tools/seo-check.py     # exits 1 if something is broken — do not deploy on a failure
```

**After the change is deployed:**

```bash
python tools/indexnow.py      # re-pings Bing/Yandex. Google is separate (Search Console).
```

---

## The facts. Do not contradict these, do not invent beyond them.

- **Webrivio** is a web design studio in **Toronto, Ontario**. Service-area business — **no public street address**. Serves Toronto + the GTA (North York, Scarborough, Etobicoke, Mississauga, Brampton, Markham, Vaughan, Richmond Hill).
- **Price: from $499 CAD.** Never print any other price as ours. Never $449 or $649.
- **Delivery: live in 48 hours — *once the client provides their content and payment*.** That condition is what makes the claim honest. **Never state 48 hours unconditionally**, including in schema.
- **Phone:** `+1-437-494-1295` (display `(437) 494-1295`) · **Email:** `hello@webrivio.com`
- **Founders:** Rudra Garg (Founder & Designer) · Ayzah Ashraf (Co-founder, Client Relations & Outreach)
- **Credential:** backed by a $3,000 Summer Company grant, Province of Ontario. It is a startup grant, **not** a government endorsement of the work.
- **What we sell (owner, Nov 27):** websites and SEO, plus copywriting and optional hosting and care. **No photography and no logo/branding work**: never list photo shoots or "on-site content photography" as a service.
- **Package facts (owner-confirmed, Nov 27). Print nothing beyond these:** Flagship ($499) = 5 custom pages, local SEO setup, lead capture, and **1 month of edits after launch**. Never print "2 rounds of revisions" or a "30-day warranty". Flagship+ (quoted on scope) = Flagship plus more than five pages, copywriting, and SEO help after launch (no fixed length). Foundation (quoted) = small jobs on an existing site. The care plan is optional and **quoted per project**: hosting, SSL, backups (never "daily"), uptime monitoring, a 4-hour support response target, and no exit fee. Never print "60 minutes of edits", "month to month", "priority support" or "analytics dashboard".
- **The team (owner, Nov 27):** say "the team", never "two people" or "two founders". The About page shows the two names with role badges only: no LinkedIn links on the cards, no who-does-what bios ("Rudra builds", "you hear from Ayzah"). Portraits are the black-and-white `assets/team/*-bw.*` pair.
- **Plain language (owner, Nov 27):** never say "you own the code" (it confuses owners who don't know what code is). Say the site is theirs, and invite questions. Never advertise the absence of testimonials or logos.

## Hard prohibitions

- **Work shown (owner directive 2026-11-26): show all of the owner's designed work, no paid/unpaid labelling.** The home orbit shows 12 builds (law firm, hypnotist, waxing, hearing, barber, drywall, yoga, therapy, pho, massage, renovation, roofing); work appears on the home page **only** in the orbit (owner, Nov 27: never show work twice). `/case-studies` is ordered **best first** (owner, Nov 27): 3 before/after rebuilds led by the Milestone roofing transformation (roofing, law firm, cleaning: real client rebuilds), then 10 full-screen case files with the animated builds first (hearing, barber, yoga, massage, pho, renovation, drywall, hypnotist, therapy, waxing), then an 11-item gallery with the older, plainer builds last. The burger build was dropped (owner: meh). Copy never claims a build was commissioned or paid: no "client build", "paying client", "the client asked" for builds that were not sold; write about the design idea and the brief. The rebuild section may say "rebuild" because those were real. Sanctum is shown **as handed over** (`client-sites/sanctum-private/production/freeze-after/`), never the live site. **Business names never appear in copy, alt, meta, schema or filenames** (inside screenshots only). Do not link live client sites. Left out on purpose (2026-11-26): the Bollywood event (celebrity names/portraits, dated one-off), the health research charity (its home hero is the client's original, not our design), the speech clinic (testimonial-led, layout copied from a reference), 1upgym. Everything else stands: no testimonials, no logos, no "trusted by N", no client counts, nothing invented.
- **Never add `AggregateRating` or `Review` schema.** Google disallows self-serving review markup on `LocalBusiness`/`Organization`; it risks a manual action. **Reviews live on the Google Business Profile**, where stars appear in the map pack with no markup at all.
- **Never invent a statistic, percentage, result, award, or certification.** The on-page figures (99.9% uptime target on services) are **targets** and carry that qualifier — keep it. The home page's 97/100 Lighthouse target and illustrative $1,840/mo also carry their qualifiers. **The owner rejected a Nov 2026 work-wall redesign of the home page (commit d67932d) and had the original restored: do not redo it without asking.** The home "Selected work" section is the pinned, scroll-driven orbit (`assets/orbit.css` + `orbit.js`, modelled on madebyigor.com's project cloud). Desktop ≥900px only; mobile, reduced motion and no-JS get the static swipe reel in the same HTML. Every orbit/reel link carries `data-case="<id>"`: `assets/motion.js` opens that `/case-studies` article in a `<dialog class="case-modal">` (fetched and cloned, so case-studies.html is the single source of truth). Orbit card art is pre-cut thumbnails in `assets/work/orbit/` (`<slug>-a/-b/-p.webp`), all from the build's home page: `-a` is the `-desk` capture, `-b` a close-up of its hero headline, `-p` the phone hero (owner, Nov 27: never a random mid-page crop). Regenerate them when an orbit build changes. After the orbit, the home page is all motion and type, no screenshots: Rejouice statement + Lusion ribbon, the pinned kinetic "What we build" index (`.kin`), the light cost section, the sideways "How it works" rail, the quote, the comparison, the finale. The hero pill reads "Live 48h after content" and the old hero fine-print note is gone (owner request).
- **Northline Roofing** (a fictional brand) is the one remaining **concept build**, shown **only on the roofing guide** (it left the home page when the orbit replaced the old work section, Nov 2026). Never imply it was commissioned. Never put a real company's name on it — the original carried a real Toronto roofer's identity and had to be scrubbed. **Luxe Tea was removed from the site entirely (Aug 2026)** — do not bring it back. The old `cafe-*` and `noodlestall-*` assets are unreferenced (newer captures of those builds are `coffee-*` and `pho-*`).
- **Work screenshots** come from `Documents/Webrivio/client-sites` (each build's `out/` served locally). Real business names may appear **inside screenshots only** — never in copy, alt text, meta, schema, or asset filenames (filenames are industry-neutral, e.g. `lawfirm-*`, `hearing-*`, `waxing-*`, `barber-*`, `burger-*`, `yoga-*`, `therapy-*`, `pho-*`, `massage-*`, `renovation-*`; captures are made with `next start` on each build's production `.next` output). Each build has `-desk` (1440×900), `-phone` (390×844) and `-scroll` (1024×2914) images. URL-bar chrome uses plain status text. Never use the `avivar2` demo (that is the scrubbed roofer), and never re-add Stush Foods or 22K Nails (owner removed them).

---

## Changing the VISUALS (safe — go wild)

Layout, colours, spacing, type, animation, imagery, a full redesign — **none of it affects SEO.** Google does not rank aesthetics. You may freely edit:

- `assets/styles.css`, `assets/enhance.css`, `assets/site.css` (Nov 27 rebuild system: Rejouice/Lusion/Linear/Apple/Noxediem-derived components for everything after the home Selected work and all inner pages), `assets/guide.css`, `assets/legal.css`
- any page-local `<style>` block
- `assets/app.js`, `enhance.js`, `motion.js` (rebuild motion + case-file dialog), `orbit.js`, `hero.js`. `flow.*`, `work.*`, `about.css` and `atmosphere.js` were deleted in the Nov 27 cleanup.

**Scroll rules (owner said scrolling felt delayed, Nov 27):** native browser scroll only: Lenis was removed (any wheel easing felt delayed), do not add a smooth-scroll library back. ScrollTrigger uses `scrub: true` (attached directly to scroll; the orbit keeps 0.25); only the orbit and the kinetic index pin, and the "How it works" rail drifts instead of pinning. Light sections (`.sx--light`) paint their own light ground with soft gradient edges and carry the dark ink tokens statically: an earlier whole-page tone flip (animated root colour tokens) caused most of the scroll jank and was removed, do not bring it back. The ribbon is hidden below 760px; no full-screen WebGL besides the hero aurora (which renders at 0.5 scale and starts on first interaction); no fixed full-screen overlays (the film grain was removed) and no `backdrop-filter` on the fixed nav. Faded text uses a solid dim colour, never `opacity`, so it passes contrast. Desktop-only motion (orbit, kinetic pin) is built for the width the page loaded at; `motion.js` reloads the page when the viewport crosses 900px, so never gate motion on a width check without that. The `/case-studies` case files stack with `position: sticky` (enabled by `.is-stacked` from `motion.js`, which also gives each file its own sticky offset so tall files are never hidden): never key a scroll tween to a sticky element (it mis-measures and once left every panel at 25% opacity). Anything that clips content for an animation (e.g. the `.glance` rail) clips only once the animation is running (`.is-drift`), so no-JS and reduced-motion visitors can still reach it.

**The two things that would actually break something:**

1. **Never hide content behind JavaScript.** `.reveal` starts at `opacity: 0` and only `app.js` adds `.in`. The rescue is `html:not(.js) .reveal { opacity: 1 !important }` in `styles.css` — that is what keeps 100% of the copy visible to crawlers that don't run JS. **Do not remove it**, and do not invent a new JS-gated hiding mechanism.
2. **Do not re-gate the hero.** The `<h1>` on `index.html` deliberately has **no** `.reveal`/`.reveal-mask` class — it is the LCP element and must paint on the first frame, without JS. Its entrance is pure CSS.

Design system tokens live in `:root` in `styles.css` (`--bg`, `--ink`, `--accent`, `--serif`, `--sans`, `--mono`, …). Use them; don't hardcode hex.

## Changing the COPY (careful — one real trap)

Editing wording is fine. **But several strings exist in TWO places** — the visible page *and* the JSON-LD. Change one without the other and the structured data contradicts the page, which is a violation:

| If you edit… | You must also update… |
|---|---|
| an FAQ answer (`<details>`/`<summary>`) | the matching `FAQPage` `acceptedAnswer` in that page's JSON-LD, **verbatim** |
| the price | `priceSpecification` / `Offer` in `index.html` + `services.html` |
| the 48-hour wording | the `HowTo` on `process.html` and the Organization `description` on `index.html` |
| the phone or email | every `tel:`/`mailto:` **and** the schema **and** the Google Business Profile (NAP must match exactly) |

`tools/seo-check.py` catches all of these. Run it.

## Copy register (locked in, Aug 2026 humanization pass)

- **No em dashes in any rendered string.** That means visible copy, `<title>`s, meta/OG/alt attributes, JSON-LD, `llms.txt`, `site.webmanifest`, and the user-facing strings in `app.js`/`contact.js`. Use a period, comma, colon, or `·`. HTML/CSS/JS *comments* are exempt.
- **Titles:** one clean line, ≤60 chars, no em dash (Google was wrapping the old ones). **Descriptions:** 120–155 chars, written as the business speaking (we/you), never "Webrivio is a…".
- **Price language:** "from $499" or "$499", never "flat $499" or "flat, scope-dependent" (they contradict). The formula: *from $499, a fixed number agreed before we start.*
- **The funnel promise, identical everywhere:** form reply within one business day → free 15-20 minute fit call → price in writing at the call. Never "demo" for the first call, never a price promised in the email reply.
- **en-CA:** inquiry (not enquiry), postal codes (not postcodes); colour/neighbourhood/centre stay Canadian.
- **Evergreen only (owner directive, 2026-08-13):** never state the studio's age ("new", "young", "still earning"), build counts ("five builds", "two clients so far"), or launch status ("nearing launch") anywhere — pages, metas, schema, or llms.txt. The site must not need editing as the studio grows. Since the Nov 26 owner directive, portfolio cards carry no Client/Demo labels; honesty comes from the copy itself (it describes the design and the brief and never claims a build was commissioned or paid, except the three real rebuilds) and from the Northline fictional-brand note, which **stays**. The work-page FAQ asks normal customer questions, not meta questions about the portfolio.

## Never do these

- **Change a page's URL/slug.** It destroys the indexing that was earned. If you truly must, add a 301 in `vercel.json`.
- Delete a page, remove an `<h1>`, or ship a page with more than one.
- Skip heading levels (`h2` → `h4`). The footer columns are `<h2>` for exactly this reason.
- Ship an `<img>` without `alt`.
- Add `<meta name="keywords">` (obsolete; hands competitors your target list).
- **Overwrite an `/assets` image in place.** Images ship with a 1-year `immutable` cache (`vercel.json`) — returning visitors would keep the stale file for up to a year. To replace one (e.g. swapping a case-studies screenshot after a client site launches), save it under a new name (`…-v2.jpg`) and update the references.
- **Commit anything internal to the deploy.** `Repository info.md` was once publicly served at `webrivio.com/Repository%20info.md` — 30KB of internal notes, indexable. `.vercelignore` now keeps `tools/`, `*.md`, and the audit dir out of the deployment. Keep it that way.

---

## Files

- `index.html` **owns the canonical schema graph** — `Organization`, `ProfessionalService`, `WebSite`, and both `Person` nodes. Every other page references them by `@id`. **Never re-declare them elsewhere.**
- `llms.txt` — the map for AI crawlers (`robots.txt` explicitly invites GPTBot, ClaudeBot, PerplexityBot et al). Update it when pages change.
- `sitemap.xml` — must list exactly the 9 live pages. `seo-check.py` enforces this.
- `tools/` — never deployed. `seo-check.py` (pre-deploy guard) and `indexnow.py` (post-deploy ping).
- `tools/gbp-photos/` — Google Business Profile upload pack at Google's exact dimensions.

## The honest strategic picture

The code is in good shape. **What limits ranking now is off-site: zero reviews and zero backlinks.** No schema, keyword, or code change moves that. Real reviews on the Google Business Profile and real clients are the whole game. Don't let anyone (including an AI) tell you a code change will fix it.
