import Image from "next/image"
import { SiteShell } from "@/components/site-shell"
import { getAvatarCatalog } from "@/lib/ai"
import { buttonVariants } from "@/components/ui/button"

export const metadata = {
  title: "KeaAvatar | Visual reference",
  alternates: { canonical: "/ai/reference" },
}
export default function Reference() {
  const { options, colors } = getAvatarCatalog()
  return (
    <SiteShell docs>
      <main className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 px-4 py-10">
        <header className="grid gap-4">
          <h1 className="text-3xl font-semibold tracking-tight">
            Visual reference
          </h1>
          <p className="text-muted-foreground">
            Use the exact property and value names below. Each example
            highlights one choice. Original keeps each frame’s own color.
          </p>
          <div className="flex flex-wrap gap-2">
            <a href="/ai" className={buttonVariants()}>
              Create from photo
            </a>
            <a
              href="/ai/reference.png"
              download="keaavatar-reference.png"
              className={buttonVariants({ variant: "outline" })}
            >
              Download AI reference
            </a>
          </div>
          <nav
            aria-label="Avatar properties"
            className="flex flex-wrap gap-x-4 gap-y-2 text-sm underline underline-offset-4"
          >
            {Object.keys(options).map((key) => (
              <a href={"#" + key} key={key}>
                {key}
              </a>
            ))}
          </nav>
        </header>
        {Object.entries(options).map(([key, values]) => {
          const palette: Record<string, string> | undefined =
            colors[key as keyof typeof colors]
          return (
            <section
              key={key}
              id={key}
              className="grid scroll-mt-6 gap-4 border-t pt-6"
            >
              <h2 className="text-xl font-semibold">{key}</h2>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                {values.map((name) => (
                  <li
                    className="flex min-w-0 flex-col items-center gap-2 rounded-lg bg-muted/50 p-3"
                    key={name}
                  >
                    <Image
                      src={"/ai/parts/" + key + "-" + name + ".png"}
                      alt=""
                      unoptimized
                      width={198}
                      height={210}
                      className="w-28 max-w-full"
                    />
                    <code className="text-center text-xs [overflow-wrap:anywhere]">
                      {name}
                    </code>
                    {palette && name !== "Original" && (
                      <span className="flex items-center gap-2 text-xs">
                        <span
                          className="size-4 rounded-full border"
                          style={{ backgroundColor: palette[name] }}
                        />
                        {palette[name]}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </main>
    </SiteShell>
  )
}
