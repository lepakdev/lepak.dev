import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectionMarker } from "@/components/SectionMarker";
import { getAllNotes, getNote, getNotes } from "@/lib/notes";
import { hasPublishedNotes } from "@/lib/sections";

type NotePageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getNotes().map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({
  params,
}: NotePageProps): Promise<Metadata> {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) return { title: "Notes · lepak.dev" };
  return {
    title: `${note.title} · lepak.dev`,
    description: note.description || note.title,
  };
}

export default async function NotePage({ params }: NotePageProps) {
  const { slug } = await params;
  if (!hasPublishedNotes(getAllNotes().length)) notFound();
  const note = getNote(slug);
  if (!note) notFound();

  return (
    <main className="mx-auto w-full max-w-[760px] flex-1 px-4 py-16 sm:px-6">
      <SectionMarker index="02" label="NOTES" />
      <h1 className="mt-3 text-[32px] font-medium tracking-tight text-[#ECEEF0]">
        {note.title}
      </h1>
      {note.date ? (
        <p className="mt-3 font-mono text-[12px] text-[#7D8590]">{note.date}</p>
      ) : null}
      <div className="mt-8 whitespace-pre-wrap text-[16px] leading-7 text-[#B4BBC4]">
        {note.body}
      </div>
    </main>
  );
}
