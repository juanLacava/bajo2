import { bassCanvas } from "../app-dom.js";

function drawRoundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height - radius);
  context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  context.lineTo(x + radius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.closePath();
}

export function drawBassCanvas() {
  if (!bassCanvas) return;
  const rect = bassCanvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  bassCanvas.width = Math.max(1, Math.round(rect.width * dpr));
  bassCanvas.height = Math.max(1, Math.round(rect.height * dpr));
  const context = bassCanvas.getContext("2d");
  const scale = Math.min(rect.width / 720, rect.height / 480);
  const offsetX = (rect.width - 720 * scale) / 2;
  const offsetY = (rect.height - 480 * scale) / 2;
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  context.clearRect(0, 0, rect.width, rect.height);
  context.translate(offsetX + 360 * scale, offsetY + 240 * scale);
  context.rotate(-0.12);
  context.scale(scale, scale);
  context.translate(-360, -240);

  const bodyGradient = context.createLinearGradient(410, 120, 650, 350);
  bodyGradient.addColorStop(0, "#2dd4bf");
  bodyGradient.addColorStop(0.46, "#116774");
  bodyGradient.addColorStop(1, "#111720");
  const woodGradient = context.createLinearGradient(80, 205, 480, 250);
  woodGradient.addColorStop(0, "#5d381f");
  woodGradient.addColorStop(0.45, "#b9783d");
  woodGradient.addColorStop(1, "#6c3e22");

  context.save();
  context.shadowColor = "rgba(0, 0, 0, 0.32)";
  context.shadowBlur = 28;
  context.shadowOffsetY = 26;
  context.fillStyle = woodGradient;
  drawRoundedRect(context, 72, 205, 430, 52, 8);
  context.fill();
  context.restore();
  context.fillStyle = "#d8c7a5";
  drawRoundedRect(context, 474, 196, 18, 70, 4);
  context.fill();

  context.save();
  context.fillStyle = bodyGradient;
  context.beginPath();
  context.moveTo(475, 140);
  context.bezierCurveTo(545, 82, 650, 92, 680, 172);
  context.bezierCurveTo(722, 285, 632, 394, 522, 356);
  context.bezierCurveTo(468, 404, 382, 360, 405, 289);
  context.bezierCurveTo(336, 256, 360, 176, 436, 174);
  context.bezierCurveTo(426, 152, 446, 139, 475, 140);
  context.closePath();
  context.shadowColor = "rgba(0, 0, 0, 0.32)";
  context.shadowBlur = 34;
  context.shadowOffsetY = 22;
  context.fill();
  context.restore();

  const gloss = context.createRadialGradient(570, 185, 10, 570, 185, 130);
  gloss.addColorStop(0, "rgba(255, 255, 255, 0.28)");
  gloss.addColorStop(1, "rgba(255, 255, 255, 0)");
  context.fillStyle = gloss;
  context.beginPath();
  context.ellipse(570, 190, 115, 82, -0.35, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "rgba(7, 16, 14, 0.96)";
  context.beginPath();
  context.ellipse(460, 154, 74, 44, -0.34, 0, Math.PI * 2);
  context.fill();
  const guardGradient = context.createLinearGradient(475, 190, 590, 315);
  guardGradient.addColorStop(0, "#fff7e4");
  guardGradient.addColorStop(1, "#cdbb96");
  context.fillStyle = guardGradient;
  context.beginPath();
  context.moveTo(480, 185);
  context.bezierCurveTo(532, 166, 600, 204, 604, 260);
  context.bezierCurveTo(576, 302, 516, 320, 468, 292);
  context.bezierCurveTo(440, 250, 444, 203, 480, 185);
  context.closePath();
  context.fill();
  context.fillStyle = "#0b1110";
  drawRoundedRect(context, 505, 238, 92, 28, 7);
  context.fill();
  context.fillStyle = "#b9aa88";
  drawRoundedRect(context, 456, 283, 72, 48, 7);
  context.fill();
  context.strokeStyle = "rgba(255, 255, 255, 0.72)";
  context.lineCap = "round";
  [214, 228, 242, 256].forEach((y, index) => {
    context.lineWidth = 1.2 + index * 0.55;
    context.beginPath();
    context.moveTo(64, y);
    context.lineTo(648, y + index * 5 - 5);
    context.stroke();
  });
  context.strokeStyle = "rgba(236, 219, 181, 0.82)";
  context.lineWidth = 2;
  [132, 182, 232, 282, 332, 382, 432].forEach((x) => {
    context.beginPath();
    context.moveTo(x, 202);
    context.lineTo(x, 260);
    context.stroke();
  });
}
