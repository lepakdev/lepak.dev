"use client";

import { FormEvent, useState } from "react";
import {
  PITCH_BAD_REQUEST,
  submitFailureMessage,
  validateComicPitch,
} from "@/lib/form-validation";
import { HoneypotField } from "./HoneypotField";

type Status = "idle" | "submitting" | "ok" | "error";

type ComicPitchFormProps = {
  heading?: string;
  intro?: string;
  buttonLabel?: string;
  flush?: boolean;
};

const fieldClass =
  "min-h-[44px] border border-[#22262C] bg-[#0B0C0E] px-3 font-mono text-[16px] text-[#ECEEF0] outline-none placeholder:text-[#7D8590] focus:border-[#343A42] sm:text-[14px]";

export function ComicPitchForm({
  heading = "Pitch a strip for The dev called Dev",
  intro = "Got a Malaysian dev pain point, a cursed sprint story, or a production war story worth drawing? Pitch it below. If we draw it, we credit your name or handle.",
  buttonLabel = "Pitch idea",
  flush = false,
}: ComicPitchFormProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const storyErrorId = "comic-story-error";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const story = String(data.get("story") ?? "");
    const errors = validateComicPitch(story);
    setFieldErrors(errors);

    if (errors.story) {
      setStatus("idle");
      const field = form.elements.namedItem("story");
      if (field instanceof HTMLElement) field.focus();
      return;
    }

    setStatus("submitting");
    try {
      const response = await fetch("/api/comic-pitch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creditHandle: String(data.get("creditHandle") ?? ""),
          story,
          website: String(data.get("website") ?? ""),
        }),
      });
      if (response.ok) {
        setStatus("ok");
        setErrorMessage("");
        form.reset();
        return;
      }
      setErrorMessage(submitFailureMessage(response.status, PITCH_BAD_REQUEST));
      setStatus("error");
    } catch {
      setErrorMessage(submitFailureMessage("network", PITCH_BAD_REQUEST));
      setStatus("error");
    }
  }

  return (
    <div className={flush ? "pb-5 sm:pb-8" : "px-5 pb-5 sm:px-8 sm:pb-8"}>
      <h3 className="text-[18px] font-medium text-[#ECEEF0]">{heading}</h3>
      <p className="mt-2 max-w-[720px] text-[14px] leading-6 text-[#B4BBC4]">
        {intro}
      </p>
      <form onSubmit={onSubmit} className="relative mt-4 flex flex-col gap-3" noValidate>
        <HoneypotField />
        <label className="flex flex-col gap-1.5 text-[13px] text-[#B4BBC4]">
          Your name or handle
          <input
            name="creditHandle"
            maxLength={80}
            placeholder="e.g. Wei Ming / @weiming_dev (for credit if drawn)"
            className={fieldClass}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-[13px] text-[#B4BBC4]">
          Your comic idea or dev story
          <textarea
            name="story"
            required
            minLength={10}
            maxLength={600}
            rows={4}
            placeholder="The Friday 5pm deploy, the 'quick' stakeholder tweak, or the bug nobody can explain."
            aria-invalid={fieldErrors.story ? true : undefined}
            aria-describedby={fieldErrors.story ? storyErrorId : undefined}
            className={`${fieldClass} py-2`}
          />
          {fieldErrors.story ? (
            <span id={storyErrorId} className="text-[13px] text-[#B4BBC4]" role="alert">
              {fieldErrors.story}
            </span>
          ) : null}
        </label>
        <button
          type="submit"
          disabled={status === "submitting"}
          className="min-h-[44px] self-start bg-[#ECEEF0] px-4 text-[14px] font-medium text-[#0B0C0E] disabled:opacity-70"
        >
          {status === "submitting" ? "Sending..." : buttonLabel}
        </button>
        {status === "ok" ? (
          <p className="text-[14px] text-[#B4BBC4]" role="status">
            Pitch received. If it makes it into a strip, we will credit you.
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
