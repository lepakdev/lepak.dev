"use client";

import { FormEvent, useId, useState } from "react";
import {
  SUBSCRIBE_BAD_REQUEST,
  submitFailureMessage,
} from "@/lib/form-validation";
import { HoneypotField } from "./HoneypotField";

type Status = "idle" | "submitting" | "ok" | "invalid" | "error";

type SubscribeFormProps = {
  prompt?: string;
  buttonLabel?: string;
  source?: "hero" | "footer" | "notes" | "lepak";
};

export function SubscribeForm({
  prompt = "Get new spotlights, technical notes, and Lepak & Ship dates near you. Low volume, no spam.",
  buttonLabel = "Join list",
  source = "hero",
}: SubscribeFormProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const emailId = useId();
  const emailErrorId = `${emailId}-error`;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const website = String(data.get("website") ?? "");

    if (!email || !email.includes("@") || email.length > 254) {
      setStatus("invalid");
      const field = form.elements.namedItem("email");
      if (field instanceof HTMLElement) field.focus();
      return;
    }

    setStatus("submitting");
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source, website }),
      });
      if (response.ok) {
        setStatus("ok");
        form.reset();
        return;
      }
      if (response.status === 400) {
        setStatus("invalid");
        return;
      }
      setErrorMessage(submitFailureMessage(response.status, SUBSCRIBE_BAD_REQUEST));
      setStatus("error");
    } catch {
      setErrorMessage(submitFailureMessage("network", SUBSCRIBE_BAD_REQUEST));
      setStatus("error");
    }
  }

  return (
    <form
      id="subscribe"
      onSubmit={onSubmit}
      className="relative mt-8 max-w-[560px]"
      noValidate
    >
      <p className="mb-3 text-[14px] leading-6 text-[#7D8590]">{prompt}</p>
      <HoneypotField />
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor={emailId}>
          Email
        </label>
        <input
          id={emailId}
          name="email"
          type="email"
          required
          maxLength={254}
          placeholder="you@domain.com"
          autoComplete="email"
          aria-invalid={status === "invalid" ? true : undefined}
          aria-describedby={status === "invalid" ? emailErrorId : undefined}
          className="min-h-[44px] flex-1 border border-[#22262C] bg-[#0B0C0E] px-3 font-mono text-[16px] text-[#ECEEF0] outline-none placeholder:text-[#7D8590] focus:border-[#343A42] sm:text-[14px]"
        />
        <button
          type="submit"
          disabled={status === "submitting"}
          className="min-h-[44px] bg-[#E09F3E] px-5 text-[14px] font-medium text-[#0B0C0E] disabled:opacity-70"
        >
          {status === "submitting" ? "Adding you..." : buttonLabel}
        </button>
      </div>
      {status === "ok" ? (
        <div className="mt-3" role="status">
          <p className="text-[16px] font-medium text-[#ECEEF0]">
            Check your inbox.
          </p>
          <p className="mt-1 text-[14px] leading-6 text-[#B4BBC4]">
            We&apos;ve sent a confirmation link to that address. Click it within
            48 hours to finish signing up. Not there? Check spam.
          </p>
        </div>
      ) : null}
      {status === "invalid" ? (
        <p id={emailErrorId} className="mt-3 text-[14px] text-[#B4BBC4]" role="alert">
          Enter a valid email address.
        </p>
      ) : null}
      {status === "error" ? (
        <p className="mt-3 text-[14px] text-[#B4BBC4]" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </form>
  );
}
