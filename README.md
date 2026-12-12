# Scan & Print Counter (OpenStreetMap + UPI QR) — GitHub + Cloudflare Pages

## Files Included
- `index.html` — Complete Scan & Print Counter web app with an interactive OpenStreetMap (Leaflet) counter map, PDF page count & custom range calculator, bulk discounts, UPI QR generator, and order slip printing.
- `_headers` — Security & caching headers for Cloudflare Pages.
- `_redirects` — Clean fallback routing for Cloudflare Pages.

## Deploy on GitHub + Cloudflare Pages
1. Create a new repository on **GitHub** (public or private) and push `index.html`, `_headers`, and `_redirects` to the `main` branch.
2. Sign in to the **Cloudflare Dashboard** and go to **Compute & AI → Workers & Pages** (or **Workers & Pages**).
3. Click **Create**, choose **Pages**, and connect your **GitHub** account and repository.
4. Keep **Build command** empty (static site) and set **Build output directory** to `/` (root).
5. Click **Save and Deploy** to publish on your `*.pages.dev` URL, and optionally attach a custom domain under the project's **Custom domains** tab.
