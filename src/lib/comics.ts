export type Comic = {
  number: number;
  slug: string;
  title: string;
  image: string;
  alt: string;
  emailImage: string;
  emailAlt: string;
  releasedOn: string;
};

const COMICS: Comic[] = [
  {
    number: 1,
    slug: "01-stakeholder-alignment",
    title: "Stakeholder Alignment",
    image: "/comics/01-stakeholder-alignment.jpg",
    alt: "Four-panel comic: a new Head of Tech Delivery leaves a checkout 500 incident to the engineer and goes to update the slide deck.",
    emailImage: "/comics/email/01-stakeholder-alignment.jpg",
    emailAlt:
      "Panel 1: Morning guys! I'm your new Head of Tech Delivery. Panel 2: Good timing, bos — checkout's throwing 500s. You want us to roll back the release or hotfix? Panel 3: Eh, don't ask me technical lah. My KPI is stakeholder alignment. Panel 4: Lepak-lah, Dev. You settle the backend, I'll update the slide deck.",
    releasedOn: "29 Dec 2026",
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

export function getLatestReleasedComic(): Comic {
  const latest = getComics()[0];
  if (!latest) {
    throw new Error("No released comic");
  }
  return latest;
}
