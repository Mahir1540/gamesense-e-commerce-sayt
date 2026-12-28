import { ImageResponse } from "next/og";
import { MARK_BLUE, MARK_G } from "@/components/brand/logo-paths";

export const alt = "GameSense: gaming aksesuarları";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-dynamic";

export default function OgImage() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="195 338 620 212"><path fill="#fff" d="${MARK_G}"/><path fill="#0a66ff" d="${MARK_BLUE}"/></svg>`;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(120deg,#060a14 45%,#0b2a66)",
        color: "#fff",
      }}
    >
      <img
        alt=""
        width={740}
        height={253}
        src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`}
      />
      <div style={{ fontSize: 58, marginTop: 40 }}>GameSense</div>
    </div>,
    size,
  );
}
