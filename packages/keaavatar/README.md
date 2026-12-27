# KeaAvatar

React components for [KeaAvatar](https://avatar.keacore.com), based on Avataaars 2.0.0. Supports React 17, 18 and 19. Includes ESM, CommonJS and TypeScript declarations.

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

Use [Create from photo](https://avatar.keacore.com/ai) with your own vision assistant. Copy the prompt, attach a photo you have permission to share and optionally include the [labeled reference sheet](https://avatar.keacore.com/ai/reference.png). An assistant without web access can use the embedded catalog and the downloaded sheet. Image handling is subject to that service's policies. KeaAvatar processes the pasted result locally. The prompt recommends light freckles when visible.

The optional `keaavatar/ai` entry supports ESM, CommonJS and TypeScript. It has no model, network or React runtime dependency.

```ts
import { getAvatarCatalog, getAvatarPrompt, parseAvatarResponse } from "keaavatar/ai"

const { options, colors, defaults, version, reference } = getAvatarCatalog()
const prompt = getAvatarPrompt()

// Substitute the assistant's text for the sample.
const match = parseAvatarResponse('{"topType":"LongHairSweptBack"}')
if (match) {
  console.log(match.avatar, match.code, match.url)
}
```

Pass a flat object, JSON text, a fenced JSON reply, an avatar code or an expanded KeaAvatar link with option fields. The JSON block takes priority over an accompanying link. Missing fields use classic-v1. Unknown keys, unsupported values, empty selections and text over 16,384 characters return null. Always review the preview. Only use the validated result for rendering and navigation. The returned URL uses the public editor and requires a version that supports the chosen options.

In the editor, paste JSON under Share or use Create from photo to preview before applying. Undo restores the previous portrait. Browse [all visual choices](https://avatar.keacore.com/ai/reference), [catalog JSON](https://avatar.keacore.com/ai/catalog.json) and the [text guide](https://avatar.keacore.com/ai/guide.md).

## Facial details in 1.7.0

Choose **Face** to toggle light freckles. Under **Extras**, choose glasses to show **Frame color**. The original frame paint and lens shading are preserved by default.

```jsx
<Avatar accessoriesType="Round" frameColor="Red" frecklesType="Light" />
```

- `frecklesType` accepts `Blank` or `Light`.
- `frameColor` accepts `Original`, `Black`, `Walnut`, `Gold`, `Silver`, `Red`, `Navy` or `Violet`. Original uses each model's own paint. Hidden frame selections are kept.

Pass these optional fields as props or query parameters. The legacy OptionContext still manages only upstream selectors. Custom details use 15-character K4 codes, for example `K40DB0V7PJD9KJ2`. Allow at least 16 characters in storage. Portraits using supported options retain their existing codes.

The 25 additional layers and the new facial details are by KeaAvatar contributors under MIT.

- `topType` includes `ShortHairLowFade`, `ShortHairTaperCurls`, `LongHairHighPonytail`, `LongHairDoubleBuns`, `LongHairBoxBraids`, `ShortHairCornrows`, `LongHairWaves`, `LongHairSweptBack`
- `clotheType` includes `DenimJacket`, `Polo`, `Turtleneck`, `VarsityJacket`, `OpenOvershirt`, `Scrubs`
- `accessoriesType` includes `ThinRectangle`, `CatEye`, `Aviator`, `Rimless`
- `mouthType` includes `ClosedSmile`, `HalfSmile`
- `eyebrowType` includes `ThickNatural`
- `facialHairType` includes `StubbleLight`, `Stubble`, `StubbleHeavy`, `Goatee`

Use `topType="ShortHairLowFade"`, `clotheType="DenimJacket"`, `accessoriesType="ThinRectangle"` and `mouthType="ClosedSmile"` together or separately. Hair and jacket colors use the existing palettes. Unseeded random selections can include these models. Seeds keep the 1.2.1 selection pool unless you explicitly override a field.

Run `npm install keaavatar` to install the [npm package](https://www.npmjs.com/package/keaavatar).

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

Keep your original Avataaars props, including clotheType, clotheColor and graphicType. Replace the module specifier avataaars with keaavatar. The named Avatar export supports an optionContext prop for editor integrations. React 19 users of legacy child context should wrap the named Avatar in AvatarProvider.Provider with their OptionContext instance as its value. Available options are collected when the components mount.

## Save an avatar code in 1.4

Use `encodeAvatar` and `decodeAvatar` from either `keaavatar/catalog` or `keaavatar`. Store the resulting 13, 15 or 16 characters in your profile data. The code includes inactive choices as well as visible layers. Anyone with the code can reconstruct the selection.

```tsx
import Avatar from "keaavatar"
import { encodeAvatar, decodeAvatar, presets } from "keaavatar/catalog"

const code = encodeAvatar({ ...presets["classic-v1"], topType: "LongHairSweptBack" })

export function Profile() {
  const avatar = decodeAvatar(code)
  return avatar ? <Avatar {...avatar} title="Sam" /> : null
}
```

Encoding requires all 14 original choices and validates any optional details and throws RangeError otherwise. Decoding ignores case and surrounding whitespace and returns null for an invalid or unknown code. Without custom details, ThickNatural selects K3. Other portraits with StubbleLight or StubbleHeavy use K2. Earlier choices still produce K1 codes. All formats include a check character for common typing errors. Seeds reproduce a generated starting point. Codes also preserve subsequent edits.

Append `?code=K16KBNQDB2W5B` to the editor, SVG or PNG endpoint. Explicit fields override the decoded values. A code takes priority over a preset or seed. Invalid codes produce HTTP 400 on the image endpoints.

## Load selected artwork in 1.2

For a browser that displays a small selection of avatars, import the ESM entry `keaavatar/lazy`. Wrap the image in React Suspense and enable dynamic import splitting in your production bundler.

```tsx
import { Suspense } from "react"
import Avatar, { Piece } from "keaavatar/lazy"
import { presets } from "keaavatar/catalog"

export function Profile() {
  return (
    <Suspense fallback={<span>Loading portrait…</span>}>
      <Avatar {...presets["studio-v1"]} title="Sam" />
      <Piece pieceType="eyes" eyeType="Wink" decorative />
    </Suspense>
  )
}
```

The selector loads individual top, accessory, facial hair, clothing, graphic, eye, eyebrow and mouth models as they mount. Colors and shared geometry stay available to the relevant layers. Changing a model may suspend again, so keep the boundary near the image. An application error boundary can handle failed chunk downloads. Serve all chunks together and keep older hashed assets available to active clients.

Use the synchronous `keaavatar` entry for static SVG output, React 17 server rendering, CommonJS, or galleries showing most models. Importing the synchronous component elsewhere in the same initial bundle can cancel the savings. The npm archive contains all models in either case.

### Preload a portrait in 1.6.0

The ESM-only `preloadAvatar(config?: AvatarConfig): Promise<void>` export from `keaavatar/lazy` starts the selected model imports in parallel. Use it when you know which profile is likely to open next. Keep the same configuration for rendering.

```tsx
import { Suspense, useState } from "react"
import Avatar, { preloadAvatar } from "keaavatar/lazy"
import { presets } from "keaavatar/catalog"

const profile = presets["studio-v1"]

function warmProfile() {
  void preloadAvatar(profile).catch(console.error)
}

export function ProfileCard() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onFocus={warmProfile} onPointerEnter={warmProfile}
        onClick={() => setOpen(true)}>
        Show profile
      </button>
      {open && (
        <Suspense fallback={<span>Loading portrait...</span>}>
          <Avatar {...profile} title="Sam" />
        </Suspense>
      )}
    </>
  )
}
```

Omitted options use the renderer defaults. The loader skips the graphic unless the shirt is GraphicShirt, skips facial hair under Hijab and skips glasses under Eyepatch. A failed import rejects the promise. Keep a Suspense boundary even after preloading because React may still suspend on first render. Use an error boundary for rendering failures. Repeated calls reuse the module cache. Preloading an entire catalog defeats code splitting.

For a saved code, call `decodeAvatar(code)` from `keaavatar/catalog` first and only preload a non-null result. To measure your app, use a production build with an empty browser cache and compare initial JS with the total after the first portrait renders. A bundler must preserve dynamic imports to load models separately.

## Catalog and generation in 1.2

The `keaavatar/catalog` entry works in ESM and CommonJS without loading React or artwork. The root entry re-exports these values for React consumers.

```tsx
import Avatar from "keaavatar"
import { colors, generateAvatar, options, presets } from "keaavatar/catalog"

const portrait = generateAvatar("account-42", { mouthType: "Smile" })
const swatches = options.skinColor.map(name => ({ name, hex: colors.skinColor[name] }))

export function Profiles() {
  return <>
    <Avatar {...portrait} title="Sam" />
    <Avatar {...presets["winter-v1"]} title="Winter example" />
  </>
}
```

- `options` lists the 14 portrait fields and their choices. `pieceTypes` includes the compatibility alias. `colors` maps hair, facial hair, hats, clothing and skin choices to hex swatches. Artwork may apply shading or a fallback layer.
- `generateAvatar()` returns a fresh random selection. Pass a number or string for repeatable results with this catalog. Seeds use their string representation, so 0 and "0" match. An empty string is a seed. Explicit valid overrides win. Invalid choices are ignored. Use `validateAvatarConfig` for diagnostics.
- For SSR, pass the same seed on both sides or serialize the generated selection. Store the complete config when an avatar must survive future catalog changes unchanged.
- `classic-v1` matches the editor start screen. `winter-v1` and `studio-v1` combine existing artwork. Presets and catalog lists are read-only. Copy a preset before customization, for example `{ ...presets["studio-v1"], hairColor: "Blue" }`.
- The same entry exports `AvatarStyle`, `isAvatarOption`, `validateAvatarConfig` and the option and config types. Use the root entry for React components and editor stores.

## Server rendering and SVG props

Use the same props and initial option data on the server and client. React 18 and 19 use React's built-in IDs. For independent roots or identical portraits in React 17 server HTML, pass a stable, unique `idPrefix` per instance. React 17 otherwise derives initial IDs from the artwork options and assigns unique IDs after mounting.

```jsx
<Avatar idPrefix="author-42" role="img" aria-label="Author portrait" width={132} height={140} />
<Piece pieceType="eyes" pieceSize={64} className="detail" aria-hidden="true" />
```

Both components accept `className`, `style`, `viewBox`, `width`, `height`, `focusable`, `role`, `aria-label`, `aria-labelledby`, `aria-describedby` and `aria-hidden`. Explicit dimensions take precedence over `pieceSize` (default 100 pixels).

## Options and custom editors

Unknown selector values use the layer default. Missing or unknown piece types render `top`. Both `accessories` and the original `accesories` spelling work. Use `isAvatarOption("eyeType", value)` to check a catalog value before rendering. In TypeScript, use `Partial<AvatarOptions>` for strict choices. Component props still accept dynamic strings.

The 13 selectors in `allOptions` exclude `avatarStyle`. Direct props override the context. `OptionContext.setValue` notifies value listeners. Call `setData` with the full updated selection to commit it. The list of active options reflects mounted selectors, so read it after mount. Private deep imports and legacy component instances are unsupported.

## Sizing and accessible names in 1.1

```jsx
<Avatar title="Sam" description="Smiling, wearing glasses" size="4rem" />
<Piece pieceType="eyes" decorative size={48} data-part="eyes" />
```

Avatar defaults to 264 × 280 pixels. Piece defaults to 100 × 100 and accepts CSS lengths in `pieceSize`. The square `size` shorthand overrides that default and `pieceSize`. Explicit width and height override each axis independently. CSS still applies. Use `preserveAspectRatio` to control how the art fits. Both roots accept `id`, `opacity` and `data-*`. Root IDs are your responsibility. Use a button around an interactive portrait, since events and arbitrary attributes are not forwarded.

Images default to the name “Avatar” or “Avatar detail”. Supply a meaningful title or ARIA label. Explicit ARIA references take priority over generated title and description IDs. Set `decorative` when nearby text already conveys the same information. It hides the SVG from assistive technology and removes names and descriptions.

## Typed and external selections

```tsx
import Avatar, {
  Piece, validateAvatarConfig, type AvatarConfig, type PieceConfig, type TopType
} from "keaavatar"

const hair: TopType = "LongHairBob"
const defaults = { topType: hair, mouthType: "Smile" } satisfies AvatarConfig
const eyes = { pieceType: "eyes", eyeType: "Happy" } satisfies PieceConfig

export function Preview({ selection }: { selection: unknown }) {
  const { config, invalidKeys } = validateAvatarConfig(selection)
  return <>
    <Avatar {...defaults} {...config} title="Preview" />
    <Piece {...eyes} decorative />
    {invalidKeys.length > 0 && <p>Ignored fields: {invalidKeys.join(", ")}</p>}
  </>
}
```

Use `AvatarProps` and `PieceProps` for component wrappers. The legacy `Props` remains available. Strict configs check literal choices and PieceConfig requires a piece type. Each selector has a type such as `HairColor`, `PieceType` or `AvatarStyleValue`. Development builds warn once per invalid directly supplied option key.

The helper copies valid artwork options, including optional pieceType, from a JSON object. Unknown keys, presentation props and invalid choices appear in invalidKeys. Null, arrays and primitives return an empty config with the marker `# KeaAvatar

React components for [KeaAvatar](https://avatar.keacore.com), based on Avataaars 2.0.0. Supports React 17, 18 and 19. Includes ESM, CommonJS and TypeScript declarations.

Run `npm install keaavatar` to install the [npm package](https://www.npmjs.com/package/keaavatar).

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

Keep your original Avataaars props, including clotheType, clotheColor and graphicType. Replace the module specifier avataaars with keaavatar. The named Avatar export supports an optionContext prop for editor integrations. React 19 users of legacy child context should wrap the named Avatar in AvatarProvider.Provider with their OptionContext instance as its value. Available options are collected when the components mount.

## Server rendering and SVG props

Use the same props and initial option data on the server and client. React 18 and 19 use React's built-in IDs. For independent roots or identical portraits in React 17 server HTML, pass a stable, unique `idPrefix` per instance. React 17 otherwise derives initial IDs from the artwork options and assigns unique IDs after mounting.

```jsx
<Avatar idPrefix="author-42" role="img" aria-label="Author portrait" width={132} height={140} />
<Piece pieceType="eyes" pieceSize={64} className="detail" aria-hidden="true" />
```

Both components accept `className`, `style`, `viewBox`, `width`, `height`, `focusable`, `role`, `aria-label`, `aria-labelledby`, `aria-describedby` and `aria-hidden`. Explicit dimensions take precedence over `pieceSize` (default 100 pixels).

## Options and custom editors

Unknown selector values use the layer default. Missing or unknown piece types render `top`. Both `accessories` and the original `accesories` spelling work. Use `isAvatarOption("eyeType", value)` to check a catalog value before rendering. In TypeScript, use `Partial<AvatarOptions>` for strict choices. Component props still accept dynamic strings.

The 13 selectors in `allOptions` exclude `avatarStyle`. Direct props override the context. `OptionContext.setValue` notifies value listeners. Call `setData` with the full updated selection to commit it. The list of active options reflects mounted selectors, so read it after mount. Private deep imports and legacy component instances are unsupported.

. Missing options are allowed. A valid choice may be invisible under the current layers, such as a hair color under a hat.

## Connect an editor

```jsx
import { useEffect, useState } from "react"
import Avatar, { OptionContext, allOptions } from "keaavatar"

export function Editor() {
  const [store] = useState(() => new OptionContext(allOptions))
  const [selection, setSelection] = useState({ topType: "LongHairBob" })

  useEffect(() => {
    const change = (key, value) => setSelection(old => ({ ...old, [key]: value }))
    store.addValueChangeListener(change)
    return () => store.removeValueChangeListener(change)
  }, [store])
  useEffect(() => store.setData(selection), [store, selection])

  return <>
    <Avatar optionContext={store} avatarStyle="Circle" title="Preview" />
    <button type="button" onClick={() => store.setValue("mouthType", "Smile")}>
      Smile
    </button>
  </>
}
```

Each editor owns its store. Pass it through AvatarProvider.Provider to share it with multiple components. An explicit optionContext wins over the provider. Direct artwork props take priority over committed values, then the active selector default applies. For server rendering, seed the same initial data before rendering on both sides.

Use addStateChangeListener to observe availability and defaults, read store.state after subscribing, and remove the same callback with removeStateChangeListener on cleanup. A positive available count means at least one selector is mounted. Registration and cleanup can emit several notifications per React commit. Avoid writing back to setData from a state listener.

## License

MIT. Original [Avataaars](https://github.com/fangpenlin/avataaars) artwork and code copyright 2017 Pablo Stanley and Fang-Pen Lin. See AVATAAARS-LICENSE.txt.

See the [third-party notices](./THIRD_PARTY_NOTICES.md) included in the npm package.
