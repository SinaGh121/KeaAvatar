import { Embed } from "./embed"
import { renderAvatar } from "@/lib/render"
import { useEffect, useMemo, useState } from "react"
import {
  Circle,
  Download,
  Link2,
  Redo2,
  RotateCcw,
  Shuffle,
  SquareDashed,
  Undo2,
  Scissors,
  Smile,
  Shirt,
  Glasses,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardAction,
} from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { FieldSet, FieldGroup, FieldLegend } from "@/components/ui/field"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  initial,
  readAvatar,
  randomAvatar,
  download,
  source,
  type Avatar,
  type Part,
} from "@/lib/avatar"
import { options, colors } from "@/lib/options.json"
import { cn } from "@/lib/utils"

function label(value: string) {
  return value === "Blank"
    ? "None"
    : value.replace(/([a-z])([A-Z0-9])/g, "$1 $2")
}

function Portrait({ src, alt = "" }: { src: string; alt?: string }) {
  // Each SVG needs an isolated document because upstream masks reuse IDs.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} width={264} height={280} className="w-full" alt={alt} />
}

export default function Editor() {
  const params = new URLSearchParams(location.search)
  if (params.get("__render__") === "1") {
    if (!params.has("avatarStyle")) params.set("avatarStyle", "Circle")
    // Only catalog values reach the original SVG renderer.
    const avatar = readAvatar(params.toString())
    return <Standalone avatar={avatar} />
  }
  return <Customizer />
}

function Standalone({ avatar }: { avatar: Avatar }) {
  useEffect(() => {
    const target = window as Window & { prerenderReady?: boolean }
    target.prerenderReady = true
    return () => {
      delete target.prerenderReady
    }
  }, [])
  return (
    <div
      data-standalone
      dangerouslySetInnerHTML={{ __html: renderAvatar(avatar) }}
    />
  )
}

function Customizer() {
  const [history, setHistory] = useState(() => [readAvatar(location.search)])
  const [index, setIndex] = useState(0)
  const [message, setMessage] = useState("")
  const avatar = history[index]
  const src = useMemo(() => source(avatar), [avatar])
  function update(next: Avatar, position?: number) {
    if (position === undefined) {
      setHistory([...history.slice(0, index + 1), next])
    }
    setIndex(position ?? index + 1)
    window.history.replaceState(null, "", "?" + new URLSearchParams(next))
    setMessage("")
  }
  function change(part: Part, value: string) {
    if (value && value !== avatar[part]) update({ ...avatar, [part]: value })
  }
  async function share() {
    try {
      await navigator.clipboard.writeText(
        location.origin + location.pathname + "?" + new URLSearchParams(avatar)
      )
      setMessage("Link copied")
    } catch {
      setMessage("Clipboard unavailable. Copy the address from your browser.")
    }
  }

  function picker(part: Part, title: string) {
    return <Picker part={part} title={title} avatar={avatar} change={change} />
  }
  const hat = /^(Hijab|Turban|WinterHat)/.test(avatar.topType)
  const hair =
    /^(Short|Long)Hair/.test(avatar.topType) &&
    !["LongHairFrida", "LongHairShavedSides"].includes(avatar.topType)
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[2fr_3fr]">
      <Card className="lg:sticky lg:top-6">
        <CardHeader>
          <CardTitle>Preview</CardTitle>
          <CardAction className="flex gap-1">
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Undo"
              disabled={!index}
              onClick={() => update(history[index - 1], index - 1)}
            >
              <Undo2 />
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Redo"
              disabled={index === history.length - 1}
              onClick={() => update(history[index + 1], index + 1)}
            >
              <Redo2 />
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label="Reset avatar"
              onClick={() => update(initial)}
            >
              <RotateCcw />
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-5">
          <div className="w-full max-w-48 lg:max-w-80">
            <Portrait src={src} alt="Your avatar" />
          </div>
          <ToggleGroup
            variant="outline"
            spacing={0}
            aria-label="Background"
            value={[avatar.avatarStyle]}
            onValueChange={([style]) => change("avatarStyle", style)}
          >
            <ToggleGroupItem value="Circle">
              <Circle />
              Circle
            </ToggleGroupItem>
            <ToggleGroupItem value="Transparent">
              <SquareDashed />
              Transparent
            </ToggleGroupItem>
          </ToggleGroup>
          <div className="grid w-full grid-cols-1 gap-2 min-[360px]:grid-cols-2">
            <Button
              variant="outline"
              onClick={() => update(randomAvatar(avatar.avatarStyle))}
            >
              <Shuffle data-icon="inline-start" />
              Randomize
            </Button>
            <Button variant="outline" onClick={share}>
              <Link2 data-icon="inline-start" />
              Copy link
            </Button>
            {(["png", "svg"] as const).map((format) => (
              <Button
                key={format}
                onClick={() =>
                  download(src, format).catch(() =>
                    setMessage("Download failed. Please try again.")
                  )
                }
              >
                <Download data-icon="inline-start" />
                Download {format.toUpperCase()}
              </Button>
            ))}
          </div>
          <Embed avatar={avatar} />
          <span role="status" className="empty:hidden">
            {message}
          </span>
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <Tabs defaultValue="hair">
            <TabsList className="w-full">
              {(
                [
                  ["hair", "Hair", Scissors],
                  ["face", "Face", Smile],
                  ["extras", "Extras", Glasses],
                  ["outfit", "Outfit", Shirt],
                ] as const
              ).map(([id, name, Icon]) => (
                <TabsTrigger key={id} value={id}>
                  <Icon className="hidden sm:block" />
                  {name}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent value="hair" className="pt-4">
              <FieldGroup>
                {picker("topType", "Hair & headwear")}
                {hat
                  ? picker("hatColor", "Headwear color")
                  : hair && picker("hairColor", "Hair color")}
              </FieldGroup>
            </TabsContent>
            <TabsContent value="face" className="pt-4">
              <FieldGroup>
                {picker("skinColor", "Skin tone")}
                {picker("eyeType", "Eyes")}
                {picker("eyebrowType", "Eyebrows")}
                {picker("mouthType", "Mouth")}
              </FieldGroup>
            </TabsContent>
            <TabsContent value="extras" className="pt-4">
              <FieldGroup>
                {avatar.topType === "Eyepatch" ? (
                  <p>Remove the eyepatch to wear glasses.</p>
                ) : (
                  picker("accessoriesType", "Glasses")
                )}
                {avatar.topType === "Hijab" ? (
                  <p>Facial hair is hidden by this headwear.</p>
                ) : (
                  <>
                    {picker("facialHairType", "Facial hair")}
                    {avatar.facialHairType !== "Blank" &&
                      picker("facialHairColor", "Facial hair color")}
                  </>
                )}
              </FieldGroup>
            </TabsContent>
            <TabsContent value="outfit" className="pt-4">
              <FieldGroup>
                {picker("clotheType", "Clothing")}
                {!avatar.clotheType.startsWith("Blazer") &&
                  picker("clotheColor", "Clothing color")}
                {avatar.clotheType === "GraphicShirt" &&
                  picker("graphicType", "Graphic")}
              </FieldGroup>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}

function Picker({
  part,
  title,
  avatar,
  change,
}: {
  part: Part
  title: string
  avatar: Avatar
  change: (key: Part, value: string) => void
}) {
  const palette: Record<string, string> | undefined =
    colors[part as keyof typeof colors]
  return (
    <FieldSet>
      <FieldLegend variant="label">
        {title}{" "}
        <span className="ml-1 font-normal text-muted-foreground">
          {label(avatar[part])}
        </span>
      </FieldLegend>
      <div
        className={cn(
          palette
            ? "flex flex-wrap gap-3"
            : "grid grid-cols-5 gap-2 sm:grid-cols-7"
        )}
        role="group"
        aria-label={title}
      >
        {options[part].map((value) => {
          const checked = avatar[part] === value
          const preview = {
            ...avatar,
            avatarStyle: "Transparent",
            [part]: value,
          }
          return (
            <button
              key={value}
              type="button"
              aria-pressed={checked}
              aria-label={label(value)}
              title={label(value)}
              onClick={() => change(part, value)}
              style={palette ? { backgroundColor: palette[value] } : undefined}
              className={cn(
                "cursor-pointer border transition-colors hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-4",
                palette ? "size-8 rounded-full" : "rounded-lg bg-muted/50 p-1",
                checked &&
                  "ring-2 ring-foreground ring-offset-2 ring-offset-background"
              )}
            >
              {!palette && <Portrait src={source(preview)} />}
            </button>
          )
        })}
      </div>
    </FieldSet>
  )
}
