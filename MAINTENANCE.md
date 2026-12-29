# Maintenance notes

A static portfolio site for Mahmoud Yousaf (video editor): one Arabic/English
landing page, an about page, and a phone-friendly dashboard at `/admin.html`.
No build step, no framework, no server. Everything is files committed to this
repository and served by GitHub Pages.

## Repo and hosting

- Repo: `mahmodyousaf29-stack/mahmodyousaf29-stack.github.io`
- Branch: `main`
- Pages: "Deploy from a branch", branch `main`, folder `/` (root)
- Live: https://mahmodyousaf29-stack.github.io/

## Files

| Path | What it is |
| --- | --- |
| `index.html` | landing page markup, bilingual via `data-i18n` / `-En` fields |
| `about.html` | about page, same stylesheet and script |
| `admin.html` | dashboard shell; all logic in `assets/dash.js` |
| `content.json` | **all** site copy, links and media URLs |
| `assets/site.css` | styles, gold/chrome palette |
| `assets/site.js` | renders `content.json` into the page, language switch, hero before/after, brief form |
| `assets/dash.js` | dashboard: fields, uploads, save + deploy |
| `assets/logo*`, `assets/og-cover.jpg` | brand mark and the older link-preview image (still the fallback) |
| `assets/og-social.jpg` | the share card for the home and about pages (LinkedIn / Facebook / WhatsApp) |
| `404.html` | the page GitHub serves for a link that does not exist |
| `sitemap.xml` | the URLs Google should crawl; the dashboard rewrites it on every save |
| `robots.txt` | allows everything except the dashboard, and points at the sitemap |
| `assets/poster-*.jpg` | posters grabbed from uploaded videos |

## content.json drives the site

`site.js` reads `content.json` and fills the page; nothing user-visible is
hard-coded in the HTML except structural labels. Main keys:

- `brand` — name, `nameEn`, tagline, logo, WhatsApp number
- `hero` — `kicker`, `title`, `titleEn`, `text`, `wordmark` (Latin name line
  above the headline), `video`, `before` (optional second clip), `poster`,
  `cta1`, `cta2`
  - a `\n` inside `title` / `titleEn` is a **hard line break**; omit it to let
    the headline wrap naturally
- `work.items[]` — `id`, `title`, `titleEn`, `tag` (reels/motion), `src`,
  `poster`, `duration`
- `services`, `clients`, `about`, `process`, `contact`, `brief`
- any field with a sibling `<key>En` is the English version of that field

Rule that has bitten before: an item without `src` must never be written to
`content.json`, and a field the user deliberately cleared must save as empty,
not as the old value.

**A dashboard save rewrites all of `content.json` from the copy his browser
loaded when the page opened.** So a save can silently undo a change an agent
pushed in between (it happened on Dec 29 2026: the delivery choice added by an
agent was wiped by a save from a tab opened before it). After any agent edit to
`content.json` lands, re-read the file from `main` — raw.githubusercontent.com
or the contents API — and check the change is still there; never trust the push
alone, and never trust a local copy. If it is gone, re-apply it on top of the
current file instead of restoring an old version, because the save also carries
his own edits.

## Brief form

`site.js` builds the brief message and sends it to WhatsApp. On a phone the
send opens the app with `whatsapp://send?phone=…&text=…`; the `wa.me` link is
only the fallback, fired after 3 s and skipped when the page went hidden (the
app took over). A desktop opens `wa.me` in a new tab. In-app browsers
(Instagram, Facebook) may block the app handoff, which is why the `wa.me`
button is kept as a visible second route.

The form has an optional "file link on Drive" slot, next to the video slot, for
anything over the 100 MB upload cap. Empty adds no line to the message; a value
that is not a URL is still sent as typed rather than blocking the brief.

## Being found on Google

- `index.html` and `about.html` each carry a canonical URL, a title and a
  description naming him in both scripts (Mahmoud Yousaf / محمود يوسف), and one
  JSON-LD block: `Person` + `Service` + `WebSite` on the home page, `AboutPage`
  pointing at the same `Person` on the about page. The `Person` `@id` is
  `https://mahmodyousaf29-stack.github.io/#person`; keep it stable so both
  pages keep describing one person.
- `site.js` (`renderBrand`) rewrites the home page title and description on
  load in the visitor's language, and only when the page has `#heroTitle`, so
  the about and privacy pages keep the title written in their own head.
- `sitemap.xml` lists the home page, about, privacy and one URL per piece.
  `assets/dash.js` rewrites it on every save (`buildSitemap`), so a new piece
  is in it the moment he publishes and a deleted one drops out.
- `robots.txt` allows everything except `/admin.html` and points at the sitemap.
- Canonical URLs point at the current `github.io` address. If the site ever
  moves to a domain of his, every canonical, `og:url`, `sitemap.xml` and the
  sitemap line in `robots.txt` has to move with it.
- Google decides when, and whether, it indexes. Nothing on the page can promise
  a time. The one human step is Search Console, done once, by him.

## Delivery choices in the brief

- `brief.deliveryOptions` and `brief.deliveryOptionsEn` are paired **by index**, so
  the two lists must always be the same length and order: يوم واحد / 1 day,
  يومين / 2 days, ٣ أيام / 3 days, لحد أسبوع / Up to a week (the shortest one was
  added Dec 29 2026 at his request).
- The label of the chosen chip is what goes into the WhatsApp message
  (`Delivery: …` / `التسليم: …`) and into the summary line; the free-text field
  (`deliveryCustom`) overrides it. Nothing is preselected: `brief.delivery` starts
  at -1.
- The chips are a two-column grid under 560px, so four of them sit as two rows on a
  390px phone.

## Brief by email

- The brief still goes to WhatsApp exactly as before. On top of that it is
  posted to a form-to-email endpoint and lands in his inbox, so a client who
  closes WhatsApp without pressing send is not lost.
- The endpoint is `content.json` → `brief.emailEndpoint`, edited from the
  dashboard panel «البريف» («لينك وصول البريف على الإيميل»). Empty means
  nothing is sent and the site behaves exactly as it did before.
- It has to be a public endpoint: Formspree (`https://formspree.io/f/xxxxxxxx`)
  or FormSubmit's ajax address. No secret goes in the page; the endpoint only
  accepts a submission.
- `site.js` (`postBriefEmail`) posts JSON with `keepalive: true`, because the
  phone jumps into the WhatsApp app right after and a plain fetch is dropped.
  Fields: `_subject`, `name`, `type`, `platform`, `delivery`, `deadline`,
  `budget`, and `brief` (the whole message text).
- The note under the send button switches to `brief.emailNote` when the
  endpoint is set, because the old note promised that nothing leaves the page.
- `privacy.html` names Formspree in the brief section and in the list of
  services that see an IP. If the route ever changes service, both sentences
  change with it.

## Shareable link per piece (`w/<id>/`)

Every work item has its own page at `/w/<id>/`, and that page is what carries
the link preview in WhatsApp, Facebook and X: those crawlers read the `og:`
tags without running any script, so a query string on `index.html` could never
show a per-piece card.

- The page is plain static HTML, committed to the repo. `assets/dash.js` builds
  it (`sharePageHTML`) and `syncSharePages()` writes it on every save: changed
  pages are updated, and the page of a deleted item is removed. A share-page
  failure never fails the save itself, it only shows a note.
- The card image is a frame taken from the video by Cloudinary:
  `so_2,f_jpg/w_1200,h_630,c_fill,g_auto,q_auto:good`. `f_jpg` is required --
  without it Cloudinary serves the mp4 back. `g_auto` must sit in its own
  transformation component or the request 400s.
- On the site, the share button on each work card uses the phone's share sheet
  (`navigator.share`) and falls back to copying the link. The dashboard shows
  the same link next to each item ("link for this piece" button).
- `ASSET_V` in `dash.js` must match the `site.css?v=` number in the html files;
  raising it makes the next save rewrite every share page.
- The page keeps the visitor's language from `portfolio_lang` and has an
  English/Arabic toggle of its own.

## Dashboard and the token

- URL: `/admin.html`. The dashboard is the only supported way to edit content;
  the user works from his phone and also has his own Windows PC (he has done
  the token steps on the computer, and he edits on that machine), so do not
  design phone-only flows.
- The GitHub token lives **only** in the browser: `localStorage` key
  `portfolio_pat_dev`, saved on the device after the first paste. The
  "مسح التوكن" button removes it. It is never written to the repo, to
  `content.json`, or to any page.
- Saving reads the remote `content.json` first and **merges** the edited fields
  into it, then commits. Never overwrite the remote file from a stale local
  copy: an earlier bug wrote a work item's title as "2" that way.
- Token type: a fine-grained personal access token limited to this one
  repository with **Contents: read and write**. Nothing else is needed; if it
  is recreated, request exactly that scope and update the vault item.
- In the owner's vault the token is the login item
  "GitHub portfolio token (fine-grained)". A script that needs it copies it to a
  file with `tools vault write-file --key password --name "GitHub portfolio token (fine-grained)"`
  and deletes that file as soon as the push is done. Never print it, paste it in
  chat, or commit it.

## Cloudinary

- Cloud: `lqownd03`
- Unsigned upload presets (no API key or secret is stored in this repo, and none
  may be added):
  - `work_videos` — used by the dashboard. `POST /video/upload`, folder
    `portfolio-work`, up to 100 MB.
  - `client_videos` — used by the public brief form. Unsigned, so anyone who
    reads the page can post through it; it is deliberately narrow:
    - **Allowed formats:** `mp4,mov,webm,jpg,jpeg,png,webp,heic,pdf,zip,srt,txt`
      (set on the preset, 29 Dec 2026). `jpeg` and `heic` are in the list
      because phones hand over `.jpeg` and iPhone photos are `.heic`, so the
      logo slot does not refuse a real client's photo; both were added on that
      reasoning, and only `jpg` was probed.
    - **Asset folder:** `client-uploads`, **tag:** `client-upload`. The form
      also sends both in the request, so the preset is a backstop, not the only
      source.
    - It serves `/video/upload`, `/image/upload`, `/raw/upload` and
      `/auto/upload` (the brand-file slot uses `auto`, so a zip lands as raw).
    - Anything not on the list is refused by Cloudinary before it is stored:
      `{"error":{"message":"Raw file format html not allowed"}}` (400), and
      `Image file format gif not allowed` / `Image file format avi not allowed`
      the same way. Probed 29 Dec 2026: jpg, pdf, mp4, mov, webm, srt, txt and zip
      land; html, gif and avi are refused.
    - **No size cap is possible on the preset.** Cloudinary's own upload-preset
      guide says presets don't support a per-preset file size limit, and the
      Console has no such field (checked 29 Dec 2026, including Settings →
      Upload Defaults). The only size guard is the 100 MB check in `site.js`
      (`CLD.max`) before the upload starts, plus the Drive-link slot for bigger
      files. Treat that as a client-side guard, not a server one.
- Playback: `heroSrc()` rewrites a Cloudinary video URL to
  `w_720,q_auto:good,br_600k,f_auto` so a phone downloads one ~2.6 MB file
  instead of the 10 MB original. Any `/video/upload/<transform>/` URL is left
  alone.
- Cloudinary sends `access-control-allow-origin: *`, which is what lets the
  hero paint video frames onto a canvas for the ungraded half.
- The **Admin API is not available** to the agent (the vault refuses sandbox
  access to the API credentials), so test assets created while probing uploads
  cannot be deleted. Do not create test assets unless they are needed.
- Preset settings are changed in the Console, signed in through the vault
  login: Settings → Upload → Upload presets → the row's ⋮ → Edit. Work the
  Console from the app's own sidebar; typing `/settings/...` into the address
  bar sends the session back to the login page even while signed in, and the
  first visit can sit behind a "Tailoring your experience" onboarding modal.
- Upload presets never take a size limit (see above), so the types are the
  only server-side restriction. Changing them is a client-visible change:
  probe each format the form offers afterwards, from outside the browser, with
  an unsigned `POST` to `/image/upload`, `/video/upload` and `/raw/upload`.
- Probe uploads land in `client-uploads` with the `client-upload` tag, next to
  real client files. The Media Library can delete them, but the folder also
  holds the owner's files: delete by public ID, never by tag or folder. Left
  over from the 29 Dec 2026 preset test: `client-uploads/kmm0mdan97molc17wixt`
  (jpg), `client-uploads/ahbv8wohgiq1mucj9yux` (mp4),
  `client-uploads/kmnw6r9o0dqzd9pefsng` (webm),
  `client-uploads/y00jrrhincuyzv5siatg` (pdf),
  `client-uploads/vcwbb9zdzqd67pxdxclv` (mov),
  `client-uploads/uflsy3jznszrc3ubcgri.srt`,
  `client-uploads/q7eh1b8gvv4sbpomksb8.zip`,
  `client-uploads/w621u2wtd5mgltozwzl9.txt`.

## Uploading a video and its poster

1. Dashboard → the work item's upload button. The file goes to Cloudinary
   (`work_videos`, folder `portfolio-work`) and `src` becomes the returned
   `secure_url`.
2. At the same time the browser grabs a frame at ~20% of the duration into a
   canvas (max 720 px, JPEG q 0.82) and commits it as
   `assets/poster-<base36 timestamp>.jpg`; `poster` is set to that path.
3. Duration is filled from Cloudinary's response when the field is empty.
4. GitHub's contents API refuses a file body over ~39 MB, so anything that goes
   into the repo itself (posters, images, small videos) is capped at 38 MB;
   only Cloudinary-hosted video may be larger.

## Deploy and verify

Every commit to `main` triggers a Pages build. It usually takes **50-90 s**.

1. Commit (the dashboard does this for you; a script can use the Git data API:
   blobs → tree → commit → `PATCH /git/refs/heads/main`).
2. Poll the live file, not the build API, with a cache-buster:
   `curl -sS 'https://mahmodyousaf29-stack.github.io/index.html?cb=1'`
   and check the asset version query string (`site.css?v=NN`, `site.js?v=NN`),
   or check the asset itself for a string you just added.
3. `content.json` is data, not markup: confirm it through
   `https://api.github.com/repos/mahmodyousaf29-stack/mahmodyousaf29-stack.github.io/contents/content.json?ref=main`
   if `raw.githubusercontent.com` still shows the old copy (that CDN lags the
   Pages build).
4. **Bump the version query string** in `index.html`, `about.html` and
   `admin.html` whenever `site.css`, `site.js` or `dash.js` changes, otherwise
   phones keep the cached file.

## Heading face: Foda Kufi Free

- The file is `assets/fonts/foda-kufi-free.otf` (27 KB, v1.000, 242 glyphs), served
  from the repo. Never hotlink a mirror. `@font-face` lives in `site.css` under
  "display face: the big Arabic headings".
- Applied only to the big Arabic headings: `html[dir="rtl"] h1`, `.sec-head h2`,
  `.contact h2`. English headings stay on Inter, body text is untouched.
- The shadda in "يخلّي" attaches correctly in this cut. The other free Foda face
  (Foda Free Font) floats every haraka above the word and must not be used for a
  headline.
- The gradient on those headings is painted per line (`background-size:100% <line-height>`
  with `repeat-y`), so a two-line headline does not fade into dark bronze on line two.
- Licence: Fo Da publishes this cut as "Foda Kufi RegularFree" on MyFonts at $0.00,
  and its Webfonts licence is $0.00 at every pageview tier (single domain). The
  foundry's Gumroad store does not list it, and the paid family (Behance $30,
  MyFonts) is a different product. Font mirrors disagree about the free cut
  (arfonts: personal + commercial, dafont101: personal only), so the foundry's
  MyFonts listing is the authority. The font file itself carries no licence string.
  Re-check if the site moves to another domain.

## Questions section (FAQ)

- Copy lives in `content.json` under `faq`: `title`, `sub`, `items[]` with `q`/`a`
  and `qEn`/`aEn`. Edited from the dashboard panel «الأسئلة الشائعة».
- A row with an empty question **or** an empty answer is skipped by `renderFaq()`,
  and the whole section hides when no row is complete. Nothing is ever invented:
  delivery and revisions repeat `process.delivery` / `process.revisions`, and the
  music answer repeats `brief.note`.
- The payment row (Dec 29 2026) says only what he said: the client sends a deposit,
  a first amount, to `01032290970` before the work starts. No percentage, no total,
  no refund terms, no second instalment, no other payment method. Do not add any of
  those without his wording.
- The number is **plain text, never a link or a tap target**, and it is meant to
  catch the eye (his instructions, Dec 29 2026: «وما حدش يضغط عليه… هو يبقى موجود
  رقم وخلاص» and then that it should be clear and easy to read for the client).
  `renderFaq()` groups an Egyptian mobile number written in an answer as
  `010 3229 0970` and wraps it in a plain `span.faq-num`; CSS renders that as a
  gold chip on its own line, 16px and letter-spaced, `dir="ltr"` so the digits keep
  their order inside the Arabic line, `white-space:nowrap` so the grouping never
  breaks at a line wrap, and `pointer-events:none` so a finger landing on it does
  nothing. No `tel:`, no WhatsApp link, no anchor, no pointer cursor.

## Visit counter (GoatCounter)

- Address lives in `content.json` → `analytics.goatcounter`, e.g.
  `https://NAME.goatcounter.com/count`, with the numbers page in
  `analytics.dashboard`. Both are set from the dashboard panel «عدّاد الزيارات».
- Nothing loads while the field is empty: `site.js` (home, about), the share-page
  template in `dash.js`, and an inline loader in `404.html` all check the address
  before injecting `https://gc.zgo.at/count.js`. A dead script tag must never
  reach the public page.
- Cookieless, so no consent banner: GoatCounter counts page views and derives
  country, referrer, browser and screen size without storing anything about the
  visitor. Numbers are a floor, not a census — ad blockers hide some visits.
- The share pages are written by the dashboard, so after the address changes they
  pick it up on the next save.
- His account: `mehrez29.goatcounter.com` (created by him, Dec 25 2026). Counter
  address `https://mehrez29.goatcounter.com/count`, numbers at
  `https://mehrez29.goatcounter.com` (private: it asks him to sign in, which is why
  the link is only useful in his own browser).

## "Ask for a change" button

- On every piece page (`/w/<id>/`, built by `sharePageHTML`) and in the player on
  the home page, next to download/next.
- Both open WhatsApp with a ready message that names the piece, so he knows which
  project the note is about without asking. The wording lives in `dash.js`
  (`revHref`) and `site.js` (`openPlayer`).

## 404 page

- `404.html` at the repo root; GitHub Pages serves it for any unknown path.
- It uses `<base href="/">` so `/assets/...` still resolves when the bad URL is
  deep, keeps the Arabic/English toggle, and loads the counter through the same
  `analytics.goatcounter` field.
- `noindex`, and its links point at the real home, work section and WhatsApp.

## Telegram button

- His handle is `mahmoudyousaf`, so the link is `https://t.me/mahmoudyousaf`. It
  is written out in the markup (`index.html`, `about.html`, `privacy.html`), not
  in `content.json`: three places to change if the handle ever changes.
- Three places, like WhatsApp: the header (icon next to the WhatsApp button,
  `nav a.tgi`), the contact section (`#tgBig`, `.btn.tg`), and a floating button
  under the WhatsApp one (`#tgFloat`, `.tgfloat`).
- Palette only: gold glyph on dark surfaces, silver floating button with an ink
  glyph. Never Telegram blue. The glyph is the Telegram paper plane.
- The floating WhatsApp button moved one slot up (bottom 84px on desktop, 75px
  on phones) and Telegram takes the corner (18px / 15px). Both sit in the same
  column, so the brief form's 58px gutter keeps them off the fields, and the
  player hides both while it is open (`openPlayer` / `closePlayer` add `.off`).
- The header hides plain links under 640px, so `nav a.tgi` is exempted
  explicitly; the icon has to stay visible on a phone.
- Under 560px the chip grids are two across: the gutter leaves them narrow and
  three across broke "Instagram" and "Something else" mid-word.
- `t.me` opens the Telegram app on a phone and the web chat on a desktop. A
  plain handle link carries no prefilled message, which is why the contact hint
  under the buttons names WhatsApp.

## Privacy page

- `privacy.html`, linked from the footer of the home, about and 404 pages
  (`navPrivacy` in `site.js` for the first two, plain `.i-ar`/`.i-en` spans on
  404).
- A plain static page like `404.html`: it does not load `site.js`. Its own small
  script sets `data-lang` on `<html>` (before paint, from `portfolio_lang`),
  drives the language button and the counter loader, so nothing on it depends on
  `content.json`.
- Every sentence has to stay true to what the site actually does: the counter
  (GoatCounter, cookieless, aggregate only, servers in Finland and Germany), the
  brief form (no server, the message is built in the browser and handed to
  WhatsApp), uploads (straight to Cloudinary, folder `client-uploads`, only the
  link goes into the message), the language choice kept in `localStorage`, no
  cookies or ad pixels, and the three services that see an IP: GitHub Pages,
  Cloudinary, GoatCounter. Re-read the page whenever one of those changes.
- The page says the counter shows totals only. That is GoatCounter's default; if
  individual pageviews are ever switched on in its settings, the counter also
  keeps a per-visit session string, and the privacy page has to say so.
- Section titles use the reading face at 17.5-21px, not Foda Kufi: at that size
  the display face's letters collide. The page `h1` keeps the display face like
  the rest of the site.
- Checked at 390px in both languages: no horizontal overflow, text column 350px,
  and only one language's spans visible at a time.

## Share image

- Home and about pages use `assets/og-social.jpg` (1200×630, Arabic-first, his
  photo, the site palette). Piece pages keep their Cloudinary video frames.
- One preview image per page is all a static site can offer: LinkedIn, Facebook
  and WhatsApp all read the same `og:image`, so the split is by page, not by app.
  Homepage links shared on WhatsApp will show the new card too.
- `og-cover.jpg` stays as the fallback in `dash.js` (`ogImage`) for an item with
  no Cloudinary video.
- `og:image` must be a **full https URL**. Facebook and LinkedIn ignore a relative
  path, so `content="assets/…"` silently gives no preview image; the old
  `og-cover.jpg` tag had that bug and was fixed with this change.

## Things that bit us

- **Hero autoplay.** The reel must play by itself: `muted`, `loop`,
  `playsinline`, `preload="auto"`, and playback re-requested on media events, on
  a short timed ladder, and on the first touch/scroll. Do **not** pause it for
  `navigator.connection.saveData` or reduced-motion: doing that left Android
  Chrome users staring at a paused poster frame. The poster attribute is removed
  once playback starts so a pause cannot bring the still back.
- **The divider knob** is a drag grip (two gold chevrons). It must never look
  like a play button.
- **Never** put tool names (CapCut, Google Flow, "AI") or client names
  (خطوة / Step) anywhere public.
- **The player is a fixed overlay.** Adding a button row underneath the video
  pushed the controls off a phone screen, so the video is capped at
  `calc(100svh - 232px)` and the overlay carries 52px of top padding for the
  close button. Re-measure both when the player gains another row.
- Dates are `dd/mm/yyyy` in both languages; native date inputs read wrong to him.
- Placeholder text ("[add your turnaround]", sample budgets) must never reach
  the public page: hide the field entirely when it is empty.
- The dashboard list is authoritative for deletions; deleting an item there and
  publishing removes it from the site.
- Test every change at 390 px wide in **both** directions (Arabic RTL and
  English LTR) before telling him it is done. He checks on his phone and judges
  harshly.
