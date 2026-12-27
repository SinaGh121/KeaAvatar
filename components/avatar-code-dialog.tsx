import { useState } from "react"
import { Copy, Hash } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Field, FieldLabel, FieldError } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { readAvatar } from "@/lib/config"
import { decodeAvatar, encodeAvatar, type Avatar } from "@/lib/catalog"

export function AvatarCodeDialog({
  avatar,
  apply,
}: {
  avatar: Avatar
  apply: (value: Avatar) => void
}) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState("")
  const [status, setStatus] = useState("")
  const [error, setError] = useState(false)
  const code = encodeAvatar(avatar)
  const query = "?code=" + code
  const items = [
    ["Avatar code", code],
    ["Short link", location.origin + "/" + query],
    ["SVG link", location.origin + "/api/svg" + query],
    ["PNG link", location.origin + "/api/png" + query],
  ]
  async function copy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setStatus(label + " copied")
    } catch {
      setStatus("Select the text and copy it manually.")
    }
  }
  function load() {
    const value = draft.trim()
    const query = value.includes("?")
      ? value.slice(value.indexOf("?") + 1).split("#")[0]
      : null
    const decoded =
      query === null
        ? decodeAvatar(value)
        : new URLSearchParams(query).has("code") && readAvatar(query)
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
        setStatus("")
        setError(false)
        setDraft("")
      }}
    >
      <DialogTrigger render={<Button variant="outline" />}>
        <Hash data-icon="inline-start" />
        Avatar code
      </DialogTrigger>
      <DialogContent className="max-h-[90svh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Avatar code</DialogTitle>
          <DialogDescription>
            Save all 14 choices in one code. Anyone with the code can recreate
            this avatar.
          </DialogDescription>
        </DialogHeader>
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
                  <Copy />
                  Copy
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </Field>
        ))}
        <span role="status" className="text-sm empty:hidden">
          {status}
        </span>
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
                placeholder="Paste a code or short link"
                autoComplete="off"
                spellCheck={false}
                aria-invalid={error}
                aria-describedby={error ? "code-error" : undefined}
                onChange={(event) => {
                  setDraft(event.target.value)
                  setError(false)
                  setStatus("")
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
              <FieldError id="code-error">
                Check the code or paste a link containing a valid code.
              </FieldError>
            )}
          </Field>
        </form>
      </DialogContent>
    </Dialog>
  )
}
