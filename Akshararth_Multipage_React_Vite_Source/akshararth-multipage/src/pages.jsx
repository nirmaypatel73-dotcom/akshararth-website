import React, { useContext, useState, useRef } from "react";
import {
  Context,
  Icon,
  Button,
  Section,
  Photo,
  H1,
  Blocks,
  Question,
  Call,
  num,
} from "./ui.jsx";
const photos = {
  records: [3, 4, 8, 16, 21, 30, 34, 36, 37, 41],
  reporting: [5, 6, 10, 12, 14, 20, 31, 33, 38],
  towers: [1, 11, 18, 26, 28, 29],
  office: [2, 9, 19, 32],
  machinery: [13, 17, 39],
  warehouse: [22, 23, 24, 25, 27, 35, 40],
  team: [7, 15],
};
function imageFor(id) {
  return Object.keys(photos).find((key) => photos[key].includes(id));
}
export function Home() {
  const {
    page: { sections: s },
    directory,
  } = useContext(Context);
  const [intro, practices, tasks, example, q1, q2, closing] = s;
  return (
    <>
      <Section className="hero">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="heading">
              <div className="eyebrow">
                Ahmedabad &nbsp; / &nbsp; Since 2009
              </div>
              <H1 title={intro.title} />
              <Blocks blocks={[intro.blocks[0]]} />
            </div>
            <div className="actions">
              {intro.blocks[1].links.map((l, i) => (
                <Button
                  key={l.id}
                  href={l.id === 42 ? l.href + "#enquiry" : l.href}
                  outline={i > 0}
                >
                  {l.label}
                </Button>
              ))}
            </div>
            <div className="practice-links">
              {practices.groups.map((g) => (
                <a href={g.blocks[1].links[0].href} key={g.title}>
                  {g.title}
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>
          <div className="hero-visual">
            <Photo name="towers" hero />
            <span className="photo-label">GROWTH WITH PURPOSE</span>
            <div className="journey-float">
              <small>YOUR FINANCIAL JOURNEY</small>
              {[2, 9, 10].map((id, i) => {
                const p = directory.find((p) => p.id === id);
                return (
                  <div key={id}>
                    <a href={p.path}>
                      <span>{num(i + 1)}</span>
                      {p.menu}
                      <Icon />
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Section>
      <Section id="services" className="blue practices">
        <h2>{practices.title}</h2>
        <div className="pair">
          {practices.groups.map((g, i) => (
            <article
              key={g.title}
              id={i ? "financing" : "accounting"}
              className="practice"
            >
              <Icon name={i ? "chart" : "layers"} size={31} />
              <h3>{g.title}</h3>
              <Blocks blocks={g.blocks} />
            </article>
          ))}
        </div>
      </Section>
      <Section className="tasks">
        <div className="split">
          <div>
            <div className="eyebrow">Accounting &amp; finance</div>
            <h2>{tasks.title}</h2>
          </div>
          <div className="task-list">
            {tasks.blocks[0].list.map(([l]) => (
              <a href={l.href} key={l.href}>
                {l.label}
                <Icon />
              </a>
            ))}
          </div>
        </div>
      </Section>
      <Section className="example">
        <div className="split">
          <Photo name="machinery" />
          <div>
            <div className="eyebrow">An example</div>
            <h2>{example.title}</h2>
            <Blocks blocks={example.blocks} />
          </div>
        </div>
      </Section>
      <Section className="home-questions" id="faq">
        <div className="split">
          <div>
            <h2>FAQs</h2>
            <a className="text-link" href="/faqs/">
              All questions
              <Icon size={17} />
            </a>
          </div>
          <div className="questions">
            <Question section={q1} />
            <Question section={q2} />
          </div>
        </div>
      </Section>
      <Section className="invite blue">
        <div className="heading">
          <h2>{closing.title}</h2>
          <Blocks blocks={closing.blocks} />
        </div>
        <Call />
      </Section>
    </>
  );
}

export function Opening() {
  const { page, directory } = useContext(Context);
  const parent = directory.find((p) => p.menu === page.menu);
  const intro = page.sections[0];
  const compact = [41, 42].includes(page.id);
  return (
    <Section className={"opening page-opening" + (compact ? " compact" : "")}>
      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="/">Home</a>
        <Icon name="right" size={14} />
        {parent.id !== page.id && (
          <>
            <a href={parent.path}>{parent.menu}</a>
            <Icon name="right" size={14} />
          </>
        )}
        <span aria-current="page">{page.label}</span>
      </nav>
      <div className={compact ? "" : "intro-grid"}>
        <div className="heading">
          {page.id === 36 && <div className="eyebrow">Since 2009</div>}
          <H1 title={intro.title} />
          <Blocks blocks={intro.blocks} />
          {page.action && <Call />}
          {page.id === 42 && (
            <div className="form-shortcut">
              <Button href="#enquiry">{page.form.title}</Button>
            </div>
          )}
        </div>
        {!compact && <Photo name={imageFor(page.id)} hero />}
      </div>
    </Section>
  );
}

function Explorer({ items }) {
  const [selected, select] = useState(0);
  const [mobile, setMobile] = useState(false);
  const { ready } = useContext(Context);
  React.useEffect(() => {
    const screen = matchMedia("(max-width:720px)");
    function syncMode() {
      setMobile(screen.matches);
      if (!screen.matches) select((current) => current ?? 0);
    }
    syncMode();
    screen.addEventListener("change", syncMode);
    return () => {
      screen.removeEventListener("change", syncMode);
    };
  }, []);
  function choose(i, button) {
    if (selected === i) {
      if (mobile) select(null);
      else button.nextElementSibling.querySelector("a")?.focus();
      return;
    }
    select(i);
    if (mobile)
      requestAnimationFrame(() => {
        const top = button.getBoundingClientRect().top;
        const bottom = button.nextElementSibling.getBoundingClientRect().bottom;
        if (top < 84 || bottom > window.innerHeight)
          button.scrollIntoView({ block: "start", behavior: "instant" });
      });
  }
  return (
    <div className="explorer">
      {items.map(([link, description], i) => (
        <div key={link.id} className="service-row">
          {ready ? (
            <button
              type="button"
              aria-expanded={i === selected}
              aria-controls={"service-" + link.id}
              className={"service-tab" + (i === selected ? " active" : "")}
              onClick={(event) => choose(i, event.currentTarget)}
            >
              <span className="number">{num(i + 1)}</span>
              {link.label}
              <Icon
                name={mobile ? (i === selected ? "minus" : "plus") : "right"}
              />
            </button>
          ) : (
            <a className="service-tab" href={link.href}>
              <span className="number">{num(i + 1)}</span>
              {link.label}
              <Icon />
            </a>
          )}
          <article
            className="detail"
            id={"service-" + link.id}
            hidden={selected !== i}
          >
            <Photo name={imageFor(link.id)} />
            <div className="detail-copy">
              <h3>{link.label}</h3>
              <p>{description.replace(/^ — /, "")}</p>
              <Button href={link.href}>{link.label}</Button>
            </div>
          </article>
        </div>
      ))}
    </div>
  );
}

function GuideCards({ items }) {
  return (
    <div className="pair">
      {items.map((s, i) => (
        <article key={s.title} className="guide card">
          <Photo name={i ? "warehouse" : "machinery"} />
          <div>
            <h2>{s.title}</h2>
            <Blocks blocks={s.blocks} />
            <a
              className="text-link"
              href={
                i
                  ? "/guides/export-order-finance/"
                  : "/guides/working-capital-vs-term-loan/"
              }
            >
              {i ? "Export order example" : "Working capital vs term loan"}
              <Icon />
            </a>
          </div>
        </article>
      ))}
    </div>
  );
}
function SubSections({ items }) {
  return (
    <div className="cards">
      {items.map((g, i) => (
        <article key={g.title} className="card">
          <Icon
            name={
              ["building", "layers", "check", "chart", "search", "people"][
                i % 6
              ]
            }
            size={27}
          />
          <h3>{g.title}</h3>
          <Blocks blocks={g.blocks} />
        </article>
      ))}
    </div>
  );
}
function Next({ section }) {
  return (
    <Section className="next">
      <h2>{section.title}</h2>
      <Blocks blocks={section.blocks} />
    </Section>
  );
}
function ChapterNav({ sections }) {
  const { ready } = useContext(Context);
  const [expanded, setExpanded] = useState(false);
  const [current, setCurrent] = useState(-1);
  React.useEffect(() => {
    const chapters = Array.from(document.querySelectorAll(".chapter"));
    function update() {
      const offset =
        parseFloat(
          getComputedStyle(document.documentElement).scrollPaddingTop,
        ) + 24;
      const active = chapters.findIndex((section) => {
        const rect = section.getBoundingClientRect();
        return rect.top <= offset && rect.bottom > offset;
      });
      setCurrent(active);
    }
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, []);
  return (
    <aside>
      <nav aria-label="On this page">
        {ready && (
          <button
            className="chapter-toggle"
            type="button"
            aria-expanded={expanded}
            aria-controls="chapter-links"
            onClick={() => setExpanded(!expanded)}
          >
            On this page <Icon name={expanded ? "minus" : "plus"} />
          </button>
        )}
        <div id="chapter-links">
          <div className="eyebrow">On this page</div>
          {sections.map((s, i) => (
            <a
              href={"#section-" + (i + 1)}
              key={s.title}
              aria-current={current === i ? "location" : undefined}
              onClick={() => setExpanded(false)}
            >
              {s.title}
            </a>
          ))}
        </div>
      </nav>
    </aside>
  );
}
export function Article() {
  const { page } = useContext(Context);
  const rest = page.sections.slice(1);
  const next = rest.at(-1).title === "Explore next" ? rest.pop() : null;
  const guides = page.id === 38 ? rest.splice(0, 2) : null;
  const explorer = page.id === 2 ? rest.shift() : null;
  return (
    <>
      {explorer && (
        <Section className="catalog">
          <h2>{explorer.title}</h2>
          <Explorer items={explorer.blocks[0].list} />
        </Section>
      )}
      {guides && (
        <Section className="catalog">
          <GuideCards items={guides} />
        </Section>
      )}
      <div className="wrap reading">
        {rest.length > 2 && <ChapterNav sections={rest} />}
        <div className="chapters">
          {rest.map((s, i) => (
            <section
              className="chapter reveal"
              id={"section-" + (i + 1)}
              key={s.title}
            >
              <h2>{s.title}</h2>
              {page.id === 9 && i === 0 ? (
                <div className="choices">
                  {s.blocks[0].list.map((items, j) => (
                    <div
                      key={j}
                      className={
                        items.filter((item) => item.href).length === 1
                          ? "single-choice"
                          : undefined
                      }
                    >
                      <Icon name="arrow" />
                      <Blocks blocks={[{ text: items }]} />
                    </div>
                  ))}
                </div>
              ) : (
                <Blocks blocks={s.blocks} />
              )}
              {s.groups.length > 0 && <SubSections items={s.groups} />}
            </section>
          ))}
        </div>
      </div>
      {next && <Next section={next} />}
    </>
  );
}

export function FAQ() {
  const {
    page: { sections: s },
  } = useContext(Context);
  const group = (title, items) => (
    <Section key={title} className="q-section">
      <div className="split">
        <h2>{title}</h2>
        <div className="questions">
          {items.map((item) => (
            <Question section={item} key={item.title} />
          ))}
        </div>
      </div>
    </Section>
  );
  return (
    <>
      {group("Getting started", s.slice(1, 7))}
      {group(s[7].title, s[7].groups)}
      {group(s[8].title, [...s[8].groups, ...s.slice(9, -1)])}
      <Next section={s.at(-1)} />
    </>
  );
}
export function About() {
  const {
    page: {
      sections: [, history, meaning],
    },
  } = useContext(Context);
  return (
    <>
      <Section className="growth">
        <div className="split">
          <h2>{history.title}</h2>
          <Blocks blocks={history.blocks} />
        </div>
        <div className="timeline">
          {[
            ["2009", "Seven founding clients"],
            ["2019", "375+ companies served"],
            ["2024", "700+ business relationships"],
          ].map(([n, t]) => (
            <div key={n}>
              <i />
              <strong>{n}</strong>
              {t}
            </div>
          ))}
        </div>
      </Section>
      <Section className="blue purpose">
        <div className="split">
          <h2>{meaning.title}</h2>
          <Blocks blocks={meaning.blocks} />
        </div>
        <div className="ribbon" aria-hidden="true">
          <div className="ribbon-track">
            {[0, 1].map((i) => (
              <div key={i}>
                {[
                  "Accounting & Advisory",
                  "Loans & Financing",
                  "Growth with Purpose",
                ].map((t) => (
                  <span key={t}>
                    {t}
                    <Icon name="star" size={27} />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}
export function Process() {
  const { page, ready } = useContext(Context);
  const steps = page.sections.slice(1),
    rail = useRef(null);
  const [index, setIndex] = useState(0);
  // The first and last cards sit flush with the rail. The rest snap to the centre.
  function snapOffset(el, child) {
    const centre = child.offsetLeft - (el.clientWidth - child.offsetWidth) / 2;
    return Math.max(0, Math.min(el.scrollWidth - el.clientWidth, centre));
  }
  function syncStep() {
    const el = rail.current;
    const distances = Array.from(el.children, (child) =>
      Math.abs(snapOffset(el, child) - el.scrollLeft),
    );
    setIndex(distances.indexOf(Math.min(...distances)));
  }
  React.useEffect(() => {
    const observer = new ResizeObserver(syncStep);
    observer.observe(rail.current);
    observer.observe(rail.current.firstElementChild);
    return () => observer.disconnect();
  }, []);
  function go(i) {
    const el = rail.current;
    if (el.getBoundingClientRect().top < 74)
      el.scrollIntoView({ block: "start", inline: "nearest" });
    el.scrollTo({ left: snapOffset(el, el.children[i]) });
  }
  return (
    <Section className="process">
      <div className="rail-controls" hidden={!ready}>
        <span aria-live="polite" aria-atomic="true">
          {num(index + 1)} / {num(steps.length)}
        </span>
        <button
          type="button"
          disabled={!index}
          aria-label="Previous step"
          onClick={() => go(index - 1)}
        >
          <Icon name="left" />
        </button>
        <button
          type="button"
          disabled={index === steps.length - 1}
          aria-label="Next step"
          onClick={() => go(index + 1)}
        >
          <Icon name="right" />
        </button>
      </div>
      <div
        className={ready ? "steps" : "steps basic-steps"}
        ref={rail}
        onScroll={syncStep}
      >
        {steps.map((s, i) => (
          <article
            key={s.title}
            className={"card step" + (index === i ? " selected" : "")}
          >
            <div className="step-top">
              <span>{num(i + 1)}</span>
              <Icon
                name={["search", "chart", "layers", "check", "people"][i]}
                size={28}
              />
            </div>
            <h2>{s.title.replace(/^\d+\. /, "")}</h2>
            <Blocks blocks={s.blocks} />
          </article>
        ))}
      </div>
      <div className="step-dots" hidden={!ready}>
        {steps.map((s, i) => (
          <button
            type="button"
            aria-label={s.title}
            aria-current={index === i ? "step" : undefined}
            key={s.title}
            className={index === i ? "active" : ""}
            onClick={() => go(i)}
          />
        ))}
      </div>
    </Section>
  );
}
