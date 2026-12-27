# KeaAvatar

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
