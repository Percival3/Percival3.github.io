import React, { useEffect, useRef, useState } from "react";
import { LanguageProvider, useLanguage } from "./language";
import { ratingCaption, chartFile } from "./rating-caption.js";
import animationRatings from "./animation-ratings.json";

const sections = ["cover", "works", "notes", "about"];
const art = (filename) => import.meta.env.BASE_URL + "art/" + filename;
const workPath = (entry) => "/works/" + encodeURIComponent(entry.id);

function Masthead({ current, home = false }) {
  const { language, copy, selectLanguage } = useLanguage();
  return <header className="masthead">
    <a className="imprint" href="/#cover" aria-label={copy.name + " " + copy.sections.cover}><b>{copy.name}</b></a>
    <nav aria-label={copy.nav}>{sections.map(id =>
      <a key={id} href={id === "cover" ? "/#cover" : "/" + id}
        target={home && id !== "cover" ? "_blank" : undefined} rel="noopener"
        aria-current={current === id ? "location" : undefined}>{copy.sections[id]}</a>
    )}</nav>
    <div className="languages" role="group" aria-label={copy.language}>
      <button type="button" lang="zh-CN" aria-label="中文" aria-pressed={language === "zh"} onClick={() => selectLanguage("zh")}>中</button>
      <span aria-hidden="true">/</span>
      <button type="button" lang="en" aria-label="English" aria-pressed={language === "en"} onClick={() => selectLanguage("en")}>EN</button>
    </div>
  </header>;
}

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

function ArtworkGallery({ linkTarget }) {
  const { copy } = useLanguage();
  const track = useRef(null);
  const drag = useRef(null);
  const suppressClick = useRef(false);
  const [current, setCurrent] = useState(0);
  const slides = copy.entries;

  function goTo(index, focus = false) {
    const element = track.current;
    const target = Math.max(0, Math.min(index, slides.length - 1));
    if (focus) element.children[target].focus({ preventScroll: true });
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({ left: target * element.clientWidth, behavior: reduceMotion ? "instant" : "smooth" });
  }

  function beginDrag(event) {
    suppressClick.current = false;
    if (event.pointerType !== "mouse" || event.button !== 0 || slides.length < 2) return;
    const link = event.target.closest("a");
    if (!link) return;
    const element = event.currentTarget;
    drag.current = { startX: event.clientX, left: element.scrollLeft, index: current };
    link.setPointerCapture(event.pointerId);
  }

  function moveDrag(event) {
    const start = drag.current;
    if (!start) return;
    const distance = start.startX - event.clientX;
    if (!suppressClick.current && Math.abs(distance) < 6) return;
    const element = event.currentTarget;
    suppressClick.current = true;
    element.dataset.dragging = "true";
    element.scrollLeft = start.left + distance;
  }

  function endDrag(event) {
    const start = drag.current;
    if (!start) return;
    const element = event.currentTarget;
    drag.current = null;
    if (!suppressClick.current) return;
    const distance = start.startX - event.clientX;
    delete element.dataset.dragging;
    const moved = event.type === "pointerup" && Math.abs(distance) > Math.min(48, element.clientWidth * 0.15);
    goTo(start.index + (moved ? Math.sign(distance) : 0));
  }

  if (!slides.length) return null;
  return <div className="gallery">
    <div className="manga" ref={track} role="region" aria-label={copy.gallery}
      onScroll={event => {
        const element = event.currentTarget;
        setCurrent(Math.round(element.scrollLeft / element.clientWidth));
      }}
      onKeyDown={event => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        goTo(current + (event.key === "ArrowLeft" ? -1 : 1), true);
      }}
      onPointerDown={beginDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onLostPointerCapture={endDrag}
      onClickCapture={event => {
        if (suppressClick.current && event.detail > 0) event.preventDefault();
      }}>
      {slides.map((entry, index) => <a key={entry.id} href={workPath(entry)} target={linkTarget} rel="noopener"
        tabIndex={index === current ? 0 : -1} aria-label={entry.title} draggable={false}>
        <img src={art(entry.image)} alt={entry.alt} loading="lazy" draggable={false}/>
      </a>)}
    </div>
    <button className="slide-prev" disabled={current === 0} aria-label={copy.prevImage} onClick={() => goTo(current - 1)}>←</button>
    <button className="slide-next" disabled={current === slides.length - 1} aria-label={copy.nextImage} onClick={() => goTo(current + 1)}>→</button>
  </div>;
}

function Works({ showDirectory = false }) {
  const { copy } = useLanguage();
  const linkTarget = showDirectory ? "_blank" : undefined;
  const title = useRef(null);
  useEffect(() => {
    const heading = title.current;
    const word = heading.firstElementChild;
    const fit = () => heading.style.setProperty("--stretch", heading.clientWidth / word.offsetWidth);
    const observer = new ResizeObserver(fit);
    observer.observe(heading);
    observer.observe(word);
    return () => observer.disconnect();
  }, []);
  return <section id="works" className="works sheet" aria-labelledby="works-title">
    <div className="spread"><ArtworkGallery linkTarget={linkTarget}/><h2 ref={title} id="works-title" lang="en"><span>{copy.collection}</span></h2></div>
    <div className="catalog">{copy.entries.map(entry => <a key={entry.id} href={workPath(entry)} target={linkTarget} rel="noopener">
      <span className="medium">{entry.medium}</span><span>{entry.title}</span><span aria-hidden="true">↗</span>
    </a>)}</div>
    {showDirectory && <div className="works-index-link"><a href="/works" target="_blank" rel="noopener">{copy.workIndex} <span aria-hidden="true">↗</span></a></div>}
  </section>;
}

function WorkDetail({ entry }) {
  const { copy, language } = useLanguage();
  return <article className="essay work-detail">
    <a className="essay-index" href="/works">← {copy.workIndex}</a>
    <h1>{entry.title}</h1>
    <p className="byline">{entry.medium} / <span lang={language === "en" ? "zh-CN" : "en"}>{entry.alternateTitle}</span></p>
    <img src={art(entry.image)} alt={entry.alt}/>
    {entry.body?.map(p => <p key={p}>{p}</p>)}
  </article>;
}

function Notes({ showDirectory = false }) {
  const { copy, language } = useLanguage();
  return <section className="notes sheet editorial" id="notes" aria-labelledby="notes-title">
    <header><span lang={language === "en" ? "zh-CN" : "en"}>{language === "en" ? "杂谈" : "Essays"}</span><h2 id="notes-title">{copy.sections.notes}</h2></header>
    <div>{copy.essays.map(item =>
      <a className="note-link" key={item.id} href={"/notes/" + item.id} target="_blank" rel="noopener">
        {item.note}<span aria-hidden="true">↗</span>
      </a>
    )}
      {showDirectory && <a className="note-link" href="/notes" target="_blank" rel="noopener" aria-label={copy.browse}>
        ……<span aria-hidden="true">↗</span>
      </a>}
    </div>
  </section>;
}

function About() {
  const { copy, language } = useLanguage();
  return <section className="about sheet editorial" id="about" aria-labelledby="about-title">
    <header><span lang={language === "en" ? "zh-CN" : "en"}>{language === "en" ? "关于" : "About"}</span><h2 id="about-title">{copy.sections.about}</h2></header>
    <p>{copy.about}</p>
  </section>;
}

function Home() {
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

function Essay({ item }) {
  const { copy } = useLanguage();
  return <article className="essay">
    <a className="essay-index" href="/notes">← {copy.directory}</a>
    <h1>{item.note}</h1>
    {item.id === "animation" ? <RatingChart/> : <><p className="byline">{copy.name}</p>{item.body.map(p => <p key={p}>{p}</p>)}</>}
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

function Site() {
  const { copy } = useLanguage();
  const path = window.location.pathname.replace(/\/+$/, "");
  const isHome = ["", "/index.html", "/cover"].includes(path);
  const essay = copy.essays.find(item => path === "/notes/" + item.id);
  const work = copy.entries.find(item => path === workPath(item));
  const section = path === "/works/index" ? "works" : sections.find(id => path === "/" + id);
  const title = section === "works" ? copy.workIndex : work?.title ?? essay?.note ?? copy.sections[section] ?? copy.missing;
  useEffect(() => {
    document.title = isHome ? copy.name : title + " · " + copy.name;
  }, [isHome, title]);

  if (isHome) return <Home/>;
  const pages = { works: <Works/>, notes: <Notes/>, about: <About/> };
  let page = pages[section];
  let activeSection = section;
  if (work) {
    page = <WorkDetail entry={work}/>;
    activeSection = "works";
  } else if (essay) {
    page = <Essay item={essay}/>;
    activeSection = "notes";
  }
  return <><Masthead current={activeSection}/>
    <main>{page ?? <article className="essay"><h1>{copy.missing}</h1><a href="/">{copy.back}</a></article>}</main></>;
}

export function App() {
  return <LanguageProvider><Site/></LanguageProvider>;
}
