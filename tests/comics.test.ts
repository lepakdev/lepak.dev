import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  getAdjacentComics,
  getComic,
  getComics,
} from "../src/lib/comics";

describe("comics catalog", () => {
  it("lists only the launched strip", () => {
    assert.deepEqual(
      getComics().map((comic) => comic.slug),
      ["01-stakeholder-alignment"],
    );
  });

  it("looks up a strip by slug", () => {
    const comic = getComic("01-stakeholder-alignment");
    assert.equal(comic?.title, "Stakeholder Alignment");
    assert.equal(comic?.devNote.length, 3);
    assert.equal(getComic("02-multi-layered-verification"), undefined);
    assert.equal(getComic("missing-strip"), undefined);
  });

  it("returns no previous or next strip when only #01 is published", () => {
    assert.deepEqual(getAdjacentComics("01-stakeholder-alignment"), {
      prev: null,
      next: null,
    });
    assert.deepEqual(getAdjacentComics("02-multi-layered-verification"), {
      prev: null,
      next: null,
    });
    assert.deepEqual(getAdjacentComics("missing-strip"), {
      prev: null,
      next: null,
    });
  });
});
