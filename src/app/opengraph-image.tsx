import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "ProfGy | Personal Branding for Professionals";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          backgroundColor: "#050507",
          backgroundImage:
            "radial-gradient(circle at 80% 20%, rgba(116, 37, 224, 0.45) 0%, transparent 55%), radial-gradient(circle at 10% 85%, rgba(91, 29, 179, 0.3) 0%, transparent 50%)",
          color: "#F4F1FA",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        {/* Top Brand Bar */}
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "52px",
              height: "52px",
              backgroundColor: "#7425E0",
              borderRadius: "18px 18px 18px 6px",
              boxShadow: "0 0 35px rgba(116, 37, 224, 0.8)",
            }}
          />
          <span
            style={{
              fontSize: "40px",
              fontWeight: 800,
              letterSpacing: "-0.04em",
              color: "#FFFFFF",
            }}
          >
            ProfGy
          </span>
        </div>

        {/* Center Main Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "8px 20px",
              backgroundColor: "rgba(116, 37, 224, 0.2)",
              border: "1px solid rgba(168, 116, 255, 0.35)",
              borderRadius: "9999px",
              alignSelf: "flex-start",
            }}
          >
            <span style={{ fontSize: "18px", color: "#d8b4fe", fontWeight: 700 }}>
              ORGANIC GROWTH ONLY · NO PAID ADS
            </span>
          </div>

          <h1
            style={{
              fontSize: "64px",
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.15,
              color: "#FFFFFF",
              maxWidth: "960px",
              margin: 0,
            }}
          >
            Your expertise deserves a stronger presence.
          </h1>

          <p
            style={{
              fontSize: "26px",
              color: "#a29bb0",
              lineHeight: 1.4,
              maxWidth: "880px",
              margin: 0,
            }}
          >
            Personal branding and organic thought leadership architecture for lawyers, doctors,
            engineers, and executives.
          </p>
        </div>

        {/* Bottom Accent Footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255, 255, 255, 0.12)",
            paddingTop: "24px",
          }}
        >
          <span style={{ fontSize: "20px", color: "#a29bb0" }}>profgy.com</span>
          <span style={{ fontSize: "20px", color: "#c084fc", fontWeight: 600 }}>
            Request a Consultation →
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
