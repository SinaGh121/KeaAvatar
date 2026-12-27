import { migrateParams } from "@/lib/retired"
import { useState } from "react"
import { Check, Copy, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollableDialog, revealFeedback } from "./scrollable-dialog"
import {
  Dialog,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog"
import { Field, FieldLabel, FieldError } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { parseAvatarResponse } from "@/lib/ai"
import { readAvatar } from "@/lib/config"
import {
  decodeAvatar,
  encodeAvatar,
  options,
  presets,
  type Part,
  type Avatar,
} from "@/lib/catalog"

function parseSharedAvatar(input: string) {
  const value = input.trim()
  if (value.startsWith("{") || value.includes("```"))
    return parseAvatarResponse(value)?.avatar ?? null
  if (!value.includes("?")) return decodeAvatar(value)
  let url: URL
  try {
    url = new URL(value, location.origin)
  } catch {
    return null
  }
  if (
    ![location.origin, "https://avatar.keacore.com"].includes(url.origin) ||
    !["/", "/api/svg", "/api/png"].includes(url.pathname)
  )
    return null
  const params = url.searchParams
  migrateParams(params)
  const preset = params.get("preset")
  if (preset !== null && !Object.prototype.hasOwnProperty.call(presets, preset))
    return null
  let recognized = params.has("code") || preset !== null || params.has("seed")
  for (const key of Object.keys(options) as Part[]) {
    if (!params.has(key)) continue
    if (!options[key].includes(params.get(key)!)) return null
    recognized = true
  }
  return recognized ? readAvatar(url.search) : null
}

export function AvatarCodeDialog({
  avatar,
  apply,
}: {
  avatar: Avatar
  apply: (value: Avatar) => void
}) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState("")
  const [status, setStatus] = useState<{
    label: string
    success: boolean
  } | null>(null)
  const [error, setError] = useState(false)
  const code = encodeAvatar(avatar)
  const query = "?code=" + code
  const items = [
    ["Short link", location.origin + "/" + query],
    ["Avatar code", code],
    ["Full link", location.origin + "/?" + new URLSearchParams(avatar)],
    ["SVG link", location.origin + "/api/svg" + query],
    ["PNG link", location.origin + "/api/png" + query],
  ]
  async function copy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setStatus({ label, success: true })
    } catch {
      setStatus({ label, success: false })
    }
  }
  function load() {
    const decoded = parseSharedAvatar(draft)
    if (!decoded) {
      setError(true)
      return
    }
    if (encodeAvatar(decoded) !== code) apply(decoded)
    setOpen(false)
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        setStatus(null)
        setError(false)
        setDraft("")
      }}
    >
      <DialogTrigger render={<Button variant="outline" />}>
        <Share2 data-icon="inline-start" />
        Share
      </DialogTrigger>
      <ScrollableDialog title="Share or open an avatar">
        <DialogDescription>
          Send the short link to share an editable copy, or save the code for
          later.
        </DialogDescription>
        {items.map(([label, value], index) => (
          <Field key={label}>
            <FieldLabel htmlFor={"share-" + index}>{label}</FieldLabel>
            <InputGroup>
              <InputGroupInput
                id={"share-" + index}
                value={value}
                readOnly
                onFocus={(e) => e.target.select()}
                className="font-mono"
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  aria-label={"Copy " + label.toLowerCase()}
                  onClick={() => copy(label, value)}
                >
                  {status?.label === label && status.success ? (
                    <>
                      <Check /> Copied
                    </>
                  ) : (
                    <>
                      <Copy /> Copy
                    </>
                  )}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            {status?.label === label && (
              <span
                ref={status.success ? undefined : revealFeedback}
                role="status"
                className={status.success ? "sr-only" : "text-sm"}
              >
                {status.success
                  ? label + " copied"
                  : "Select the text and copy it manually."}
              </span>
            )}
          </Field>
        ))}

        <form
          className="border-t pt-4"
          onSubmit={(event) => {
            event.preventDefault()
            load()
          }}
        >
          <Field data-invalid={error || undefined}>
            <FieldLabel htmlFor="load-code">Open another avatar</FieldLabel>
            <InputGroup>
              <InputGroupInput
                id="load-code"
                value={draft}
                placeholder="Paste a code, link or JSON"
                autoComplete="off"
                spellCheck={false}
                aria-invalid={error}
                aria-describedby={error ? "code-error" : undefined}
                onChange={(event) => {
                  setDraft(event.target.value)
                  setError(false)
                  setStatus(null)
                }}
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  type="submit"
                  variant="default"
                  disabled={!draft.trim()}
                >
                  Open
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            {error && (
              <FieldError ref={revealFeedback} id="code-error">
                Enter a valid avatar code, KeaAvatar link or JSON object.
              </FieldError>
            )}
          </Field>
        </form>
      </ScrollableDialog>
    </Dialog>
  )
}
