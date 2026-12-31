import { NextResponse } from "next/server";
import { handleConfirm } from "@/lib/confirm";
import { sendWelcomeEmail } from "@/lib/subscribe";
import { consumeConfirmToken } from "@/lib/subscribers";

export const runtime = "nodejs";

function tokenFrom(request: Request): string | undefined {
  return new URL(request.url).searchParams.get("token") ?? undefined;
}

export async function GET(request: Request) {
  const token = tokenFrom(request);
  const url = new URL("/confirm", request.url);
  if (token) url.searchParams.set("token", token);
  return NextResponse.redirect(url);
}

export async function POST(request: Request) {
  const token = tokenFrom(request);
  let result: "confirmed" | "expired" = "expired";
  try {
    result = await handleConfirm(token, {
      consumeToken: consumeConfirmToken,
      sendWelcome: sendWelcomeEmail,
      resendEnabled: Boolean(process.env.RESEND_API_KEY),
    });
  } catch {
    const url = new URL("/confirm", request.url);
    if (token) url.searchParams.set("token", token);
    url.searchParams.set("error", "1");
    return NextResponse.redirect(url, 303);
  }

  const url = new URL("/confirm", request.url);
  if (result === "confirmed") {
    url.searchParams.set("done", "1");
  } else if (token) {
    url.searchParams.set("token", token);
  }
  return NextResponse.redirect(url, 303);
}
