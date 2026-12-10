import site from "../content/site.json";

const works = import.meta.glob("../content/works/*/entry.json", { eager: true, import: "default" });
const notes = import.meta.glob("../content/notes/*/entry.json", { eager: true, import: "default" });
const bodies = import.meta.glob("../content/{works,notes}/*/{zh,en}.md", { eager: true, import: "default" });
const images = import.meta.glob("../content/works/*/*.{jpg,jpeg,png,webp,avif,gif,svg}", {
  eager: true, import: "default", query: "?url"
});

function readEntries(files, language) {
  return Object.entries(files).map(([path, meta]) => {
    const folder = path.slice(0, path.lastIndexOf("/"));
    const id = folder.split("/").at(-1);
    return {
      ...meta,
      ...meta.zh,
      ...meta[language],
      id,
      body: bodies[folder + "/" + language + ".md"] ?? bodies[folder + "/zh.md"],
      alternateTitle: language === "en" ? meta.zh.title : meta.en?.title,
      image: meta.image ? images[folder + "/" + meta.image] : undefined
    };
  }).sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
}

function siteContent(language) {
  const essays = readEntries(notes, language);
  const entries = readEntries(works, language);
  for (const work of entries) {
    if (!work.image) throw new Error("Missing cover for work: " + work.id);
    work.relatedNotes = (work.notes ?? []).map(id => {
      const note = essays.find(item => item.id === id);
      if (!note) throw new Error("Unknown note " + id + " on work " + work.id);
      return note;
    });
  }
  return {
    name: site.name, title: site.title, collection: site.collection,
    ...site[language], entries, essays
  };
}

export const content = { zh: siteContent("zh"), en: siteContent("en") };
