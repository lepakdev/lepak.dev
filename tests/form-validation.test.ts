import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  BAD_URL_ERROR,
  NOMINATE_BAD_REQUEST,
  PITCH_BAD_REQUEST,
  REQUIRED_FIELD_ERROR,
  SERVER_ERROR,
  STORY_TOO_SHORT_ERROR,
  submitFailureMessage,
  validateComicPitch,
  validateNomination,
} from "../src/lib/form-validation";

describe("nomination client validation", () => {
  it("requires handle, profile URL, and shipped", () => {
    assert.deepEqual(
      validateNomination({ handle: " ", profileUrl: "", shipped: "" }),
      {
        handle: REQUIRED_FIELD_ERROR,
        profileUrl: REQUIRED_FIELD_ERROR,
        shipped: REQUIRED_FIELD_ERROR,
      },
    );
  });

  it("rejects a profile URL that is not http(s)", () => {
    assert.equal(
      validateNomination({
        handle: "Aiman",
        profileUrl: "github.com/aiman",
        shipped: "A scheduler",
      }).profileUrl,
      BAD_URL_ERROR,
    );
  });

  it("accepts a full https profile URL", () => {
    assert.deepEqual(
      validateNomination({
        handle: "Aiman",
        profileUrl: "https://github.com/aiman",
        shipped: "A scheduler",
      }),
      {},
    );
  });
});

describe("comic pitch client validation", () => {
  it("requires a story", () => {
    assert.deepEqual(validateComicPitch("   "), { story: REQUIRED_FIELD_ERROR });
  });

  it("rejects a story shorter than 10 characters", () => {
    assert.deepEqual(validateComicPitch("too short"), {
      story: STORY_TOO_SHORT_ERROR,
    });
  });
});

describe("status-aware form errors", () => {
  it("keeps the 400 copy and uses the server copy for 5xx or network errors", () => {
    assert.equal(submitFailureMessage(400, NOMINATE_BAD_REQUEST), NOMINATE_BAD_REQUEST);
    assert.equal(submitFailureMessage(400, PITCH_BAD_REQUEST), PITCH_BAD_REQUEST);
    assert.equal(submitFailureMessage(500, NOMINATE_BAD_REQUEST), SERVER_ERROR);
    assert.equal(submitFailureMessage("network", PITCH_BAD_REQUEST), SERVER_ERROR);
  });
});
