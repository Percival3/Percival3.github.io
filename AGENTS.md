# Prototype Instructions

Run site commands from the repository root. Keep the homepage composition in `src/pages/Home.jsx`, the standalone pages in `src/pages/`, and the editorial collections in the root `content/` directory.

Use Percival as the site name, without a subtitle. Label the essay section 杂谈. Keep site navigation in the current tab. On every page, the masthead links Works, Essays, and About directly to `/works`, `/notes`, and `/about`. Cover and the site name return to the homepage cover. Keep homepage scrolling and its four anchors independent of these standalone routes. Preserve normal browser Back, Forward, and modifier-click behavior.

Style the homepage essay directory link as an article row with a visible ellipsis and arrow. Use the same Chinese serif typography and cobalt ink for the About introduction and essay links.

Default to Chinese on first visit and remember the reader's Chinese or English selection across pages. Localize the editorial text, controls, accessible names, and chart captions. Preserve the masthead, poster lettering, light grey paper, cobalt ink, and serif typography. Generate both languages and screen sizes of the anime chart from the same ratings list.

Use three vertical homepage screens in order. Give the cover and works one screen each, then combine essays, About, and the footer on the last screen. Keep only the right-aligned return-to-cover link in the footer. Keep all four anchors, a fixed masthead, and a fine progress line. A deliberate vertical gesture turns one page in about 650 ms. Allow long content to scroll to its edge first, keep gallery swipes horizontal, and preserve natural scrolling on standalone pages.

The homepage uses an original, flat mathematical SVG in cobalt and paper white. Keep the two-line title legible with a narrow trajectory passing in front of it. The star field and central axis recall the starry sky above and the moral law within. The projected grid refines in stages as a metaphor for growing knowledge of phenomena. Keep the two margin symbols independent and leave convergence an open question. Do not use a portrait on the cover.

Start from a single point of action. Draw the axis, sky and progressively finer grid, then extend solid observations from individual paths into a dashed collective forecast. Play the skippable opening once per tab on a cover landing. Allow about 2.6 seconds and stagger the frame, margin symbols, two title lines, labels, navigation, arrow and final caption so the ending feels unhurried. Keep the resting pages still. Use diagonal wipes, subtle glass reflections, staggered type, and cobalt selection with reversed text. Give focus, touch, and pointer interactions equivalent feedback. Respect reduced motion and leave reading content still.

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Set the Latin cover title on two lines, “COGITO” and “ERGO SUM”. Use “WHAT FOLLOWS” across the artwork in both languages.

Set the closure of the union of Vₙ (n = 1 to infinity) in the left cover margin and Φ in the right margin, as independent symbols in both languages.

Use a single clickable ↘ inside the cover. Keep only the left-aligned Fig. 01 caption below the cover, with no extra works link on the right. Open the works section directly with the artwork.

Use “序” / “Prologue” for the Fig. 01 caption independently of the featured artwork. The cover links directly to /works, where the carousel and list of works form the directory.

Give each work one cover image. Build the carousel and directory from the same works list. Each image and its directory title link to that work’s /works/:id page. Swiping changes the displayed work.

Keep editable works in `content/works/<id>/` and essays in `content/notes/<id>/`. Store bilingual metadata in `entry.json`, prose in `zh.md` and `en.md`, and images with their entry. Associate works with essays by ID. Keep the homepage poster independent of work covers. Retain the separate original collage for The Blue Period, its associated essay and both IDs. Keep borrowed artwork and retired homepage illustrations out of published files.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.
