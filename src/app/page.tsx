import Link from "next/link";
import { ComicPitchForm } from "@/components/ComicPitchForm";
import { DevMascotSlot, hasDevMascot } from "@/components/DevMascotSlot";
import { NominationForm } from "@/components/NominationForm";
import { NotesLedger } from "@/components/NotesLedger";
import { SectionMarker } from "@/components/SectionMarker";
import { SubscribeForm } from "@/components/SubscribeForm";
import { getAllNotes } from "@/lib/notes";
import { hasPublishedNotes } from "@/lib/sections";

export default function Home() {
  const showMascot = hasDevMascot();
  const noteCount = getAllNotes().length;

  return (
    <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 sm:px-6">
      <section className="py-16 sm:py-20">
        <p className="font-mono text-[12px] tracking-[0.16em] text-[#7D8590]">
          MALAYSIA · BASED IN KUALA LUMPUR
        </p>
        <h1 className="mt-4 font-sans text-[clamp(2.25rem,5vw,3.75rem)] font-medium tracking-[-0.03em]">
          <span className="text-[#ECEEF0]">lepak</span>
          <span className="text-[#E09F3E]">.</span>
          <span className="text-[#ECEEF0]">dev</span>
        </h1>
        <p className="mt-6 max-w-[640px] text-[18px] leading-7 text-[#B4BBC4]">
          A quiet Malaysian developer collective for engineers who ship real systems.
        </p>
        <p className="mt-2 max-w-[640px] text-[18px] leading-7 text-[#B4BBC4]">
          No pitch decks, no bootcamp noise. Just production code, honest technical writing, and good company from Penang to Kuching.
        </p>
        <SubscribeForm />
      </section>

      <section id="spotlights" className="border-t border-[#22262C] py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_420px]">
          <div>
            <SectionMarker index="01" label="SPOTLIGHTS" />
            <h2 className="mt-3 text-[28px] font-medium tracking-tight text-[#ECEEF0]">
              Malaysian builders, interviewed by an AI
            </h2>
            <p className="mt-4 max-w-[640px] text-[15px] leading-7 text-[#B4BBC4]">
              Our flagship series puts real Malaysian engineers in front of an AI technical interviewer that digs past job titles into architecture, trade-offs, and things that broke in production. Every conversation is edited into a concise engineering profile you can read in five minutes.
            </p>
            <p className="mt-4 text-[15px] leading-7 text-[#B4BBC4]">
              First profiles are in the queue. Help us pick who goes next.
            </p>
            <ol className="mt-8 border-t border-[#22262C] font-mono text-[13px] text-[#B4BBC4]">
              <li className="border-b border-[#22262C] py-3">01 NOMINATE</li>
              <li className="border-b border-[#22262C] py-3">02 AI INTERVIEW</li>
              <li className="border-b border-[#22262C] py-3">03 PUBLISHED PROFILE</li>
            </ol>
          </div>
          <NominationForm />
        </div>
      </section>

      <NotesLedger />

      <section id="lepak" className="border-t border-[#22262C] py-16">
        <div className="border border-[#22262C] bg-[#111316]">
          <div
            className={`grid grid-cols-1 ${
              showMascot ? "md:grid-cols-[1fr_280px]" : ""
            }`}
          >
            <div className="p-5 sm:p-8">
              <SectionMarker
                index={hasPublishedNotes(noteCount) ? "03" : "02"}
                label="LEPAK"
              />
              <h2 className="mt-3 text-[28px] font-medium tracking-tight text-[#ECEEF0]">
                Lepak & Ship, plus dev comics
              </h2>
              <p className="mt-4 max-w-[640px] text-[15px] leading-7 text-[#B4BBC4]">
                Small, unscripted nights to grab teh tarik, open a laptop, and ship side by side. First in KL, then wherever Malaysian devs gather. Plus dry Malaysian dev comics drawn from real engineering life. Join the mailing list above for the first invite.
              </p>
            </div>
            {showMascot ? (
              <div className="flex items-center justify-center border-t border-[#22262C] p-5 md:border-l md:border-t-0">
                <DevMascotSlot />
              </div>
            ) : null}
          </div>
          <div className="flex flex-wrap items-start gap-x-6 gap-y-2 border-t border-[#22262C] px-5 py-4 sm:px-8">
            <Link
              href="/comics"
              className="font-mono text-[13px] text-[#B4BBC4] hover:text-[#ECEEF0]"
            >
              Read the comics →
            </Link>
            <details className="min-w-0 flex-1 open:basis-full open:w-full">
              <summary className="cursor-pointer list-none font-mono text-[13px] text-[#B4BBC4] outline-none hover:text-[#ECEEF0] focus-visible:ring-2 focus-visible:ring-[#343A42] focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
                Pitch a strip →
              </summary>
              <div className="mt-4">
                <ComicPitchForm flush />
              </div>
            </details>
          </div>
        </div>
      </section>
    </main>
  );
}
