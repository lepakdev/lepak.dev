import assert from "node:assert/strict";
import { describe, it } from "node:test";
import nextConfig from "../next.config";

type Header = { key: string; value: string };
type HeaderRule = { source: string; headers: Header[] };

function headerValue(rule: HeaderRule | undefined, key: string): string | undefined {
  return rule?.headers.find((header) => header.key === key)?.value;
}

describe("response headers", () => {
  it("sets Referrer-Policy no-referrer on confirm and unsubscribe routes", async () => {
    const rules = (await nextConfig.headers?.()) as HeaderRule[];
    for (const source of [
      "/confirm",
      "/unsubscribe",
      "/api/confirm",
      "/api/unsubscribe",
    ]) {
      assert.equal(
        headerValue(
          rules.find((rule) => rule.source === source),
          "Referrer-Policy",
        ),
        "no-referrer",
      );
      assert.ok(
        rules.findIndex((rule) => rule.source === "/:path*") <
          rules.findIndex((rule) => rule.source === source),
      );
    }
  });

  it("keeps the sitewide Referrer-Policy and CSP unchanged", async () => {
    const rules = (await nextConfig.headers?.()) as HeaderRule[];
    const sitewide = rules.find((rule) => rule.source === "/:path*");
    assert.equal(
      headerValue(sitewide, "Referrer-Policy"),
      "strict-origin-when-cross-origin",
    );
    assert.match(
      headerValue(sitewide, "Content-Security-Policy") ?? "",
      /default-src 'self'/,
    );
    assert.equal(
      headerValue(
        rules.find((rule) => rule.source === "/confirm"),
        "Content-Security-Policy",
      ),
      undefined,
    );
  });
});
