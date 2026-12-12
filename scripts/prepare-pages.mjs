import { copyFileSync, globSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { sections } from "../src/paths.js";

// Pages serves static files. Give each React route an entry point for direct visits.
const output = "dist/client";
const index = join(output, "index.html");
const routes = new Set([...sections, "works/index"]);
for (const collection of ["works", "notes"]) {
  for (const entry of globSync("*/entry.json", { cwd: join("content", collection) })) {
    routes.add(join(collection, dirname(entry)));
  }
}

for (const route of routes) {
  const directory = join(output, route);
  mkdirSync(directory, { recursive: true });
  copyFileSync(index, join(directory, "index.html"));
}
copyFileSync(index, join(output, "404.html"));
console.log(`Prepared ${routes.size} routes and the GitHub Pages 404 page.`);
