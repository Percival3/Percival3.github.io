import { readFileSync } from "node:fs";

import { chartFile, ratingCaption } from "../src/rating-caption.js";

const animationFolder = new URL("../content/notes/animation/", import.meta.url);
const layouts = ["zh", "en"].flatMap(language => [false, true].map(mobile => ({
  language, assetName: "art/" + chartFile(language, mobile),
  columns: mobile ? 3 : 6, scoreWidth: mobile ? 36 : 49
})));
const xml = text => String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

// Wrap at word boundaries. A conservative width keeps serif fallback fonts within each poster.
function wrapEnglish(text, size) {
  const lines = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? line + " " + word : word;
    if (line && next.length * size * 0.54 > 116) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function drawChart({ columns, scoreWidth, language }) {
  const items = JSON.parse(readFileSync(new URL("ratings.json", animationFolder), "utf8"));
  const groups = new Map();
  for (const item of items) {
    if (item.score !== null && item.score !== "9+" && !Number.isFinite(item.score)) {
      throw new Error(`Invalid score for ${item.title}`);
    }
    if (!groups.has(item.score)) groups.set(item.score, []);
    const { title, edition } = ratingCaption(item, language);
    const lines = (language === "en" ? wrapEnglish(title, 13) : [title])
      .map(text => ({ text, size: 13 }));
    if (edition) {
      const detail = language === "en" ? wrapEnglish(edition, 11) : [edition];
      lines.push(...detail.map(text => ({ text, size: 11 })));
    }
    groups.get(item.score).push({ ...item, title, lines });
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
      return posterHeight + 19 + 15 * (Math.max(...rowItems.map(item => item.lines.length)) - 1);
    });
    const height = rowHeights.reduce((sum, h) => sum + h, 0) + (rows - 1) * gap + 2 * inset;
    parts.push(`<path d="M0 ${y}H${width} M${scoreWidth} ${y}v${height}" stroke="#b4bed4"/>`);
    parts.push(`<text x="${scoreWidth / 2}" y="${y + inset + 18}" text-anchor="middle" font-family="Georgia,serif" font-size="21" fill="#0829b5">${score ?? "—"}</text>`);
    let top = y + inset;
    group.forEach((item, index) => {
      const cover = new URL("covers/" + encodeURIComponent(item.cover), animationFolder);
      const bytes = readFileSync(cover);
      const type = { jpg: "jpeg", jpeg: "jpeg", webp: "webp", png: "png" }[item.cover.split(".").pop().toLowerCase()];
      if (!type) throw new Error(`Unsupported cover format: ${item.cover}`);
      const column = index % columns;
      if (column === 0 && index > 0) top += rowHeights[index / columns - 1] + gap;
      const x = scoreWidth + inset + column * (posterWidth + gap);
      parts.push(`<image x="${x}" y="${top}" width="${posterWidth}" height="${posterHeight}" preserveAspectRatio="xMidYMax meet" xlink:href="data:image/${type};base64,${bytes.toString("base64")}"><title>${xml(item.title)}</title></image>`);
      const center = x + posterWidth / 2;
      const baseline = top + posterHeight + 15;
      item.lines.forEach(({ text, size }, lineIndex) => {
        const estimated = Array.from(text).reduce((sum, c) => sum + (c.charCodeAt(0) < 128 ? size * 0.54 : size), 0);
        const fit = estimated > posterWidth ? ` textLength="${posterWidth}" lengthAdjust="spacingAndGlyphs"` : "";
        parts.push(`<text x="${center}" y="${baseline + lineIndex * 15}" text-anchor="middle" font-size="${size}"${fit}>${xml(text)}</text>`);
      });
    });
    y += height;
  }
  parts.push(`<path d="M0 ${y}H${width}" stroke="#b4bed4"/>`);
  return `<svg xml:lang="${language === "en" ? "en" : "zh-CN"}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${y + 1}" viewBox="0 0 ${width} ${y + 1}"><title>${language === "en" ? "Anime ratings chart" : "动画推荐评分图"}</title><rect width="100%" height="100%" fill="#ececec"/><g font-family="${language === "en" ? "Georgia,serif" : "Songti SC,SimSun,serif"}" fill="#0829b5">${parts.join("")}</g></svg>`;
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
