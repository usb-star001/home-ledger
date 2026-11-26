// Home Ledger — charts drawn on canvas, no library, no network. Each chart
// sizes itself to its element and scales for retina screens, and each one
// carries its own labels so the picture is readable without a legend hunt.

import { money0 } from './store.js';

function setup(canvas, heightCss) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  const height = heightCss;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

function text(ctx, s, x, y, opts = {}) {
  ctx.fillStyle = opts.color || '#3a352c';
  ctx.font = `${opts.weight || 400} ${opts.size || 12}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textAlign = opts.align || 'left';
  ctx.textBaseline = opts.baseline || 'alphabetic';
  ctx.fillText(s, x, y);
}

// Donut: share of spending by category, with the total in the middle.
export function drawDonut(canvas, slices) {
  const { ctx, width, height } = setup(canvas, 260);
  const total = slices.reduce((s, x) => s + x.value, 0);
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 14;
  const inner = outer * 0.62;
  let angle = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  text(ctx, 'Spent', cx, cy - 8, { size: 12, color: '#8a8272', align: 'center' });
  text(ctx, money0(total), cx, cy + 14, { size: 20, weight: 700, align: 'center' });
  // Labels around the ring, one per slice that is big enough to name.
  angle = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    const mid = angle + sweep / 2;
    const lx = cx + Math.cos(mid) * (outer + 22);
    const ly = cy + Math.sin(mid) * (outer + 22);
    if (sweep > 0.35) {
      text(ctx, `${s.label} ${Math.round((s.value / total) * 100)}%`, lx, ly, {
        size: 11,
        align: Math.cos(mid) > 0.3 ? 'left' : Math.cos(mid) < -0.3 ? 'right' : 'center',
      });
    }
    angle += sweep;
  }
}

// Horizontal bars: budget vs actual per category, with the limit as a tick.
export function drawBudgetBars(canvas, rows) {
  const rowH = 34;
  const { ctx, width, height } = setup(canvas, rows.length * rowH + 30);
  const max = Math.max(...rows.map((r) => Math.max(r.limit, r.spent)), 1);
  const labelW = 118;
  const barX = labelW;
  // Leave room for the "spent / limit" text after the bar so the longest
  // value ("$1,450 / $1,450") is never clipped at the canvas edge.
  const barW = width - labelW - 112;
  rows.forEach((r, i) => {
    const y = 14 + i * rowH;
    text(ctx, r.name, 0, y + 13, { size: 12 });
    const spentW = Math.max(2, (r.spent / max) * barW);
    const limitX = barX + (r.limit / max) * barW;
    ctx.fillStyle = '#efe7d6';
    ctx.fillRect(barX, y, barW, 16);
    ctx.fillStyle = r.over ? '#b3402a' : r.pct > 90 ? '#b98a1d' : '#2f5d3a';
    ctx.fillRect(barX, y, spentW, 16);
    ctx.strokeStyle = '#23201b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(limitX, y - 3);
    ctx.lineTo(limitX, y + 19);
    ctx.stroke();
    text(ctx, money0(r.spent) + ' / ' + money0(r.limit), barX + barW + 8, y + 13, {
      size: 11,
      color: r.over ? '#b3402a' : '#3a352c',
      weight: r.over ? 700 : 400,
    });
  });
  text(ctx, 'Bar = spent · tick = monthly limit · red = over budget', 0, height - 6, { size: 11, color: '#8a8272' });
}

// Line + area: spending over the last six months, with values on the points.
export function drawTrend(canvas, points) {
  const { ctx, width, height } = setup(canvas, 240);
  const padL = 46;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const values = points.map((p) => p.spent);
  const min = Math.min(...values) * 0.92;
  const max = Math.max(...values) * 1.02;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const x = (i) => padL + (i / (points.length - 1)) * plotW;
  const y = (v) => padT + (1 - (v - min) / (max - min)) * plotH;
  ctx.strokeStyle = '#e3d9c2';
  ctx.lineWidth = 1;
  for (let g = 0; g <= 3; g++) {
    const gy = padT + (g / 3) * plotH;
    ctx.beginPath();
    ctx.moveTo(padL, gy);
    ctx.lineTo(width - padR, gy);
    ctx.stroke();
    text(ctx, money0(min + ((3 - g) / 3) * (max - min)), 4, gy + 4, { size: 10, color: '#8a8272' });
  }
  ctx.beginPath();
  points.forEach((p, i) => (i === 0 ? ctx.moveTo(x(i), y(p.spent)) : ctx.lineTo(x(i), y(p.spent))));
  ctx.lineTo(x(points.length - 1), padT + plotH);
  ctx.lineTo(x(0), padT + plotH);
  ctx.closePath();
  ctx.fillStyle = 'rgba(47, 93, 58, 0.12)';
  ctx.fill();
  ctx.beginPath();
  points.forEach((p, i) => (i === 0 ? ctx.moveTo(x(i), y(p.spent)) : ctx.lineTo(x(i), y(p.spent))));
  ctx.strokeStyle = '#2f5d3a';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  points.forEach((p, i) => {
    ctx.beginPath();
    ctx.arc(x(i), y(p.spent), 4, 0, Math.PI * 2);
    ctx.fillStyle = '#fffdf8';
    ctx.fill();
    ctx.strokeStyle = '#2f5d3a';
    ctx.lineWidth = 2;
    ctx.stroke();
    // End points label inward so their values never collide with the
    // axis labels at the chart's left edge.
    const align = i === 0 ? 'left' : i === points.length - 1 ? 'right' : 'center';
    const lx = i === 0 ? x(i) + 2 : i === points.length - 1 ? x(i) - 2 : x(i);
    text(ctx, money0(p.spent), lx, y(p.spent) - 12, { size: 11, weight: 600, align });
    text(ctx, p.label, x(i), height - 8, { size: 11, color: '#8a8272', align: 'center' });
  });
}
