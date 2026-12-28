import fs from "node:fs";
import path from "node:path";

const MASCOT_PATH = path.join(process.cwd(), "public/images/dev-mascot.svg");

export function hasDevMascot(): boolean {
  return fs.existsSync(MASCOT_PATH);
}

export function DevMascotSlot() {
  if (!hasDevMascot()) return null;
  const svg = fs.readFileSync(MASCOT_PATH, "utf8");

  return (
    <figure className="flex flex-col items-center gap-3">
      <div
        className="flex h-[240px] w-[240px] items-center justify-center border border-[#22262C] bg-[#0B0C0E] text-[#ECEEF0] md:h-[280px] md:w-[280px] [&_svg]:h-[78%] [&_svg]:w-[78%]"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <figcaption className="font-mono text-[12px] text-[#7D8590]">
        DEV · &quot;Lepak-lah, Dev.&quot;
      </figcaption>
    </figure>
  );
}
