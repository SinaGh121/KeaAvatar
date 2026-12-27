# Architecture

Next.js App Router statically exports a page shell. The browser loads components/editor.tsx and reads validated URL options via lib/avatar.ts. The URL holds the current state and the tab keeps edit history in memory.

The catalog in lib/options.json comes from Avataaars revision 93aa902c729b1a9eaf2b5917c6d1ebe9de32af75. The isolated renderer package bundles avataaars 2.0.0, React 17 and React DOM into lib/render.js using esbuild during installation. The app uses React 19. Only configuration and SVG strings cross this boundary.

Image elements isolate SVG mask IDs. PNG uses a 4x canvas. SVG export includes the upstream library license in an XML comment. The public licenses directory ships with the static output.

Cloudflare Workers serves out/ on avatar.keacore.com. app/manifest.ts registers standalone and maskable icons based on app/icon.svg. The manifest does not provide offline caching.
