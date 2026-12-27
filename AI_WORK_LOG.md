# AI work log

## Initial implementation

Initialized the official Next.js and shadcn template. Rewrote the editor around the original Avataaars package, isolated its React dependency, and added browser and renderer regression tests. Kept the upstream notices in the distributable site.

## Publication

Verified the production build, 163 renderer comparisons, two Chrome tests and live HTTPS assets. Deployed static output directly with Wrangler. No GitHub Actions workflows or queued jobs were present before the first push. No Actions usage expected. Billing was not checked.

## Version 1

Checked 163 original SVG outputs, 176 React pixel comparisons, four browser flows, live image routes and the package on React 17, 18 and 19. Deployed with Wrangler. No Actions workflows or queued jobs before the release push. Registry publication requires npm authentication.

## Editor scrolling

Verified the four desktop palettes and mobile page layout. All five browser tests passed. No Actions workflows or queued jobs before the UI push.
