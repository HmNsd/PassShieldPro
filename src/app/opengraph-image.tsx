import { ImageResponse } from "next/og";

import { siteConfig } from "@/lib/site-config";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";
export const alt = `${siteConfig.name} secure password manager preview`;

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          height: "100%",
          width: "100%",
          background:
            "linear-gradient(135deg, #07111a 0%, #102539 48%, #d6f2ff 100%)",
          color: "#eff9ff",
          padding: "56px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            width: "100%",
            border: "1px solid rgba(255,255,255,0.18)",
            borderRadius: "36px",
            background: "rgba(7, 17, 26, 0.56)",
            padding: "44px",
            backdropFilter: "blur(14px)",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div
              style={{
                fontSize: 24,
                letterSpacing: "0.35em",
                textTransform: "uppercase",
                color: "#8ce1ff",
              }}
            >
              {siteConfig.name}
            </div>
            <div
              style={{
                fontSize: 72,
                lineHeight: 1.05,
                fontWeight: 700,
                maxWidth: "820px",
              }}
            >
              Secure password vault with browser-side encryption
            </div>
            <div
              style={{
                fontSize: 28,
                lineHeight: 1.4,
                maxWidth: "860px",
                color: "rgba(239, 249, 255, 0.82)",
              }}
            >
              Generate strong passwords, protect credentials with a master
              password, and manage secure logins in one clean vault.
            </div>
          </div>
          <div style={{ display: "flex", gap: "18px" }}>
            {["Password manager", "Password generator", "Encrypted vault"].map(
              (item) => (
                <div
                  key={item}
                  style={{
                    borderRadius: "999px",
                    border: "1px solid rgba(255,255,255,0.18)",
                    padding: "12px 22px",
                    fontSize: 24,
                    color: "#dff8ff",
                  }}
                >
                  {item}
                </div>
              ),
            )}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
