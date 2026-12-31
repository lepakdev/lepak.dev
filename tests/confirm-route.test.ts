import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { POST } from "../src/app/api/confirm/route";

describe("POST /api/confirm", () => {
  it("redirects to the outage state and leaves the token unused when consume throws", async () => {
    const token = "a".repeat(43);
    const response = await POST(
      new Request(`http://localhost:3000/api/confirm?token=${token}`, {
        method: "POST",
      }),
    );
    assert.equal(response.status, 303);
    const location = new URL(response.headers.get("location") ?? "");
    assert.equal(location.pathname, "/confirm");
    assert.equal(location.searchParams.get("token"), token);
    assert.equal(location.searchParams.get("error"), "1");
    assert.equal(location.searchParams.get("done"), null);
  });
});
