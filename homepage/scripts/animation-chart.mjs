import { readFileSync } from "node:fs";

const src = new URL("../src/", import.meta.url);
const layouts = [
  { assetName: "art/animation-ratings.svg", columns: 6, scoreWidth: 49 },
  { assetName: "art/animation-ratings-mobile.svg", columns: 3, scoreWidth: 36 }
];
const xml = text => String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

function drawChart({ columns, scoreWidth }) {
  const items = JSON.parse(readFileSync(new URL("animation-ratings.json", src), "utf8"));
  const groups = new Map();
  for (const item of items) {
    if (item.score !== null && item.score !== "9+" && !Number.isFinite(item.score)) {
      throw new Error(`Invalid score for ${item.title}`);
    }
    if (!groups.has(item.score)) groups.set(item.score, []);
    groups.get(item.score).push(item);
  }

  const posterWidth = 116;
  const posterHeight = 152;
  const gap = 8;
  const inset = 9;
  const width = scoreWidth + inset * 2 + columns * posterWidth + (columns - 1) * gap;
  let y = 1;
  const parts = [];
  const position = score => score === "9+" ? 9 : score ?? -Infinity;
  const scores = [...groups.keys()].sort((a, b) => position(b) - position(a));
  for (const score of scores) {
    const group = groups.get(score);
    const rows = Math.ceil(group.length / columns);
    const rowHeights = Array.from({ length: rows }, (_, row) => {
      const rowItems = group.slice(row * columns, (row + 1) * columns);
      return posterHeight + 19 + (rowItems.some(item => item.edition) ? 15 : 0);
    });
    const height = rowHeights.reduce((sum, h) => sum + h, 0) + (rows - 1) * gap + 2 * inset;
    parts.push(`<path d="M0 ${y}H${width} M${scoreWidth} ${y}v${height}" stroke="#b4bed4"/>`);
    parts.push(`<text x="${scoreWidth / 2}" y="${y + inset + 18}" text-anchor="middle" font-family="Georgia,serif" font-size="21" fill="#0829b5">${score ?? "—"}</text>`);
    let top = y + inset;
    group.forEach((item, index) => {
      const cover = new URL("covers/" + encodeURIComponent(item.cover), src);
      const bytes = readFileSync(cover);
      const type = { jpg: "jpeg", jpeg: "jpeg", webp: "webp", png: "png" }[item.cover.split(".").pop().toLowerCase()];
      if (!type) throw new Error(`Unsupported cover format: ${item.cover}`);
      const column = index % columns;
      if (column === 0 && index > 0) top += rowHeights[index / columns - 1] + gap;
      const x = scoreWidth + inset + column * (posterWidth + gap);
      parts.push(`<image x="${x}" y="${top}" width="${posterWidth}" height="${posterHeight}" preserveAspectRatio="xMidYMax meet" xlink:href="data:image/${type};base64,${bytes.toString("base64")}"><title>${xml(item.title)}</title></image>`);
      const center = x + posterWidth / 2;
      const baseline = top + posterHeight + 15;
      const titleWidth = Array.from(item.title).reduce((w, char) => w + (char.charCodeAt(0) < 128 ? 7 : 13), 0);
      const fit = titleWidth > posterWidth ? ` textLength="${posterWidth}" lengthAdjust="spacingAndGlyphs"` : "";
      parts.push(`<text x="${center}" y="${baseline}" text-anchor="middle" font-size="13"${fit}>${xml(item.title)}</text>`);
      if (item.edition) {
        parts.push(`<text x="${center}" y="${baseline + 15}" text-anchor="middle" font-size="11">${xml(item.edition)}</text>`);
      }
    });
    y += height;
  }
  parts.push(`<path d="M0 ${y}H${width}" stroke="#b4bed4"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${y + 1}" viewBox="0 0 ${width} ${y + 1}"><title>动画推荐评分图</title><rect width="100%" height="100%" fill="#ececec"/><g font-family="Songti SC,SimSun,serif" fill="#0829b5">${parts.join("")}</g></svg>`;
}

export function animationChart() {
  return {
    name: "animation-ratings-chart",
    configureServer(server) {
      for (const layout of layouts) server.middlewares.use("/" + layout.assetName, (_request, response, next) => {
        try {
          response.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
          response.setHeader("Cache-Control", "no-store");
          response.end(drawChart(layout));
        } catch (error) {
          next(error);
        }
      });
    },
    generateBundle() {
      for (const layout of layouts) {
        this.emitFile({ type: "asset", fileName: layout.assetName, source: drawChart(layout) });
      }
    }
  };
}
