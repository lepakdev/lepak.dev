import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { handleConfirm, previewConfirm } from "../src/lib/confirm";
import {
  confirmTokenExpiresAt,
  createConfirmToken,
  hashConfirmToken,
  isConfirmTokenExpired,
} from "../src/lib/confirm-token";
import { handleSubscribe } from "../src/lib/subscribe";
import { WELCOME_FROM } from "../src/lib/welcome-email";

type MemoryRow = {
  email: string;
  source: string;
  confirmed_at: string | null;
  confirm_token_hash: string | null;
  confirm_token_expires_at: string | null;
  unsubscribed_at: string | null;
};

function memoryStore(seed: MemoryRow[] = []) {
  const rows = seed.map((row) => ({ ...row }));
  return {
    rows,
    findSubscriber: async (email: string) =>
      rows.find((row) => row.email === email) ?? null,
    insertSubscriber: async (row: {
      email: string;
      source: string;
      confirm_token_hash: string;
      confirm_token_expires_at: string;
    }) => {
      if (rows.some((existing) => existing.email === row.email)) {
        return { error: { code: "23505" } };
      }
      rows.push({
        email: row.email,
        source: row.source,
        confirmed_at: null,
        confirm_token_hash: row.confirm_token_hash,
        confirm_token_expires_at: row.confirm_token_expires_at,
        unsubscribed_at: null,
      });
      return { error: null };
    },
    refreshConfirmToken: async (row: {
      email: string;
      confirm_token_hash: string;
      confirm_token_expires_at: string;
    }) => {
      const existing = rows.find((item) => item.email === row.email);
      if (!existing || (existing.confirmed_at && !existing.unsubscribed_at)) {
        return;
      }
      existing.confirm_token_hash = row.confirm_token_hash;
      existing.confirm_token_expires_at = row.confirm_token_expires_at;
    },
    findPendingToken: async (hash: string, nowIso: string) =>
      rows.some(
        (row) =>
          row.confirm_token_hash === hash &&
          (!row.confirmed_at || row.unsubscribed_at) &&
          row.confirm_token_expires_at &&
          row.confirm_token_expires_at > nowIso,
      ),
    consumeToken: async (hash: string, nowIso: string) => {
      const existing = rows.find(
        (row) =>
          row.confirm_token_hash === hash &&
          (!row.confirmed_at || row.unsubscribed_at) &&
          row.confirm_token_expires_at &&
          row.confirm_token_expires_at > nowIso,
      );
      if (!existing) return null;
      existing.confirmed_at = nowIso;
      existing.unsubscribed_at = null;
      existing.confirm_token_hash = null;
      existing.confirm_token_expires_at = null;
      return { email: existing.email };
    },
  };
}

describe("confirm token", () => {
  it("hashes with SHA-256 and never stores the raw token shape as the hash", () => {
    const token = createConfirmToken();
    const hash = hashConfirmToken(token);
    assert.equal(token.length >= 43, true);
    assert.match(token, /^[A-Za-z0-9_-]+$/);
    assert.equal(hash, hashConfirmToken(token));
    assert.notEqual(hash, token);
    assert.match(hash, /^[a-f0-9]{64}$/);
  });

  it("expires 48 hours after issue", () => {
    const issued = new Date("2026-12-30T00:00:00.000Z");
    const expires = confirmTokenExpiresAt(issued);
    assert.equal(expires, "2027-01-01T00:00:00.000Z");
    assert.equal(
      isConfirmTokenExpired(expires, new Date("2026-12-31T23:59:59.000Z")),
      false,
    );
    assert.equal(
      isConfirmTokenExpired(expires, new Date("2027-01-01T00:00:00.000Z")),
      true,
    );
  });
});

describe("POST /api/subscribe", () => {
  it("returns silent 200 on honeypot without inserting", async () => {
    const store = memoryStore();
    let inserted = 0;
    const response = await handleSubscribe(
      { email: "bot@example.com", website: "https://spam.test" },
      {
        findSubscriber: store.findSubscriber,
        insertSubscriber: async (row) => {
          inserted += 1;
          return store.insertSubscriber(row);
        },
        refreshConfirmToken: store.refreshConfirmToken,
        sendConfirm: async () => {},
        resendEnabled: true,
      },
    );
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
    assert.equal(inserted, 0);
  });

  it("rejects invalid email", async () => {
    const store = memoryStore();
    const response = await handleSubscribe(
      { email: "not-an-email" },
      {
        findSubscriber: store.findSubscriber,
        insertSubscriber: store.insertSubscriber,
        refreshConfirmToken: store.refreshConfirmToken,
        sendConfirm: async () => {},
        resendEnabled: false,
      },
    );
    assert.equal(response.status, 400);
  });

  it("upserts a new subscriber, stores only the token hash, and returns a generic 200", async () => {
    const store = memoryStore();
    const sent: Array<{ email: string; token: string }> = [];
    const token = "a".repeat(43);
    const now = new Date("2026-12-30T04:00:00.000Z");
    const response = await handleSubscribe(
      { email: "  Engineer@Example.COM  ", source: "hero" },
      {
        findSubscriber: store.findSubscriber,
        insertSubscriber: store.insertSubscriber,
        refreshConfirmToken: store.refreshConfirmToken,
        sendConfirm: async (email, issued) => {
          sent.push({ email, token: issued });
        },
        resendEnabled: true,
        now: () => now,
        createToken: () => token,
      },
    );
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
    assert.equal(store.rows.length, 1);
    assert.equal(store.rows[0]?.email, "engineer@example.com");
    assert.equal(store.rows[0]?.confirmed_at, null);
    assert.equal(store.rows[0]?.confirm_token_hash, hashConfirmToken(token));
    assert.equal(
      store.rows[0]?.confirm_token_expires_at,
      confirmTokenExpiresAt(now),
    );
    assert.deepEqual(sent, [{ email: "engineer@example.com", token }]);
    assert.equal(
      JSON.stringify(store.rows[0]).includes(token),
      false,
    );
  });

  it("reissues a confirm token for an unconfirmed address and still returns generic 200", async () => {
    const store = memoryStore([
      {
        email: "engineer@example.com",
        source: "hero",
        confirmed_at: null,
        confirm_token_hash: "old",
        confirm_token_expires_at: "2026-12-30T00:00:00.000Z",
        unsubscribed_at: null,
      },
    ]);
    const sent: string[] = [];
    const token = "b".repeat(43);
    const response = await handleSubscribe(
      { email: "engineer@example.com" },
      {
        findSubscriber: store.findSubscriber,
        insertSubscriber: store.insertSubscriber,
        refreshConfirmToken: store.refreshConfirmToken,
        sendConfirm: async (_email, issued) => {
          sent.push(issued);
        },
        resendEnabled: true,
        createToken: () => token,
      },
    );
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
    assert.equal(store.rows[0]?.confirm_token_hash, hashConfirmToken(token));
    assert.deepEqual(sent, [token]);
  });

  it("sends nothing for an already-confirmed address and still returns generic 200", async () => {
    const store = memoryStore([
      {
        email: "engineer@example.com",
        source: "hero",
        confirmed_at: "2026-12-29T00:00:00.000Z",
        confirm_token_hash: null,
        confirm_token_expires_at: null,
        unsubscribed_at: null,
      },
    ]);
    let sent = 0;
    const response = await handleSubscribe(
      { email: "engineer@example.com" },
      {
        findSubscriber: store.findSubscriber,
        insertSubscriber: store.insertSubscriber,
        refreshConfirmToken: store.refreshConfirmToken,
        sendConfirm: async () => {
          sent += 1;
        },
        resendEnabled: true,
      },
    );
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
    assert.equal(sent, 0);
    assert.equal(store.rows[0]?.confirmed_at, "2026-12-29T00:00:00.000Z");
    assert.equal(store.rows[0]?.confirm_token_hash, null);
  });

  it("sends welcome mail from the verified root domain", () => {
    assert.equal(WELCOME_FROM, "lepak.dev <hello@lepak.dev>");
  });
});

describe("GET /confirm", () => {
  it("does not consume a valid token", async () => {
    const token = "c".repeat(43);
    const store = memoryStore([
      {
        email: "engineer@example.com",
        source: "hero",
        confirmed_at: null,
        confirm_token_hash: hashConfirmToken(token),
        confirm_token_expires_at: "2027-01-01T00:00:00.000Z",
        unsubscribed_at: null,
      },
    ]);
    const preview = await previewConfirm(token, {
      findPendingToken: store.findPendingToken,
      now: () => new Date("2026-12-30T04:00:00.000Z"),
    });
    assert.equal(preview, "pending");
    assert.equal(store.rows[0]?.confirmed_at, null);
    assert.equal(store.rows[0]?.confirm_token_hash, hashConfirmToken(token));
  });

  it("surfaces a lookup failure instead of treating the token as pending", async () => {
    const token = "c".repeat(43);
    await assert.rejects(
      () =>
        previewConfirm(token, {
          findPendingToken: async () => {
            throw new Error("subscriber confirm lookup failed");
          },
        }),
      /subscriber confirm lookup failed/,
    );
  });
});

describe("POST /confirm", () => {
  it("confirms a valid token once and sends the welcome email only then", async () => {
    const token = "c".repeat(43);
    const store = memoryStore([
      {
        email: "engineer@example.com",
        source: "hero",
        confirmed_at: null,
        confirm_token_hash: hashConfirmToken(token),
        confirm_token_expires_at: "2027-01-01T00:00:00.000Z",
        unsubscribed_at: null,
      },
    ]);
    const welcomed: string[] = [];
    const first = await handleConfirm(token, {
      consumeToken: store.consumeToken,
      sendWelcome: async (email) => {
        welcomed.push(email);
      },
      resendEnabled: true,
      now: () => new Date("2026-12-30T04:00:00.000Z"),
    });
    const second = await handleConfirm(token, {
      consumeToken: store.consumeToken,
      sendWelcome: async (email) => {
        welcomed.push(email);
      },
      resendEnabled: true,
      now: () => new Date("2026-12-30T04:00:00.000Z"),
    });
    assert.equal(first, "confirmed");
    assert.equal(second, "expired");
    assert.deepEqual(welcomed, ["engineer@example.com"]);
    assert.equal(store.rows[0]?.confirmed_at, "2026-12-30T04:00:00.000Z");
    assert.equal(store.rows[0]?.confirm_token_hash, null);
  });

  it("rejects expired, used, and malformed tokens", async () => {
    const token = "d".repeat(43);
    const store = memoryStore([
      {
        email: "engineer@example.com",
        source: "hero",
        confirmed_at: null,
        confirm_token_hash: hashConfirmToken(token),
        confirm_token_expires_at: "2026-12-29T00:00:00.000Z",
        unsubscribed_at: null,
      },
    ]);
    let welcomed = 0;
    const deps = {
      consumeToken: store.consumeToken,
      sendWelcome: async () => {
        welcomed += 1;
      },
      resendEnabled: true,
      now: () => new Date("2026-12-30T04:00:00.000Z"),
    };
    assert.equal(await handleConfirm(token, deps), "expired");
    assert.equal(await handleConfirm("short", deps), "expired");
    assert.equal(await handleConfirm(undefined, deps), "expired");
    assert.equal(welcomed, 0);
    assert.equal(store.rows[0]?.confirmed_at, null);
  });

  it("does not consume the token when the lookup throws", async () => {
    const token = "c".repeat(43);
    const store = memoryStore([
      {
        email: "engineer@example.com",
        source: "hero",
        confirmed_at: null,
        confirm_token_hash: hashConfirmToken(token),
        confirm_token_expires_at: "2027-01-01T00:00:00.000Z",
        unsubscribed_at: null,
      },
    ]);
    await assert.rejects(
      () =>
        handleConfirm(token, {
          consumeToken: async () => {
            throw new Error("subscriber confirm failed");
          },
          sendWelcome: async () => {},
          resendEnabled: true,
        }),
      /subscriber confirm failed/,
    );
    assert.equal(store.rows[0]?.confirmed_at, null);
    assert.equal(store.rows[0]?.confirm_token_hash, hashConfirmToken(token));
  });
});

