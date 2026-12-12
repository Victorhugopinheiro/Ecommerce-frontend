import Link from "next/link"
import { ChevronDownIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

export function SiteNavbar() {
  return (
    <header className="bg-background">
      <Separator />
      <div className="mx-auto flex h-16 items-center justify-between px-6 sm:px-10">
        <Link
          href="/"
          className="text-lg font-semibold italic tracking-[0.16em] text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          CARVERNADONERD
        </Link>
        <Button
          variant="outline"
          size="icon"
          aria-label="Menu"
          className="rounded-full"
        >
          <ChevronDownIcon />
        </Button>
      </div>
      <Separator />
    </header>
  )
}
