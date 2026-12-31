import assert from "node:assert/strict";
import { describe, it } from "node:test";
import sitemap from "../src/app/sitemap";
import {
  getAdjacentComics,
  getComic,
  getComics,
} from "../src/lib/comics";

describe("comics catalog", () => {
  it("lists strips newest-first", () => {
    assert.deepEqual(
      getComics().map((comic) => comic.slug),
      ["02-multi-layered-verification", "01-stakeholder-alignment"],
    );
  });

  it("looks up a strip by slug", () => {
    const comic = getComic("01-stakeholder-alignment");
    assert.equal(comic?.title, "Stakeholder Alignment");
    assert.equal(comic?.devNote.length, 3);
    const stripTwo = getComic("02-multi-layered-verification");
    assert.equal(stripTwo?.title, "Multi-Layered Verification");
    assert.equal(stripTwo?.devNote.length, 3);
    assert.equal(
      stripTwo?.emailImage,
      "/comics/email/02-multi-layered-verification.jpg",
    );
    assert.equal(
      comic?.emailImage,
      "/comics/email/01-stakeholder-alignment.jpg",
    );
    assert.equal(getComic("missing-strip"), undefined);
  });

  it("returns previous and next strips by number", () => {
    assert.deepEqual(getAdjacentComics("01-stakeholder-alignment"), {
      prev: null,
      next: getComic("02-multi-layered-verification") ?? null,
    });
    assert.deepEqual(getAdjacentComics("02-multi-layered-verification"), {
      prev: getComic("01-stakeholder-alignment") ?? null,
      next: null,
    });
    assert.deepEqual(getAdjacentComics("missing-strip"), {
      prev: null,
      next: null,
    });
  });

  it("includes both released strips in the sitemap", () => {
    const urls = sitemap().map((entry) => entry.url);
    assert.equal(urls.includes("https://lepak.dev/comics"), true);
    assert.equal(
      urls.includes("https://lepak.dev/comics/01-stakeholder-alignment"),
      true,
    );
    assert.equal(
      urls.includes("https://lepak.dev/comics/02-multi-layered-verification"),
      true,
    );
  });
});
