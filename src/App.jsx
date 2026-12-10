import React, { useEffect } from "react";
import { Masthead } from "./components/Masthead";
import { LanguageProvider, useLanguage } from "./language";
import { About } from "./pages/About";
import { Essay } from "./pages/Essay";
import { Home } from "./pages/Home";
import { Notes } from "./pages/Notes";
import { WorkDetail } from "./pages/WorkDetail";
import { Works } from "./pages/Works";
import { notePath, sections, workPath } from "./paths";

function Site() {
  const { copy } = useLanguage();
  const path = window.location.pathname.replace(/\/+$/, "");
  const isHome = ["", "/index.html", "/cover"].includes(path);
  const essay = copy.essays.find(item => path === notePath(item));
  const work = copy.entries.find(item => path === workPath(item));
  const section = path === "/works/index" ? "works" : sections.find(id => path === "/" + id);
  const title = section === "works" ? copy.workIndex : work?.title ?? essay?.title ?? copy.sections[section] ?? copy.missing;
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
