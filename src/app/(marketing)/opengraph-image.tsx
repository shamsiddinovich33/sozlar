import { ImageResponse } from "next/og";

import {
  LINGROW_BUBBLE_PATH,
  LINGROW_MARK_VIEWBOX,
  LINGROW_ORANGE,
  LINGROW_STAIRS_PATH,
} from "@/components/brand/lingrow-mark";

export const alt = "Lingrow — So'zlarni tezroq yodlang";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 80,
        background: "linear-gradient(135deg, #0A1230 0%, #0D1738 60%, #1E3A8A 140%)",
        color: "#FFFFFF",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <svg width="84" height="84" viewBox={LINGROW_MARK_VIEWBOX}>
          <path fill={LINGROW_ORANGE} d={LINGROW_BUBBLE_PATH} />
          <path fill="#FFFFFF" d={LINGROW_STAIRS_PATH} />
        </svg>
        <div style={{ fontSize: 60, fontWeight: 800 }}>Lingrow</div>
      </div>
      <div style={{ marginTop: 48, fontSize: 72, fontWeight: 800, lineHeight: 1.1 }}>
        So&apos;zlarni tezroq va mustahkam yodlang
      </div>
      <div style={{ marginTop: 28, fontSize: 32, color: "#A9B4D0" }}>
        Flashcards · Aqlli o&apos;rganish · Ommaviy import
      </div>
      <div
        style={{
          marginTop: 48,
          display: "flex",
          height: 12,
          width: 360,
          borderRadius: 6,
          background: LINGROW_ORANGE,
        }}
      />
    </div>,
    size,
  );
}
