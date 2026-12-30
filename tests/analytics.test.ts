import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { redactAnalyticsUrl } from "../src/lib/analytics";

describe("analytics URL redaction", () => {
  it("strips query and hash from confirm and unsubscribe URLs", () => {
    assert.equal(
      redactAnalyticsUrl("https://lepak.dev/confirm?token=secret#frag"),
      "https://lepak.dev/confirm",
    );
    assert.equal(
      redactAnalyticsUrl("https://lepak.dev/unsubscribe?t=secret&done=1"),
      "https://lepak.dev/unsubscribe",
    );
    assert.equal(
      redactAnalyticsUrl("https://lepak.dev/api/confirm?token=secret"),
      "https://lepak.dev/api/confirm",
    );
    assert.equal(
      redactAnalyticsUrl("/api/unsubscribe?t=secret#x"),
      "/api/unsubscribe",
    );
  });

  it("leaves other URLs unchanged", () => {
    assert.equal(
      redactAnalyticsUrl("https://lepak.dev/comics?ref=nav"),
      "https://lepak.dev/comics?ref=nav",
    );
  });
});
