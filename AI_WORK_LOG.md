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
