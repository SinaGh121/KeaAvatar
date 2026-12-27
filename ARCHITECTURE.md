# Architecture

Next.js App Router statically exports a page shell. The browser loads components/editor.tsx and reads validated URL options via lib/avatar.ts. The URL holds the current state and the tab keeps edit history in memory.

The catalog in lib/options.json comes from Avataaars revision 93aa902c729b1a9eaf2b5917c6d1ebe9de32af75. The isolated renderer package bundles avataaars 2.0.0, React 17 and React DOM into lib/render.js using esbuild during installation. The app uses React 19. Only configuration and SVG strings cross this boundary.

Image elements isolate SVG mask IDs. PNG uses a 4x canvas. SVG export includes the upstream library license in an XML comment. The public licenses directory ships with the static output.

Cloudflare Workers serves out/ on avatar.keacore.com. app/manifest.ts registers standalone and maskable icons based on app/icon.svg. The manifest does not provide offline caching.

## Version 1

The static editor shares lib/config.ts with worker/index.js. Cloudflare routes /api/svg and /api/png to the Worker. It canonicalizes the input, renders the original SVG and optionally rasterizes it using resvg WASM. The static editor needs no server to draw avatars.

The separate React library in packages/keaavatar uses the host React instance. renderer/package-build.js bundles the pinned upstream TSX art with a modern selector and scoped SVG IDs. Generated files stay in dist and ship in the release archive. The browser editor retains its isolated React 17 renderer.

The package prepack hook rebuilds the ESM and CommonJS entries and their declarations. React 18 and 19 use useId. React 17 derives its initial prefix from the artwork options, then assigns an instance ID on mount. Supply a unique idPrefix for identical server-rendered React 17 siblings and independent roots. The build removes unused design IDs and dangling mask references. The public catalog types come from lib/options.json.

Brand artwork comes from Coolicons 5.5.0 Duotone Round face-wink in design/face-wink.svg. Light uses #1447e6 on white (6.83:1) and #eff6ff fill at 20%. Dark uses #8ec5ff on #0a0a0a (10.92:1) and #162456 fill at 20%. The dark stroke measures 5.24:1 on #41464e. The header follows the saved theme, the SVG favicon follows browser appearance. The family footer uses the KeaCore Standard mark.
