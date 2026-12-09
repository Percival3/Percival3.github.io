export const journal = {
  name: "Percival",
  title: ["PERIODO", "AZUL"],
  intro: ["收集一些图像和文字。", "关于观看，关于日常。"],
  labels: ["蓝色时期", "杂谈"],
  collection: "Collection",
  about: "我是 Percival，这个网站的作者。我在这里整理作品，也写些关于图像和日常生活的杂谈。",
  entries: [
    {
      id: "blue", title: "蓝色时期", english: "The blue period", kind: "拼贴", medium: "Collage", image: "cover-collage.webp",
      note: "画框里的风", body: [
        "先看到的是翅膀，过了一会儿才注意到画框。它向右倾斜，好像石像的重量也跟着偏了过去。",
        "钴蓝留在翅膀和画框之间，很小的一块，却足以让灰色的石膏亮起来。旁边几只鸟向纸边飞去，我喜欢视线被它们带走的那一刻。"
      ]
    },
    {
      id: "gaze", title: "回望", english: "A backward glance", kind: "图像", medium: "Illustration", image: "manga.webp",
      note: "黑白之间的停顿", body: [
        "把画面裁得再近一点，故事就只剩下一次回头。头发在左边铺开，右边的眼睛接住了光。",
        "放大以后，脸上的灰色散成一粒一粒的网点。目光落在那些细小的间隙里，反倒舍不得翻页。"
      ]
    }
  ]
};

export const essays = [
  {
    id: "animation",
    note: "动画推荐"
  },
  ...journal.entries
];


