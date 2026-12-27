import { SiteShell } from "@/components/site-shell"
import { PhotoMatch } from "@/components/photo-match"

export const metadata = {
  title: "KeaAvatar | Create from photo",
  alternates: { canonical: "/ai" },
}
export default function AiGuide() {
  return (
    <SiteShell docs>
      <main className="mx-auto grid w-full max-w-2xl flex-1 content-start gap-6 px-4 py-10">
        <h1 className="text-3xl font-semibold tracking-tight">
          Create from photo with AI
        </h1>
        <p>
          Turn a portrait into an editable avatar using your own AI assistant.
          The result is an approximation using the available artwork.
        </p>
        <p className="text-sm text-muted-foreground">
          Use a photo you have permission to share. Your chosen AI service
          handles the photo. KeaAvatar checks the pasted text in your browser.
          You can also open the expanded link from your assistant directly.
        </p>
        <PhotoMatch />
        <nav
          aria-label="AI resources"
          className="flex flex-wrap gap-4 border-t pt-4 text-sm underline underline-offset-4"
        >
          <a href="/ai/reference">Visual reference</a>
          <a href="/ai/guide.md" download>
            Download text guide
          </a>
          <a href="/ai/catalog.json">JSON catalog</a>
          <a href="/docs#ai">Developer guide</a>
        </nav>
      </main>
    </SiteShell>
  )
}
