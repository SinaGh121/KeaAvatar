"use client"

import dynamic from "next/dynamic"
import Image from "next/image"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogTrigger,
  DialogHeader,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"

const Editor = dynamic(() => import("@/components/editor"), { ssr: false })
const repository = "https://github.com/SinaGh121/KeaAvatar"

function Brand({ core = false }: { core?: boolean }) {
  const mark = core ? "core" : "mark"
  const size = core ? 24 : 28
  return (
    <a
      className="flex items-center gap-2 font-[Sora] font-semibold"
      href={core ? "https://keacore.com" : "/"}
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

export default function Home() {
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <h1>
            <Brand />
          </h1>
          <div className="flex items-center gap-2">
            <a
              href={repository}
              className="text-sm font-medium hover:underline"
            >
              GitHub
            </a>
            <a
              href="https://www.npmjs.com/package/keaavatar"
              className="text-sm font-medium hover:underline"
            >
              npm
            </a>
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
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-6 sm:py-12 lg:py-[clamp(1rem,calc(50dvh-23.5rem),3rem)]">
        <Editor />
      </main>
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-5 text-sm">
          <Brand core />
          <Dialog>
            <DialogTrigger render={<Button variant="link" />}>
              Credits & licenses
            </DialogTrigger>
            <DialogContent className="max-h-[90svh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Credits & licenses</DialogTitle>
                <DialogDescription>
                  KeaAvatar is an independent editor based on Avataaars.
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-3 text-sm [&_a]:underline">
                <p>
                  Artwork by <a href="https://avataaars.com/">Pablo Stanley</a>.
                  Original <a href="https://getavataaars.com/">generator</a> by
                  Fang-Pen Lin.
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
            </DialogContent>
          </Dialog>
        </div>
      </footer>
    </div>
  )
}
