import React, { useEffect, useState } from "react";
import { Masthead } from "../components/Masthead";
import { useLanguage } from "../language";
import { art, sections } from "../paths";
import { About } from "./About";
import { Notes } from "./Notes";
import { Works } from "./Works";

function Cover() {
  const { copy } = useLanguage();
  return <section id="cover" aria-label={copy.sections.cover} className="cover sheet">
    <div className="poster">
      <div className="brackets" aria-hidden="true" />
      <math className="side left-side" display="block" aria-label={copy.knowledgeSymbol}>
        <mrow>
          <munderover>
            <mo>⋃</mo>
            <mrow><mi>n</mi><mo>=</mo><mn>1</mn></mrow>
            <mo>∞</mo>
          </munderover>
          <msub><mi>V</mi><mi>n</mi></msub>
        </mrow>
      </math>
      <math className="side right-side" display="block" aria-label={copy.phenomenaSymbol}><mi>Φ</mi></math>
      <div className="small-intro">{copy.intro.map(line => <div key={line}>{line}</div>)}</div>
      <h1 lang="la" aria-label={copy.title.join(" ")}>{copy.title.map(line => <span key={line}>{line}</span>)}</h1>
      <img className="collage" src={art("cover-collage.webp")} width="2048" height="1206" alt={copy.collageAlt} fetchPriority="high" />
      <div className="tags">{copy.labels.map(label => <span key={label}>{label}</span>)}</div>
      <a className="cover-link" href="/works" target="_blank" rel="noopener" aria-label={copy.workIndex}><span aria-hidden="true">↘</span></a>
      <span className="caption">Vol. 01<br/>{copy.name}</span>
    </div>
    <div className="colophon"><span><em>Fig. 01</em>　 {copy.prologue}</span><a href="/works" target="_blank" rel="noopener">{copy.turn}　↗</a></div>
  </section>;
}

export function Home() {
  const { copy } = useLanguage();
  const [current, setCurrent] = useState("cover");
  useEffect(() => {
    const update = () => {
      const active = sections.filter(id => document.getElementById(id).getBoundingClientRect().top <= window.innerHeight * .38);
      setCurrent(window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3 ? "about" : active.at(-1) || "cover");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);
  return <><a className="skip" href="#works">{copy.skip}</a><Masthead current={current} home/>
    <main><Cover/><Works showDirectory/><Notes showDirectory/><About/></main>
    <footer className="page-footer"><i>{copy.name}</i><a href="#cover">{copy.back} ↑</a></footer></>;
}
