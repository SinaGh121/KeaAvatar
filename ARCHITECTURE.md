# Architecture

Next.js App Router statically exports a page shell. The browser loads components/editor.tsx and reads validated URL options via lib/avatar.ts. The URL holds the current state and the tab keeps edit history in memory. The guide passes the current avatar to /docs?avatar=<code> for return links. Direct visits to /docs and explicit example links stay independent. The Share dialog validates pasted editor and image URLs locally before applying changes through the same history path.

The catalog in lib/options.json comes from Avataaars revision 93aa902c729b1a9eaf2b5917c6d1ebe9de32af75. The renderer builds the package from pinned avataaars 2.0.0, then bundles its ESM component with isolated React 17 and React DOM into lib/render.js for both the website and Worker. The app uses React 19. Only configuration and SVG strings cross this boundary.

Both builds consume pinned upstream TSX and apply renderer/paint.js at build time. When a solid placeholder and a color overlay use the same path and mask, only the overlay paints the edge. For facial hair the original fill remains a fallback if the selector has no overlay. The image API uses a versioned internal cache key. Run npm run renderer after changing the web transform. The visual reference is generated independently from upstream SVG markup in tests/reference-svg.mjs.

Image elements isolate SVG mask IDs. PNG uses a 4x canvas. SVG export includes the upstream library license in an XML comment. The public licenses directory ships with the static output.

Cloudflare Workers serves out/ on avatar.keacore.com. app/manifest.ts registers standalone and maskable icons based on app/icon.svg. The manifest does not provide offline caching.

## Version 1

The static editor shares lib/config.ts with worker/index.js. Cloudflare routes /api/svg and /api/png to the Worker. It canonicalizes the input, renders the original SVG and optionally rasterizes it using resvg WASM. The static editor needs no server to draw avatars.

The separate React library in packages/keaavatar uses the host React instance. renderer/package-build.js bundles the pinned upstream TSX art with a modern selector and scoped SVG IDs. Generated files stay in dist and ship in the release archive. The browser editor retains its isolated React 17 renderer.

The package prepack hook rebuilds the ESM and CommonJS entries and their declarations. React 18 and 19 use useId. React 17 derives its initial prefix from the artwork options, then assigns an instance ID on mount. Supply a unique idPrefix for identical server-rendered React 17 siblings and independent roots. The build removes unused design IDs and dangling mask references. The public catalog types come from lib/options.json, lib/originals.json and packages/keaavatar/pieces.json. The library uses the same lists to validate partial selections. The package build inserts namespaced title and description nodes into both SVG roots. The wrapper filters root props and handles decorative mode and sizing.

lib/catalog.ts is the shared source for immutable selections, swatches, validation, versioned presets and generation. The package exports catalog modules without React imports. An ESM facade lets bundlers omit the synchronous component graph for metadata imports. The build checks the normalized upstream TypeScript and declaration digest and 46 single-paint replacements. Review source changes and compare reference pixels before updating those checks.

lib/config.ts resolves explicit valid URL choices over a decoded avatar code, then a recognized preset, a seed or the original defaults. Invalid codes yield null, a visible editor warning or an HTTP 400 image response. The Worker caches the expanded config under paint=5. The shared body mask removes skin under clothing edges while preserving the neckline and exposed arms. Seeded output depends on catalog order. Preserve existing preset identifiers when adding revisions.

renderer/layers.js maps the eight model selectors to 133 artwork modules. The 104 upstream models stay pinned. lib/originals.json registers KeaAvatar additions from renderer/artwork by selector and file name. The editor and unseeded generation use the combined catalog. Seeded generation samples only lib/options.json for compatibility and accepts explicit overrides from both sets. The ESM component and lazy entry share selector contexts, default choices and original artwork. The lazy registry uses React.lazy with literal imports. Repeated path strings share modules without rounding. The default component, CommonJS build and static website renderer remain synchronous. Tests exercise actual chunk requests from the installed archive and compare revealed SVG markup with static rendering.

The static /docs route uses the same shell and local SVG renderer as the editor. Its examples generate copyable text directly from catalog data. K1 codes store the mixed-radix index of all 14 fields in ten base-32 digits with a prefix and one check digit. The index fits in a safe integer. Preserve the field order, counts and option prefixes in lib/catalog.ts. K2 reserves 16 facial hair indices. K3 adds a fourteenth eyebrow and fifteenth mouth, keeping the index below 32^10. Use the earliest format that represents all choices and add the zero-based format index to the check digit modulo 32. Reject unused indices and noncanonical codes by re-encoding. No lookup table of user avatars or server storage is needed.

Brand artwork comes from Coolicons 5.5.0 Duotone Round face-wink in design/face-wink.svg. Light uses #7008e7 on white (7.30:1) and #f5f3ff fill at 20%. Dark uses #c4b4ff on #0a0a0a (10.67:1) and #2f0d68 fill at 20%. The dark stroke measures 5.12:1 on #41464e. The header follows the saved theme, the SVG favicon follows browser appearance. The family footer uses the KeaCore Standard mark.

## 1.6.0 loading and rendering

The build encodes eligible decimal tokens in long SVG paths using base 36 and verifies exact expansion before emitting module-level constants. The original source stays unchanged. Each artwork module decodes its paths once. Scoped SVG identifiers use one prefix per layer render.

The ESM lazy registry generates literal import functions in the same order as the catalog. React.lazy and preloadAvatar use those functions and the browser module cache. Preloading selects the upstream fallback for omitted or invalid models and skips hidden graphics, glasses and facial hair. The synchronous and catalog entries do not expose preloadAvatar.

The editor reserves thumbnail dimensions in the grid, observes visibility with a 120 px vertical margin and defers thumbnail updates while keeping selection state, export and the large portrait current. The website and image API continue to render synchronously from the full local catalog.

## 1.7.0 optional details

The web and npm catalogs append the choices from lib/details.json. Seeds sample only the original pool. The shared nose slot retains the upstream drawing by default and includes the small optional cheek marks. Accessory layers receive a validated frame paint while keeping their lenses. No extra dynamic imports are required.

K4 uses the ten K3 body digits with two preceding base-32 digits for the zero-based detail index ((nose * 3 + freckles) * 8 + frame). The check digit includes all twelve digits and the format offset. Decode each segment separately to avoid integer overflow. An all-default extension must use the earliest K1, K2 or K3 format.

## 1.8.0 photo matching

lib/ai.ts is shared by the editor and an isolated ESM/CommonJS package entry using the existing catalog. Only validated catalog settings reach the renderer. The assistant uses expanded links while the parser calculates the canonical code locally. Applying a suggestion uses the editor history. Share and Create from photo both use parseEditorInput. The package validates pasted links before resolving them with readAvatar from lib/config.ts, also used by the editor and Worker. Partial JSON keeps the classic preset. The website copies a short prompt linking to /ai/guide.md by default. The guide and offline copy use the full getAvatarPrompt() output.

npm run renderer builds the library and static SVG renderer, then renderer/reference.js uses Resvg and the installed Geist font to generate public/ai. Static builds and dev startup rerun the generator. /ai/reference lists the catalog with matching PNGs, /ai offers the prompt and local preview, and public/llms.txt links to stable resources. When changing a dependent layer, check its sample context and crop, update matching rules, run tests/ai.mjs and inspect the generated sheet.

## 2.0.0 portrait details

K5 stores the skin tone in the extension. Keep wire radices and retired indices fixed. lib/retired.ts maps former selections to supported values. Validate old codes with their original slots before substitution. The renderer reuses upstream palette geometry with shared catalog swatches.
