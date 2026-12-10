# Prototype Instructions

Run site commands from the repository root. Keep the homepage composition in `src/pages/Home.jsx`, the standalone pages in `src/pages/`, and the editorial collections in the root `content/` directory.

Use Percival as the site name, without a subtitle. Label the essay section 杂谈. The homepage’s right-hand section links and essay titles open standalone pages in new tabs.

Style the homepage essay directory link as an article row with a visible ellipsis and arrow. Use the same Chinese serif typography and cobalt ink for the About introduction and essay links.

Default to Chinese on first visit and remember the reader's Chinese or English selection across pages. Localize the editorial text, controls, accessible names, and chart captions. Preserve the masthead, poster lettering and original cover artwork. Generate both languages and screen sizes of the anime chart from the same ratings list.

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Set the Latin cover title on two lines, “COGITO” and “ERGO SUM”. Use “WHAT FOLLOWS” across the artwork in both languages.

Set the closure of the union of Vₙ (n = 1 to infinity) in the left cover margin and Φ in the right margin, as independent symbols in both languages.

Use a single clickable ↘ inside the cover and keep the written navigation below it. Open the works section directly with the artwork.

Use “序” / “Prologue” for the Fig. 01 caption independently of the featured artwork. The cover links directly to /works, where the carousel and list of works form the directory.

Give each work one cover image. Build the carousel and directory from the same works list. Each image and its directory title link to that work’s /works/:id page. Swiping changes the displayed work.

Keep editable works in `content/works/<id>/` and essays in `content/notes/<id>/`. Store bilingual metadata in `entry.json`, prose in `zh.md` and `en.md`, and images with their entry. Associate works with essays by ID. Keep the homepage poster independent of work covers.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.
