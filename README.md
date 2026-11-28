# Anhad 2026

Anhad is the literary and cultural festival at Galgotias College of Engineering & Technology in Greater Noida, 1–3 December 2026. This handover includes the editable source and a ready-to-host static website.

## Open the website

Open `dist/index.html` in a browser, or run the following from the extracted project directory for a local HTTP preview.

```sh
python -m http.server 8000 --directory dist
```

Visit `http://localhost:8000`. The website serves its own images, fonts and scripts. The initial page, day programmes, calendar and poster links work without a framework or an API.

## Edit the guide

| File | What it controls |
| --- | --- |
| `src/programme.json` | The three days, programme entries, session details, registration and organiser links, and gallery captions |
| `src/page.html` | Page structure, introduction, festival messaging and the footer |
| `dist/styles.css` | Typography, colours, layouts and responsive behaviour |
| `dist/festival.js` | Menu, day selection, countdown and lightbox |
| `dist/assets/` | Festival artwork, day illustrations, self-hosted fonts and licence files |
| `build.mjs` | Generates the complete HTML and all-day calendar file |

After a change to the programme or the page template, run the following with Node.js 20 or later.

```sh
node build.mjs
```

Deploy the contents of `dist/` to any HTTPS static host. There is no dependency installation step. `SITE_ORIGIN` is the optional build-time environment variable for the absolute social-sharing URL if the host changes.

### Programme and participation

- Add confirmed times, rooms and entry conditions in the corresponding event's `time`, `venue` and `participation` fields. Use local Indian time. Event order within each day follows the array order.
- Use a day ID of `aarambh`, `samvaad` or `naad` in each event. Event descriptions and schedule entries draw from the same record.
- Each registered competition has its own Unstop URL, fee and deadline in its event record. Rebuilding updates its event card, schedule link and the registration chooser.
- For a festival-wide form, put the approved HTTPS sign-up link in `festival.registrationUrl` and rebuild. It activates registration in the header, hero, event details and participation section. Without a festival-wide form, the header and hero open the event chooser when individual registrations are available.
- Set `festival.organiserContactUrl` when an official festival enquiries page is available. The existing footer links identify the college and Student Council. The website collects no participant information.
- For a gallery addition, add a full WebP named `<id>.webp` and a thumbnail named `<id>-thumb.webp` under `dist/assets/`. Add the same ID, a caption and descriptive alt text to `gallery`. Use approved images.
- For a future date change, update the festival and day dates in the data, the dated copy in the page template and the SEO year. Rebuild to refresh day selectors, the countdown and the all-day calendar invitation.

### Hosting and access

The Sites project belongs to the account that created it. The initial deployment uses owner-only access. The configured Sites origin is https://anhad-gcet-literature-fest-2026.flowykookaburra2.chatgpt.site. The project binding is in `.openai/hosting.json`. A school-owned domain and DNS have yet to be supplied. Source changes in this Codex chat can be deployed to the existing Site.

### Artwork

The header and hero share `dist/assets/anhad-gold.svg`. Its Bézier paths trace the supplied high-resolution transparent gold wordmark, including its bevels and highlights. The homepage opens with a skippable velvet curtain sequence. Direct links to programme sections and reduced-motion visits open immediately. CSS animates a glint across its silhouette and a scattering of gold dust around the hero. The feather emblem and footer lettering were isolated from the supplied burgundy poster and recoloured for contrast. The gallery contains details from four supplied promotional designs, cropped around the artwork. The dates used across the website come from the December development brief. The hero and day illustrations were newly generated for this edition. They are decorative illustrations. Cormorant Garamond and Lato are self-hosted with their licence files.

The college contact page is [Galgotias College contact](https://galgotiacollege.edu/contact). The institutional council page is [Galgotias Student Council](https://galgotiacollege.edu/about-council). The Instagram handle appears in the [college prospectus](https://galgotiacollege.edu/public/uploads/all/4469/GCET_Final_Prospectus-_24-06-2025.pdf).

### Verification and support

The site was tested in Chromium at ten viewport widths from 320 to 1440 pixels, with touch and keyboard interaction checks, calendar download, browser-back day navigation and IST countdown boundaries. A simulated mobile visit used a 1.6 Mbps connection and fourfold CPU slowdown. A physical-device test is still available to the organisers before public launch.

For a correction, provide the affected section or event name, the approved replacement wording, and the device and browser if the issue is visual. To reproduce a scheduling issue, include the selected day and the page URL.
