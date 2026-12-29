import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { handleNominate } from "../src/lib/nominate";
import { normalizeProfileUrl } from "../src/lib/profile-url";

describe("profile URL allowlist", () => {
  it("accepts github and x https URLs and strips www", () => {
    assert.equal(
      normalizeProfileUrl("https://www.github.com/aiman"),
      "https://github.com/aiman",
    );
    assert.equal(
      normalizeProfileUrl("https://x.com/aiman_dev"),
      "https://x.com/aiman_dev",
    );
    assert.equal(
      normalizeProfileUrl("https://twitter.com/aiman_dev"),
      "https://twitter.com/aiman_dev",
    );
  });

  it("rejects http, foreign hosts, and root paths", () => {
    assert.equal(normalizeProfileUrl("http://github.com/aiman"), null);
    assert.equal(normalizeProfileUrl("https://gitlab.com/aiman"), null);
    assert.equal(normalizeProfileUrl("https://github.com/"), null);
    assert.equal(normalizeProfileUrl("https://github.com"), null);
  });
});

describe("POST /api/nominate", () => {
  it("returns silent 200 on honeypot without inserting", async () => {
    let inserted = 0;
    const response = await handleNominate(
      {
        mode: "nominate",
        handle: "Aiman",
        profileUrl: "https://github.com/aiman",
        shipped: "A production scheduler",
        website: "http://spam.test",
      },
      {
        insertNomination: async () => {
          inserted += 1;
          return { error: null };
        },
      },
    );
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
    assert.equal(inserted, 0);
  });

  it("inserts a valid nomination", async () => {
    const inserted: unknown[] = [];
    const response = await handleNominate(
      {
        mode: "self",
        handle: "Aiman",
        profileUrl: "https://www.github.com/aiman",
        shipped: "A production scheduler",
      },
      {
        insertNomination: async (row) => {
          inserted.push(row);
          return { error: null };
        },
      },
    );
    assert.equal(response.status, 200);
    assert.deepEqual(inserted, [
      {
        mode: "self",
        handle: "Aiman",
        profile_url: "https://github.com/aiman",
        shipped: "A production scheduler",
      },
    ]);
  });

  it("rejects a non-allowlisted profile URL", async () => {
    const response = await handleNominate(
      {
        mode: "nominate",
        handle: "Aiman",
        profileUrl: "https://example.com/aiman",
        shipped: "A production scheduler",
      },
      {
        insertNomination: async () => ({ error: null }),
      },
    );
    assert.equal(response.status, 400);
  });
});
