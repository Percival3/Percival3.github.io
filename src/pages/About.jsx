import React from "react";
import { useLanguage } from "../language";

export function About() {
  const { copy, language } = useLanguage();
  return <section className="about sheet editorial" id="about" aria-labelledby="about-title">
    <header><span lang={language === "en" ? "zh-CN" : "en"}>{language === "en" ? "关于" : "About"}</span><h2 id="about-title">{copy.sections.about}</h2></header>
    <p>{copy.about}</p>
  </section>;
}
