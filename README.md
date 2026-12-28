# KeaAvatar

Independent browser-based editor for Avataaars. Customize a portrait, share a link or download a PNG or SVG. Editor previews and downloads run in your browser. The optional image API renders on Cloudflare Workers.

## Documentation and avatar codes

Open `/docs` on a running site for interactive examples. Use **How to use** in the editor to find them.

Use **Share** to copy a short link, avatar code or image URL, or reopen a code or link. **Full link** includes all 16 settings. Example routes for the same classic portrait are `/?code=K14RWVZ563E53`, `/api/svg?code=K14RWVZ563E53` and `/api/png?code=K14RWVZ563E53`. The two image endpoints require the Worker. For local testing, serve the export with Wrangler.

## Portrait details in 2.0.0

Choose six more `skinColor` values (Porcelain, Peach, WarmBeige, Honey, Chestnut and Espresso) under Face.

These choices work as React props and URL parameters. New selections use 16-character K5 codes such as `K50091P944A569N8`. Use 2.0.0 or later to read K5. Existing K1 through K4 codes remain readable.

### Migrating existing portraits

Remove `noseType` and the experimental `faceShape` from React props. Old links, codes and pasted configurations use the original face and nose and apply the following substitutions. Update direct props before upgrading. Sharing again generates a code for the updated portrait.

| Field | Retired | Replacement |
| --- | --- | --- |
| topType | ShortHairBuzzCut | ShortHairTheCaesar |
| eyebrowType | OneRaised | UpDownNatural |
| mouthType | ClosedNeutral | Serious |
| frecklesType | Dense | Light |
| eyeType | Relaxed | Default |


## Photo matching in 1.8.0

Use [Create from photo](https://avatar.keacore.com/ai) with your own vision assistant. Copy the prompt, attach a photo you have permission to share and optionally include the [labeled reference sheet](https://avatar.keacore.com/ai/reference.png). Copy AI prompt links to the [live guide](https://avatar.keacore.com/ai/guide.md). Choose Copy full prompt for assistants without web access to include the catalog directly. Image handling is subject to that service's policies. KeaAvatar processes the pasted result locally. The prompt recommends light freckles when visible.

The optional `keaavatar/ai` entry supports ESM, CommonJS and TypeScript. It has no model, network or React runtime dependency.

```ts
import { getAvatarCatalog, getAvatarPrompt, parseAvatarResponse } from "keaavatar/ai"

const { options, colors, defaults, version, reference } = getAvatarCatalog()
const prompt = getAvatarPrompt("short")
const offlinePrompt = getAvatarPrompt() // Includes the catalog

// Substitute the assistant's text for the sample.
const match = parseAvatarResponse('{"topType":"LongHairSweptBack"}')
if (match) {
  console.log(match.avatar, match.code, match.url)
}
```

Pass a flat object, JSON text, a fenced JSON reply, an avatar code or a KeaAvatar editor or image link. A fenced JSON block takes priority over an accompanying link. Missing JSON fields use `classic-v1`. Links use the same defaults as the editor, including legacy partial links. A code takes precedence over a preset, which takes precedence over a seed. Explicit artwork fields override that selection. Unknown keys, unsupported values, empty selections and text over 16,384 characters return null. Always review the preview. Only use the validated result for rendering and navigation. The returned URL uses the public editor and requires a version that supports the chosen options.

In the editor, paste JSON under Share or use Create from photo to preview before applying. Undo restores the previous portrait. Browse [all visual choices](https://avatar.keacore.com/ai/reference), [catalog JSON](https://avatar.keacore.com/ai/catalog.json) and the [text guide](https://avatar.keacore.com/ai/guide.md).

## Facial details in 1.7.0

Choose **Face** to toggle light freckles. Under **Extras**, choose glasses to show **Frame color**. The original frame paint and lens shading are preserved by default.

```jsx
<Avatar accessoriesType="Round" frameColor="Red" frecklesType="Light" />
```

- `frecklesType` accepts `Blank` or `Light`.
- `frameColor` accepts `Original`, `Black`, `Walnut`, `Gold`, `Silver`, `Red`, `Navy` or `Violet`. Original uses each model's own paint. Hidden frame selections are kept.

Pass these optional fields as props or query parameters. The legacy OptionContext still manages only upstream selectors. Custom details use 15-character K4 codes, for example `K40DB0V7PJD9KJ2`. Allow at least 16 characters in storage. Portraits using supported options retain their existing codes.

## Migrate from Avataaars

- **Editor**. Replace the getavataaars.com origin with https://avatar.keacore.com and keep the query string. With recognized options, missing values use the generator defaults. Opening the site without options shows the KeaAvatar starter portrait.
- **Standalone renderer**. Keep the original [render-only flag](https://avatar.keacore.com/?__render__=1&topType=LongHairBob). Screenshot clients can wait for window.prerenderReady.
- **HTML**. Replace https://avataaars.io/ with https://avatar.keacore.com/api/svg and keep the parameters. Use [Get code](https://avatar.keacore.com/) to copy HTML, JSX or image URLs.
- **React**. Install the package below and change the module specifier from avataaars to keaavatar. Keep the original prop names and casing.

## React

```sh
npm install keaavatar
```

```jsx
import Avatar, { Piece } from "keaavatar"

export function Profile() {
  return (
    <>
      <Avatar avatarStyle="Circle" topType="LongHairBob" hairColor="Brown" />
      <Piece pieceType="top" pieceSize="100" topType="LongHairBob" hairColor="Brown" />
    </>
  )
}
```

For a project with many existing imports, remove the old dependency and install the npm package under the previous name with `npm install avataaars@npm:keaavatar@1`. Use one renderer per app.

The public entry exports AvatarStyle, Piece, Avatar, Option, OptionContext and allOptions. React 19 removed legacy child context. For custom editors use the named Avatar with an optionContext prop or AvatarProvider.Provider. See the typed configs, validateAvatarConfig, accessible sizing and editor examples in the [package notes](packages/keaavatar/README.md). Private deep imports and legacy component instances are outside this compatibility target.

## Image API

[SVG example](https://avatar.keacore.com/api/svg?avatarStyle=Circle&topType=LongHairBob) · [PNG example](https://avatar.keacore.com/api/png?avatarStyle=Transparent&topType=LongHairBob)

```html
<img src="https://avatar.keacore.com/api/svg?avatarStyle=Circle&amp;topType=LongHairBob" width="264" height="280" alt="Avatar" />
```

GET or HEAD accepts the original [14 option keys and values](lib/options.json) and [optional details](lib/details.json). SVG uses a 264 by 280 viewBox. PNG is 528 by 560. Background transparency is preserved. The editor also offers a 1056 by 1120 download. Image requests send options to the service. Only include public avatar attributes.

## Development

Use Node.js 22 LTS or later and npm. Run `npm ci` followed by `npm run dev`. The install script installs the locked renderer dependencies and generates the local rendering module. Run `npm run build` to produce the static site in `out/`. Serve the whole directory at the site root, including licenses.

Run `npm run lint`, `npm run typecheck` and `npm test`. Browser tests use installed Google Chrome and port 3198.

Run `npm pack ./packages/keaavatar` to rebuild and pack the React library. Run `npm run test:package` before release to install a temporary archive in React 17, 18 and 19 fixtures and check TypeScript, alias imports, SSR and hydration in Chrome. This requires npm registry access or cached fixture dependencies. Neither command publishes a release. Run `npm run test:library` with Chrome installed and Playwright Firefox and WebKit available (`npx playwright install firefox webkit`) for cross-browser SVG and editor integration checks.

For local API tests build the site first, start `npx wrangler@4.177.0 dev --local --port 8789`, then run `node tests/api.mjs`.

The read-only verification workflow runs on pull requests, pushes to main and manual dispatch. It checks the static build, editor, packed library, browser rendering and local Worker. It never deploys the site or publishes the package.

## Credits and licenses

[Third-party notices](THIRD_PARTY_NOTICES.md) are also [available on the website](https://avatar.keacore.com/THIRD_PARTY_NOTICES.md). After dependency changes, run `npm ci` and `python scripts/notices.py` from the repository root with Python 3.10+ and network access. Review the diff and commit the regenerated file. The script reads installed notices and verifies optional platform archives against the lockfiles before reading them. The website serves the checked-in file without running Python.

- [Avataaars artwork](https://avataaars.com/) by Pablo Stanley.
- [Avataaars React library](https://github.com/fangpenlin/avataaars) by Pablo Stanley and Fang-Pen Lin. [Full MIT notice](public/licenses/avataaars.txt).
- [Original generator](https://getavataaars.com/) and [source](https://github.com/fangpenlin/avataaars-generator) by Fang-Pen Lin. [Full MIT notice](public/licenses/avataaars-generator.txt).
- [Renderer dependencies](public/licenses/renderer.txt) and [Geist font](public/licenses/geist.txt).

- [Coolicons 5.5.0](https://github.com/krystonschwarze/coolicons/releases/tag/v5.5.0) by Kryston Schwarze, Duotone Round face-wink. [MIT license](public/licenses/coolicons.txt).
- PNG rendering uses [resvg-wasm](https://github.com/thx/resvg-js) under MPL-2.0.

KeaAvatar is independently maintained. Preserve the original notices when redistributing the project.

## 1.6.0 performance and loading

The synchronous entry preserves all artwork and public IDs. Long SVG paths are stored losslessly and expanded once per module. The editor prioritizes the main portrait and draws picker thumbnails near the viewport. For ESM consumers, `preloadAvatar` from `keaavatar/lazy` can start model imports in parallel before a portrait mounts. See the [preloading example](packages/keaavatar/README.md#preload-a-portrait-in-160).

## 1.5.0 artwork and codes

Try [light stubble, thick natural brows and a serious mouth](https://avatar.keacore.com/?code=K3F3MYNNKAPSP). The catalog also includes heavy stubble. The Polo collar now follows the neckline. Existing K1 codes still work. Use 1.5.0 or later to decode K2 and K3.

## 1.3.0 artwork

Try [Swept Back with a denim jacket](https://avatar.keacore.com/?topType=LongHairSweptBack&clotheType=DenimJacket&clotheColor=Blue03&accessoriesType=ThinRectangle&mouthType=ClosedSmile). The 25 new models are available in the editor, image API and both React entry points. Existing seeds still generate the same choices. See the [complete list](packages/keaavatar/README.md).

## 1.2.0 features

Use `keaavatar/lazy` with React Suspense and ESM code splitting for on-demand artwork. The editor and image service continue to use synchronous rendering. Import `generateAvatar`, `presets`, `options` and `colors` from `keaavatar/catalog` for a React-free entry. See the [package examples](packages/keaavatar/README.md).

The editor, standalone renderer and image endpoints accept optional query parameters like `/?seed=Sam`, `/api/svg?preset=winter-v1` and `/api/png?seed=Sam&mouthType=Smile`. A recognized versioned preset wins over the seed. Explicit valid artwork fields override either. Existing links without these parameters retain their defaults. Shared links serialize the complete selection.

## Publication

[Open KeaAvatar](https://avatar.keacore.com/) or browse the [source](https://github.com/SinaGh121/KeaAvatar). Original KeaAvatar code is available under the [MIT license](LICENSE). The wordmark uses [Sora](public/licenses/sora.txt).

Maintainers can build locally and run `npx wrangler@4.177.0 deploy` with the authorized Cloudflare account. Deployment is independent of Git pushes.
