# KeaAvatar

React components for [KeaAvatar](https://avatar.keacore.com), based on Avataaars 2.0.0. Supports React 17, 18 and 19. Includes ESM, CommonJS and TypeScript declarations.

Install the [release tarball](https://github.com/SinaGh121/KeaAvatar/releases/download/v1.0.0/keaavatar-1.0.0.tgz) with npm.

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

MIT. Original [Avataaars](https://github.com/fangpenlin/avataaars) artwork and code copyright 2017 Pablo Stanley and Fang-Pen Lin. See AVATAAARS-LICENSE.txt.
