import React, { useEffect, useRef, useState } from "react";
import { useLanguage } from "../language";
import { workPath } from "../paths";

function ArtworkGallery({ current, setCurrent }) {
  const { copy } = useLanguage();
  const track = useRef(null);
  const drag = useRef(null);
  const suppressClick = useRef(false);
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
        setCurrent(Math.max(0, Math.min(slides.length - 1, Math.round(element.scrollLeft / element.clientWidth))));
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
      {slides.map((entry, index) => <a key={entry.id} href={workPath(entry)}
        data-selected={index === current} tabIndex={index === current ? 0 : -1} aria-label={entry.title} draggable={false}>
        <img src={entry.image} alt={entry.alt} loading="lazy" draggable={false}/>
      </a>)}
    </div>
    <button className="slide-prev" disabled={current === 0} aria-label={copy.prevImage} onClick={() => goTo(current - 1)}>←</button>
    <button className="slide-next" disabled={current === slides.length - 1} aria-label={copy.nextImage} onClick={() => goTo(current + 1)}>→</button>
  </div>;
}

export function Works({ showDirectory = false }) {
  const { copy } = useLanguage();
  const [current, setCurrent] = useState(0);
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
    <div className="spread"><ArtworkGallery current={current} setCurrent={setCurrent}/><h2 ref={title} id="works-title" lang="en"><span>{copy.collection}</span></h2></div>
    <div className="catalog">{copy.entries.map((entry, index) => <a key={entry.id} href={workPath(entry)}
      aria-current={current === index ? "true" : undefined} style={{ "--row": index }}>
      <span className="medium">{entry.medium}</span><span>{entry.title}</span><span aria-hidden="true">↗</span>
    </a>)}</div>
    {showDirectory && <div className="works-index-link"><a href="/works">{copy.workIndex} <span aria-hidden="true">↗</span></a></div>}
  </section>;
}
