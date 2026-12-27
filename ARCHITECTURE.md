# Architecture

Next.js App Router statically exports a page shell. The browser loads components/editor.tsx and reads validated URL options via lib/avatar.ts. The URL holds the current state and the tab keeps edit history in memory.

The catalog in lib/options.json comes from Avataaars revision 93aa902c729b1a9eaf2b5917c6d1ebe9de32af75. The isolated renderer package bundles avataaars 2.0.0, React 17 and React DOM into lib/render.js using esbuild during installation. The app uses React 19. Only configuration and SVG strings cross this boundary.

Both builds consume pinned upstream TSX and apply renderer/paint.js at build time. When a solid placeholder and a color overlay use the same path and mask, only the overlay paints the edge. For facial hair the original fill remains a fallback if the selector has no overlay. The image API uses a versioned internal cache key. Run npm run renderer after changing the web transform. The visual reference is generated independently from upstream SVG markup in tests/reference-svg.mjs.

Image elements isolate SVG mask IDs. PNG uses a 4x canvas. SVG export includes the upstream library license in an XML comment. The public licenses directory ships with the static output.

Cloudflare Workers serves out/ on avatar.keacore.com. app/manifest.ts registers standalone and maskable icons based on app/icon.svg. The manifest does not provide offline caching.

## Version 1

The static editor shares lib/config.ts with worker/index.js. Cloudflare routes /api/svg and /api/png to the Worker. It canonicalizes the input, renders the original SVG and optionally rasterizes it using resvg WASM. The static editor needs no server to draw avatars.

The separate React library in packages/keaavatar uses the host React instance. renderer/package-build.js bundles the pinned upstream TSX art with a modern selector and scoped SVG IDs. Generated files stay in dist and ship in the release archive. The browser editor retains its isolated React 17 renderer.

The package prepack hook rebuilds the ESM and CommonJS entries and their declarations. React 18 and 19 use useId. React 17 derives its initial prefix from the artwork options, then assigns an instance ID on mount. Supply a unique idPrefix for identical server-rendered React 17 siblings and independent roots. The build removes unused design IDs and dangling mask references. The public catalog types come from lib/options.json and packages/keaavatar/pieces.json. The library uses the same lists to validate partial selections. The package build inserts namespaced title and description nodes into both SVG roots. The wrapper filters root props and handles decorative mode and sizing.

Brand artwork comes from Coolicons 5.5.0 Duotone Round face-wink in design/face-wink.svg. Light uses #7008e7 on white (7.30:1) and #f5f3ff fill at 20%. Dark uses #c4b4ff on #0a0a0a (10.67:1) and #2f0d68 fill at 20%. The dark stroke measures 5.12:1 on #41464e. The header follows the saved theme, the SVG favicon follows browser appearance. The family footer uses the KeaCore Standard mark.
