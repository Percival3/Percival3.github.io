export const sections = ["cover", "works", "notes", "about"];
export const art = (filename) => import.meta.env.BASE_URL + "art/" + filename;
export const workPath = (entry) => "/works/" + encodeURIComponent(entry.id);
export const notePath = (entry) => "/notes/" + encodeURIComponent(entry.id);
