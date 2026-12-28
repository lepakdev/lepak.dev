import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { comicIndexLabel, getComics } from "@/lib/comics";

export const metadata: Metadata = {
  title: "The dev called Dev · lepak.dev",
  description:
    "The dev called Dev: dry four-panel comics about Malaysian software teams, with a dev note on the real engineering lesson behind each strip.",
};

export default function ComicsPage() {
  const comics = getComics();

  return (
    <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-16 sm:px-6">
      <h1 className="text-[32px] font-medium tracking-tight text-[#ECEEF0]">
        The dev called Dev
      </h1>
      <p className="mt-3 max-w-[640px] text-[15px] leading-7 text-[#B4BBC4]">
        Four-panel strips about shipping software in Malaysia, each with a short note on the engineering underneath the joke.
      </p>
      <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
        {comics.map((comic) => (
          <li key={comic.slug}>
            <Link
              href={`/comics/${comic.slug}`}
              className="block border border-[#22262C] bg-[#111316] hover:bg-[#16191E]"
            >
              <Image
                src={comic.image}
                alt={comic.alt}
                width={1024}
                height={1024}
                className="aspect-square w-full object-cover"
              />
              <div className="border-t border-[#22262C] px-4 py-4">
                <p className="font-mono text-[12px] tracking-[0.14em] text-[#7D8590]">
                  {comicIndexLabel(comic.number)}
                </p>
                <p className="mt-2 text-[18px] font-medium text-[#ECEEF0]">
                  {comic.title}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
