import type { CinematicSceneDefinition } from './scenes';

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const ease = (value: number) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r = 18) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function node(ctx: CanvasRenderingContext2D, x: number, y: number, w = 190, h = 92, active = false) {
  ctx.save();
  roundedRect(ctx, x - w / 2, y - h / 2, w, h, 20);
  ctx.fillStyle = active ? '#35468a' : '#172233';
  ctx.fill();
  ctx.strokeStyle = active ? '#c7d2fe' : '#53647e';
  ctx.lineWidth = active ? 4 : 2;
  ctx.stroke();
  ctx.fillStyle = active ? '#e0e7ff' : '#8291aa';
  roundedRect(ctx, x - w / 2 + 24, y - 14, w * 0.48, 8, 4);
  ctx.fill();
  roundedRect(ctx, x - w / 2 + 24, y + 8, w * 0.68, 6, 3);
  ctx.fill();
  ctx.restore();
}

function circle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, active = false) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = active ? '#4f46e5' : '#172233';
  ctx.fill();
  ctx.strokeStyle = active ? '#c7d2fe' : '#64748b';
  ctx.lineWidth = active ? 5 : 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, Math.max(4, r * 0.14), 0, Math.PI * 2);
  ctx.fillStyle = '#e0e7ff';
  ctx.fill();
}

function link(ctx: CanvasRenderingContext2D, points: number[][], active = false, dashed = false) {
  if (points.length < 2) return;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const point of points.slice(1)) ctx.lineTo(point[0], point[1]);
  ctx.strokeStyle = active ? '#a5b4fc' : '#52647f';
  ctx.lineWidth = active ? 5 : 2.5;
  if (dashed) ctx.setLineDash([12, 14]);
  ctx.stroke();
  ctx.restore();
}

function table(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, active = false, rows = 4) {
  ctx.save();
  roundedRect(ctx, x, y, w, h, 16);
  ctx.fillStyle = active ? '#26345b' : '#151f30';
  ctx.fill();
  ctx.strokeStyle = active ? '#a5b4fc' : '#64748b';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.clip();
  for (let row = 1; row < rows; row += 1) {
    const py = y + (h / rows) * row;
    ctx.beginPath();
    ctx.moveTo(x, py);
    ctx.lineTo(x + w, py);
    ctx.strokeStyle = '#52647f';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  for (let col = 1; col < 4; col += 1) {
    const px = x + (w / 4) * col;
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + h);
    ctx.stroke();
  }
  ctx.restore();
}

function packet(ctx: CanvasRenderingContext2D, x: number, y: number, active = true) {
  ctx.save();
  ctx.shadowColor = '#818cf8';
  ctx.shadowBlur = active ? 28 : 0;
  roundedRect(ctx, x - 24, y - 16, 48, 32, 8);
  ctx.fillStyle = active ? '#c7d2fe' : '#64748b';
  ctx.fill();
  ctx.restore();
}

function drawArchitecture(ctx: CanvasRenderingContext2D, progress: number, active: number) {
  const points = [[150, 350], [450, 350], [750, 350], [1050, 350]];
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(600, 350, 170 + i * 105 + progress * 30, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(129,140,248,${0.12 - i * 0.025})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  link(ctx, points, true);
  points.forEach((point, index) => node(ctx, point[0], point[1], 210, 110, index === Math.min(active, 3)));
  const travel = ease(progress * 1.35);
  packet(ctx, 150 + travel * 900, 220 - Math.sin(travel * Math.PI) * 90);
  for (let i = 0; i < 5; i += 1) {
    const reveal = clamp(progress * 5 - i);
    ctx.globalAlpha = reveal;
    packet(ctx, 930 + (i % 2) * 70, 500 + Math.floor(i / 2) * 48, true);
    ctx.globalAlpha = 1;
  }
}

function drawIndexing(ctx: CanvasRenderingContext2D, progress: number, active: number) {
  const root = [600, 105];
  const internal = [[350, 300], [850, 300]];
  const leaves = [[170, 535], [450, 535], [750, 535], [1030, 535]];
  link(ctx, [root, internal[0]], active === 0);
  link(ctx, [root, internal[1]], active > 0);
  internal.forEach((point, index) => {
    leaves.slice(index * 2, index * 2 + 2).forEach((leaf) => link(ctx, [point, leaf], active > 1 && index === 1));
  });
  link(ctx, [[170, 610], [450, 610], [750, 610], [1030, 610]], true, true);
  circle(ctx, root[0], root[1], 52, active === 0);
  internal.forEach((point, index) => circle(ctx, point[0], point[1], 45, active === 1 && index === 1));
  leaves.forEach((point, index) => {
    roundedRect(ctx, point[0] - 65, point[1] - 35, 130, 70, 14);
    ctx.fillStyle = active > 1 && index === 3 ? '#35468a' : '#172233';
    ctx.fill();
    ctx.strokeStyle = active > 1 && index === 3 ? '#c7d2fe' : '#64748b';
    ctx.lineWidth = 3;
    ctx.stroke();
  });
  const path = [root, internal[1], leaves[3]];
  const segment = Math.min(1.999, progress * 2);
  const index = Math.floor(segment);
  const local = ease(segment - index);
  const from = path[index];
  const to = path[index + 1];
  packet(ctx, from[0] + (to[0] - from[0]) * local, from[1] + (to[1] - from[1]) * local);
}

function drawSql(ctx: CanvasRenderingContext2D, progress: number, active: number) {
  const xs = [140, 450, 760, 1060];
  link(ctx, xs.map((x) => [x, 320]), true);
  xs.forEach((x, index) => node(ctx, x, 320, index === 3 ? 170 : 220, 118, index === Math.min(active, 3)));
  for (let i = 0; i < 9; i += 1) {
    const p = (progress * 1.8 + i / 9) % 1;
    const x = 140 + p * 920;
    const y = 490 + Math.sin(i * 2.1) * 52;
    ctx.globalAlpha = 0.25 + p * 0.75;
    packet(ctx, x, y, i % 3 === 0);
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 4; i += 1) {
    roundedRect(ctx, 930 + i * 36, 540 - i * 18, 120, 16, 6);
    ctx.fillStyle = i <= active * 2 ? '#a5b4fc' : '#334155';
    ctx.fill();
  }
}

function drawNormalization(ctx: CanvasRenderingContext2D, progress: number) {
  const split = ease(clamp(progress * 1.45));
  const centers = [[350 - 170 * (1 - split), 350], [600, 350 + 170 * (1 - split)], [850 + 170 * (1 - split), 350]];
  centers.forEach(([x, y], index) => {
    table(ctx, x - 125, y - 150, 250, 300, index === 1 && split > 0.7);
    if (split > 0.25) circle(ctx, x, y + 205, 25, true);
  });
  if (split > 0.45) {
    link(ctx, [[centers[0][0], 555], [centers[1][0], 555]], true, true);
    link(ctx, [[centers[1][0], 555], [centers[2][0], 555]], true, true);
  }
  ctx.globalAlpha = 1 - split;
  table(ctx, 360, 190, 480, 330, true);
  ctx.globalAlpha = 1;
}

function drawTransactions(ctx: CanvasRenderingContext2D, progress: number, active: number) {
  const lanes = [220, 480];
  lanes.forEach((y, lane) => {
    link(ctx, [[110, y], [1090, y]], true);
    for (let i = 0; i < 5; i += 1) {
      const x = 180 + i * 205;
      const reveal = clamp(progress * 5 - i);
      ctx.globalAlpha = 0.2 + reveal * 0.8;
      circle(ctx, x, y, 24, i === 2 && active > 0);
    }
    ctx.globalAlpha = 1;
    const travel = ease(progress);
    packet(ctx, 180 + travel * 700, y - 70, true);
  });
  if (active > 0) {
    roundedRect(ctx, 525, 285, 150, 130, 24);
    ctx.fillStyle = '#4c1d95';
    ctx.fill();
    ctx.strokeStyle = '#c4b5fd';
    ctx.lineWidth = 4;
    ctx.stroke();
    link(ctx, [[525, 350], [450, 350]], true, true);
    link(ctx, [[675, 350], [750, 350]], true, true);
  }
  link(ctx, [[110, 630], [1090, 630]], active > 1);
  circle(ctx, 1040, 630, 30, active > 1);
  circle(ctx, 160, 630, 30, active <= 1);
}

function drawDistributed(ctx: CanvasRenderingContext2D, progress: number, active: number) {
  const center = [600, 350];
  const nodes = [[600, 100], [980, 350], [600, 600], [220, 350]];
  ctx.beginPath();
  ctx.arc(600, 350, 245, 0, Math.PI * 2);
  ctx.strokeStyle = '#52647f';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 14]);
  ctx.stroke();
  ctx.setLineDash([]);
  nodes.forEach((point, index) => {
    link(ctx, [center, point], active > 0, index % 2 === 0);
    if (active > 1) link(ctx, [point, nodes[(index + 1) % nodes.length]], true, true);
    circle(ctx, point[0], point[1], 58, index === Math.min(active + 1, 4));
    table(ctx, point[0] - 42, point[1] - 28, 84, 56, false, 3);
  });
  circle(ctx, center[0], center[1], 72, active === 0);
  const angle = progress * Math.PI * 2;
  const radius = 245 * (0.35 + 0.65 * Math.sin(progress * Math.PI));
  packet(ctx, 600 + Math.cos(angle) * radius, 350 + Math.sin(angle) * radius);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + progress;
    packet(ctx, 600 + Math.cos(a) * 150, 350 + Math.sin(a) * 150, i % 2 === 0);
  }
}

/** Draw an original, resolution-independent teaching scene. No media decoding or WebGL. */
export function renderScene(
  ctx: CanvasRenderingContext2D,
  scene: CinematicSceneDefinition,
  progress: number,
  activeStep: number,
  width: number,
  height: number,
) {
  ctx.clearRect(0, 0, width, height);
  const background = ctx.createLinearGradient(0, 0, width, height);
  background.addColorStop(0, '#0b1020');
  background.addColorStop(0.55, '#111a2d');
  background.addColorStop(1, '#171a35');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.scale(width / 1200, height / 700);
  ctx.strokeStyle = 'rgba(148,163,184,0.07)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1200; x += 60) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 700); ctx.stroke();
  }
  for (let y = 0; y <= 700; y += 60) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1200, y); ctx.stroke();
  }
  for (let i = 0; i < 32; i += 1) {
    const x = (i * 193) % 1200;
    const y = (i * 83) % 700;
    const drift = Math.sin(progress * Math.PI + i) * 14;
    ctx.beginPath();
    ctx.arc(x + drift, y, 1.5 + (i % 3), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(199,210,254,0.22)';
    ctx.fill();
  }

  const p = clamp(progress);
  if (scene.kind === 'architecture') drawArchitecture(ctx, p, activeStep);
  if (scene.kind === 'indexing') drawIndexing(ctx, p, activeStep);
  if (scene.kind === 'sql') drawSql(ctx, p, activeStep);
  if (scene.kind === 'normalization') drawNormalization(ctx, p);
  if (scene.kind === 'transactions') drawTransactions(ctx, p, activeStep);
  if (scene.kind === 'distributed') drawDistributed(ctx, p, activeStep);
  ctx.restore();

  const vignette = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, Math.max(width, height) * 0.7);
  vignette.addColorStop(0, 'rgba(5,8,18,0)');
  vignette.addColorStop(1, 'rgba(5,8,18,0.55)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}
