"use client"

import Link from "next/link"
import { useState, useSyncExternalStore, type ReactNode } from "react"
import Image from "next/image"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button, buttonVariants } from "@/components/ui/button"
import { ScrollableDialog } from "./scrollable-dialog"
import {
  Dialog,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog"

import { version } from "@/packages/keaavatar/package.json"
import { readAvatar } from "@/lib/config"
import { encodeAvatar, decodeAvatar } from "@/lib/catalog"

const subscribe = () => () => {}
function editorHref() {
  const code = new URLSearchParams(location.search).get("avatar")
  const avatar = code && decodeAvatar(code)
  return avatar ? "/?code=" + encodeAvatar(avatar) : "/"
}

const repository = "https://github.com/SinaGh121/KeaAvatar"

export function EditorLink() {
  const href = useSyncExternalStore(subscribe, editorHref, () => "/")
  return <Link href={href}>editor</Link>
}

function Brand({
  core = false,
  href = "/",
}: {
  core?: boolean
  href?: string
}) {
  const mark = core ? "core" : "mark"
  const size = core ? 24 : 28
  return (
    <a
      className="flex items-center gap-2 font-[Sora] font-semibold"
      href={core ? "https://keacore.com" : href}
    >
      <Image
        unoptimized
        src={"/" + mark + ".svg"}
        width={size}
        height={size}
        className="dark:hidden"
        alt=""
      />
      <Image
        unoptimized
        src={"/" + mark + "-dark.svg"}
        width={size}
        height={size}
        className="hidden dark:block"
        alt=""
      />
      {core ? "KeaCore" : "KeaAvatar"}
    </a>
  )
}

function UsageGuide() {
  const [href, setHref] = useState("/docs")
  return (
    <Dialog
      onOpenChange={(open) => {
        if (open) {
          const avatar = readAvatar(location.search)
          setHref(
            avatar && location.search
              ? "/docs?avatar=" + encodeAvatar(avatar)
              : "/docs"
          )
        }
      }}
    >
      <DialogTrigger render={<Button variant="link" size="sm" />}>
        How to use
      </DialogTrigger>
      <ScrollableDialog title="How to use KeaAvatar">
        <DialogDescription>
          Choose a hairstyle, expression, accessories and outfit, or start with
          Randomize.
        </DialogDescription>
        <dl className="grid gap-4 text-sm">
          <div>
            <dt className="font-medium">Make a profile picture</dt>
            <dd className="text-muted-foreground">
              Choose Circle or Transparent, then download a PNG for your profile
              (1056 x 1120) or an SVG for a design that scales.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Create from a photo</dt>
            <dd className="text-muted-foreground">
              Use your own AI assistant and paste its JSON into Create from
              photo.{" "}
              <a
                className="underline underline-offset-4"
                href="/ai"
                target="_blank"
                rel="noopener noreferrer"
              >
                Read the photo guide
              </a>
            </dd>
          </div>
          <div>
            <dt className="font-medium">Share an editable avatar</dt>
            <dd className="text-muted-foreground">
              Choose Share to copy a short link, full link or avatar code. Paste
              any of them into Open another avatar to resume editing.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Add it to a website or app</dt>
            <dd className="text-muted-foreground">
              Open Get code for an HTML image, a React component with
              installation instructions, or a direct SVG or PNG URL.
            </dd>
          </div>
        </dl>
        <DialogFooter className="m-0 rounded-none bg-transparent p-0 pt-4">
          <a href={href} className={buttonVariants()}>
            View documentation
          </a>
        </DialogFooter>
      </ScrollableDialog>
    </Dialog>
  )
}

function DeveloperLinks({ className }: { className: string }) {
  return (
    <div className={"items-center gap-3 text-sm font-medium " + className}>
      <a href={repository} className="hover:underline">
        GitHub
      </a>
      <a
        href="https://www.npmjs.com/package/keaavatar"
        className="hover:underline"
      >
        npm
      </a>
    </div>
  )
}

export function SiteShell({
  children,
  docs = false,
}: {
  children: ReactNode
  docs?: boolean
}) {
  const back = useSyncExternalStore(subscribe, editorHref, () => "/")
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b">
        <nav className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-y-2 px-3 py-3 sm:px-6">
          {docs ? (
            <Brand href={back} />
          ) : (
            <h1>
              <Brand />
            </h1>
          )}
          {!docs && (
            <div className="flex items-center gap-2 text-sm max-lg:ml-auto">
              <p className="hidden text-muted-foreground lg:block">
                Create free avatars for profiles, websites and apps.
              </p>
              <UsageGuide />
            </div>
          )}
          <div className="flex items-center gap-2">
            {docs && (
              <Link
                href={back}
                className={buttonVariants({ variant: "outline" })}
              >
                Editor
              </Link>
            )}
            <DeveloperLinks className="hidden lg:flex" />
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle theme"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
            >
              <Moon className="dark:hidden" />
              <Sun className="hidden dark:block" />
            </Button>
          </div>
        </nav>
      </header>
      {children}
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-5 text-sm">
          <Brand core />
          <DeveloperLinks className="flex lg:hidden" />
          <Dialog>
            <div className="flex items-center gap-3">
              <span className="text-muted-foreground">v{version}</span>
              <DialogTrigger render={<Button variant="link" />}>
                Credits & licenses
              </DialogTrigger>
            </div>
            <ScrollableDialog title="Credits & licenses">
              <DialogDescription>
                KeaAvatar is an independent editor based on Avataaars.
              </DialogDescription>
              <div className="flex flex-col gap-3 text-sm [&_a]:underline">
                <p>
                  Original Avataaars artwork by{" "}
                  <a href="https://avataaars.com/">Pablo Stanley</a>. Additional
                  artwork by KeaAvatar contributors. Original{" "}
                  <a href="https://getavataaars.com/">generator</a> by Fang-Pen
                  Lin.
                </p>
                <p>
                  MIT licenses for the{" "}
                  <a href="/licenses/avataaars.txt">Avataaars library</a>,{" "}
                  <a href="/licenses/avataaars-generator.txt">generator</a> and{" "}
                  <a href={repository + "/blob/main/LICENSE"}>KeaAvatar</a>.
                </p>
                <p>
                  <a href="/licenses/coolicons.txt">Coolicons</a> by Kryston
                  Schwarze · <a href="/licenses/geist.txt">Geist</a> ·{" "}
                  <a href="/licenses/sora.txt">Sora</a> ·{" "}
                  <a href="/licenses/renderer.txt">Renderer dependencies</a>
                </p>
                <a
                  href="/THIRD_PARTY_NOTICES.md"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Third-party notices (Markdown)
                </a>
              </div>
            </ScrollableDialog>
          </Dialog>
        </div>
      </footer>
    </div>
  )
}
