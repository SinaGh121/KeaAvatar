import type { ReactNode } from "react"
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

// New feedback can appear below the last visible control on short screens.
export function revealFeedback(node: HTMLElement | null) {
  node?.scrollIntoView({ block: "nearest" })
}

export function ScrollableDialog({
  title,
  children,
  className,
}: {
  title: string
  children: ReactNode
  className?: string
}) {
  return (
    <DialogContent
      className={cn(
        "max-h-[90dvh] grid-cols-1 grid-rows-[auto_minmax(0,1fr)]",
        className
      )}
    >
      <DialogHeader className="pr-8">
        <DialogTitle>{title}</DialogTitle>
      </DialogHeader>
      <div className="-m-1 flex min-w-0 flex-col gap-4 overflow-y-auto overscroll-contain p-1 [&>*]:shrink-0">
        {children}
      </div>
    </DialogContent>
  )
}
