"use client"
import dynamic from "next/dynamic"
import { SiteShell } from "@/components/site-shell"

const Editor = dynamic(() => import("@/components/editor"), { ssr: false })

export default function Home() {
  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-6xl flex-1 px-3 py-4 sm:px-6 sm:py-6 lg:py-[clamp(1rem,calc(50dvh-23.5rem),3rem)]">
        <Editor />
      </main>
    </SiteShell>
  )
}
