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

## License

MIT. Original [Avataaars](https://github.com/fangpenlin/avataaars) artwork and code copyright 2017 Pablo Stanley and Fang-Pen Lin. See AVATAAARS-LICENSE.txt.

See the [third-party notices](./THIRD_PARTY_NOTICES.md) included in the npm package.
