import Link from "next/link";
import { getNotes } from "@/lib/notes";

export function NotesLedger() {
  const notes = getNotes();

  return (
    <section id="notes" className="border-t border-[#22262C] py-16">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[12px] tracking-[0.14em] text-[#7D8590]">
            02 / NOTES
          </p>
          <h2 className="mt-3 text-[28px] font-medium tracking-tight text-[#ECEEF0]">
            Technical dispatches
          </h2>
          <p className="mt-3 max-w-[640px] text-[15px] leading-7 text-[#B4BBC4]">
            Field notes on AI-agent architecture, distributed systems, and what actually survives in production.
          </p>
        </div>
        <div className="flex gap-4 font-mono text-[12px] text-[#B4BBC4]">
          <Link href="/notes" className="hover:text-[#ECEEF0]">
            All notes →
          </Link>
          <a href="/feed.xml" className="hover:text-[#ECEEF0]">
            RSS
          </a>
        </div>
      </div>
      <div className="mt-8 border-t border-[#22262C]">
        {notes.length === 0 ? (
          <p className="py-6 font-mono text-[13px] text-[#7D8590]">
            Dispatches publishing soon.
          </p>
        ) : (
          <ul>
            {notes.map((note) => (
              <li key={note.slug} className="border-b border-[#22262C]">
                <Link
                  href={`/notes/${note.slug}`}
                  className="flex flex-col gap-1 py-4 hover:bg-[#16191E] sm:flex-row sm:items-baseline sm:justify-between"
                >
                  <span className="text-[16px] text-[#ECEEF0]">{note.title}</span>
                  <span className="font-mono text-[12px] text-[#7D8590]">
                    {note.date}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
