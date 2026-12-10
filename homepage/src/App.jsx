import React, { useEffect, useRef, useState } from "react";
import { LanguageProvider, useLanguage } from "./language";
import { ratingCaption, chartFile } from "./rating-caption.js";
import animationRatings from "./animation-ratings.json";

const sections = ["cover", "works", "notes", "about"];
const art = (filename) => import.meta.env.BASE_URL + "art/" + filename;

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
      <span className="side left-side" lang="zh-CN">图像与文字的个人收藏</span>
      <span className="side right-side" lang="en">A PERSONAL ART JOURNAL</span>
      <div className="small-intro">{copy.intro.map(line => <div key={line}>{line}</div>)}</div>
      <h1 lang="es">{copy.title.map(line => <span key={line}>{line}</span>)}</h1>
      <img className="collage" src={art("cover-collage.webp")} width="2048" height="1206" alt={copy.collageAlt} fetchPriority="high" />
      <div className="tags">{copy.labels.map(label => <span key={label}>{label}</span>)}</div>
      <a className="cover-link" href="#works"><span lang="en">SELECTED WORKS</span><br/>{copy.portfolio} ↘</a>
      <span className="caption">Vol. 01<br/>{copy.name}</span>
    </div>
    <div className="colophon"><span><em>Fig. 01</em>　 {copy.entries[0].title}</span><a href="#works">{copy.turn}　↓</a></div>
  </section>;
}

function Works({ open }) {
  const { copy } = useLanguage();
  const credits = [copy.collectionLabel, copy.format, copy.media, copy.name, "01"];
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
    <div className="credits">{copy.credits.map((label, i) => <span key={label}>{label}<br/><b>{credits[i]}</b></span>)}</div>
    <div className="spread"><div className="manga"><img src={art("manga.webp")} width="1918" height="820" loading="lazy" alt={copy.mangaAlt} /></div><h2 ref={title} id="works-title" lang="en"><span>{copy.collection}</span></h2></div>
    <div className="catalog">{copy.entries.map(entry => <button key={entry.id} onClick={() => open(entry.id)}><span className="medium">{entry.medium}</span><span>{entry.title}</span><span aria-hidden="true">↗</span></button>)}</div>
  </section>;
}

function EntryDialog({ entryId, close }) {
  const { copy, language } = useLanguage();
  const entry = copy.entries.find(item => item.id === entryId);
  const ref = useRef(null);
  useEffect(() => {
    if (!entryId) return;
    const dialog = ref.current;
    dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { dialog.close(); document.body.style.overflow = previous; };
  }, [entryId]);
  if (!entry) return null;
  return <dialog ref={ref} aria-labelledby="entry-name" onCancel={close} onClick={e => { if (e.target === e.currentTarget) close(); }}>
    <article><button className="close" onClick={close} autoFocus>{copy.close} ×</button>
    <img src={art(entry.image)} alt={entry.title} /><div className="dialog-copy"><small>{entry.medium} / <span lang={language === "en" ? "zh-CN" : "en"}>{entry.alternateTitle}</span></small><h2 id="entry-name">{entry.title}</h2>{entry.body.map(p => <p key={p}>{p}</p>)}</div></article>
  </dialog>;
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

function Home({ open }) {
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
    <main><Cover/><Works open={open}/><Notes showDirectory/><About/></main>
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
  const [entry, setEntry] = useState(null);
  const path = window.location.pathname.replace(/\/+$/, "");
  const isHome = ["", "/index.html", "/cover"].includes(path);
  const essay = copy.essays.find(item => path === "/notes/" + item.id);
  const section = sections.find(id => path === "/" + id);
  const title = essay?.note ?? copy.sections[section] ?? copy.missing;
  useEffect(() => {
    document.title = isHome ? copy.name : title + " · " + copy.name;
  }, [isHome, title]);

  let page;
  if (isHome) page = <Home open={setEntry}/>;
  else {
    const pages = { works: <Works open={setEntry}/>, notes: <Notes/>, about: <About/> };
    const content = essay ? <Essay item={essay}/> : pages[section];
    page = <><Masthead current={essay ? "notes" : section}/>
      <main>{content ?? <article className="essay"><h1>{copy.missing}</h1><a href="/">{copy.back}</a></article>}</main></>;
  }
  return <>{page}<EntryDialog entryId={entry} close={() => setEntry(null)}/></>;
}

export function App() {
  return <LanguageProvider><Site/></LanguageProvider>;
}
