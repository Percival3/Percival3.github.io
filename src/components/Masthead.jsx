import React, { useLayoutEffect, useRef } from "react";
import { useLanguage } from "../language";
import { sections } from "../paths";

export function Masthead({ current, home = false }) {
  const { language, copy, selectLanguage } = useLanguage();
  const coverHref = home ? "#cover" : "/#cover";
  const header = useRef(null);
  useLayoutEffect(() => {
    const containers = header.current.querySelectorAll("nav, .languages");
    const placeMarkers = () => {
      for (const container of containers) {
        const target = container.querySelector('[aria-current], [aria-pressed="true"]');
        container.style.setProperty("--marker-x", (target?.offsetLeft ?? 0) + "px");
        container.style.setProperty("--marker-width", (target?.offsetWidth ?? 0) + "px");
      }
    };
    placeMarkers();
    const observer = new ResizeObserver(placeMarkers);
    containers.forEach(container => observer.observe(container));
    return () => observer.disconnect();
  }, [current, language]);
  return <header className="masthead" ref={header}>
    <a className="imprint" href={coverHref} aria-label={copy.name + " " + copy.sections.cover}><b>{copy.name}</b></a>
    <nav aria-label={copy.nav}>{sections.map(id =>
      <a key={id} href={id === "cover" ? coverHref : "/" + id}
        aria-current={current === id ? "location" : undefined}>{copy.sections[id]}</a>
    )}</nav>
    <div className="languages" role="group" aria-label={copy.language}>
      <button type="button" lang="zh-CN" aria-label="中文" aria-pressed={language === "zh"} onClick={() => selectLanguage("zh")}>中</button>
      <span aria-hidden="true">/</span>
      <button type="button" lang="en" aria-label="English" aria-pressed={language === "en"} onClick={() => selectLanguage("en")}>EN</button>
    </div>
  </header>;
}
