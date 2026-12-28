# Changelog

## Unreleased

- Grouped editable links, image links and codes under Share. Restored the current portrait when returning from the documentation.
- Simplified downloads and mobile navigation, added a sticky mobile preview, hair filters and close-ups for facial choices.
- Kept dialog titles and close controls visible during scrolling and moved clipboard feedback to the active control.

- Added searchable third-party notices for both npm lockfiles and linked them from Credits & licenses.

- Moved each palette above its choices. Desktop lists scroll independently while mobile keeps page scrolling.

- Added the KeaAvatar editor with local Avataaars rendering, visual choices, history, sharing, dark mode and SVG and PNG export.
- Included original artwork and generator credits and MIT notices.
- Added the web manifest, homescreen icons, Sora wordmark and Cloudflare custom domain configuration.

## 2.0.1 (unreleased)

- Copy a short prompt linking to the generated photo guide. Keep the full catalog prompt available offline and as the package default.

- Resolve partial links, presets, seeds and code overrides consistently across the editor, Share, photo matching and the package. Preserve classic defaults for partial JSON.
- Repair the package README and put installation and a React example first.
- Run checkout and Node setup on the Node 24 action runtime.

## 2.0.0 - 2026-12-27

- Added six skin tones for a total of 13. The new tones use 16-character K5 codes.
- Simplified Low Fade, Rimless, Varsity Jacket and Open Overshirt. Updated the editor and photo matching references.

### Breaking changes and migration

Remove `noseType` from React props. The original Avataaars nose is now used throughout. Update direct props using these replacements. Older codes (K1 through K4), links and pasted configurations apply them automatically.

- `ShortHairBuzzCut` becomes `ShortHairTheCaesar`
- `Relaxed` becomes `Default`
- `OneRaised` becomes `UpDownNatural`
- `ClosedNeutral` becomes `Serious`
- Dense freckles become light freckles.

## 1.8.0 - 2026-12-27

- Added local photo matching with an external assistant, copyable prompts, an offline reference sheet, preview and undo. Share also accepts JSON.
- Added the optional keaavatar/ai entry and generated AI reference assets with catalog consistency checks.

### Facial details included from the unpublished 1.7.0 candidate

- Added three nose shapes, light and dense freckles, and seven frame colors across all ten glasses designs.
- Added optional detail props, editor controls, image query parameters and K4 sharing. Original choices keep their existing codes and seeded output.

## 1.6.0 - 2026-12-27

- Reduced synchronous bundle size with lossless SVG path storage and shared layer ID prefixes.
- Added typed preloadAvatar to keaavatar/lazy for parallel model imports.
- Deferred offscreen picker artwork and prioritized the editor preview.
- Updated the integration guide and added release checks for bundle sizes, preloading, editor behavior and all three image API code formats.

## 1.5.0 - 2026-12-27

- Added ThickNatural eyebrows and a ClosedNeutral mouth. Portraits using either new option use K3 codes.
- Added StubbleLight and StubbleHeavy with K2 codes. Existing selections keep K1 codes.
- Aligned the Polo neckline with its collar so the shirt no longer fills the V opening.

## 1.4.0 - 2026-12-27

- Added /docs with live examples, project integration guides and code copying.
- Added 13-character avatar codes, short editor and image links, and encodeAvatar/decodeAvatar helpers. Existing expanded URLs and seeded generation are unchanged.

## 1.3.0 - 2026-12-27

- Added 25 original models including Swept Back to the editor and React builds. Seeded selection still uses the original pool.
- Added a usage guide for downloads, editable links, embeds and React. Eye thumbnails now show expressions without glasses.

## 1.2.1 - 2026-12-27

- Fixed skin-colored fringes along clothing edges in the React package, editor and image API.
- Restored the rim shadow filter on WinterHat1, WinterHat3 and WinterHat4.
- Added shoulder regression tests for all nine outfits across three browser engines and PNG rendering.

## 1.2.0 - 2026-12-27

- Added the optional ESM entry `keaavatar/lazy` for selective model loading and deduplicated long SVG paths without changing geometry.
- Added a standalone catalog with swatches, versioned presets, and optional seeded generation. The editor and image API support seed and preset queries.
- Shared the package renderer with the editor and Worker. Updated the image cache key and kept legacy option defaults.
- Added upstream source and declaration checks, bundle size limits and three-way pixel comparisons.

## 1.1.0 - 2026-12-27

- Added strict configuration types, per-option types, validateAvatarConfig and development warnings. Existing dynamic string props remain supported.
- Added accessible SVG names, descriptions, decorative mode, square sizing, CSS length support for pieces and selected SVG attributes. Added browser, PNG and independent editor checks.

## 1.0.2 - 2026-12-27

- Fixed edge halos on hair, hats, facial hair, skin, clothing and the circle background in the React package and web renderer. Preserved the original beard shades when SilverGray has no overlay.
- Added edge checks against transparent, dark and white backgrounds.
- Updated the web image cache key and included the violet website icons.

## 1.0.1 - 2026-12-27

- Fixed ESM and CommonJS type resolution, React 17 hydration and SVG references.
- Added stable ID prefixes, SVG sizing and accessibility props, catalog validation and defaults for unsupported choices.
- Added a prepack build and verified the archive with isolated React 17, 18 and 19 consumers.
- Added package-specific third-party notices to the npm distribution.

## 1.0.0

- Added the React package, individual Piece rendering, migration guide and copyable React, HTML and image URLs.
- Added Cloudflare SVG and PNG endpoints with validated avatar parameters.
- Restored legacy partial-link defaults and standalone render mode.
- Aligned the brand, footer, web icons and share image with the KeaCore website system.
