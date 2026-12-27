# KeaAvatar

Independent browser-based editor for Avataaars. Customize a portrait, share a link or download a PNG or SVG. All rendering runs locally.

## Development

Use Node.js 22 LTS or later and npm. Run `npm ci` followed by `npm run dev`. The install script installs the locked renderer dependencies and generates the local rendering module. Run `npm run build` to produce the static site in `out/`. Serve the whole directory at the site root, including licenses.

Run `npm run lint`, `npm run typecheck` and `npm test`. Browser tests use installed Google Chrome and port 3198.

## Credits and licenses

- [Avataaars artwork](https://avataaars.com/) by Pablo Stanley.
- [Avataaars React library](https://github.com/fangpenlin/avataaars) by Pablo Stanley and Fang-Pen Lin. [Full MIT notice](public/licenses/avataaars.txt).
- [Original generator](https://getavataaars.com/) and [source](https://github.com/fangpenlin/avataaars-generator) by Fang-Pen Lin. [Full MIT notice](public/licenses/avataaars-generator.txt).
- [Renderer dependencies](public/licenses/renderer.txt) and [Geist font](public/licenses/geist.txt).

KeaAvatar is independently maintained. Preserve the original notices when redistributing the project.
## Publication

[Open KeaAvatar](https://avatar.keacore.com/) or browse the [source](https://github.com/SinaGh121/KeaAvatar). Original KeaAvatar code is available under the [MIT license](LICENSE). The wordmark uses [Sora](public/licenses/sora.txt).

To migrate a complete getavataaars.com editor link, keep its query string and replace the origin with https://avatar.keacore.com. Missing or unknown values use KeaAvatar defaults. The editor URL serves HTML. Download an image to embed it. This repository does not publish an npm component or provide an image endpoint.

Maintainers can build locally and run `npx wrangler@4.177.0 deploy` with the authorized Cloudflare account. Deployment is independent of Git pushes.
