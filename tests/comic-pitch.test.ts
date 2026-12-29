import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { handleComicPitch } from "../src/lib/comic-pitch";

describe("POST /api/comic-pitch", () => {
  it("returns silent 200 on honeypot without inserting", async () => {
    let inserted = 0;
    const response = await handleComicPitch(
      {
        story: "The Friday 5pm deploy that nobody wanted.",
        website: "https://spam.test",
      },
      {
        insertPitch: async () => {
          inserted += 1;
          return { error: null };
        },
      },
    );
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
    assert.equal(inserted, 0);
  });

  it("inserts a trimmed story and nulls an empty credit handle", async () => {
    const inserted: unknown[] = [];
    const response = await handleComicPitch(
      {
        story: "  The Friday 5pm deploy that nobody wanted.  ",
        creditHandle: "   ",
      },
      {
        insertPitch: async (row) => {
          inserted.push(row);
          return { error: null };
        },
      },
    );
    assert.equal(response.status, 200);
    assert.deepEqual(inserted, [
      {
        story: "The Friday 5pm deploy that nobody wanted.",
        credit_handle: null,
      },
    ]);
  });

  it("rejects a story shorter than 10 characters", async () => {
    const response = await handleComicPitch(
      { story: "too short" },
      { insertPitch: async () => ({ error: null }) },
    );
    assert.equal(response.status, 400);
  });
});
