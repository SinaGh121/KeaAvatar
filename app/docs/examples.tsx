"use client"

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import { Check, Copy, Shuffle, ArrowUpRight } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { source } from "@/lib/avatar"
import {
  decodeAvatar,
  encodeAvatar,
  generateAvatar,
  options,
  presets,
  type Avatar,
  type Part,
} from "@/lib/catalog"

export function Contents({ sections }: { sections: Record<string, string> }) {
  const [active, setActive] = useState("getting-started")
  useEffect(() => {
    const elements = Object.keys(sections).map((id) =>
      document.getElementById(id)
    )
    function track() {
      const bottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2
      const current = elements
        .filter((el) => el && (bottom || el.getBoundingClientRect().top <= 96))
        .pop()
      setActive(current?.id ?? "getting-started")
    }
    track()
    window.addEventListener("scroll", track, { passive: true })
    return () => window.removeEventListener("scroll", track)
  }, [sections])
  return (
    <nav
      aria-label="Documentation"
      className="lg:sticky lg:top-8 lg:self-start"
    >
      <div className="hidden lg:grid lg:gap-1">
        <p className="mb-2 px-2 text-sm font-medium">Documentation</p>
        {Object.entries(sections).map(([id, title]) => (
          <a
            key={id}
            href={"#" + id}
            aria-current={active === id ? "location" : undefined}
            className="rounded-lg px-2 py-1.5 text-sm text-muted-foreground hover:text-foreground aria-[current=location]:bg-muted aria-[current=location]:font-medium aria-[current=location]:text-foreground"
          >
            {title}
          </a>
        ))}
      </div>
      <NativeSelect
        className="w-full lg:hidden"
        aria-label="Jump to section"
        value={active}
        onChange={(event) => {
          window.location.hash = event.target.value
        }}
      >
        {Object.entries(sections).map(([id, title]) => (
          <NativeSelectOption key={id} value={id}>
            {title}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </nav>
  )
}

export function Snippet({ code, label }: { code: string; label: string }) {
  const [status, setStatus] = useState("")
  useEffect(() => {
    if (!status) return
    const handle = setTimeout(() => setStatus(""), 2500)
    return () => clearTimeout(handle)
  }, [status])
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setStatus("Copied")
    } catch {
      setStatus("Select the code and copy it manually.")
    }
  }
  return (
    <div className="min-w-0 rounded-lg bg-muted/60 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          {label}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={copy}
          aria-label={"Copy " + label}
        >
          {status === "Copied" ? <Check /> : <Copy />}
          {status === "Copied" ? "Copied" : "Copy"}
        </Button>
      </div>
      <pre
        className="mt-2 overflow-x-auto pb-1 text-sm leading-6"
        tabIndex={0}
        aria-label={label}
      >
        <code>{code}</code>
      </pre>
      <span
        role="status"
        className={status === "Copied" ? "sr-only" : "text-sm"}
      >
        {status}
      </span>
    </div>
  )
}

function Preview({
  avatar,
  children,
  controls,
}: {
  avatar: Avatar
  children: ReactNode
  controls: ReactNode
}) {
  return (
    <Card>
      <CardHeader className="grid-cols-1 border-b">{controls}</CardHeader>
      <CardContent className="grid items-center gap-6 sm:grid-cols-[1fr_2fr]">
        <div className="flex flex-col items-center gap-3">
          {/* Isolate each SVG's masks in its own document, as in the editor. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={source(avatar)}
            width={264}
            height={280}
            className="w-36 sm:w-full sm:max-w-44"
            alt="Live avatar preview"
          />
          <a
            data-slot="button"
            className={buttonVariants({ variant: "outline", size: "sm" })}
            href={"/?" + new URLSearchParams(avatar)}
          >
            Open in editor <ArrowUpRight data-icon="inline-end" />
          </a>
        </div>
        <div className="min-w-0">{children}</div>
      </CardContent>
    </Card>
  )
}

const subscribe = () => () => {}
const api = "https://avatar.keacore.com/api/"
export function Playground() {
  // The static select can appear before React attaches the preview handler.
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
  const [preset, setPreset] = useState<keyof typeof presets>("studio-v1")
  const url = api + "svg?preset=" + preset
  const examples = {
    React: `import Avatar from "keaavatar"
import { presets } from "keaavatar/catalog"

export default function Profile() {
  return (
    <Avatar
      {...presets["${preset}"]}
      title="Sam"
      width={132}
      height={140}
    />
  )
}`,
    HTML: `<img
  src="${url}"
  width="132" height="140"
  alt="Sam"
/>`,
    SVG: url,
    PNG: api + "png?preset=" + preset,
  }
  return (
    <Preview
      avatar={presets[preset]}
      controls={
        <Field orientation="horizontal">
          <FieldLabel htmlFor="preset">Preset</FieldLabel>
          <NativeSelect
            id="preset"
            disabled={!ready}
            value={preset}
            onChange={(e) => setPreset(e.target.value as keyof typeof presets)}
          >
            {Object.keys(presets).map((key) => (
              <NativeSelectOption key={key} value={key}>
                {key}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
      }
    >
      <Tabs defaultValue="React">
        <TabsList aria-label="Example format" className="w-full">
          {Object.keys(examples).map((key) => (
            <TabsTrigger key={key} value={key}>
              {key}
            </TabsTrigger>
          ))}
        </TabsList>
        {Object.entries(examples).map(([key, code]) => (
          <TabsContent key={key} value={key}>
            <Snippet
              key={preset}
              code={code}
              label={
                key + (key === "PNG" || key === "SVG" ? " URL" : " example")
              }
            />
          </TabsContent>
        ))}
      </Tabs>
    </Preview>
  )
}

export function SeedDemo() {
  const [seed, setSeed] = useState("Sam")
  return (
    <Preview
      avatar={generateAvatar(seed)}
      controls={
        <Field orientation="horizontal">
          <FieldLabel htmlFor="seed">Seed</FieldLabel>
          <Input
            id="seed"
            value={seed}
            onChange={(event) => setSeed(event.target.value)}
          />
          <Button
            size="sm"
            variant="outline"
            onClick={() => setSeed(Math.random().toString(36).slice(2, 10))}
          >
            <Shuffle />
            New seed
          </Button>
        </Field>
      }
    >
      <Snippet
        key={seed}
        label="Seeded avatar"
        code={`import Avatar from "keaavatar"
import { generateAvatar } from "keaavatar/catalog"

const profile = generateAvatar(${JSON.stringify(seed)})

export default function Profile() {
  return <Avatar {...profile} title="Sam" />
}`}
      />
    </Preview>
  )
}

export function Customize() {
  const [avatar, setAvatar] = useState<Avatar>({
    ...presets["classic-v1"],
    topType: "LongHairSweptBack",
    clotheType: "DenimJacket",
    clotheColor: "Blue03",
    accessoriesType: "ThinRectangle",
  })
  const [part, setPart] = useState<Part>("topType")
  const props = Object.entries(avatar).filter(
    ([k, v]) => v !== presets["classic-v1"][k as Part]
  )
  const code = `import Avatar from "keaavatar"
import { presets } from "keaavatar/catalog"

export default function Profile() {
  return (
    <Avatar
      {...presets["classic-v1"]}
${props.map(([key, value]) => "      " + key + '="' + value + '"').join("\n")}
      title="Sam"
    />
  )
}`
  return (
    <Preview
      avatar={avatar}
      controls={
        <div className="grid w-full min-w-0 gap-4 sm:grid-cols-2">
          <Field className="min-w-0">
            <FieldLabel htmlFor="option">Property</FieldLabel>
            <NativeSelect
              className="w-full"
              id="option"
              value={part}
              onChange={(e) => setPart(e.target.value as Part)}
            >
              {Object.keys(options).map((k) => (
                <NativeSelectOption key={k} value={k}>
                  {k}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          <Field className="min-w-0">
            <FieldLabel htmlFor="choice">Value</FieldLabel>
            <NativeSelect
              className="w-full"
              id="choice"
              value={avatar[part]}
              onChange={(e) => setAvatar({ ...avatar, [part]: e.target.value })}
            >
              {options[part].map((v) => (
                <NativeSelectOption key={v} value={v}>
                  {v}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
        </div>
      }
    >
      <Snippet key={code} label="Custom avatar" code={code} />
    </Preview>
  )
}

export function CodeDemo() {
  const [value, setValue] = useState(
    encodeAvatar({ ...presets["classic-v1"], topType: "LongHairSweptBack" })
  )
  const decoded = decodeAvatar(value)
  const field = (
    <Field>
      <FieldLabel htmlFor="saved-code">Try an avatar code</FieldLabel>
      <Input
        id="saved-code"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-invalid={!decoded}
        spellCheck={false}
        autoComplete="off"
      />
    </Field>
  )
  return (
    <div className="grid min-w-0 gap-4">
      {field}
      {decoded ? (
        <ShortLinks key={value} avatar={decoded} />
      ) : (
        <p role="alert">Enter a valid avatar code, such as K14RWVZ563E53.</p>
      )}
    </div>
  )
}
function ShortLinks({ avatar }: { avatar: Avatar }) {
  const origin = useSyncExternalStore(
    subscribe,
    () => location.origin,
    () => "https://avatar.keacore.com"
  )
  const query = "?code=" + encodeAvatar(avatar)
  return (
    <Preview
      avatar={avatar}
      controls={
        <Snippet label="Short editor link" code={origin + "/" + query} />
      }
    >
      <div className="grid min-w-0 grid-cols-1 gap-3">
        <Snippet label="Avatar code" code={encodeAvatar(avatar)} />
        <Snippet label="Short SVG URL" code={origin + "/api/svg" + query} />
        <Snippet label="Short PNG URL" code={origin + "/api/png" + query} />
      </div>
    </Preview>
  )
}
