import { ImageResponse } from "next/og";

export const alt = "ByteSerix Hub v2.0 — 08 Live Local-First Developer Apps & Tools";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0E0F11",
          color: "#F2F1ED",
          padding: "64px",
          fontFamily: "monospace",
          border: "1px solid #282C33",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 22,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#A1A09A",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 22,
                height: 22,
                backgroundColor: "#F25F29",
              }}
            />
            <span style={{ color: "#F2F1ED", fontWeight: 700 }}>BYTESERIX</span>
            <span style={{ color: "#6C6B66" }}>/</span>
            <span>HUB v2.0</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              border: "1px solid #282C33",
              padding: "6px 14px",
              color: "#22C55E",
              fontSize: 18,
            }}
          >
            08 LIVE · 0 KB TELEMETRY
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 700,
              lineHeight: 1.08,
              color: "#F2F1ED",
              letterSpacing: "-0.03em",
              fontFamily: "sans-serif",
              maxWidth: 980,
            }}
          >
            Local-first apps, CLIs &amp; engineering tools.
          </div>
          <div
            style={{
              fontSize: 26,
              color: "#A1A09A",
              lineHeight: 1.4,
              fontFamily: "sans-serif",
              maxWidth: 920,
            }}
          >
            Schemata · Slatework · SnipStack · API · Env · Roadpress · Focus · DevToolbox
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #282C33",
            paddingTop: 24,
            fontSize: 20,
            color: "#6C6B66",
          }}
        >
          <span>byteserix-hub.vercel.app</span>
          <span>MIT OPEN SOURCE · LIVE STATUS</span>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
