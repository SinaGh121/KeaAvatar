import { useState } from "react"
import { CodeXml, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogTrigger,
  DialogHeader,
  DialogContent,
  DialogTitle,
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
  const [status, setStatus] = useState("")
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
      setStatus(value === installCommand ? "Install command copied" : "Copied")
    } catch {
      setStatus("Select the text and copy it manually.")
    }
  }
  return (
    <Dialog onOpenChange={() => setStatus("")}>
      <DialogTrigger render={<Button variant="outline" className="w-full" />}>
        <CodeXml data-icon="inline-start" />
        Get code
      </DialogTrigger>
      <DialogContent className="max-h-[90svh] grid-cols-1 overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Use your avatar</DialogTitle>
          <DialogDescription>
            Copy a snippet or a direct image URL.
          </DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="HTML" onValueChange={() => setStatus("")}>
          <TabsList className="w-full">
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
                        <Copy />
                      </InputGroupButton>
                    </InputGroupAddon>
                  </InputGroup>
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
              <Button onClick={() => copy(text)}>
                <Copy data-icon="inline-start" />
                Copy {key}
              </Button>
            </TabsContent>
          ))}
        </Tabs>
        <span role="status" className="empty:hidden">
          {status}
        </span>
      </DialogContent>
    </Dialog>
  )
}
