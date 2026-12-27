"use client"

import dynamic from "next/dynamic"
import Image from "next/image"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"

const Editor = dynamic(() => import("@/components/editor"), { ssr: false })

export default function Home() {
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <>
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-8">
          <h1 className="flex items-center gap-2 font-[Sora] text-xl font-semibold">
            <Image
              unoptimized
              src="/icon-192.png"
              width={32}
              height={32}
              alt=""
            />
            KeaAvatar
          </h1>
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
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
        <Editor />
      </main>
      <footer className="mx-auto max-w-6xl px-4 pb-8 text-center text-sm text-muted-foreground sm:px-8">
        <a className="underline" href="https://github.com/SinaGh121/KeaAvatar">
          GitHub
        </a>{" "}
        · Artwork by{" "}
        <a className="underline" href="https://avataaars.com/">
          Pablo Stanley
        </a>{" "}
        · Original{" "}
        <a className="underline" href="https://getavataaars.com/">
          generator
        </a>{" "}
        by Fang-Pen Lin · MIT licenses for the{" "}
        <a className="underline" href="/licenses/avataaars.txt">
          library
        </a>{" "}
        and{" "}
        <a className="underline" href="/licenses/avataaars-generator.txt">
          generator
        </a>
      </footer>
    </>
  )
}
