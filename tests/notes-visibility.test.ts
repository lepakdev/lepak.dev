import assert from "node:assert/strict";
import { describe, it } from "node:test";
import sitemap from "../src/app/sitemap";
import { getAllNotes } from "../src/lib/notes";
import { hasPublishedNotes } from "../src/lib/sections";

describe("notes visibility", () => {
  it("treats zero published notes as hidden", () => {
    assert.equal(hasPublishedNotes(getAllNotes().length), false);
  });

  it("omits /notes from the sitemap while no notes are published", () => {
    const urls = sitemap().map((entry) => entry.url);
    assert.equal(urls.includes("https://lepak.dev/notes"), false);
    assert.equal(
      urls.some((url) => url.startsWith("https://lepak.dev/notes/")),
      false,
    );
  });
});
