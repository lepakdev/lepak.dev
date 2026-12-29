import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ComicPitchForm } from "@/components/ComicPitchForm";
import { SubscribeForm } from "@/components/SubscribeForm";
import {
  comicIndexLabel,
  getAdjacentComics,
  getComic,
  getComics,
} from "@/lib/comics";

type ComicPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getComics().map((comic) => ({ slug: comic.slug }));
}

export async function generateMetadata({
  params,
}: ComicPageProps): Promise<Metadata> {
  const { slug } = await params;
  const comic = getComic(slug);
  if (!comic) {
    return { title: "The dev called Dev · lepak.dev" };
  }
  return {
    title: `${comic.title} · lepak.dev`,
    description: comic.devNote[0],
    openGraph: {
      title: `${comic.title} · lepak.dev`,
      description: comic.devNote[0],
      images: [{ url: comic.image, width: 1024, height: 1024, alt: comic.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${comic.title} · lepak.dev`,
      description: comic.devNote[0],
      images: [comic.image],
    },
  };
}

export default async function ComicPage({ params }: ComicPageProps) {
  const { slug } = await params;
  const comic = getComic(slug);
  if (!comic) notFound();

  const { prev, next } = getAdjacentComics(comic.slug);

  return (
    <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-16 sm:px-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <Link
          href="/comics"
          className="font-mono text-[13px] text-[#B4BBC4] hover:text-[#ECEEF0]"
        >
          ← All comics
        </Link>
        <p className="font-mono text-[12px] tracking-[0.14em] text-[#7D8590]">
          {comicIndexLabel(comic.number)}
        </p>
      </div>
      <h1 className="mt-4 text-[32px] font-medium tracking-tight text-[#ECEEF0]">
        {comic.title}
      </h1>
      <div className="mx-auto mt-8 max-w-[680px] border border-[#22262C] bg-[#111316]">
        <Image
          src={comic.image}
          alt={comic.alt}
          width={1024}
          height={1024}
          className="h-auto w-full"
          priority
        />
      </div>
      {prev || next ? (
        <nav className="mx-auto mt-6 flex max-w-[680px] items-center justify-between gap-4 font-mono text-[13px] text-[#B4BBC4]">
          {prev ? (
            <Link href={`/comics/${prev.slug}`} className="hover:text-[#ECEEF0]">
              ← Previous strip
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/comics/${next.slug}`} className="hover:text-[#ECEEF0]">
              Next strip →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}

      <section className="mx-auto mt-12 max-w-[680px] border-t border-[#22262C] pt-8">
        <p className="font-mono text-[12px] tracking-[0.14em] text-[#7D8590]">
          DEV NOTE
        </p>
        <div className="mt-4 space-y-3 text-[15px] leading-7 text-[#B4BBC4]">
          {comic.devNote.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <SubscribeForm
          prompt="Get new strips a day early, plus the dev notes behind them."
          buttonLabel="Subscribe"
          confirmationMessage="You are in. Next strip lands in your inbox a day early."
          source="lepak"
        />
        <div className="mt-10 border border-[#22262C] bg-[#111316] pt-5">
          <ComicPitchForm
            heading="Got a Malaysian tech horror story?"
            intro="Tell us the deploy, the meeting, or the requirement that still haunts you. If we draw it, we credit your name or handle."
            buttonLabel="Pitch your story"
          />
        </div>
      </section>
    </main>
  );
}
