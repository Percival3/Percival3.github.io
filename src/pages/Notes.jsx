import React from "react";
import { useLanguage } from "../language";
import { notePath } from "../paths";

export function Notes({ showDirectory = false }) {
  const { copy, language } = useLanguage();
  return <section className="notes sheet editorial" id="notes" aria-labelledby="notes-title">
    <header><span lang={language === "en" ? "zh-CN" : "en"}>{language === "en" ? "杂谈" : "Essays"}</span><h2 id="notes-title">{copy.sections.notes}</h2></header>
    <div>{copy.essays.map((item, index) =>
      <a className="note-link" key={item.id} style={{ "--row": index }} href={notePath(item)}>
        {item.title}<span aria-hidden="true">↗</span>
      </a>
    )}
      {showDirectory && <a className="note-link" style={{ "--row": copy.essays.length }} href="/notes" aria-label={copy.browse}>
        ……<span aria-hidden="true">↗</span>
      </a>}
    </div>
  </section>;
}
