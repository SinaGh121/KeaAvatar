import { useState } from "react"
import { Check, CodeXml, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ScrollableDialog, revealFeedback } from "./scrollable-dialog"
import {
  Dialog,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
  InputGroupButton,
} from "@/components/ui/input-group"
import { Textarea } from "@/components/ui/textarea"
import type { Avatar } from "@/lib/config"

const installCommand = "npm install keaavatar"

export function Embed({ avatar }: { avatar: Avatar }) {
  const [status, setStatus] = useState<{
    value: string
    message: string
    success: boolean
  } | null>(null)
  const base = "https://avatar.keacore.com/api/"
  const query = "?" + new URLSearchParams(avatar)
  const svg = base + "svg" + query
  const props = Object.entries(avatar)
    .map(([key, value]) => "  " + key + '="' + value + '"')
    .join("\n")
  const examples = {
    HTML:
      '<img src="' +
      svg.replaceAll("&", "&amp;") +
      '" width="264" height="280" alt="Avatar" />',
    React:
      'import Avatar from "keaavatar"\n\nexport default function Profile() {\n  return (\n    <Avatar\n' +
      props.replace(/^/gm, "    ") +
      "\n    />\n  )\n}",
    SVG: svg,
    PNG: base + "png" + query,
  }
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setStatus({
        value,
        success: true,
        message: value === installCommand ? "Install command copied" : "Copied",
      })
    } catch {
      setStatus({
        value,
        success: false,
        message: "Select the text and copy it manually.",
      })
    }
  }
  return (
    <Dialog onOpenChange={() => setStatus(null)}>
      <DialogTrigger render={<Button variant="ghost" />}>
        <CodeXml data-icon="inline-start" />
        Get code
      </DialogTrigger>
      <ScrollableDialog title="Use your avatar" className="sm:max-w-lg">
        <DialogDescription>
          Copy a snippet or a direct image URL. PNG links serve 528 x 560
          images.
        </DialogDescription>
        <Tabs defaultValue="HTML" onValueChange={() => setStatus(null)}>
          <TabsList aria-label="Embed format" className="w-full">
            {Object.keys(examples).map((key) => (
              <TabsTrigger key={key} value={key}>
                {key}
              </TabsTrigger>
            ))}
          </TabsList>
          {Object.entries(examples).map(([key, text]) => (
            <TabsContent
              key={key}
              value={key}
              className="flex flex-col gap-4 pt-2"
            >
              {key === "React" && (
                <Field>
                  <div className="flex items-center justify-between gap-2">
                    <FieldLabel htmlFor="install-command">
                      Install package
                    </FieldLabel>
                    <a
                      className="text-sm underline"
                      href="https://github.com/SinaGh121/KeaAvatar#react"
                    >
                      Guide
                    </a>
                  </div>
                  <InputGroup>
                    <InputGroupInput
                      id="install-command"
                      readOnly
                      value={installCommand}
                      onFocus={(event) => event.target.select()}
                      className="font-mono text-sm"
                    />
                    <InputGroupAddon align="inline-end">
                      <InputGroupButton
                        size="icon-xs"
                        aria-label="Copy install command"
                        title="Copy install command"
                        onClick={() => copy(installCommand)}
                      >
                        {status?.value === installCommand && status.success ? (
                          <Check />
                        ) : (
                          <Copy />
                        )}
                      </InputGroupButton>
                    </InputGroupAddon>
                  </InputGroup>
                  {status?.value === installCommand && (
                    <span
                      ref={status.success ? undefined : revealFeedback}
                      role="status"
                    >
                      {status.message}
                    </span>
                  )}
                </Field>
              )}
              <Field>
                <FieldLabel htmlFor={"embed-" + key}>
                  {key} {key === "PNG" || key === "SVG" ? "URL" : "code"}
                </FieldLabel>
                <Textarea
                  id={"embed-" + key}
                  readOnly
                  value={text}
                  onFocus={(e) => e.target.select()}
                  className="max-h-60 font-mono wrap-anywhere"
                />
              </Field>
              <Button aria-label={"Copy " + key} onClick={() => copy(text)}>
                {status?.value === text && status.success ? (
                  <>
                    <Check data-icon="inline-start" /> Copied
                  </>
                ) : (
                  <>
                    <Copy data-icon="inline-start" />
                    Copy {key}
                  </>
                )}
              </Button>
              {status?.value === text && (
                <span
                  ref={status.success ? undefined : revealFeedback}
                  role="status"
                  className={status.success ? "sr-only" : undefined}
                >
                  {status.message}
                </span>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </ScrollableDialog>
    </Dialog>
  )
}
