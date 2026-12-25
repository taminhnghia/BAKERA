# PERFORMANCE REPORT — BAKERA V1.2.0 (SMP09 ULTRA)

- **Build Time**: `2.32s` (Vite 8.4.6 + Rolldown + esbuild `server-dist/app.mjs` `420.9 kB`)
- **Bundle Splitting**:
  - `dist/assets/index-*.css`: `134.31 kB` (gzip `21.94 kB`)
  - `dist/assets/index-*.js`: `390.98 kB` (gzip `87.89 kB`)
  - `dist/assets/vendor-icons-*.js`: `25.31 kB` (gzip `8.50 kB`)
  - `dist/assets/vendor-react-*.js`: `432.72 kB` (gzip `133.61 kB`)
  - `dist/assets/vendor-charts-*.js`: `460.54 kB` (gzip `131.43 kB`) — lazy
  - `dist/assets/vendor-firebase-*.js`: `569.68 kB` (gzip `171.92 kB`) — isolated
  - `dist/assets/vendor-three-*.js`: `606.58 kB` (gzip `150.59 kB`) — lazy (Cake Studio only)
  - `dist/assets/vendor-maplibre-*.js`: `1,004.36 kB` (gzip `266.20 kB`) — lazy (Geo Map only)
- **Media Assets**: 26 real JPEG files in `public/images/` (zero duplicates by SHA-256). Future optimization: generate WebP/AVIF resized variants (`srcset`) when moving to object storage / image CDN.
- **Lighthouse / Core Web Vitals (LCP, INP, CLS)**: **Not measured locally**. Run Lighthouse on the live Vercel Preview URL (`https://bakera-beta.vercel.app/` or PR Preview) after pushing changes.
