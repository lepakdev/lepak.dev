"use client";

import { FormEvent, useState } from "react";
import {
  NOMINATE_BAD_REQUEST,
  submitFailureMessage,
  validateNomination,
} from "@/lib/form-validation";
import { HoneypotField } from "./HoneypotField";

type Mode = "nominate" | "self";
type Status = "idle" | "submitting" | "ok" | "error";

const fieldClass =
  "min-h-[44px] border border-[#22262C] bg-[#0B0C0E] px-3 font-mono text-[16px] text-[#ECEEF0] outline-none placeholder:text-[#7D8590] focus:border-[#343A42] sm:text-[14px]";

export function NominationForm() {
  const [mode, setMode] = useState<Mode>("nominate");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const handle = String(data.get("handle") ?? "");
    const profileUrl = String(data.get("profileUrl") ?? "");
    const shipped = String(data.get("shipped") ?? "");
    const errors = validateNomination({ handle, profileUrl, shipped });
    setFieldErrors(errors);

    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      setStatus("idle");
      const field = form.elements.namedItem(firstInvalid);
      if (field instanceof HTMLElement) field.focus();
      return;
    }

    setStatus("submitting");
    try {
      const response = await fetch("/api/nominate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          handle,
          profileUrl,
          shipped,
          website: String(data.get("website") ?? ""),
        }),
      });
      if (response.ok) {
        setStatus("ok");
        setErrorMessage("");
        form.reset();
        return;
      }
      setErrorMessage(submitFailureMessage(response.status, NOMINATE_BAD_REQUEST));
      setStatus("error");
    } catch {
      setErrorMessage(submitFailureMessage("network", NOMINATE_BAD_REQUEST));
      setStatus("error");
    }
  }

  return (
    <div className="border border-[#22262C] bg-[#111316] p-5 sm:p-6">
      <h3 className="text-[18px] font-medium text-[#ECEEF0]">
        Nominate a dev or volunteer
      </h3>
      <p className="mt-2 text-[14px] leading-6 text-[#B4BBC4]">
        Know a Malaysian engineer shipping serious work, or want to sit in the hot seat yourself? Drop their details below.
      </p>
      <div className="mt-4 grid grid-cols-2 border border-[#22262C]">
        <button
          type="button"
          onClick={() => setMode("nominate")}
          className={`min-h-[44px] px-3 text-[13px] ${
            mode === "nominate"
              ? "bg-[#16191E] text-[#E09F3E]"
              : "bg-[#0B0C0E] text-[#B4BBC4]"
          }`}
        >
          Nominate a dev
        </button>
        <button
          type="button"
          onClick={() => setMode("self")}
          className={`min-h-[44px] border-l border-[#22262C] px-3 text-[13px] ${
            mode === "self"
              ? "bg-[#16191E] text-[#E09F3E]"
              : "bg-[#0B0C0E] text-[#B4BBC4]"
          }`}
        >
          Interview me
        </button>
      </div>
      <form onSubmit={onSubmit} className="relative mt-4 flex flex-col gap-3" noValidate>
        <HoneypotField />
        <label className="flex flex-col gap-1.5 text-[13px] text-[#B4BBC4]">
          Name or handle
          <input
            name="handle"
            required
            maxLength={80}
            placeholder="e.g. Aiman / @aiman_dev"
            aria-invalid={fieldErrors.handle ? true : undefined}
            aria-describedby={fieldErrors.handle ? "nominate-handle-error" : undefined}
            className={fieldClass}
          />
          {fieldErrors.handle ? (
            <span id="nominate-handle-error" className="text-[13px] text-[#B4BBC4]" role="alert">
              {fieldErrors.handle}
            </span>
          ) : null}
        </label>
        <label className="flex flex-col gap-1.5 text-[13px] text-[#B4BBC4]">
          GitHub or X link
          <input
            name="profileUrl"
            required
            maxLength={255}
            placeholder="https://github.com/... or https://x.com/..."
            aria-invalid={fieldErrors.profileUrl ? true : undefined}
            aria-describedby={fieldErrors.profileUrl ? "nominate-profile-url-error" : undefined}
            className={fieldClass}
          />
          {fieldErrors.profileUrl ? (
            <span id="nominate-profile-url-error" className="text-[13px] text-[#B4BBC4]" role="alert">
              {fieldErrors.profileUrl}
            </span>
          ) : null}
        </label>
        <label className="flex flex-col gap-1.5 text-[13px] text-[#B4BBC4]">
          What have they shipped?
          <input
            name="shipped"
            required
            maxLength={500}
            placeholder="A repo, a production system, an open-source tool, or a hard problem they solved."
            aria-invalid={fieldErrors.shipped ? true : undefined}
            aria-describedby={fieldErrors.shipped ? "nominate-shipped-error" : undefined}
            className={fieldClass}
          />
          {fieldErrors.shipped ? (
            <span id="nominate-shipped-error" className="text-[13px] text-[#B4BBC4]" role="alert">
              {fieldErrors.shipped}
            </span>
          ) : null}
        </label>
        <button
          type="submit"
          disabled={status === "submitting"}
          className="min-h-[44px] bg-[#ECEEF0] px-4 text-[14px] font-medium text-[#0B0C0E] disabled:opacity-70"
        >
          {status === "submitting" ? "Sending..." : "Send nomination"}
        </button>
        {status === "ok" ? (
          <p className="text-[14px] text-[#B4BBC4]" role="status">
            Received. If it is a fit, we will reach out to set up the interview.
          </p>
        ) : null}
        {status === "error" ? (
          <p className="text-[14px] text-[#B4BBC4]" role="alert">
            {errorMessage}
          </p>
        ) : null}
      </form>
    </div>
  );
}
