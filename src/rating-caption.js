export function ratingCaption(item, language) {
  if (language === "en") return { title: item.titleEn || item.title, edition: item.editionEn ?? item.edition };
  return { title: item.title, edition: item.edition };
}

export function chartFile(language, mobile = false) {
  return "animation-ratings" + (language === "en" ? "-en" : "") + (mobile ? "-mobile" : "") + ".svg";
}
