export function Footer() {
  return (
    <footer className="mt-auto border-t border-[#22262C]">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-3 px-4 py-6 text-[13px] text-[#7D8590] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          Started in Kuala Lumpur by{" "}
          <a
            href="https://nambiar.xyz"
            className="text-[#B4BBC4] underline-offset-2 hover:text-[#ECEEF0] hover:underline"
          >
            Vishnu Nambiar
          </a>
          {", for developers across Malaysia · "}
          <a
            href="https://github.com/lepakdev"
            className="text-[#B4BBC4] underline-offset-2 hover:text-[#ECEEF0] hover:underline"
          >
            github.com/lepakdev
          </a>
          {" · "}
          <a
            href="https://x.com/lepakdev"
            className="text-[#B4BBC4] underline-offset-2 hover:text-[#ECEEF0] hover:underline"
          >
            @lepakdev
          </a>
        </p>
        <a
          href="/feed.xml"
          className="font-mono text-[12px] text-[#7D8590] hover:text-[#B4BBC4]"
        >
          /feed.xml
        </a>
      </div>
      <p className="mx-auto max-w-[1120px] px-4 pb-6 text-[12px] text-[#7D8590] sm:px-6">
        © 2026 lepak.dev. All rights reserved.
      </p>
    </footer>
  );
}
