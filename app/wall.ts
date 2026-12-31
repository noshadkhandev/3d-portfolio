export function paint(
  c: HTMLCanvasElement,
  phone = false,
  onLoad?: () => void,
) {
  let w = (c.width = phone ? 540 : 1440),
    h = (c.height = phone ? 1120 : 900),
    x = c.getContext("2d")!;
  x.scale(w / 1000, h / 700);
  let bg = x.createLinearGradient(0, 0, 900, 700);
  ["#04051b", "#21124a", "#08071f", "#120742"].forEach((v, i) =>
    bg.addColorStop(i / 3, v),
  );
  x.fillStyle = bg;
  x.fillRect(0, 0, 1000, 700);
  for (let j = 0; j < 4; j++) {
    x.save();
    x.translate(0, [0, 65, 120, 215][j]);
    x.rotate([0, -0.09, 0.04, -0.06][j]);
    for (let i = 0; i < 430; i++) {
      let t = i / 430,
        g = x.createLinearGradient(0, 0, 1000, 0);
      let colors =
        j % 2
          ? ["#773fff", "#da8cff", "#6632f8", "#366eff", "#53ebff"]
          : ["#38caff", "#5041ff", "#812bfa", "#ed9fff", "#5921ff"];
      colors.forEach((a, k) => g.addColorStop(k / 4, a));
      x.strokeStyle = g;
      x.globalAlpha = (0.92 * Math.exp(-t * 9) + 0.07) * (i % 7 ? 0.8 : 1);
      x.lineWidth = i < 3 ? 2 : 1.6;
      x.beginPath();
      x.moveTo(-80, 240 + j * 28 + i);
      x.bezierCurveTo(260, 770 + i * 0.3, 520, 600 + i, 800, 220 + i * 0.69);
      x.quadraticCurveTo(960, 20 + i, 1180, 150 + i * 1.6);
      x.stroke();
    }
    x.restore();
  }
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.fillStyle = "white";
  x.textAlign = "center";
  if (phone) {
    x.font = "32px Arial";
    x.fillText("Monday, June 9", 270, 188);
    x.font = "bold 154px Arial";
    x.fillText("9:41", 270, 325);
    x.fillRect(180, 1084, 180, 7);
  } else {
    const logo = new Image();
    logo.onload = () => {
      x.drawImage(logo, 600, 285, 240, 240);
      onLoad?.();
    };
    logo.src = "/icon.svg";
  }
  return c;
}
