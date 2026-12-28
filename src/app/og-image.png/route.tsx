import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getAllNotes } from "@/lib/notes";
import { ogFooterLabels } from "@/lib/sections";

export const runtime = "nodejs";

async function loadFont(filename: string) {
  return readFile(path.join(process.cwd(), "src/fonts", filename));
}

export async function GET() {
  const [geistRegular, geistMedium, jetbrains] = await Promise.all([
    loadFont("Geist-Regular.ttf"),
    loadFont("Geist-Medium.ttf"),
    loadFont("JetBrainsMono-Regular.ttf"),
  ]);
  const footer = ogFooterLabels(getAllNotes().length).join(" · ");

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          background: "#0B0C0E",
          display: "flex",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 24,
            left: 24,
            right: 24,
            bottom: 24,
            border: "1px solid #22262C",
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            padding: "78px 72px 0",
            width: "100%",
          }}
        >
          <div
            style={{
              fontFamily: "JetBrains Mono",
              fontSize: 18,
              color: "#7D8590",
              letterSpacing: "0.08em",
            }}
          >
            MALAYSIA · BASED IN KUALA LUMPUR
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 48,
              fontFamily: "Geist",
              fontSize: 92,
              fontWeight: 500,
              letterSpacing: "-0.03em",
            }}
          >
            <span style={{ color: "#ECEEF0" }}>lepak</span>
            <span style={{ color: "#E09F3E" }}>.</span>
            <span style={{ color: "#ECEEF0" }}>dev</span>
          </div>
          <div
            style={{
              marginTop: 48,
              fontFamily: "Geist",
              fontSize: 16,
              color: "#B4BBC4",
              lineHeight: 1.45,
            }}
          >
            A quiet Malaysian developer collective for engineers who ship real systems.
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: "Geist",
              fontSize: 16,
              color: "#B4BBC4",
              lineHeight: 1.45,
            }}
          >
            No pitch decks, no bootcamp noise. Just production code, honest technical writing, and good company from Penang to Kuching.
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: 72,
            right: 72,
            bottom: 78,
            height: 1,
            background: "#22262C",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 72,
            bottom: 42,
            fontFamily: "JetBrains Mono",
            fontSize: 16,
            color: "#7D8590",
          }}
        >
          {footer}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Geist", data: geistRegular, weight: 400, style: "normal" },
        { name: "Geist", data: geistMedium, weight: 500, style: "normal" },
        {
          name: "JetBrains Mono",
          data: jetbrains,
          weight: 400,
          style: "normal",
        },
      ],
    },
  );
}
