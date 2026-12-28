import Link from "next/link";

export function Header() {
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
          <Link href="/#spotlights" className="whitespace-nowrap hover:text-[#ECEEF0]">
            Spotlights
          </Link>
          <Link href="/#notes" className="whitespace-nowrap hover:text-[#ECEEF0]">
            Notes
          </Link>
          <Link href="/#lepak" className="whitespace-nowrap hover:text-[#ECEEF0]">
            Lepak
          </Link>
        </nav>
      </div>
    </header>
  );
}
