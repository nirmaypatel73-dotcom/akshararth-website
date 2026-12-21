import React, {
  useContext,
  createContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { paths } from "./icons.js";
export const Context = createContext(null);
export const num = (n) => String(n).padStart(2, "0");
export const topicFor = (p) =>
  ["Accounting", "Loans", "Finance"].includes(p?.menu)
    ? p.menu
    : "Help me decide";

export function Icon({ name = "arrow", size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={paths[name] || paths.arrow} />
    </svg>
  );
}
export function Button({ href, children, outline = false }) {
  return (
    <a className={"btn" + (outline ? " outline" : "")} href={href}>
      {children}
      <Icon />
    </a>
  );
}
export function Section({ id, className = "", children }) {
  return (
    <section id={id} className={"reveal " + className}>
      <div className="wrap">{children}</div>
    </section>
  );
}
export function Photo({ name = "records", hero = false }) {
  return (
    <div className="photo">
      <img
        src={"/photos/" + name + ".jpg"}
        alt=""
        loading={hero ? "eager" : "lazy"}
        fetchPriority={hero ? "high" : "auto"}
      />
    </div>
  );
}
export function H1({ title }) {
  const hit = title.match(
    /Ahmedabad|Purpose|Akshararth|GST|business finance|working capital|accounting|finance|advisory|loans?|credit|consultation|[\w]+(?=\??$)/i,
  );
  if (!hit) return <h1>{title}</h1>;
  const word = title.endsWith("Ahmedabad") ? "Ahmedabad" : hit[0],
    at = title.indexOf(word);
  return (
    <h1>
      {title.slice(0, at)}
      <span className="keyword">{word}</span>
      {title.slice(at + word.length)}
    </h1>
  );
}
function Inline({ items }) {
  return items.map((item, i) =>
    typeof item === "string" ? (
      item
    ) : item.strong ? (
      <strong key={i}>
        <Inline items={item.strong} />
      </strong>
    ) : (
      <a href={item.href} key={i}>
        {item.label}
      </a>
    ),
  );
}
export function Blocks({ blocks }) {
  return (
    <div className="copy">
      {blocks.map((b, i) => {
        if (b.text)
          return (
            <p key={i}>
              <Inline items={b.text} />
            </p>
          );
        if (b.links)
          return (
            <div className="practice-links" key={i}>
              {b.links.map((l) => (
                <a key={l.href} href={l.href}>
                  {l.label}
                  <Icon size={17} />
                </a>
              ))}
            </div>
          );
        if (b.table)
          return (
            <div
              className="table-area"
              role="region"
              tabIndex={0}
              aria-label={b.table[0].map((c) => c[0]).join(", ")}
              key={i}
            >
              <table>
                <thead>
                  <tr>
                    {b.table[0].map((c, j) => (
                      <th scope="col" key={j}>
                        <Inline items={c} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {b.table.slice(1).map((row, k) => (
                    <tr key={k}>
                      {row.map((c, j) => (
                        <td key={j}>
                          <Inline items={c} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        if (b.list)
          return (
            <ul
              className={b.list.length > 4 ? "checks multi" : "checks"}
              key={i}
            >
              {b.list.map((row, j) => (
                <li key={j}>
                  <Icon size={16} name="right" />
                  <span>
                    <Inline items={row} />
                  </span>
                </li>
              ))}
            </ul>
          );
      })}
    </div>
  );
}
export function Question({ section }) {
  return (
    <details>
      <summary>
        {section.title}
        <Icon name="plus" />
      </summary>
      <Blocks blocks={section.blocks} />
    </details>
  );
}
export function Call() {
  const { enquiry, page } = useContext(Context);
  return <Button href={enquiry}>{page.action}</Button>;
}

function byGroup(items, property) {
  return [...new Set(items.map((p) => p[property]))].map((name) => [
    name,
    items.filter((p) => p[property] === name),
  ]);
}
export function Header() {
  const { page, directory, enquiry } = useContext(Context);
  const [open, setOpen] = useState(false),
    [panel, setPanel] = useState("");
  const header = useRef(null),
    burger = useRef(null);
  function close() {
    setOpen(false);
    setPanel("");
  }
  useEffect(() => {
    function outside(e) {
      if (!header.current.contains(e.target)) close();
    }
    function escape(e) {
      if (e.key !== "Escape") return;
      if (panel) {
        header.current
          .querySelector('[aria-controls="group-' + panel + '"]')
          .focus();
        setPanel("");
      } else if (open) {
        burger.current.focus();
        close();
      }
    }
    const media = matchMedia("(max-width:1050px)");
    media.addEventListener("change", close);
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      media.removeEventListener("change", close);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [panel, open]);
  return (
    <>
      <a className="skip" href="#main-content">
        Skip to content
      </a>
      <header ref={header}>
        <div className="nav-wrap">
          <a href="/" className="logo" aria-label="Akshararth home">
            <img
              src="/assets/logo.png"
              alt="Akshararth"
              width="324"
              height="72"
            />
          </a>
          <button
            ref={burger}
            type="button"
            className={"hamburger" + (open ? " open" : "")}
            aria-expanded={open}
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-controls="navigation"
            onClick={() => (open ? close() : setOpen(true))}
          >
            <span />
            <span />
            <span />
          </button>
          <nav
            id="navigation"
            aria-label="Main navigation"
            className={"primary" + (open ? " showing" : "")}
          >
            {byGroup(directory, "menu")
              .filter(([name]) => name !== "Contact")
              .map(([name, items], i) => {
                const active = page.menu === name,
                  expanded = panel === name,
                  groups = byGroup(items, "group");
                const top = "top-link" + (active ? " active" : "");
                return name === "Home" ? (
                  <a
                    className={top}
                    key={name}
                    aria-current={active ? "page" : undefined}
                    href="/"
                  >
                    <small>01</small>Home
                  </a>
                ) : (
                  <div className="menu-group" key={name}>
                    <button
                      type="button"
                      className={top}
                      aria-expanded={expanded}
                      aria-controls={"group-" + name}
                      onClick={(e) => {
                        setPanel(expanded ? "" : name);
                        if (open && !expanded) {
                          const el = e.currentTarget;
                          requestAnimationFrame(() =>
                            el.scrollIntoView({ block: "nearest" }),
                          );
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowDown") {
                          e.preventDefault();
                          setPanel(name);
                          requestAnimationFrame(() =>
                            document
                              .querySelector("#group-" + name + " a")
                              ?.focus(),
                          );
                        }
                      }}
                    >
                      <small>{num(i + 1)}</small>
                      {name}
                      <Icon name="right" size={15} />
                    </button>
                    <div
                      id={"group-" + name}
                      className={"dropdown cols-" + groups.length}
                      hidden={!expanded}
                    >
                      {groups.map(([group, pages]) => (
                        <div key={group}>
                          <div className="eyebrow">{group}</div>
                          {pages.map((p) => (
                            <a
                              href={p.path}
                              key={p.id}
                              aria-current={
                                page.id === p.id ? "page" : undefined
                              }
                            >
                              {p.label}
                              <Icon size={16} />
                            </a>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            <a
              className={"btn contact-nav" + (page.id === 42 ? " active" : "")}
              href={enquiry}
              aria-current={page.id === 42 ? "page" : undefined}
            >
              Contact
              <Icon size={18} />
            </a>
          </nav>
        </div>
        <div className="progress" />
      </header>
    </>
  );
}
export function Footer() {
  const { directory, contacts, address, enquiry, disclaimer } =
    useContext(Context);
  return (
    <footer className="blue brand-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <a href="/" className="footer-logo" aria-label="Akshararth home">
              <img
                src="/assets/logo.png"
                width="324"
                height="72"
                alt="Akshararth"
              />
            </a>
            <h2>
              Growth with <br />
              Purpose<span>.</span>
            </h2>
            <p>Ahmedabad, Gujarat.</p>
            <Button href={enquiry}>Contact Akshararth</Button>
          </div>
          <nav aria-label="Footer navigation">
            <h3>Explore</h3>
            <div className="footer-links">
              {byGroup(directory, "menu").map(([menu, [item]]) => (
                <a key={menu} href={menu === "Contact" ? enquiry : item.path}>
                  <Icon name="right" size={14} />
                  {menu}
                </a>
              ))}
            </div>
          </nav>
          <div className="footer-contact">
            <h3>Get in touch</h3>
            <div className="footer-row">
              <Icon name="pin" />
              <span>{address}</span>
            </div>
            {contacts.map((c, i) => (
              <div key={c.href} className="footer-row">
                <Icon name={i ? "mail" : "phone"} />
                <a href={c.href}>{c.label}</a>
              </div>
            ))}
            <a
              href="https://wa.me/919316516654"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-outline"
            >
              <Icon name="chat" size={17} />
              Chat on WhatsApp
              <Icon size={14} />
            </a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>{disclaimer}</p>
          <div className="footer-bottom-row">
            <span>© 2026 Akshararth. All rights reserved.</span>
            <a href="#top" className="footer-outline">
              Back to top
              <Icon name="up" size={17} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
