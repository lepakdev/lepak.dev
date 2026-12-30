import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  handleUnsubscribePost,
  isUnsubscribeTokenValid,
} from "../src/lib/unsubscribe";
import {
  signUnsubscribeToken,
  verifyUnsubscribeToken,
} from "../src/lib/unsubscribe-token";

const SECRET = "test-unsubscribe-secret";
const IDENTITY = {
  id: "11111111-1111-1111-1111-111111111111",
};

describe("unsubscribe token", () => {
  it("accepts a valid HMAC token for the subscriber id", () => {
    const token = signUnsubscribeToken(IDENTITY, SECRET);
    assert.deepEqual(verifyUnsubscribeToken(token, SECRET), IDENTITY);
    assert.equal(isUnsubscribeTokenValid(token, SECRET), true);
    const payload = JSON.parse(
      Buffer.from(token.split(".")[0] ?? "", "base64url").toString("utf8"),
    ) as Record<string, unknown>;
    assert.deepEqual(payload, { id: IDENTITY.id });
  });

  it("rejects tampered, truncated, and wrong-secret tokens", () => {
    const token = signUnsubscribeToken(IDENTITY, SECRET);
    const [payload, signature] = token.split(".");
    assert.equal(verifyUnsubscribeToken(`${payload}x.${signature}`, SECRET), null);
    assert.equal(
      verifyUnsubscribeToken(`${payload}.${signature}x`, SECRET),
      null,
    );
    assert.equal(verifyUnsubscribeToken(token, "other-secret"), null);
    assert.equal(verifyUnsubscribeToken("not-a-token", SECRET), null);
    assert.equal(isUnsubscribeTokenValid(token.slice(0, -2), SECRET), false);
  });

  it("POSTs a valid token to mark the subscriber unsubscribed", async () => {
    const token = signUnsubscribeToken(IDENTITY, SECRET);
    const marked: Array<{ id: string }> = [];
    assert.equal(
      await handleUnsubscribePost(token, {
        secret: SECRET,
        markUnsubscribed: async (identity) => {
          marked.push(identity);
        },
      }),
      true,
    );
    assert.equal(
      await handleUnsubscribePost(`${token}tampered`, {
        secret: SECRET,
        markUnsubscribed: async (identity) => {
          marked.push(identity);
        },
      }),
      false,
    );
    assert.deepEqual(marked, [IDENTITY]);
  });
});
