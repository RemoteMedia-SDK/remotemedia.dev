# RemoteMedia landing page

A static page (plain HTML, CSS and a little JavaScript, no build step). The funnel: demo → how it runs → measured results → ways to work together → request-access form.

```
index.html          the page
styles.css          all styling
main.js             request-access form (validation + sending)
og.html             source for the social preview image (not linked)
assets/avatar-demo.mp4   demo video (copied from remotemedia-sdk, 42 s, 9 MB)
assets/poster.jpg        video poster frame
assets/og-image.png      1200×627 LinkedIn / social preview
```

## Before you publish: three settings

1. **Where requests go.** The form posts to `https://api.remotemedia.dev/access`, the `remotemedia-access` Cloudflare Worker (source in `../remotemedia-access-worker`). It stores each request in the `remotemedia-access` D1 database, then emails it to `mail@matbee.com` from `access@remotemedia.dev`, with Reply-To set to the person who asked.
   If `data-endpoint` is emptied, **Request access** opens the visitor's email app instead.
2. **Social preview URLs.** These are set to `https://remotemedia.dev`. LinkedIn needs an absolute `og:image` URL to show the preview card. After each deploy, paste the URL into LinkedIn's Post Inspector to refresh its cache.
3. **The demo video.** `assets/avatar-demo.mp4` is the early debugging-client recording. When the condo demo is recorded, replace the file and `assets/poster.jpg`, and update the caption in the demo section.

## Deploy

Hosted on GitHub Pages from the `main` branch of `RemoteMedia-SDK/remotemedia.dev`, served at https://remotemedia.dev (the custom domain is set by the `CNAME` file).
DNS is on Cloudflare: apex A/AAAA records point to GitHub Pages and `www` is a CNAME, all DNS-only (grey cloud) so GitHub can issue the HTTPS certificate.
To update the site, commit and push to `main`; Pages redeploys in about a minute.

This repo holds only the landing page. Keep RemoteMedia source out of it.

## Preview locally

```powershell
python -m http.server 8791 --directory remotemedia-site
```

Then open http://localhost:8791.

## Regenerate the social preview image

Serve the folder as above, then:

```powershell
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --hide-scrollbars --virtual-time-budget=5000 --window-size=1200,627 --screenshot="$PWD\remotemedia-site\assets\og-image.png" http://localhost:8791/og.html
```

## Design notes

- The pipeline graphic in the hero is the one bold element on the page. Its four colours mean something (audio, model, video, network) and appear nowhere else.
- Fonts: Bricolage Grotesque for headings, Atkinson Hyperlegible for body text, IBM Plex Mono for code only. All load from Google Fonts.
- Every claim on the page comes from your repos and benchmarks. Re-check the "Measured" table and the model list before each update.
