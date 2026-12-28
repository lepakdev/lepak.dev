import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "180px",
          height: "180px",
          background: "#0B0C0E",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 40,
            top: 28,
            width: 34,
            height: 112,
            background: "#ECEEF0",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 40,
            top: 106,
            width: 78,
            height: 34,
            background: "#ECEEF0",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 124,
            top: 118,
            width: 28,
            height: 28,
            background: "#E09F3E",
          }}
        />
      </div>
    ),
    size,
  );
}
