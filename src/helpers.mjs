/** Small calculations for the templates: icons, initials and the shapes of the charts. */
import { readFileSync } from "node:fs";
import nunjucks from "nunjucks";

/** An icon from lucide.dev, written into the page. The name is the one on that site. */
export function icon(name, size = 20) {
  const svg = readFileSync(`node_modules/lucide-static/icons/${name}.svg`, "utf8");
  const shapes = svg.match(/<svg[^>]*>([\s\S]*)<\/svg>/)[1].trim();
  return new nunjucks.runtime.SafeString(
    `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${shapes}</svg>`,
  );
}

const avatarColors = ["#0a6570", "#9a5b13", "#a8412d", "#456a80", "#5d5a8a", "#2d6b45"];
export const avatarColor = (name) => avatarColors[(name.length * 5 + name.charCodeAt(0)) % avatarColors.length];
export const initials = (name) =>
  name
    .split(" ")
    .filter((word) => /\p{L}/u.test(word))
    .map((word) => word[0])
    .slice(0, 2)
    .join("");

/** The Bootstrap color of a status. */
export const statusTones = {
  New: "primary",
  Packing: "warning",
  Shipped: "success",
  Late: "danger",
  "In stock": "success",
  Low: "warning",
  Out: "danger",
  Paid: "success",
  Open: "primary",
  Overdue: "danger",
};

export const percent = (now, before) => Math.round((now / before - 1) * 100);
export const thousands = (n) => n.toLocaleString("en-US");
export const largest = (list) => Math.max(...list);
export const divide = (a, b) => a.map((value, i) => value / b[i]);
export const by = (list, key, value) => list.find((item) => item[key] === value);
export const mostFirst = (list, key) => [...list].sort((a, b) => b[key] - a[key]);

/** The spokes of the big wheel on the account pages. */
export const spokes = Array.from({ length: 28 }, (_, i) => {
  const rim = (i / 28) * Math.PI * 2;
  const hub = rim + (i % 2 ? 1.1 : -1.1);
  const x = (angle, r) => (200 + Math.cos(angle) * r).toFixed(2);
  const y = (angle, r) => (200 + Math.sin(angle) * r).toFixed(2);
  return { x1: x(hub, 22), y1: y(hub, 22), x2: x(rim, 178), y2: y(rim, 178) };
});

function niceTop(max) {
  const steps = [1, 2, 5].flatMap((n) => [1, 10, 100, 1000, 10000, 100000].map((m) => n * m)).sort((a, b) => a - b);
  const size = steps.find((step) => max / step <= 4) ?? max;
  return { top: Math.ceil(max / size) * size, size };
}

function curve(points) {
  return points
    .map(([x, y], i) => {
      if (i === 0) return `M${x},${y}`;
      const [px, py] = points[i - 1];
      const bend = (x - px) / 2.4;
      return `C${px + bend},${py} ${x - bend},${y} ${x},${y}`;
    })
    .join("");
}

const round = (n) => +n.toFixed(2);

/** Everything the area chart needs: lines, labels and the two paths, in percent. */
export function areaChart(ticks, now, before) {
  const { top, size } = niceTop(Math.max(...now, ...before));
  const x = (i) => round((i / (ticks.length - 1)) * 100);
  const y = (value) => round(100 - (value / top) * 100);
  const path = (list) => curve(list.map((value, i) => [x(i), y(value)])).replace(/\d+\.\d{3,}/g, (n) => round(+n));
  const every = Math.ceil(ticks.length / 7);
  return {
    lines: Array.from({ length: Math.round(top / size) + 1 }, (_, i) => ({
      at: round(((i * size) / top) * 100),
      label: i * size >= 1000 ? `$${(i * size) / 1000}k` : `$${i * size}`,
    })),
    labels: ticks.map((text, i) => ({ text, at: x(i) })).filter((_, i) => i % every === 0),
    points: now.map((value, i) => ({ x: x(i), y: y(value) })),
    now: path(now),
    before: path(before),
  };
}

export function sparkline(values) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  return values
    .map((value, i) => {
      const x = 2 + (i / (values.length - 1)) * 84;
      const y = 32 - ((value - min) / (max - min || 1)) * 28;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

/** The parts of a ring, each with the length and the start of its line. */
export function donut(parts) {
  const whole = parts.reduce((total, part) => total + part.value, 0);
  const length = 2 * Math.PI * 56;
  let start = 0;
  return parts.map((part) => {
    const share = part.value / whole;
    const arc = {
      ...part,
      dash: `${(share * length - 2.5).toFixed(2)} ${length.toFixed(2)}`,
      offset: (-start * length).toFixed(2),
    };
    start += share;
    return arc;
  });
}

/** The cells of the delivery calendar. March 2026 starts on a Sunday, so six empty days come first. */
export const calendar = Array.from({ length: 42 }, (_, i) => (i - 5 >= 1 && i - 5 <= 31 ? i - 5 : null));
export const today = 12;
export const orderTotals = (invoices) => invoices.map((invoice) => invoice.order.total);
export const nextVans = (deliveries) => deliveries.filter((van) => van.day >= today).slice(0, 5);
