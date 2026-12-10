const journal = {
  name: "Percival",
  title: ["COGITO", "ERGO SUM"],
  intro: ["头顶的星空。", "心中的律令。"],
  labels: ["蓝色时期", "杂谈"],
  collection: "WHAT FOLLOWS",
  about: "我是 Percival，这个网站的作者。我在这里整理作品，也写些关于图像和日常生活的杂谈。",
  entries: [
    {
      id: "blue", title: "蓝色时期", english: "The Blue Period", kind: "拼贴", medium: "Collage", image: "cover-collage.webp", altKey: "collageAlt",
      note: "画框里的风", body: [
        "先看到的是翅膀，过了一会儿才注意到画框。它向右倾斜，好像石像的重量也跟着偏了过去。",
        "钴蓝留在翅膀和画框之间，很小的一块，却足以让灰色的石膏亮起来。旁边几只鸟向纸边飞去，我喜欢视线被它们带走的那一刻。"
      ]
    },
    {
      id: "gaze", title: "回望", english: "A Backward Glance", kind: "插画", medium: "Illustration", image: "manga.webp", altKey: "mangaAlt",
      note: "黑白之间的停顿", body: [
        "把画面裁得再近一点，故事就只剩下一次回头。头发在左边铺开，右边的眼睛接住了光。",
        "放大以后，脸上的灰色散成一粒一粒的网点。目光落在那些细小的间隙里，反倒舍不得翻页。"
      ]
    },
    {
      id: "portrait", title: "正面肖像", english: "Frontal Portrait", kind: "插画", medium: "Illustration", image: "portrait-front.png", altKey: "portraitAlt"
    }
  ]
};


const englishEntries = {
  blue: {
    note: "Wind in the Frame",
    body: [
      "I noticed the wings first. It took me a moment to see the frame. It tilts to the right, as though the weight of the statue had shifted with it.",
      "There’s a patch of cobalt between the wings and the frame. It’s small, but it makes the grey plaster catch the light. A few birds fly toward the edge of the page. I like the moment my eye follows them."
    ]
  },
  gaze: {
    note: "A Pause Between Black and White",
    body: [
      "Crop the picture a little closer and the whole story comes down to a single backward glance. Her hair fans out to the left. On the right, her eye catches the light.",
      "Up close, the grey on her face breaks into halftone dots. My eye settles in the tiny spaces between them, and I find myself lingering on the page."
    ]
  }
};

const messages = {
  zh: {
    prologue: "序", workIndex: "作品目录",
    sections: { cover: "封面", works: "作品", notes: "杂谈", about: "关于" },
    nav: "主导航", language: "语言", portfolio: "进入作品集", turn: "翻至作品页",
    knowledgeSymbol: "认识空间 Vₙ 从 n 等于一到无穷的并集的闭包", phenomenaSymbol: "大写 Phi，现象空间",
    directory: "杂谈目录",
    browse: "查看杂谈目录", skip: "跳至作品", back: "回到封面", missing: "页面未找到",
    collageAlt: "穿出倾斜画框的胜利女神雕像，四周环绕黑色圆盘与飞鸟",
    mangaAlt: "黑发少女回眸的网点漫画特写", animation: "动画推荐", chart: "动画推荐评分图",
    portraitAlt: "黑白网点画中，短发男子正面望向观者，眼睑微垂", gallery: "作品图集", prevImage: "上一张图", nextImage: "下一张图",
    rating: "评分", anime: "动画", unrated: "待评分", ninePlus: "9 分及以上"
  },
  en: {
    prologue: "Prologue", workIndex: "Works index",
    sections: { cover: "Cover", works: "Works", notes: "Essays", about: "About" },
    nav: "Main navigation", language: "Language", portfolio: "View portfolio", turn: "Turn to the works",
    knowledgeSymbol: "Closure of the union of the spaces V sub n, from n equals one to infinity", phenomenaSymbol: "Capital phi, the space of phenomena",
    directory: "Essay index",
    browse: "View the essay index", skip: "Skip to works", back: "Back to cover", missing: "Page not found",
    collageAlt: "A winged statue of Victory emerges from a tilted frame, surrounded by black discs and birds",
    mangaAlt: "Halftone close-up of a dark-haired girl looking over her shoulder",
    portraitAlt: "A frontal halftone portrait of a dark-haired man with a melancholy gaze", gallery: "Artwork gallery", prevImage: "Previous image", nextImage: "Next image",
    animation: "Anime Recommendations", chart: "Anime ratings chart", rating: "Rating", anime: "Anime",
    unrated: "Unrated", ninePlus: "9 and above"
  }
};

function siteContent(language) {
  const en = language === "en";
  const copy = messages[language];
  const entries = journal.entries.map(entry => ({
    ...entry, ...(en ? englishEntries[entry.id] : {}),
    title: en ? entry.english : entry.title,
    alt: copy[entry.altKey] ?? (en ? entry.english : entry.title),
    alternateTitle: en ? entry.title : entry.english,
    medium: en ? entry.medium : entry.kind
  }));
  return {
    ...copy, ...journal, entries,
    intro: en ? ["The starry sky above.", "The moral law within."] : journal.intro,
    labels: en ? ["Blue Period", "Essays"] : journal.labels,
    about: en ? "I’m Percival, the author of this site. I keep my artwork here and write about images and everyday life." : journal.about,
    essays: [{ id: "animation", note: copy.animation }, ...entries.filter(entry => entry.note)]
  };
}

export const content = { zh: siteContent("zh"), en: siteContent("en") };


