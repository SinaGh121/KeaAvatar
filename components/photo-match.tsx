"use client"

import { useState } from "react"
import { Copy, Download, Sparkles, Check } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldLabel, FieldError } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { ScrollableDialog, revealFeedback } from "./scrollable-dialog"
import { getAvatarPrompt, parseAvatarResponse } from "@/lib/ai"
import { source, type Avatar } from "@/lib/avatar"

export function PhotoMatch({ apply }: { apply?: (avatar: Avatar) => void }) {
  const [copy, setCopy] = useState<"idle" | "success" | "failed">("idle")
  const [draft, setDraft] = useState("")
  const [preview, setPreview] = useState<
    ReturnType<typeof parseAvatarResponse> | undefined
  >()
  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(getAvatarPrompt())
      setCopy("success")
    } catch {
      setCopy("failed")
    }
  }
  return (
    <div className="grid min-w-0 grid-cols-1 gap-5 text-sm">
      <div className="grid gap-2">
        <h2 className="font-medium">1. Ask your AI assistant</h2>
        <p className="text-muted-foreground">
          Paste the prompt into an image-capable chat with a clear photo. Attach
          the reference sheet for a closer match, especially without web access.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={copyPrompt}>
            {copy === "success" ? (
              <Check data-icon="inline-start" />
            ) : (
              <Copy data-icon="inline-start" />
            )}
            {copy === "success" ? "Copied" : "Copy AI prompt"}
          </Button>
          <a
            className={buttonVariants({ variant: "outline" })}
            href="/ai/reference.png"
            download="keaavatar-reference.png"
          >
            <Download data-icon="inline-start" />
            Download AI reference
          </a>
        </div>
        {copy === "success" && (
          <span className="sr-only" role="status">
            Prompt copied
          </span>
        )}
        {copy === "failed" && (
          <Field>
            <FieldLabel htmlFor="manual-prompt">
              Copy this prompt manually
            </FieldLabel>
            <Textarea
              id="manual-prompt"
              className="max-h-32"
              readOnly
              value={getAvatarPrompt()}
              onFocus={(e) => e.target.select()}
            />
          </Field>
        )}
        <a
          className="w-fit underline underline-offset-4"
          href={apply ? "/ai" : "/ai/reference"}
          target="_blank"
          rel="noopener noreferrer"
        >
          {apply ? "Photo guide and reference" : "Browse all visual options"}
        </a>
      </div>
      <form
        className="grid min-w-0 grid-cols-1 gap-3 border-t pt-4"
        onSubmit={(event) => {
          event.preventDefault()
          setPreview(parseAvatarResponse(draft))
        }}
      >
        <Field data-invalid={preview === null || undefined}>
          <FieldLabel htmlFor="ai-result">2. Paste AI result</FieldLabel>
          <Textarea
            id="ai-result"
            placeholder="Paste JSON, an avatar code or a KeaAvatar link"
            value={draft}
            spellCheck={false}
            autoComplete="off"
            className="max-h-32 font-mono [overflow-wrap:anywhere]"
            aria-invalid={preview === null}
            aria-describedby={preview === null ? "ai-error" : undefined}
            onChange={(event) => {
              setDraft(event.target.value)
              setPreview(undefined)
            }}
          />
          {preview === null && (
            <FieldError ref={revealFeedback} id="ai-error">
              Paste the JSON block or a valid KeaAvatar link or code. Check
              option names and capitalization.
            </FieldError>
          )}
        </Field>
        {!preview && (
          <Button type="submit" disabled={!draft.trim()}>
            Preview avatar
          </Button>
        )}
      </form>
      {preview && (
        <div ref={revealFeedback} className="grid gap-3" role="status">
          <div className="flex flex-wrap items-center gap-4">
            {/* Local data URLs keep the preview independent of the public image API. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={source(preview.avatar)}
              width={110}
              height={117}
              alt="Suggested avatar"
            />
            <div className="grid gap-1">
              <span className="text-muted-foreground">Avatar code</span>
              <code className="select-all">{preview.code}</code>
            </div>
          </div>
          {apply ? (
            <Button onClick={() => apply(preview.avatar)}>Apply avatar</Button>
          ) : (
            <a className={buttonVariants()} href={"/?code=" + preview.code}>
              Open in editor
            </a>
          )}
        </div>
      )}
    </div>
  )
}

export function PhotoDialog({ apply }: { apply: (avatar: Avatar) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={<Button variant="outline" aria-label="Create from photo" />}
      >
        <Sparkles data-icon="inline-start" />
        <span className="min-[380px]:hidden">From photo</span>
        <span className="max-[380px]:hidden">Create from photo</span>
      </DialogTrigger>
      <ScrollableDialog title="Create from photo" className="sm:max-w-lg">
        <DialogDescription>
          KeaAvatar only receives the text you paste. Share photos you have
          permission to use with a service you trust.
        </DialogDescription>
        {open && (
          <PhotoMatch
            apply={(avatar) => {
              apply(avatar)
              setOpen(false)
            }}
          />
        )}
      </ScrollableDialog>
    </Dialog>
  )
}
