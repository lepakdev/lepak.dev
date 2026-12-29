import Link from "next/link";
import { getAllNotes } from "@/lib/notes";
import { hasPublishedNotes } from "@/lib/sections";

export function Header() {
  const showNotes = hasPublishedNotes(getAllNotes().length);

  return (
    <header className="h-[60px] border-b border-[#22262C]">
      <div className="mx-auto flex h-full max-w-[1120px] flex-nowrap items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="shrink-0 font-mono text-[13px] font-medium tracking-tight text-[#ECEEF0] sm:text-[14px]"
        >
          lepak.dev
        </Link>
        <nav className="flex shrink-0 flex-nowrap items-center gap-3 font-mono text-[11px] text-[#B4BBC4] sm:gap-6 sm:text-[12px]">
          <Link href="/#spotlights" className="inline-flex min-h-[44px] items-center whitespace-nowrap hover:text-[#ECEEF0]">
            Spotlights
          </Link>
          {showNotes ? (
            <Link href="/#notes" className="inline-flex min-h-[44px] items-center whitespace-nowrap hover:text-[#ECEEF0]">
              Notes
            </Link>
          ) : null}
          <Link href="/comics" className="inline-flex min-h-[44px] items-center whitespace-nowrap hover:text-[#ECEEF0]">
            Comics
          </Link>
          <Link href="/#lepak" className="inline-flex min-h-[44px] items-center whitespace-nowrap hover:text-[#ECEEF0]">
            Lepak
          </Link>
        </nav>
      </div>
    </header>
  );
}
