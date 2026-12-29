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
  {
    number: 2,
    slug: "02-multi-layered-verification",
    title: "Multi-Layered Verification",
    image: "/comics/02-multi-layered-verification.jpg",
    alt: "Four-panel comic: a manager asks for multi-layered age verification tomorrow, and the suggested fix is two stacked age popups.",
    devNote: [
      "A client-side age popup verifies nothing. Anyone can click Yes, and anyone can edit the request. Every age check has to be enforced on the server.",
      "eKYC with a liveness check gives the strongest assurance but adds friction and personal data you must protect. MyDigital ID can reduce that friction where it is supported. Choose based on risk, not on a deadline.",
      "Store the verification result, not the IC photo. Keep the least data you need, log who verified what and when, and have a re-check path when a result is disputed.",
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
