import { ImageResponse } from "@vercel/og";
import { type NextRequest } from "next/server";
import { getIconById } from "@/lib/icon-service";
import { LIBRARY_META } from "@/lib/tokens";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") ?? "";
  const icon = getIconById(id);

  const libName = icon ? (LIBRARY_META[icon.library]?.name ?? icon.library) : "SVG Hub";
  const name = icon?.name ?? "icon";

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          background: "#0d1117",
          gap: 24,
          position: "relative",
        }}
      >
        <div style={{
          position: "absolute",
          top: "30%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 400,
          height: 300,
          background: "radial-gradient(ellipse, rgba(124,58,237,0.25) 0%, transparent 70%)",
          borderRadius: "50%",
          display: "flex",
        }} />

        <div style={{ display: "flex", fontSize: 80, color: "#a78bfa" }}>◈</div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <p style={{ fontSize: 36, fontWeight: 700, color: "#f8fafc", margin: 0 }}>{name}</p>
          <p style={{ fontSize: 18, color: "rgba(255,255,255,0.5)", margin: 0 }}>{libName} · SVG Hub</p>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
