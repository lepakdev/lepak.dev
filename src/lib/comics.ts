export type Comic = {
  number: number;
  slug: string;
  title: string;
  image: string;
  alt: string;
  devNote: [string, string, string];
};

const COMICS: Comic[] = [
  {
    number: 1,
    slug: "01-stakeholder-alignment",
    title: "Stakeholder Alignment",
    image: "/comics/01-stakeholder-alignment.jpg",
    alt: "Four-panel comic: a new Head of Tech Delivery leaves a checkout 500 incident to the engineer and goes to update the slide deck.",
    devNote: [
      "Whoever holds the pager decides rollback or hotfix, not whoever holds the slide deck.",
      "If checkout is returning 500s after a release, roll back first and debug on a stable build. Hotfixing forward under pressure is how one incident becomes two.",
      "Name an incident owner before the release goes out, and agree in writing that they can roll back without waiting for approval.",
    ],
  },
];

export function getComics(): Comic[] {
  return [...COMICS].sort((a, b) => b.number - a.number);
}

export function getComic(slug: string): Comic | undefined {
  return COMICS.find((comic) => comic.slug === slug);
}

export function getAdjacentComics(slug: string): {
  prev: Comic | null;
  next: Comic | null;
} {
  const ordered = [...COMICS].sort((a, b) => a.number - b.number);
  const index = ordered.findIndex((comic) => comic.slug === slug);
  if (index === -1) {
    return { prev: null, next: null };
  }
  return {
    prev: ordered[index - 1] ?? null,
    next: ordered[index + 1] ?? null,
  };
}

export function comicIndexLabel(number: number): string {
  return `#${String(number).padStart(2, "0")}`;
}
