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
import { Textarea } from "@/components/ui/textarea"
import type { Avatar } from "@/lib/config"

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
      setStatus("Copied")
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
      <DialogContent className="max-h-[90svh] overflow-y-auto">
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
                <a
                  className="underline"
                  href="https://github.com/SinaGh121/KeaAvatar#react"
                >
                  Install the React package
                </a>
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
                  className="max-h-60 font-mono"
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
