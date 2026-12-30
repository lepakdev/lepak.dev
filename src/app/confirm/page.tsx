import type { Metadata } from "next";
import Link from "next/link";
import { previewConfirm, readConfirmToken } from "@/lib/confirm";
import { findPendingConfirmToken } from "@/lib/subscribers";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Confirm subscription · lepak.dev",
  robots: { index: false, follow: false },
};

type ConfirmPageProps = {
  searchParams: Promise<{
    token?: string | string[];
    done?: string | string[];
  }>;
};

function ExpiredPage() {
  return (
    <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-16 sm:px-6">
      <h1 className="text-[32px] font-medium tracking-tight text-[#ECEEF0]">
        This link no longer works.
      </h1>
      <p className="mt-3 max-w-[640px] text-[15px] leading-7 text-[#B4BBC4]">
        Confirmation links work once and last 48 hours. Sign up again and
        we&apos;ll send a fresh one.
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

export default async function ConfirmPage({ searchParams }: ConfirmPageProps) {
  const params = await searchParams;
  const done = Array.isArray(params.done) ? params.done[0] : params.done;
  if (done === "1") {
    return (
      <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-16 sm:px-6">
        <h1 className="text-[32px] font-medium tracking-tight text-[#ECEEF0]">
          You&apos;re in.
        </h1>
        <p className="mt-3 max-w-[640px] text-[15px] leading-7 text-[#B4BBC4]">
          Your welcome email is on its way, with the latest strip.
        </p>
      </main>
    );
  }

  const token = readConfirmToken(params.token);
  let preview: "pending" | "expired" = "expired";
  try {
    preview = await previewConfirm(token ?? undefined, {
      findPendingToken: findPendingConfirmToken,
    });
  } catch {
    preview = token ? "pending" : "expired";
  }

  if (preview !== "pending" || !token) {
    return <ExpiredPage />;
  }

  return (
    <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-16 sm:px-6">
      <h1 className="text-[32px] font-medium tracking-tight text-[#ECEEF0]">
        Confirm your lepak.dev subscription
      </h1>
      <p className="mt-3 max-w-[640px] text-[15px] leading-7 text-[#B4BBC4]">
        Confirm this address and new strips of The dev called Dev will reach you
        a day before they hit X.
      </p>
      <form
        method="post"
        action={`/api/confirm?token=${encodeURIComponent(token)}`}
        className="mt-8"
      >
        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center bg-[#E09F3E] px-5 text-[14px] font-medium text-[#0B0C0E]"
        >
          Confirm subscription
        </button>
      </form>
    </main>
  );
}
