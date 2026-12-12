import React, { useLayoutEffect, useRef, useState } from "react";
import { Masthead } from "../components/Masthead";
import { useLanguage } from "../language";
import { Projection } from "../components/Projection";
import { About } from "./About";
import { Notes } from "./Notes";
import { Works } from "./Works";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const introKey = "percival.projectionSeen";
const pages = ["cover", "works", "notes"];
const pageFor = id => id === "about" ? pages.indexOf("notes") : pages.indexOf(id);
const turnTime = 650;

function shouldOpen() {
  if (reduced() || (location.hash && location.hash !== "#cover")) return false;
  if (document.referrer.startsWith(location.origin + "/") ||
      performance.getEntriesByType("navigation")[0]?.type === "reload") return false;
  try {
    return !sessionStorage.getItem(introKey);
  } catch {
    return false;
  }
}

function useOpening() {
  const [opening, setOpening] = useState(() => shouldOpen() ? "playing" : null);
  useLayoutEffect(() => {
    if (!opening) return;
    const stop = () => setOpening(null);
    const controller = new AbortController();
    const { signal } = controller;
    for (const type of ["pointerdown", "wheel", "keydown", "touchstart", "hashchange", "pagehide"]) {
      window.addEventListener(type, stop, { passive: true, capture: true, signal });
    }
    window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", stop, { signal });
    try {
      sessionStorage.setItem(introKey, "1");
    } catch {
      stop();
    }
    // Let the final caption finish its 2.6s sequence before clearing the styles.
    const timer = setTimeout(stop, 2700);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [opening]);
  return opening;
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
      <Projection label={copy.coverAlt}/>
      <div className="tags">{copy.labels.map(label => <span key={label}>{label}</span>)}</div>
      <a className="cover-link" href="/works" aria-label={copy.workIndex}><span aria-hidden="true">↘</span></a>
      <span className="caption">Vol. 01<br/>{copy.name}</span>
    </div>
    <div className="colophon"><span><em>Fig. 01</em>　 {copy.prologue}</span><a href="/works">{copy.turn}　↗</a></div>
  </section>;
}

// Move the inner sheets, leaving the native scroll-snap positions untouched.
function revealPage(from, to, distance) {
  const down = distance > 0;
  const start = down ? "0 100%, 100% 122%, 100% 122%, 0 100%" : "0 -22%, 100% 0, 100% 0, 0 -22%";
  const end = "0 0, 100% 0, 100% 100%, 0 100%";
  const timing = { duration: turnTime, easing: "cubic-bezier(.65,0,.16,1)" };
  return [
    from.animate([
      { translate: "0 " + distance + "px" },
      { translate: "0 " + distance * .84 + "px" }
    ], timing),
    to.animate([
      { clipPath: "polygon(" + start + ")", zIndex: 1 },
      { clipPath: "polygon(" + end + ")", zIndex: 1 }
    ], timing)
  ];
}

function usePagination(folio) {
  const [current, setCurrent] = useState("cover");
  useLayoutEffect(() => {
    const root = folio.current;
    const leaves = [...root.children];
    const panes = leaves.map(leaf => leaf.firstElementChild);
    const last = panes[pageFor("about")];
    const activeIndex = () => Math.max(0, Math.min(leaves.length - 1, Math.round(root.scrollTop / (root.clientHeight || 1))));
    let animations = [];
    let lastWheel = 0;
    let travel = 0;
    let gesture = null;

    function visibleSection() {
      const index = activeIndex();
      const about = panes[index] === last && (last.scrollHeight > last.clientHeight + 2
        ? last.scrollTop + last.clientHeight >= last.scrollHeight - 2
        : location.hash === "#about");
      return about ? "about" : pages[index];
    }

    const update = () => setCurrent(visibleSection());

    // Native swipes and focus changes also move the scroll-snap container.
    // Keep Back from a detail page pointed at the section the reader left.
    function rememberSection() {
      const id = visibleSection();
      if (location.hash !== "#" + id && (location.hash || id !== "cover")) {
        history.replaceState(history.state, "", "#" + id);
      }
    }

    function show(index, { atEnd, animate, focus } = {}) {
      const here = panes[activeIndex()];
      const next = panes[index];
      const before = root.scrollTop;
      animations.forEach(animation => animation.cancel());
      next.scrollTop = atEnd ? next.scrollHeight : 0;
      root.scrollTop = leaves[index].offsetTop;
      if (animate && here !== next && !reduced() && here.animate) {
        animations = revealPage(here, next, root.scrollTop - before);
      }
      if (focus || here.contains(document.activeElement)) next.focus({ preventScroll: true });
      update();
    }

    function anchor() {
      const id = location.hash.slice(1) || "cover";
      const index = pageFor(id);
      if (index >= 0) show(index, { atEnd: id === "about" });
    }

    function navigate(event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey) return;
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;
      const id = link.hash.slice(1);
      const index = pageFor(id);
      if (index < 0) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      show(index, { atEnd: id === "about", animate: true, focus: event.detail === 0 });
    }

    function canScroll(pane, direction) {
      return direction < 0 ? pane.scrollTop > 2 : pane.scrollTop + pane.clientHeight < pane.scrollHeight - 2;
    }

    function turn(direction, keyboard) {
      const index = activeIndex() + direction;
      if (!panes[index] || animations.some(animation => animation.playState === "running")) return;
      show(index, { atEnd: direction < 0, animate: true, focus: keyboard });
      rememberSection();
    }

    function wheel(event) {
      if (event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? root.clientHeight : 1);
      if (event.timeStamp - lastWheel > 150 || delta * travel < 0) {
        travel = 0;
        gesture = null;
      }
      lastWheel = event.timeStamp;
      travel += delta;
      const pane = panes[activeIndex()];
      // A trackpad's momentum belongs to the page on which the gesture began.
      if (!gesture) gesture = canScroll(pane, Math.sign(delta)) ? "read" : "turn";
      if (gesture === "read" && canScroll(pane, Math.sign(delta))) {
        if (pane.contains(event.target)) return;
        pane.scrollTop += delta;
      } else if (gesture === "turn" && Math.abs(travel) >= 32) {
        turn(Math.sign(delta), false);
        gesture = "settling";
      }
      event.preventDefault();
    }

    function key(event) {
      if (event.defaultPrevented || event.metaKey || event.altKey || event.ctrlKey ||
          event.target.closest("input,textarea,select,[contenteditable]")) return;
      const direction = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[event.key];
      if (!direction) return;
      const pane = panes[activeIndex()];
      if (canScroll(pane, direction)) {
        const step = event.key.startsWith("Page") ? pane.clientHeight * .9 : 48;
        pane.scrollBy({ top: direction * step, behavior: reduced() ? "instant" : "smooth" });
      } else {
        turn(direction, true);
      }
      event.preventDefault();
    }

    anchor();
    const controller = new AbortController();
    const { signal } = controller;
    root.parentElement.addEventListener("click", navigate, { signal });
    for (const element of [root, last]) {
      element.addEventListener("scroll", update, { passive: true, signal });
      element.addEventListener("scrollend", rememberSection, { signal });
    }
    window.addEventListener("resize", update, { signal });
    window.addEventListener("hashchange", anchor, { signal });
    window.addEventListener("wheel", wheel, { passive: false, signal });
    window.addEventListener("keydown", key, { signal });
    return () => {
      controller.abort();
      animations.forEach(animation => animation.cancel());
    };
  }, []);
  return current;
}

function Leaf({ active, children }) {
  return <div className="leaf" data-current={active}>
    <div className="page-scroll" tabIndex={-1}>{children}</div>
  </div>;
}

export function Home() {
  const { copy } = useLanguage();
  const folio = useRef(null);
  const opening = useOpening();
  const current = usePagination(folio);
  const page = pageFor(current);
  return <div className="home" data-opening={opening} style={{ "--page": page }}>
    <a className="skip" href="#works">{copy.skip}</a>
    <Masthead current={current} home/>
    <main ref={folio} className="folio">
      <Leaf active={page === 0}><Cover/></Leaf>
      <Leaf active={page === 1}><Works showDirectory/></Leaf>
      <Leaf active={page === 2}>
        <div className="closing">
          <Notes showDirectory/>
          <About/>
          <footer className="page-footer"><i>{copy.name}</i><a href="#cover">{copy.back} ↑</a></footer>
        </div>
      </Leaf>
    </main>
  </div>;
}
