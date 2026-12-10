import React from "react";

export function ArticleBody({ html }) {
  return html ? <div className="article-body" dangerouslySetInnerHTML={{ __html: html }}/> : null;
}
