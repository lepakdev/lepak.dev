import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { handleSubscribe } from "../src/lib/subscribe";
import { WELCOME_FROM } from "../src/lib/welcome-email";

describe("POST /api/subscribe", () => {
  it("returns silent 200 on honeypot without inserting", async () => {
    let inserted = 0;
    const response = await handleSubscribe(
      { email: "bot@example.com", website: "https://spam.test" },
      {
        insertSubscriber: async () => {
          inserted += 1;
          return { error: null };
        },
        sendWelcome: async () => {},
        resendEnabled: true,
      },
    );
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
    assert.equal(inserted, 0);
  });

  it("rejects invalid email", async () => {
    const response = await handleSubscribe(
      { email: "not-an-email" },
      {
        insertSubscriber: async () => ({ error: null }),
        sendWelcome: async () => {},
        resendEnabled: false,
      },
    );
    assert.equal(response.status, 400);
  });

  it("inserts a new subscriber and sends a static welcome email", async () => {
    const inserted: Array<{ email: string; source: string }> = [];
    const welcomed: string[] = [];
    const response = await handleSubscribe(
      { email: "  Engineer@Example.COM  ", source: "hero" },
      {
        insertSubscriber: async (row) => {
          inserted.push(row);
          return { error: null };
        },
        sendWelcome: async (email) => {
          welcomed.push(email);
        },
        resendEnabled: true,
      },
    );
    assert.equal(response.status, 200);
    assert.deepEqual(inserted, [{ email: "engineer@example.com", source: "hero" }]);
    assert.deepEqual(welcomed, ["engineer@example.com"]);
  });

  it("returns generic 200 on duplicate without enumeration or welcome resend", async () => {
    let welcomed = 0;
    const response = await handleSubscribe(
      { email: "engineer@example.com" },
      {
        insertSubscriber: async () => ({ error: { code: "23505" } }),
        sendWelcome: async () => {
          welcomed += 1;
        },
        resendEnabled: true,
      },
    );
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
    assert.equal(welcomed, 0);
  });

  it("sends welcome mail from the verified root domain", () => {
    assert.equal(WELCOME_FROM, "lepak.dev <hello@lepak.dev>");
  });
});
