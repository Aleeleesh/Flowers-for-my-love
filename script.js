
const canvas = document.getElementById("bouquetCanvas");
const ctx = canvas.getContext("2d");

const W = 420;
const H = 620;

canvas.width = W * 2;
canvas.height = H * 2;
ctx.scale(2, 2);

let time = 0;
let bloom = 0;

const flowers = [
  { x: 85, y: 245, size: 42, type: "lily", delay: 0.1 },
  { x: 145, y: 170, size: 48, type: "rose", delay: 0.3 },
  { x: 215, y: 125, size: 50, type: "lily", delay: 0.5 },
  { x: 285, y: 175, size: 48, type: "rose", delay: 0.7 },
  { x: 345, y: 255, size: 42, type: "lily", delay: 0.9 },
  { x: 125, y: 310, size: 43, type: "rose", delay: 1.1 },
  { x: 205, y: 285, size: 50, type: "lily", delay: 1.3 },
  { x: 285, y: 315, size: 43, type: "rose", delay: 1.5 },
  { x: 350, y: 330, size: 35, type: "rose", delay: 1.7 },
  { x: 65, y: 325, size: 34, type: "rose", delay: 1.9 }
];

function drawPetal(size, color1, color2) {
  const gradient = ctx.createLinearGradient(
    -size / 2, -size,
    size / 2, size / 2
  );

  gradient.addColorStop(0, color1);
  gradient.addColorStop(1, color2);

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(
    -size * 0.85, -size * 0.6,
    -size * 0.65, -size * 1.3,
    0, -size * 1.2
  );
  ctx.bezierCurveTo(
    size * 0.65, -size * 1.3,
    size * 0.85, -size * 0.6,
    0, 0
  );
  ctx.fill();
}

function drawRose(x, y, size, sway, growth) {
  ctx.save();
  ctx.translate(x + sway, y);
  ctx.scale(growth, growth);

  for (let i = 0; i < 12; i++) {
    ctx.save();
    ctx.rotate(i * Math.PI / 6);
    drawPetal(size * 0.75, "#ffe0eb", "#d45c91");
    ctx.restore();
  }

  for (let i = 0; i < 9; i++) {
    ctx.save();
    ctx.rotate(i * Math.PI / 4.5 + 0.2);
    drawPetal(size * 0.47, "#ffc0d8", "#e47ca4");
    ctx.restore();
  }

  ctx.fillStyle = "#c84d7c";
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.23, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#ffcfdf";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.12, 0, Math.PI * 1.6);
  ctx.stroke();

  ctx.restore();
}

function drawLily(x, y, size, sway, growth) {
  ctx.save();
  ctx.translate(x + sway, y);
  ctx.scale(growth, growth);

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate(i * Math.PI / 3);

    drawPetal(size, "#fff0f6", "#df75a0");

    ctx.strokeStyle = "#e77ba3";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(0, -size * 0.9);
    ctx.stroke();

    ctx.restore();
  }

  ctx.fillStyle = "#f3c46d";
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.12, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;
    ctx.fillStyle = "#f9d78e";
    ctx.beginPath();
    ctx.arc(
      Math.cos(a) * size * 0.2,
      Math.sin(a) * size * 0.2,
      3,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  ctx.restore();
}

function drawStem(flower, sway) {
  ctx.save();
  ctx.strokeStyle = "#456c4b";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(flower.x, flower.y + 12);
  ctx.quadraticCurveTo(
    flower.x + sway,
    390,
    210 + sway * 0.4,
    480
  );
  ctx.stroke();

  // Leaves
  for (let i = 0; i < 2; i++) {
    const side = i === 0 ? -1 : 1;
    const ly = flower.y + 100 + i * 45;

    ctx.save();
    ctx.translate(flower.x + side * 10 + sway, ly);
    ctx.rotate(side * 0.6);

    ctx.fillStyle = i === 0 ? "#527a51" : "#355a3c";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(side * 30, -28, side * 55, -5);
    ctx.quadraticCurveTo(side * 28, 20, 0, 0);
    ctx.fill();

    ctx.restore();
  }

  ctx.restore();
}

function drawWrapper() {
  const paper = ctx.createLinearGradient(60, 350, 350, 580);
  paper.addColorStop(0, "#f1b7cd");
  paper.addColorStop(0.5, "#b95e83");
  paper.addColorStop(1, "#e9a9c2");

  ctx.fillStyle = paper;
  ctx.beginPath();
  ctx.moveTo(48, 340);
  ctx.lineTo(372, 340);
  ctx.lineTo(270, 575);
  ctx.lineTo(150, 575);
  ctx.closePath();
  ctx.fill();

  // Wrapper folds
  ctx.strokeStyle = "#ffd9e7";
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(48, 340);
  ctx.lineTo(150, 575);
  ctx.moveTo(372, 340);
  ctx.lineTo(270, 575);
  ctx.moveTo(210, 360);
  ctx.lineTo(210, 575);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Bottom fold
  ctx.fillStyle = "#c7799b";
  ctx.beginPath();
  ctx.moveTo(150, 575);
  ctx.lineTo(270, 575);
  ctx.lineTo(295, 595);
  ctx.lineTo(125, 595);
  ctx.closePath();
  ctx.fill();

  // Ribbon
  ctx.fillStyle = "#ffe8f0";
  ctx.beginPath();
  ctx.moveTo(155, 470);
  ctx.lineTo(265, 470);
  ctx.lineTo(260, 488);
  ctx.lineTo(160, 488);
  ctx.closePath();
  ctx.fill();

  // Bow
  ctx.strokeStyle = "#fff0f5";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(210, 480);
  ctx.bezierCurveTo(155, 440, 155, 510, 207, 486);
  ctx.bezierCurveTo(270, 440, 270, 510, 214, 486);
  ctx.stroke();

  // Ribbon tails
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(208, 485);
  ctx.lineTo(180, 535);
  ctx.moveTo(215, 485);
  ctx.lineTo(240, 530);
  ctx.stroke();
}

function drawButterfly(x, y, angle, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  const flap = Math.sin(time * 12) * 0.55;

  // Body
  ctx.fillStyle = "#513047";
  ctx.beginPath();
  ctx.ellipse(0, 0, 3, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Antennae
  ctx.strokeStyle = "#eab5d0";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-1, -10);
  ctx.quadraticCurveTo(-8, -22, -10, -19);
  ctx.moveTo(1, -10);
  ctx.quadraticCurveTo(8, -22, 10, -19);
  ctx.stroke();

  // Wings
  for (let side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.rotate(flap);

    const wing = ctx.createLinearGradient(0, -5, 22, 10);
    wing.addColorStop(0, "#fff0f7");
    wing.addColorStop(0.5, "#ff9dc7");
    wing.addColorStop(1, "#d85e9c");

    ctx.fillStyle = wing;
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.bezierCurveTo(5, -25, 28, -29, 24, -8);
    ctx.bezierCurveTo(22, 5, 10, 10, 0, 3);
    ctx.fill();

    ctx.strokeStyle = "#ffe5f1";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
  }

  ctx.restore();
}

function drawSparkles() {
  for (let i = 0; i < 28; i++) {
    const x = 25 + (i * 83) % 370;
    const y = 70 + (i * 59) % 370;
    const opacity = (Math.sin(time * 2.5 + i) + 1) / 2;

    ctx.globalAlpha = opacity * 0.8;
    ctx.fillStyle = "#ffd6e7";

    ctx.beginPath();
    ctx.arc(x, y, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
}

function animate() {
  ctx.clearRect(0, 0, W, H);

  time += 0.016;
  bloom = Math.min(1, bloom + 0.006);

  // Draw stems behind the wrapper
  flowers.forEach((flower, i) => {
    const sway = Math.sin(time + i * 0.7) * 5;
    drawStem(flower, sway);
  });

  drawWrapper();

  // Blooming flowers
  flowers.forEach((flower, i) => {
    const sway = Math.sin(time * 1.2 + i) * 3;
    const growth = Math.max(
      0,
      Math.min(1, (bloom - flower.delay * 0.1) * 1.5)
    );

    if (flower.type === "rose") {
      drawRose(flower.x, flower.y, flower.size, sway, growth);
    } else {
      drawLily(flower.x, flower.y, flower.size, sway, growth);
    }
  });

  // Butterfly follows a looping flight path
  const butterflyX = 210 + Math.sin(time * 0.8) * 155;
  const butterflyY = 235 + Math.sin(time * 1.5) * 105;
  const butterflyAngle = Math.cos(time * 0.8) * 0.35;

  drawButterfly(
    butterflyX,
    butterflyY,
    butterflyAngle,
    0.9
  );

  drawSparkles();

  requestAnimationFrame(animate);
}

animate();
