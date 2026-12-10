import React from "react";
import animationRatings from "../../content/notes/animation/ratings.json";
import { ArticleBody } from "../components/ArticleBody";
import { useLanguage } from "../language";
import { art } from "../paths";
import { chartFile, ratingCaption } from "../rating-caption.js";

export function Essay({ item }) {
  const { copy } = useLanguage();
  const isChart = item.layout === "animation-chart";
  return <article className="essay">
    <a className="essay-index" href="/notes">← {copy.directory}</a>
    <h1>{item.title}</h1>
    {!isChart && <p className="byline">{copy.name}</p>}
    <ArticleBody html={item.body}/>
    {isChart && <RatingChart/>}
  </article>;
}

function RatingChart() {
  const { copy, language } = useLanguage();
  return <><picture>
      <source media="(max-width: 700px)" srcSet={art(chartFile(language, true))}/>
      <img className="animation-chart" src={art(chartFile(language))}
        alt={copy.chart}/>
    </picture>
    <div className="screen-reader-only"><table><caption>{copy.chart}</caption>
      <thead><tr><th>{copy.rating}</th><th>{copy.anime}</th></tr></thead>
      <tbody>{animationRatings.map(item => {
        const { title, edition } = ratingCaption(item, language);
        return <tr key={item.cover}><td>{item.score === "9+" ? copy.ninePlus : item.score ?? copy.unrated}</td><td>{[title, edition].filter(Boolean).join(" · ")}</td></tr>;
      })}</tbody>
    </table></div></>;
}
