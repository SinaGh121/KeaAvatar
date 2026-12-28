import type { ReactNode } from "react"
import { SiteShell, EditorLink } from "@/components/site-shell"
import {
  CodeDemo,
  Contents,
  Customize,
  Playground,
  SeedDemo,
  Snippet,
} from "./examples"

export const metadata = {
  title: "KeaAvatar | Documentation",
  description:
    "Build avatars with React, Next.js, HTML or the image API. Try live examples and copy code for your project.",
  alternates: { canonical: "/docs" },
}
const sections = {
  "getting-started": "Getting started",
  react: "React & Next.js",
  html: "HTML",
  "image-api": "Image API",
  ai: "Photo matching",
  "avatar-codes": "Avatar codes",
  "random-and-seed": "Random & seed",
  "lazy-loading": "Lazy loading",
  customization: "Customization",
  migration: "Migration",
}

function Section({
  id,
  children,
}: {
  id: keyof typeof sections
  children: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={id + "-title"}
      className="grid min-w-0 scroll-mt-8 gap-4 border-t pt-8"
    >
      <h2 id={id + "-title"} className="text-2xl font-semibold tracking-tight">
        {sections[id]}
      </h2>
      {children}
    </section>
  )
}

const sample =
  "https://avatar.keacore.com/api/svg?topType=ShortHairLowFade&clotheType=DenimJacket&clotheColor=Blue03&mouthType=ClosedSmile"
export default function Docs() {
  return (
    <SiteShell docs>
      <main className="mx-auto grid w-full max-w-6xl flex-1 items-start gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16 lg:py-12">
        <Contents sections={sections} />
        <article className="grid min-w-0 grid-cols-1 gap-10 text-base leading-7 [&_a:not([data-slot])]:underline [&_a:not([data-slot])]:underline-offset-4 [&_p]:text-pretty [&_p_code]:rounded [&_p_code]:bg-muted [&_p_code]:px-1 [&_p_code]:text-sm">
          <section
            id="getting-started"
            className="grid min-w-0 scroll-mt-8 gap-4"
          >
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Getting started
            </h1>
            <p className="text-muted-foreground">
              KeaAvatar turns a set of choices into an SVG portrait. Use it for
              profile pictures, team directories or sample users. Pick a preset
              below, then copy the code or open the avatar in the editor.
            </p>
            <Playground />
            <p>
              For a single image, use the <EditorLink /> to download a PNG or
              SVG. For a website without React, skip installation and use{" "}
              <a href="#html">HTML</a> or the <a href="#image-api">image API</a>
              .
            </p>
          </section>
          <Section id="react">
            <p>
              Install the package in your project. It works with React 17, 18
              and 19.
            </p>
            <Snippet label="Install command" code="npm install keaavatar" />
            <p>
              Save this as <code>Profile.jsx</code> and render{" "}
              <code>&lt;Profile /&gt;</code> in your page. In the Next.js App
              Router, keep the client boundary on this component.
            </p>
            <Snippet
              label="Profile.jsx"
              code={`"use client"

import Avatar from "keaavatar"

export default function Profile() {
  return (
    <Avatar
      title="Sam"
      width={132}
      height={140}
      avatarStyle="Circle"
      topType="LongHairSweptBack"
      clotheType="DenimJacket"
      clotheColor="Blue03"
      mouthType="ClosedSmile"
    />
  )
}`}
            />
            <p>
              Use a descriptive <code>title</code> when the portrait identifies
              someone. Use <code>decorative</code> when a nearby label already
              gives their name.
            </p>
          </Section>
          <Section id="html">
            <p>
              Paste this image tag into a profile or team page. The browser
              requests the portrait from KeaAvatar. To host it yourself,
              download the file and replace the image source with your local
              path.
            </p>
            <Snippet
              label="HTML image"
              code={`<img
  src="${sample.replaceAll("&", "&amp;")}"
  width="132" height="140"
  alt="Sam"
/>`}
            />
          </Section>
          <Section id="image-api">
            <p>
              Request a scalable SVG or a 528 × 560 PNG. Both endpoints accept
              the same case-sensitive options. Use{" "}
              <code>avatarStyle=Transparent</code> to remove the circle.
            </p>
            {(["svg", "png"] as const).map((format) => {
              const url = sample.replace("/svg?", "/" + format + "?")
              return (
                <div key={format} className="grid min-w-0 gap-2">
                  <Snippet label={"GET /api/" + format} code={url} />
                  <a
                    className="w-fit text-sm"
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open {format.toUpperCase()} image in a new tab
                  </a>
                </div>
              )
            })}
            <p>
              Start with <code>preset=studio-v1</code> or <code>seed=Sam</code>.
              A recognized preset takes priority over a seed. Explicit choices
              override either one. Image URLs are public, so keep private
              details out of query strings.
            </p>
          </Section>
          <Section id="ai">
            <p>
              Use the <a href="/ai">photo guide</a> with your preferred
              image-capable assistant. Send only authorized images to that
              service. The optional <code>keaavatar/ai</code> entry works
              locally without a model, API key or React import.
            </p>
            <Snippet
              label="Match a photo"
              code={`import { getAvatarPrompt, getAvatarCatalog, parseAvatarResponse } from "keaavatar/ai"

const prompt = getAvatarPrompt("short") // Links to the live guide
const offlinePrompt = getAvatarPrompt() // Includes the catalog
const choices = getAvatarCatalog().options

// Replace this sample with the assistant's reply.
const result = parseAvatarResponse('{"topType":"LongHairSweptBack"}')
if (result) console.log(result.avatar, result.code, result.url)`}
            />
            <p>
              Paste a JSON object in Share or preview it in Create from photo.
              Missing JSON fields use the classic preset. You can also paste an
              editor or image link with a code, preset, seed or individual
              options. Links open with the same settings as in the editor.
              Unknown fields or invalid choices return null. Check the{" "}
              <a href="/ai/reference">visual reference</a> for exact names.
            </p>
          </Section>
          <Section id="avatar-codes">
            <p>
              Save an edited portrait as a code of 13, 15 or 16 characters. It
              stores all 16 choices, including hidden colors. No account or
              lookup service is required. Anyone with the code can read those
              choices.
            </p>
            <p>
              In the editor, choose <strong>Share</strong> to copy the code, a
              short link or an image link. Paste a code or link under{" "}
              <strong>Open another avatar</strong> to restore it. Choose Full
              link to copy all settings as URL parameters.
            </p>
            <CodeDemo />
            <p>
              Use <code>encodeAvatar</code> with a complete portrait. An
              incomplete or invalid choice throws a RangeError.{" "}
              <code>decodeAvatar</code> returns null for an invalid or
              unsupported code. K1, K2 and K3 stay unchanged. Choose freckles
              under Face. Select glasses and a frame color under Extras. Custom
              details use K4 and require KeaAvatar 1.7.0 or later.
            </p>
            <Snippet
              label="Customize facial details"
              code={`<Avatar accessoriesType="Round" frameColor="Red"
  frecklesType="Light" />`}
            />
            <p>
              Try <code>K40DB0V7PJD9KJ2</code> in the preview above.
            </p>
            <p>
              In 2.0.0, choose six more skin tones under Face. These choices use
              K5 codes such as <code>K50091P944A569N8</code>. Allow 16
              characters when storing codes.
            </p>
            <Snippet
              label="Refine a portrait"
              code={`<Avatar topType="ShortHairShortWaved"
  skinColor="WarmBeige" eyeType="Default"
  facialHairType="StubbleLight" />`}
            />
            <p>
              Older codes and links use the original nose and default eyes for
              retired nose and eye styles. Buzz Cut becomes The Caesar, One
              Raised becomes Up Down Natural, Closed Neutral becomes Serious and
              dense freckles become light freckles. Update direct React props to
              the new values.
            </p>
            <Snippet
              label="Save and restore"
              code={`import { encodeAvatar, decodeAvatar, presets } from "keaavatar/catalog"

// Run in a browser after the user saves a portrait.
const code = encodeAvatar({
  ...presets["classic-v1"],
  topType: "LongHairSweptBack"
})
localStorage.setItem("avatar", code)
const saved = decodeAvatar(localStorage.getItem("avatar") ?? "")
if (saved) console.log(saved.topType)`}
            />
            <p>
              Use <code>?code=</code> with the editor or either image endpoint.
              A valid code takes priority over a preset or seed. Individual
              options still override it. The API returns HTTP 400 for an invalid
              code.
            </p>
          </Section>
          <Section id="random-and-seed">
            <p>
              Give each user a stable, opaque identifier to reproduce a
              portrait. Try changing the seed, then enter <code>Sam</code>{" "}
              again. Seeded generation uses the original selection pool. You can
              override any field, including newer styles.
            </p>
            <SeedDemo />
            <p>
              For a fresh avatar, call <code>generateAvatar()</code> once when a
              user clicks a button. Save the result to keep edits. When
              rendering on the server, pass the same initial choices to the
              browser.
            </p>
            <Snippet
              label="Random avatar"
              code={`"use client"

import { useState } from "react"
import Avatar from "keaavatar"
import { generateAvatar } from "keaavatar/catalog"

export default function RandomProfile() {
  const [profile, setProfile] = useState(() => generateAvatar("Sam"))
  return (
    <>
      <Avatar {...profile} title="Preview" />
      <button onClick={() => setProfile(generateAvatar())}>
        Randomize
      </button>
    </>
  )
}`}
            />
          </Section>
          <Section id="lazy-loading">
            <p>
              Use <code>keaavatar/lazy</code> in an ESM project with dynamic
              import splitting. Only the selected artwork loads on demand. Keep
              a Suspense boundary close to the portrait so changing a hairstyle
              can show a local loading state. Use the regular{" "}
              <code>keaavatar</code> entry for synchronous server rendering or
              CommonJS. Import only <code>keaavatar/catalog</code> when you need
              codes, colors or presets without React or SVG artwork.
            </p>
            <Snippet
              label="Lazy portrait"
              code={`"use client"

import { Suspense } from "react"
import Avatar from "keaavatar/lazy"
import { presets } from "keaavatar/catalog"

export default function Profile() {
  return (
    <Suspense fallback={<span>Loading avatar…</span>}>
      <Avatar {...presets["winter-v1"]} title="Sam" />
    </Suspense>
  )
}`}
            />
            <p>
              Starting in 1.6.0, <code>preloadAvatar</code> requests the
              selected layers in parallel. For example, start loading a profile
              when its link receives focus or the pointer enters it. Pass the
              same settings to the portrait on the destination page.
            </p>
            <Snippet
              label="Preload a profile"
              code={`"use client"

import { preloadAvatar } from "keaavatar/lazy"
import { presets } from "keaavatar/catalog"

function warmProfile() {
  void preloadAvatar(presets["winter-v1"]).catch(console.error)
}

export function ProfileLink() {
  return (
    <a href="/profile" onFocus={warmProfile} onPointerEnter={warmProfile}>
      View profile
    </a>
  )
}`}
            />
            <p>
              Preloading is optional. It returns a promise and skips hidden
              accessories, facial hair and shirt graphics. Keep Suspense and an
              error boundary around lazy portraits. Check your production
              network panel with a cold cache to verify the initial page
              excludes unused artwork.
            </p>
          </Section>
          <Section id="customization">
            <p>
              Choose a property and a value. Each change updates the portrait
              and the React example. The example lists only the differences from
              the classic preset.
            </p>
            <Customize />
            <p>
              Some properties depend on others. For example, choose{" "}
              <code>GraphicShirt</code> under <code>clotheType</code> to see a{" "}
              <code>graphicType</code>. A hat can hide hair, and sunglasses can
              cover the eyes.
            </p>
            <Snippet
              label="Catalog access"
              code={`import { options, colors, validateAvatarConfig } from "keaavatar/catalog"

const hairstyles = options.topType
const blue = colors.clotheColor.Blue03
const { config, invalidKeys } = validateAvatarConfig({
  topType: "LongHairSweptBack",
  clotheType: "DenimJacket"
})`}
            />
          </Section>
          <Section id="migration">
            <p>
              Moving from Avataaars? <a href="#react">Install KeaAvatar</a>,
              then replace the module name in your imports. Keep your original
              props, including the spelling of <code>clotheType</code> and{" "}
              <code>clotheColor</code>.
            </p>
            <Snippet
              label="Replacement import"
              code={'import Avatar, { Piece } from "keaavatar"'}
            />
            <p>
              For existing generator links, keep the query string and change the
              address to <code>https://avatar.keacore.com/</code>. For an
              embedded image, use <code>/api/svg</code> or <code>/api/png</code>{" "}
              with the same choices.
            </p>
            <p>
              See the{" "}
              <a href="https://github.com/SinaGh121/KeaAvatar/blob/main/packages/keaavatar/README.md">
                package reference
              </a>{" "}
              for individual pieces, legacy context, TypeScript and server
              rendering.
            </p>
          </Section>
        </article>
      </main>
    </SiteShell>
  )
}
