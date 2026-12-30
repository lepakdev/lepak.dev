import { NextResponse } from "next/server";
import { handleUnsubscribePost } from "@/lib/unsubscribe";
import { markSubscriberUnsubscribed } from "@/lib/subscribers";

export const runtime = "nodejs";

function tokenFrom(request: Request): string | undefined {
  return new URL(request.url).searchParams.get("t") ?? undefined;
}

export async function GET(request: Request) {
  const token = tokenFrom(request);
  const url = new URL("/unsubscribe", request.url);
  if (token) url.searchParams.set("t", token);
  return NextResponse.redirect(url);
}

export async function POST(request: Request) {
  const token = tokenFrom(request);
  const contentType = request.headers.get("content-type") ?? "";
  let oneClick = true;
  if (contentType.includes("application/x-www-form-urlencoded")) {
    const body = await request.text();
    oneClick = body.trim() === "List-Unsubscribe=One-Click";
  }

  let unsubscribed = false;
  try {
    unsubscribed = await handleUnsubscribePost(token, {
      secret: process.env.UNSUBSCRIBE_SECRET,
      markUnsubscribed: markSubscriberUnsubscribed,
    });
  } catch {
    // One-click still returns 200; the mailbox provider retries on failure.
  }

  if (oneClick) {
    return new Response(null, { status: 200 });
  }

  const url = new URL("/unsubscribe", request.url);
  if (token) url.searchParams.set("t", token);
  if (unsubscribed) url.searchParams.set("done", "1");
  return NextResponse.redirect(url, 303);
}
