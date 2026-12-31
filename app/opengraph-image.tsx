import { ImageResponse } from "next/og";
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 90,
        width: "100%",
        height: "100%",
        background: "linear-gradient(135deg,#050505,#271055,#163b83)",
        color: "white",
        fontSize: 112,
      }}
    >
      Nowshad Ahmad
      <span style={{ fontSize: 50 }}>Web &amp; Mobile App Developer</span>
    </div>,
  );
}
