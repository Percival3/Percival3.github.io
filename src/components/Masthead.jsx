import React from "react";
import { useLanguage } from "../language";
import { sections } from "../paths";

export function Masthead({ current, home = false }) {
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
