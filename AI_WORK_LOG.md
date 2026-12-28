# AI work log

## Initial implementation

Initialized the official Next.js and shadcn template. Rewrote the editor around the original Avataaars package, isolated its React dependency, and added browser and renderer regression tests. Kept the upstream notices in the distributable site.

## Publication

Verified the production build, 163 renderer comparisons, two Chrome tests and live HTTPS assets. Deployed static output directly with Wrangler. No GitHub Actions workflows or queued jobs were present before the first push. No Actions usage expected. Billing was not checked.

## Version 1

Checked 163 original SVG outputs, 176 React pixel comparisons, four browser flows, live image routes and the package on React 17, 18 and 19. Deployed with Wrangler. No Actions workflows or queued jobs before the release push. Registry publication requires npm authentication.

## Editor scrolling

Verified the four desktop palettes and mobile page layout. All five browser tests passed. No Actions workflows or queued jobs before the UI push.

## npm release

Published keaavatar 1.0.0 as latest. Verified the registry checksum against the GitHub archive and rendered a portrait after a clean install under both names. Documentation-only push with no Actions workflows or queued jobs.

## npm links

Added the package link and a separate React install command. Verified both clipboard actions at 320px and 1280px. No Actions workflows or queued jobs before push.

## Dependency notices

Generated THIRD_PARTY_NOTICES.md from both lockfiles and official license sources. Checked the static route, 636 package versions, notice anchors, renderer comparisons, lint, types and browser tests. No Actions workflows or queued jobs before the push.

## npm package notices

Added package-specific notices to the npm file list and README. Built the library and verified the notices, both licenses and README byte for byte in a temporary npm archive. No version change or publication.

## Violet app icon

Updated app/icon.svg, public marks, PNG assets and palette notes. Verified the deployed assets, light and dark headers and API. Lint, types, pixel checks and production build passed. The desktop palette test failed once and passed three isolated retries.

## React 1.0.1 local candidate

Updated packages/keaavatar (entry, selector, manifest and README), renderer/package-build.js, root scripts, tests/compatibility.mjs, tests/package.mjs and project notes. Fixed module declarations, hydration, SVG references, accessibility props and invalid selection fallbacks. Identical React 17 SSR siblings need distinct idPrefix values before mount.

Lint, types, production build, six browser tests, 163 renderer cases and 387 pixel comparisons passed. Verified archive contents, alias imports, NodeNext, bundler resolution and Chrome hydration in isolated React 17.0.2, 18.3.1 and 19.3.1 installations. The final archive matched the tested SHA-512 digest. No publication or deployment.

## 1.0.1 release preparation

Verified all 12 archive files against the tested package. No GitHub Actions workflows or queued jobs were present before the release push. Used the same archive for npm staging and GitHub.

## 1.0.2 local artwork fix

Reviewed 113 upstream avatar TSX files and identified 46 duplicated paint layers. Updated renderer/paint.js, both renderer builds, renderer/index.js, the package selector and manifest, the Worker cache key, root test command, render and compatibility tests, and project notes. No changes to the upstream dependency.

Checked 163 SVG comparisons, 393 React pixel cases, Chrome hair edges at three sizes on transparent, dark and white backgrounds, the local Worker API and an editor SVG download. Lint, types, six browser tests, production build and packed React 17/18/19 fixtures passed. The local 1.0.2 archive matched the tested digest. No publication or deployment.

## 1.0.2 release preparation

Verified the tested archive digest and all 12 files before staging on npm. Confirmed all nine previously deployed violet brand assets match the repository changes. No GitHub Actions workflows or queued jobs were present before the release push.

## Local 1.1.0 library

Updated packages/keaavatar/{index.jsx,pieces.json,package.json,README.md} and renderer/package-build.js for typed selections, validation, development diagnostics, SVG metadata and sizing. Updated package.json, tests/library.mjs and tests/package.mjs for browser, PNG, TypeScript and packed React fixtures. Updated README.md, ARCHITECTURE.md, TASKS.md, CHANGELOG.md and this log. No publish or deployment.

Lint, typecheck, production build, 163 web renders, 393 React pixel cases and six site tests passed. Checked React 17, 18 and 19 installations and hydration. Chrome, Firefox and WebKit passed the 25-SVG StrictMode probe. The first store emitted 64 notifications including initialization and 25 more on update. React Profiler recorded two commits in each phase. Preserved the existing notification contract.

## 1.1.0 release preparation

Verified the rebuilt archive against the tested SHA-512 digest and checked a legacy portrait and accessories piece across 1.0.2 and 1.1.0. Staged the same 12-file npm archive for public approval. Checked GitHub Actions workflows and queued runs before pushing.

## Local 1.2.0 candidate

- Catalog and links: lib/catalog.ts, lib/config.ts, lib/avatar.ts, components/editor.tsx and worker/index.js. Added optional seeds, three versioned combinations of existing layers and explicit overrides. Bumped the expanded image cache key.
- Library and build: package.json, packages/keaavatar/{package.json,index.jsx,selector.jsx}, renderer/{build.js,index.js,package-build.js,paint.js}. Added a React-free entry, a removable ESM component graph, source and declaration digest checks and a count of 46 paint replacements. Compared three render paths before switching web rendering to the package.
- Tests: tests/{render.mjs,compatibility.mjs,package.mjs,catalog.spec.ts}. Docs: README.md, packages/keaavatar/README.md, ARCHITECTURE.md, CHANGELOG.md, TASKS.md and AI_WORK_LOG.md.
- Verified lint, typecheck, production build, seven site tests, 163 exact SVG matches, 398 pixel checks and the three-engine library suite. Local Wrangler returned matching SVG and PNG bytes for compact and expanded seed and preset requests. Packed installs passed on React 17, 18 and 19 including types, hydration and legacy aliases.
- esbuild 0.28.2 minified browser gzip bytes with React external: Avatar 116624, Piece 116627, AvatarStyle 1472, full catalog 2048. Kept synchronous artwork loading. The local 251657-byte archive matched the tested digest. No publishing, push or deployment.

## 1.2.0 selective loading follow-up

Updated renderer/{layers.js,package-build.js}, packages/keaavatar/{index.jsx,selector.jsx,package.json,README.md}, tests/{lazy.mjs,package.mjs}, README.md, ARCHITECTURE.md, TASKS.md, CHANGELOG.md and this log. Proposed artwork additions are separate from implementation.

The replacement local archive is 244978 bytes. Installed fixture sizes in gzip bytes: synchronous Avatar 114890, Piece 114892, lazy entry 8253, lazy studio-v1 including eight selected models and shared dependencies 17963. React is external. Browser network tests in Chrome checked isolated eye loading, changes and preset parity on React 17-19. Lint, typecheck, production build, seven site tests, 163 SVG comparisons, 398 pixel checks and the three-engine library suite passed. No publication or deployment.

## 1.2.0 release preparation

Verified the 141-file archive against the tested digest and staged it on npm. Checked remote main, tags and Actions before pushing. Deployed Cloudflare version cef83781-2a47-4b1f-b4f0-19b6fab79e5a. Updated tests/api.mjs to check the scoped LongHairBob path instead of the removed design label. Updated README.md and CHANGELOG.md for the release.

## 1.2.1 local edge audit

Confirmed 1.2.0 on npm. Reviewed contact sheets for 163 catalog choices on dark, white and transparent backgrounds. Updated packages/keaavatar/selector.jsx and renderer/package-build.js to mask covered shoulders and correct three winter hat filter references. Bumped packages/keaavatar/package.json locally and invalidated old render keys in worker/index.js.

Added tests/edges.mjs and updated tests/library.mjs, tests/compatibility.mjs and tests/reference-svg.mjs. Checked all nine outfits with two skin tones at four widths on three backgrounds in Chromium, Firefox and WebKit, plus PNG at 528px. Lint, typecheck, production build, seven editor tests, 398 pixel comparisons and packed React 17-19 tests including lazy loading passed. Updated ARCHITECTURE.md, TASKS.md and CHANGELOG.md. Local archive 245754 bytes. No 1.2.1 publication or deployment.

## 1.2.1 release preparation

Staged the verified 141-file archive on npm and prepared the v1.2.1 notes in CHANGELOG.md. Rechecked lint, types, 163 SVGs, 398 pixel comparisons, seven editor tests, the production build and the Cloudflare dry run. No storage or API migration is required.

## 1.3.0 local artwork pilot

Added four SVG layers under renderer/artwork (ShortHairLowFade.jsx, DenimJacket.jsx, ThinRectangle.jsx and ClosedSmile.jsx). Registered them in lib/originals.json, lib/catalog.ts, renderer/layers.js and renderer/package-build.js. Updated components/editor.tsx and packages/keaavatar/{selector.jsx,package.json,README.md}. Documented the pilot in ARCHITECTURE.md, TASKS.md and CHANGELOG.md.

Compared each pilot with two original models and reviewed combinations across seven skin colors, light, dark and transparent backgrounds and circle crops. Increased seam contrast on light denim. At thumbnail size the fade is closest to The Caesar. Compared 10,000 seeds against the local 1.2.1 release archive without differences.

Updated tests/editor.spec.ts, tests/render.mjs and tests/lazy.mjs. Lint, typecheck, production build, eight editor/site tests, 167 SVG checks, 398 legacy pixel comparisons, three browser engines and packed React 17-19 tests passed. Gzip fixture sizes were 116151 bytes for Avatar and 8650 bytes for the lazy entry. Local only. No publication or deployment.

## 1.3.0 local catalog and usage guide

Refined the Low Fade gradient and simplified the denim seams. Expanded lib/originals.json and renderer/artwork/*.jsx to 24 models with shared Hair and Garment helpers. Added an introduction and usage dialog in app/page.tsx. Updated components/editor.tsx to keep glasses off eye thumbnails and prevent an outgoing panel from briefly moving the active palette. Updated ARCHITECTURE.md, TASKS.md, CHANGELOG.md and packages/keaavatar/README.md.

Updated tests/editor.spec.ts, tests/render.mjs, tests/lazy.mjs and tests/package.mjs. The measured synchronous gzip size of 119568 bytes exceeded the pre-expansion limit of 116624. Allowed 5000 bytes over the 115069 byte release baseline for the 24 additions. Lazy entry measured 9172 bytes with its original limit. Verified packed React 17-19 lazy selections, 187 SVG comparisons, 336 model/tone/style cases, 398 legacy comparisons, nine site tests, three browser engines, lint, types and a production build. Checked the exported editor and usage dialog in Chrome at 320 and 1280 pixels. Local only.

## Swept Back addition

Added renderer/artwork/LongHairSweptBack.jsx and registered LongHairSweptBack in lib/originals.json as the 25th new model. Updated packages/keaavatar/README.md, ARCHITECTURE.md, TASKS.md, CHANGELOG.md and model counts in tests/package.mjs. The editor uses the shared catalog. No photo or personal preset was added.

Verified all four hair paths against the concept and tested color changes, URL restoration and PNG/SVG downloads in the local production build. Lint, types, 188 SVG comparisons, 398 legacy comparisons, nine site tests, three browser engines, production build and packed React 17-19 tests passed. Synchronous gzip 119827 bytes, lazy entry 9195 bytes. No publication or deployment.

## 1.3.0 release preparation

Verified the 168-file archive against the tested SHA-512 digest and staged it for public npm publication. Confirmed the upstream branch, tag availability and workflow triggers. Updated README.md, CHANGELOG.md and TASKS.md for the release. The archive contains only distribution files, package metadata, licenses, notices and documentation.

## 1.4.0 local documentation and avatar codes

Added a static usage guide with live examples and copy controls, linked from How to use. Added versioned K1 codes for all 14 avatar fields, local library helpers, editor import and sharing, and SVG/PNG query support. Preserved expanded links. Opening a preview uses a full navigation so the editor reads the selected avatar from the new URL before initializing history.

Changed files
- app/page.tsx, app/docs/page.tsx, app/docs/examples.tsx
- components/editor.tsx, components/site-shell.tsx, components/avatar-code-dialog.tsx, components/ui/native-select.tsx
- lib/catalog.ts, lib/config.ts, worker/index.js, renderer/package-build.js
- packages/keaavatar/package.json, packages/keaavatar/README.md
- tests/render.mjs, tests/api.mjs, tests/catalog.spec.ts, tests/docs.spec.ts, tests/package.mjs
- README.md, ARCHITECTURE.md, PROJECT_SPEC.md, TASKS.md, CHANGELOG.md, AI_WORK_LOG.md

Verified 10,000 random round trips, packed package consumers on React 17-19, browser rendering and local Worker output parity. No deployment or publication.

## 1.4.0 release preparation

Verified the tested archive digest and staged keaavatar@1.4.0 for npm approval. The production 1.3.0 and local 1.4.0 SVG responses matched for the same expanded Swept Back URL. All 11 site tests, lint, type checks, production export and the docs-to-editor navigation check passed.

## Production documentation navigation

Published GitHub release v1.4.0 and verified the image API on avatar.keacore.com. A production navigation requested an unavailable static route segment before falling back to HTML. Changed components/site-shell.tsx to navigate directly to /docs. Lint, type checks, build and both documentation tests passed.

## Local stubble and Polo adjustments

Added two stubble densities and aligned the Polo opening with its collar. Kept the original Stubble and K1 mapping. New facial hair choices use K2. Verified 190 SVG comparisons, 398 compatibility cases, PNG neckline pixels, 11 browser tests, React 17-19 package tests, lint, types, production build and local SVG/PNG equivalence. No release or deployment.

Changed files
- renderer/artwork/StubbleLight.jsx, renderer/artwork/StubbleHeavy.jsx, renderer/artwork/Polo.jsx
- lib/originals.json, lib/catalog.ts, app/docs/examples.tsx
- tests/render.mjs, tests/docs.spec.ts, tests/edges.mjs, tests/package.mjs
- packages/keaavatar/README.md, ARCHITECTURE.md, TASKS.md, CHANGELOG.md, AI_WORK_LOG.md

## Connected light stubble

Joined both moustache tips to the jaw in renderer/artwork/StubbleLight.jsx at the original 22% opacity. Updated the image cache revision in worker/index.js and ARCHITECTURE.md after reproducing a stale response. Verified connected pixels at widths 66, 132, 264 and 528, renderer parity, local image API, lint, types, site tests and production build. Local only.

## Local thick brows and closed neutral mouth

Added renderer/artwork/ThickNatural.jsx and renderer/artwork/ClosedNeutral.jsx. Registered them in lib/originals.json. Updated lib/catalog.ts to preserve K1/K2, support K3 for new selections and omit unused presets and format data from component-only bundles. Updated tests/render.mjs, tests/docs.spec.ts, tests/package.mjs, packages/keaavatar/README.md, ARCHITECTURE.md, TASKS.md, CHANGELOG.md and AI_WORK_LOG.md.

Compared both portraits using identical settings for the other 12 fields. Verified 2,100 combinations, lint, types, 192 SVG comparisons, 398 compatibility checks, 11 site tests, production build and packed React 17-19 consumers. Synchronous component 119999 gzip bytes. No deployment or publication.

## 1.5.0 release preparation

Updated packages/keaavatar/package.json, CHANGELOG.md, README.md and app/docs/page.tsx for version 1.5.0. Verified the release archive matches the tested SHA-512 digest. React 17-19, lint, type checks, production export and local SVG and PNG comparisons passed for K1, K2 and K3. The 1.4.0 npm stage was still pending at preparation time.

## Get code dialog overflow

Constrained the grid track in components/embed.tsx and wrapped long snippets without changing copied text. Added regression coverage in tests/editor.spec.ts. Verified all four tabs in Chrome at 320 and 1440 CSS pixels in light and dark modes. No horizontal overflow. Escape returned focus to the trigger. All 12 browser tests, renderer comparisons, lint, type checks and production build passed.

## Editor usability and mobile layout

Updated the web editor and documentation locally. Share accepts validated avatar codes and editable or image links. The guide carries a compact return code without storing history. All four dialogs share a scrollable body. On narrow screens the editor shows a compact preview with the tabs as the large portrait leaves view. Hair filters and face close-ups only affect the picker. Added browser regressions for link restoration, documentation navigation, filters, previews, short dialogs and clipboard failures. No renderer, package or deployment changes.

## 1.6.0 local candidate

Prepared the React archive and static site locally. Compared the main entry using the minified esbuild consumer fixture with React external. Raw JS went from 355,208 to 296,419 bytes and gzip from 119,999 to 117,445 bytes. The lazy fixture measured 9,102 gzip bytes initially and 18,632 with the studio portrait. Chunk hashes can shift compressed sizes slightly. The npm archive includes both module formats and all artwork.

Matched 576 preset and option combinations against the local 1.5.0 archive. In a local Chrome run with K3F3MYNNKARAB, the hair grid initially rendered 20 of 44 thumbnails at 390 by 844 and 28 at 1280 by 720. Added regression checks for offscreen choices and a hydration guard on the preset selector. The workflow is read-only and has not run on GitHub.

## 1.6.0 release preparation

Verified the release archive against the tested SHA-512 digest. All 18 site checks, the repeated documentation test, local Worker API checks, React 17-19 package fixtures, lint, type checks and static export passed. The main branch verification workflow has read-only permissions. Site deployment and registry publication are separate steps.

## 1.7.0 local candidate

Added optional nose shapes, freckles and frame colors across the editor, documentation and package. Compared 576 SVGs and codes plus 100 seeds against the 1.6.0 archive. Checked K4 in the local SVG and PNG Worker and reviewed the mobile and desktop pickers. No publication or deployment.

## 1.8.0 local candidate

Added the isolated keaavatar/ai entry, local photo suggestion preview, JSON import, guide and generated reference assets. Registered the maintenance rule in AGENTS.md. Verified 207 distinct choices within their groups, 398 compatibility checks, 21 browser tests, lint, types, production build and local Worker routes. Checked React 17-19 packed installs and Chromium, Firefox and WebKit library tests. The local archive matches the tested package digest. Tests use sample assistant responses. No external model received photos. No publication or deployment.

## 1.8.0 release preparation

Combined the unpublished 1.7.0 facial details and 1.8.0 assistant workflow into one release from 1.6.0. Verified the tested archive and staged it under the latest tag for npm approval. The push workflow only runs verification. The Cloudflare Worker and static assets are released separately.

## 2.0.0 portrait details

Removed custom face shapes, noses, Relaxed, Buzz Cut, One Raised, Closed Neutral and dense freckles. Simplified four designs and preserved retired code slots for imports. Updated references, editor, docs and tests. Prepared the major release and migration notes. Shortened the editor title and added the package version to the footer.

## 2.0.1

Shared the editor URL resolver with photo matching and Share. Preserved partial JSON behavior and added cross-entry regression checks. Repaired the package README and upgraded checkout and setup-node to v7. Added a short prompt linked to the generated guide and retained the full offline prompt. Verified 23 browser tests, React 17-19 package checks, image endpoints and archive integrity for release.
