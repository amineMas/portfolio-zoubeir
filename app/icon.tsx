// Favicon généré par code (ImageResponse) : les initiales « ZS » blanches sur
// fond noir, cohérent avec le style sombre/éditorial. Remplace l'icône Next par
// défaut. Rendu net sur tous les navigateurs (PNG généré au build).
import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0a0a0a",
          color: "#ededed",
          fontSize: 34,
          fontWeight: 800,
          letterSpacing: -2,
          fontFamily: "sans-serif",
        }}
      >
        ZS
      </div>
    ),
    { ...size },
  );
}
