import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  hasPublishedNotes,
  lepakSectionLabel,
  ogFooterLabels,
} from "../src/lib/sections";

describe("homepage section numbering", () => {
  it("hides notes and numbers Lepak as 02 when no notes are published", () => {
    assert.equal(hasPublishedNotes(0), false);
    assert.equal(lepakSectionLabel(0), "02 / LEPAK");
    assert.deepEqual(ogFooterLabels(0), ["01 / SPOTLIGHTS", "02 / LEPAK"]);
  });

  it("shows notes and numbers Lepak as 03 once a note exists", () => {
    assert.equal(hasPublishedNotes(1), true);
    assert.equal(lepakSectionLabel(1), "03 / LEPAK");
    assert.deepEqual(ogFooterLabels(1), [
      "01 / SPOTLIGHTS",
      "02 / NOTES",
      "03 / LEPAK",
    ]);
  });
});
