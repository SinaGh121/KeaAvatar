import { ScrollArea } from "@/components/ui/scroll-area"
import { AvatarCodeDialog } from "./avatar-code-dialog"
import { PhotoDialog } from "./photo-match"
import { Embed } from "./embed"
import { renderAvatar } from "@/lib/render"
import {
  memo,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import {
  Circle,
  Download,
  ArrowUp,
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
  initial as classic,
  readAvatar,
  randomAvatar,
  download,
  source,
  type Avatar,
  type Part,
} from "@/lib/avatar"
import { options, colors } from "@/lib/catalog"
import { cn } from "@/lib/utils"

const initial: Avatar = { ...classic, clotheColor: "Blue03" }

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
    if (
      !params.has("avatarStyle") &&
      !params.has("seed") &&
      !params.has("code")
    )
      params.set("avatarStyle", "Circle")
    // Only catalog values reach the original SVG renderer.
    const avatar = readAvatar(params.toString())
    return avatar ? (
      <Standalone avatar={avatar} />
    ) : (
      <p role="alert">Invalid avatar code.</p>
    )
  }
  return (
    <Customizer
      start={location.search ? readAvatar(location.search) : initial}
    />
  )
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

function Customizer({ start }: { start: Avatar | null }) {
  const [history, setHistory] = useState(() => [start ?? initial])
  const [index, setIndex] = useState(0)
  const [message, setMessage] = useState(
    start ? "" : "Invalid avatar code. Showing the default avatar."
  )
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
  const preview = useRef<HTMLDivElement>(null)
  const library = useRef<HTMLDivElement>(null)
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setCompact(
          entry.boundingClientRect.top < 0 && entry.intersectionRatio < 0.65
        )
      },
      { threshold: 0.65 }
    )
    observer.observe(preview.current!)
    return () => observer.disconnect()
  }, [])

  function picker(part: Part, title: string) {
    return <Picker part={part} title={title} avatar={avatar} change={change} />
  }
  const hat = /^(Hijab|Turban|WinterHat)/.test(avatar.topType)
  const hair =
    /^(Short|Long)Hair/.test(avatar.topType) &&
    !["LongHairFrida", "LongHairShavedSides"].includes(avatar.topType)
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[2fr_3fr] lg:gap-6">
      <Card className="min-w-0 lg:sticky lg:top-6">
        <CardHeader>
          <CardTitle className="self-center">Preview</CardTitle>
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
        <CardContent className="flex flex-col items-center gap-3 lg:gap-4">
          <div
            ref={preview}
            tabIndex={-1}
            aria-label="Avatar preview"
            className="w-full max-w-36 sm:max-w-48 lg:max-w-[clamp(11rem,calc((100dvh-29rem)*264/280),20rem)]"
          >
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
          <div className="grid w-full grid-cols-2 gap-2">
            <Button
              variant="outline"
              aria-label="Randomize"
              onClick={() => update(randomAvatar(avatar.avatarStyle))}
            >
              <Shuffle data-icon="inline-start" />
              Randomize
            </Button>
            <PhotoDialog apply={update} />
          </div>
          <div className="grid w-full grid-cols-[1fr_auto] gap-2">
            {(["png", "svg"] as const).map((format) => (
              <Button
                key={format}
                variant={format === "png" ? "default" : "outline"}
                aria-label={"Download " + format.toUpperCase()}
                title={format === "png" ? "PNG (1056 x 1120)" : "Scalable SVG"}
                onClick={() =>
                  download(src, format).catch(() =>
                    setMessage("Download failed. Please try again.")
                  )
                }
              >
                {format === "png" && (
                  <>
                    <Download data-icon="inline-start" />
                    Download{" "}
                  </>
                )}
                {format.toUpperCase()}
              </Button>
            ))}
          </div>
          <div className="grid w-full grid-cols-2 gap-2">
            <AvatarCodeDialog avatar={avatar} apply={update} />
            <Embed avatar={avatar} />
          </div>
          <span role="status" className="empty:hidden">
            {message}
          </span>
        </CardContent>
      </Card>
      <Card className="min-w-0 max-lg:overflow-visible lg:self-stretch lg:[contain:size]">
        <CardContent className="flex min-h-0 flex-1 flex-col">
          <Tabs
            ref={library}
            defaultValue="hair"
            className="min-h-0 flex-1"
            onValueChange={() => {
              const node = library.current
              if (
                node &&
                node.getBoundingClientRect().top < 0 &&
                !window.matchMedia("(min-width: 64rem)").matches
              )
                node.scrollIntoView({ block: "start" })
            }}
          >
            <div className="sticky top-0 z-10 -mx-2 flex flex-col items-center gap-2 bg-card p-2 min-[500px]:flex-row lg:static lg:mx-0 lg:p-0">
              {compact && (
                <div className="flex w-full items-center justify-between min-[500px]:w-auto min-[500px]:gap-2 lg:hidden">
                  <div className="w-20 [@media(max-height:450px)]:w-14">
                    <Portrait src={src} alt="Current avatar" />
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      window.scrollTo({ top: 0 })
                      preview.current?.focus({ preventScroll: true })
                    }}
                  >
                    <ArrowUp data-icon="inline-start" />
                    Preview
                  </Button>
                </div>
              )}
              <TabsList aria-label="Avatar features" className="w-full">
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
            </div>
            <LibraryTab
              value="hair"
              palette={
                hat
                  ? picker("hatColor", "Headwear color")
                  : hair && picker("hairColor", "Hair color")
              }
            >
              {picker("topType", "Hair & headwear")}
            </LibraryTab>
            <LibraryTab value="face" palette={picker("skinColor", "Skin tone")}>
              {picker("eyeType", "Eyes")}
              {picker("eyebrowType", "Eyebrows")}
              {picker("mouthType", "Mouth")}
              {picker("frecklesType", "Freckles")}
            </LibraryTab>
            <LibraryTab
              value="extras"
              palette={
                avatar.topType !== "Hijab" &&
                avatar.facialHairType !== "Blank" &&
                picker("facialHairColor", "Facial hair color")
              }
            >
              {avatar.topType === "Eyepatch" ? (
                <p>Remove the eyepatch to wear glasses.</p>
              ) : (
                <>
                  {picker("accessoriesType", "Glasses")}
                  {avatar.accessoriesType !== "Blank" &&
                    picker("frameColor", "Frame color")}
                </>
              )}
              {avatar.topType === "Hijab" ? (
                <p>Facial hair is hidden by this headwear.</p>
              ) : (
                picker("facialHairType", "Facial hair")
              )}
            </LibraryTab>
            <LibraryTab
              value="outfit"
              palette={
                !avatar.clotheType.startsWith("Blazer") &&
                picker("clotheColor", "Clothing color")
              }
            >
              {picker("clotheType", "Clothing")}
              {avatar.clotheType === "GraphicShirt" &&
                picker("graphicType", "Graphic")}
            </LibraryTab>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}

function LibraryTab({
  value,
  palette,
  children,
}: {
  value: string
  palette: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <TabsContent
      value={value}
      className="flex min-h-0 flex-col gap-4 pt-4 data-ending-style:hidden"
    >
      {palette}
      <ScrollArea className="-mx-2 min-h-0 lg:flex-1 lg:[&_[data-slot=scroll-area-viewport]]:scroll-py-2">
        <div className="px-2 py-2 lg:pr-4">
          <FieldGroup>{children}</FieldGroup>
        </div>
      </ScrollArea>
    </TabsContent>
  )
}

const hairGroups = ["All", "Short", "Long", "Headwear"] as const
function hairGroup(value: string) {
  if (value.startsWith("ShortHair") || value === "NoHair") return "Short"
  if (value.startsWith("LongHair")) return "Long"
  return "Headwear"
}

// Keep the full grid accessible and reserve thumbnail space before drawing.
// Passing primitive choices lets React reuse a row when only its selection changes.
const Thumbnail = memo(function Thumbnail(avatar: Avatar) {
  const box = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "120px 0px" }
    )
    observer.observe(box.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={box} className="aspect-[264/280]">
      {visible && <Portrait src={source(avatar)} />}
    </div>
  )
})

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
  const [filter, setFilter] = useState("All")
  const face = ["eyeType", "mouthType", "eyebrowType", "frecklesType"].includes(
    part
  )
  const values =
    part === "topType" && filter !== "All"
      ? options.topType.filter((value) => hairGroup(value) === filter)
      : options[part]
  const palette: Record<string, string> | undefined =
    colors[part as keyof typeof colors]
  // Commit the main portrait and selection first. Coalesce rapid color changes.
  const previewAvatar = useDeferredValue(palette ? null : avatar) ?? avatar
  return (
    <FieldSet>
      <FieldLegend variant="label">
        {title}{" "}
        <span className="ml-1 font-normal text-muted-foreground">
          {label(avatar[part])}
        </span>
      </FieldLegend>
      {part === "topType" && (
        <ToggleGroup
          aria-label="Filter hair and headwear"
          size="sm"
          variant="outline"
          spacing={0}
          value={[filter]}
          onValueChange={([next]) => {
            if (next) setFilter(next)
          }}
        >
          {hairGroups.map((group) => (
            <ToggleGroupItem
              key={group}
              value={group}
              className="scroll-mt-40 max-[360px]:px-2 lg:scroll-mt-2"
            >
              {group}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )}
      <div
        className={cn(
          palette
            ? "flex flex-wrap gap-3"
            : "grid grid-cols-5 gap-2 sm:grid-cols-7"
        )}
        role="group"
        aria-label={title}
      >
        {values.map((value) => {
          const checked = avatar[part] === value
          const original = part === "frameColor" && value === "Original"
          const preview = {
            ...previewAvatar,
            avatarStyle: "Transparent",
            [part]: value,
          }
          if (face) {
            preview.accessoriesType = "Blank"
            preview.topType = "NoHair"
            preview.facialHairType = "Blank"
          }
          return (
            <button
              key={value}
              type="button"
              aria-pressed={checked}
              aria-label={label(value)}
              title={label(value)}
              onClick={() => change(part, value)}
              style={
                palette && !original
                  ? { backgroundColor: palette[value] }
                  : undefined
              }
              className={cn(
                "cursor-pointer scroll-mt-40 border transition-colors hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-4 lg:scroll-mt-2 lg:scroll-mb-2",
                original
                  ? "h-8 rounded-full px-3 text-sm"
                  : palette
                    ? "size-8 rounded-full"
                    : "rounded-lg bg-muted/50 p-1",
                checked &&
                  "ring-2 ring-foreground ring-offset-2 ring-offset-background"
              )}
            >
              {original && "Original"}
              {!palette &&
                (face ? (
                  <div className="overflow-hidden rounded-md">
                    <div
                      className={cn(
                        "scale-[2.4]",
                        part === "mouthType"
                          ? "-translate-y-[10%]"
                          : part === "eyebrowType"
                            ? "translate-y-[25%]"
                            : part === "eyeType"
                              ? "translate-y-[12%]"
                              : "translate-y-[5%]"
                      )}
                    >
                      <Thumbnail {...preview} />
                    </div>
                  </div>
                ) : (
                  <Thumbnail {...preview} />
                ))}
            </button>
          )
        })}
      </div>
    </FieldSet>
  )
}
