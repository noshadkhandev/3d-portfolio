// Source coordinates in the original 964 x 1280 portrait.
let source: HTMLImageElement | undefined;
export function paintPortrait(
  canvas: HTMLCanvasElement,
  phone: boolean,
  ready: () => void = () => {},
) {
  const image = (source ??= new Image());
  if (!image.src) image.src = "/portrait.jpeg";
  const w = (canvas.width = phone ? 510 : 1280);
  const h = (canvas.height = phone ? 1080 : 793);
  const ctx = canvas.getContext("2d")!;
  function draw() {
    if (phone) {
      // Center the face at x=515 and retain headroom below the camera.
      ctx.drawImage(image!, 260, 200, w, h, 0, 0, w, h);
    } else {
      // The face is 515 / 1280 across. Extend only the office background.
      const room = document.createElement("canvas");
      room.width = 670;
      room.height = image.naturalHeight;
      const background = room.getContext("2d")!;
      // Mirror the empty edge of the room at native scale before softening it.
      for (let i = -1; i < 4; i++) {
        background.save();
        const flip = i % 2 === 0;
        background.translate((i + 1) * 134 + (flip ? 134 : 0), 0);
        background.scale(flip ? -1 : 1, 1);
        background.drawImage(image!, 830, 0, 134, 1280, 0, 0, 134, 1280);
        background.restore();
      }
      ctx.save();
      ctx.filter = "blur(24px)";
      ctx.drawImage(room, 830, -260);
      ctx.restore();
      const foreground = document.createElement("canvas");
      foreground.width = 964;
      foreground.height = h;
      const fg = foreground.getContext("2d")!;
      fg.drawImage(image!, 0, -260);
      const blend = fg.createLinearGradient(817, 0, 962, 0);
      blend.addColorStop(0, "white");
      blend.addColorStop(1, "transparent");
      fg.globalCompositeOperation = "destination-in";
      fg.fillStyle = blend;
      fg.fillRect(0, 0, 964, h);
      ctx.drawImage(foreground, 0, 0);
    }
    const edge = ctx.createLinearGradient(0, 0, w, 0);
    edge.addColorStop(0, "rgba(65,32,134,.28)");
    edge.addColorStop(0.29, "transparent");
    edge.addColorStop(0.65, "transparent");
    edge.addColorStop(1, "rgba(15,45,124,.35)");
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, w, h);
    ready();
  }
  if (image.complete && image.naturalWidth) draw();
  else image.addEventListener("load", draw, { once: true });
  return canvas;
}
