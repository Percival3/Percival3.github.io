import React from "react";
import { ArticleBody } from "../components/ArticleBody";
import { useLanguage } from "../language";
import { notePath } from "../paths";

export function WorkDetail({ entry }) {
  const { copy, language } = useLanguage();
  return <article className="essay work-detail">
    <a className="essay-index" href="/works">← {copy.workIndex}</a>
    <h1>{entry.title}</h1>
    <p className="byline">{entry.medium}{entry.alternateTitle && <> / <span lang={language === "en" ? "zh-CN" : "en"}>{entry.alternateTitle}</span></>}</p>
    <img src={entry.image} alt={entry.alt}/>
    <ArticleBody html={entry.body}/>
    {entry.relatedNotes.length > 0 && <aside className="related-essays" aria-label={copy.relatedNotes}>
      <span>{copy.relatedNotes}</span>
      {entry.relatedNotes.map(note => <a className="note-link" key={note.id} href={notePath(note)}>
        {note.title}<span aria-hidden="true">↗</span>
      </a>)}
    </aside>}
  </article>;
}
