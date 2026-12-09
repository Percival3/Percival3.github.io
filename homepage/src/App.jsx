import React, { useEffect, useRef, useState } from "react";
import { essays, journal } from "./content";
import animationRatings from "./animation-ratings.json";

const sections = [["cover", "封面"], ["works", "作品"], ["notes", "杂谈"], ["about", "关于"]];
const art = (filename) => import.meta.env.BASE_URL + "art/" + filename;

function Masthead({ current, home = false }) {
  return <header className="masthead">
    <a className="imprint" href="/#cover" aria-label={journal.name + " 封面"}><b>{journal.name}</b></a>
    <nav aria-label="主导航">{sections.map(([id, label]) =>
      <a key={id} href={id === "cover" ? "/#cover" : "/" + id}
        target={home && id !== "cover" ? "_blank" : undefined} rel="noopener"
        aria-current={current === id ? "location" : undefined}>{label}</a>
    )}</nav>
  </header>;
}

function Cover() {
  return <section id="cover" aria-label="封面" className="cover sheet">
    <div className="poster">
      <div className="brackets" aria-hidden="true" />
      <span className="side left-side">图像与文字的个人收藏</span>
      <span className="side right-side">A PERSONAL ART JOURNAL</span>
      <div className="small-intro">{journal.intro.map(line => <div key={line}>{line}</div>)}</div>
      <h1>{journal.title.map(line => <span key={line}>{line}</span>)}</h1>
      <img className="collage" src={art("cover-collage.webp")} width="2048" height="1206" alt="穿出倾斜画框的胜利女神雕像，四周环绕黑色圆盘与飞鸟" fetchPriority="high" />
      <div className="tags">{journal.labels.map(label => <span key={label}>{label}</span>)}</div>
      <a className="cover-link" href="#works">SELECTED WORKS<br/>进入作品集 ↘</a>
      <span className="caption">Vol. 01<br/>{journal.name}</span>
    </div>
    <div className="colophon"><span><em>Fig. 01</em>　 蓝色时期</span><a href="#works">翻至作品页　↓</a></div>
  </section>;
}

function Works({ open }) {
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
    <div className="credits"><span>Section<br/><b>作品选集</b></span><span>Format<br/><b>Artbook</b></span><span>Medium<br/><b>Mixed media</b></span><span>Edited by<br/><b>{journal.name}</b></span><span>Volume<br/><b>01</b></span></div>
    <div className="spread"><div className="manga"><img src={art("manga.webp")} width="1918" height="820" loading="lazy" alt="黑发少女回眸的网点漫画特写" /></div><h2 ref={title} id="works-title" lang="en"><span>{journal.collection}</span></h2></div>
    <div className="catalog">{journal.entries.map(entry => <button key={entry.id} onClick={() => open(entry)}><span className="medium">{entry.medium}</span><span>{entry.title}</span><span aria-hidden="true">↗</span></button>)}</div>
  </section>;
}

function EntryDialog({ entry, close }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!entry) return;
    const dialog = ref.current;
    dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { dialog.close(); document.body.style.overflow = previous; };
  }, [entry]);
  if (!entry) return null;
  return <dialog ref={ref} aria-labelledby="entry-name" onCancel={close} onClick={e => { if (e.target === e.currentTarget) close(); }}>
    <article><button className="close" onClick={close} autoFocus>关闭 ×</button>
    <img src={art(entry.image)} alt={entry.title} /><div className="dialog-copy"><small>{entry.medium} / {entry.english}</small><h2 id="entry-name">{entry.title}</h2>{entry.body.map(p => <p key={p}>{p}</p>)}</div></article>
  </dialog>;
}

function Notes({ showDirectory = false }) {
  return <section className="notes sheet editorial" id="notes" aria-labelledby="notes-title">
    <header><span>Essays</span><h2 id="notes-title">杂谈</h2></header>
    <div>{essays.map(item =>
      <a className="note-link" key={item.id} href={"/notes/" + item.id} target="_blank" rel="noopener">
        {item.note}<span aria-hidden="true">↗</span>
      </a>
    )}
      {showDirectory && <a className="note-link" href="/notes" target="_blank" rel="noopener" aria-label="查看杂谈目录">
        ……<span aria-hidden="true">↗</span>
      </a>}
    </div>
  </section>;
}

function About() {
  return <section className="about sheet editorial" id="about" aria-labelledby="about-title">
    <header><span>About</span><h2 id="about-title">关于</h2></header>
    <p>{journal.about}</p>
  </section>;
}

function Home({ open }) {
  const [current, setCurrent] = useState("cover");
  useEffect(() => {
    const update = () => {
      const active = sections.filter(([id]) => document.getElementById(id).getBoundingClientRect().top <= window.innerHeight * .38);
      setCurrent(window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3 ? "about" : active.at(-1)?.[0] || "cover");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);
  return <><a className="skip" href="#works">跳至作品</a><Masthead current={current} home/>
    <main><Cover/><Works open={open}/><Notes showDirectory/><About/></main>
    <footer className="page-footer"><i>{journal.name}</i><a href="#cover">回到封面 ↑</a></footer></>;
}

function Essay({ item }) {
  return <article className="essay">
    <a className="essay-index" href="/notes">← 杂谈目录</a>
    <h1>{item.note}</h1>
    {item.id === "animation" ? <picture>
      <source media="(max-width: 700px)" srcSet={art("animation-ratings-mobile.svg")}/>
      <img className="animation-chart" src={art("animation-ratings.svg")}
        alt={animationRatings.map(({ title, edition, score }) => [title, edition, score === "9+" ? "9 分及以上" : score ?? "待评分"].filter(v => v != null).join(" ")).join("；")}/>
    </picture>
      : <><p className="byline">{journal.name}</p>{item.body.map(p => <p key={p}>{p}</p>)}</>}
  </article>;
}

export function App() {
  const [entry, setEntry] = useState(null);
  const path = window.location.pathname.replace(/\/+$/, "");
  const isHome = ["", "/index.html", "/cover"].includes(path);
  const essay = essays.find(item => path === "/notes/" + item.id);
  const section = sections.find(([id]) => path === "/" + id);
  const title = essay?.note ?? section?.[1] ?? "页面未找到";
  useEffect(() => {
    document.title = isHome ? journal.name : title + " · " + journal.name;
  }, [isHome, title]);

  let page;
  if (isHome) page = <Home open={setEntry}/>;
  else {
    const pages = { works: <Works open={setEntry}/>, notes: <Notes/>, about: <About/> };
    const content = essay ? <Essay item={essay}/> : pages[section?.[0]];
    page = <><Masthead current={essay ? "notes" : section?.[0]}/>
      <main>{content ?? <article className="essay"><h1>页面未找到</h1><a href="/">回到封面</a></article>}</main></>;
  }
  return <>{page}<EntryDialog entry={entry} close={() => setEntry(null)}/></>;
}
