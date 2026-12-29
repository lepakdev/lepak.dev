import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { jsonLdScript, siteJsonLd } from "../src/lib/jsonld";
import { buildRss } from "../src/lib/rss";
import { escapeXml } from "../src/lib/xml";

describe("XML escaping", () => {
  it("escapes the five XML entities", () => {
    assert.equal(
      escapeXml(`Tom & Jerry <tag> "quote" 'apos'`),
      "Tom &amp; Jerry &lt;tag&gt; &quot;quote&quot; &apos;apos&apos;",
    );
  });

  it("escapes RSS item fields", () => {
    const xml = buildRss([
      {
        slug: "hello",
        title: `A & B <C>`,
        date: "Mon, 28 Dec 2026 00:00:00 GMT",
        description: `Quote "x" and 'y'`,
        body: "",
      },
    ]);
    assert.match(xml, /A &amp; B &lt;C&gt;/);
    assert.match(xml, /Quote &quot;x&quot; and &apos;y&apos;/);
    assert.doesNotMatch(xml, /<C>/);
  });
});

describe("JSON-LD escaping", () => {
  it("escapes < as \\u003c", () => {
    const script = jsonLdScript({ html: "</script><script>alert(1)</script>" });
    assert.equal(script.includes("<"), false);
    assert.match(script, /\\u003c\/script>/);
  });

  it("emits WebSite and Organization", () => {
    const data = siteJsonLd();
    const types = data["@graph"].map((node) => node["@type"]);
    assert.deepEqual(types, ["WebSite", "Organization"]);
  });
});
