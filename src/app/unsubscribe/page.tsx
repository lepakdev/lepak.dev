import type { Metadata } from "next";
import Link from "next/link";
import { isUnsubscribeTokenValid, readUnsubscribeToken } from "@/lib/unsubscribe";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Unsubscribe · lepak.dev",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

type UnsubscribePageProps = {
  searchParams: Promise<{ t?: string | string[]; done?: string | string[] }>;
};

export default async function UnsubscribePage({
  searchParams,
}: UnsubscribePageProps) {
  const params = await searchParams;
  const token = readUnsubscribeToken(params.t);
  const done = Array.isArray(params.done) ? params.done[0] : params.done;
  const valid = isUnsubscribeTokenValid(token ?? undefined, process.env.UNSUBSCRIBE_SECRET);

  if (done === "1" && valid) {
    return (
      <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-16 sm:px-6">
        <h1 className="text-[32px] font-medium tracking-tight text-[#ECEEF0]">
          You&apos;re unsubscribed.
        </h1>
        <p className="mt-3 max-w-[640px] text-[15px] leading-7 text-[#B4BBC4]">
          No more strips from lepak.dev. Changed your mind? Sign up again at
          lepak.dev.
        </p>
        <Link
          href="/#subscribe"
          className="mt-8 inline-flex min-h-[44px] items-center bg-[#E09F3E] px-5 text-[14px] font-medium text-[#0B0C0E]"
        >
          Sign up again
        </Link>
      </main>
    );
  }

  if (!token || !valid) {
    return (
      <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-16 sm:px-6">
        <h1 className="text-[32px] font-medium tracking-tight text-[#ECEEF0]">
          This link didn&apos;t work.
        </h1>
        <p className="mt-3 max-w-[640px] text-[15px] leading-7 text-[#B4BBC4]">
          Reply to any email from us, or write to{" "}
          <a
            href="mailto:hello@lepak.dev"
            className="text-[#B4BBC4] underline underline-offset-2 hover:text-[#ECEEF0]"
          >
            hello@lepak.dev
          </a>
          , and we&apos;ll take you off the list ourselves.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-16 sm:px-6">
      <h1 className="text-[32px] font-medium tracking-tight text-[#ECEEF0]">
        Unsubscribe from lepak.dev?
      </h1>
      <p className="mt-3 max-w-[640px] text-[15px] leading-7 text-[#B4BBC4]">
        You&apos;ll stop getting new strips by email.
      </p>
      <form
        method="post"
        action={`/api/unsubscribe?t=${encodeURIComponent(token)}`}
        className="mt-8"
      >
        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center bg-[#E09F3E] px-5 text-[14px] font-medium text-[#0B0C0E]"
        >
          Unsubscribe
        </button>
      </form>
    </main>
  );
}
