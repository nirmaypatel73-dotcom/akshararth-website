import React, { useState, useContext, useEffect, useRef } from "react";
import { Icon, Context, Section, Blocks, topicFor } from "./ui.jsx";

const other = "Help me decide";
const topics = ["Accounting", "Loans", "Finance", other];
const phonePattern = String.raw`(?=(?:\D*\d){7,15}\D*$)\+?(?:[0-9 .\-]|\([0-9 ]+\))+`;
const emailPattern = String.raw`[^@\s]+@[^@\s.]+(?:\.[^@\s.]+)+`;

function validationMessage(field) {
  switch (field.name) {
    case "name":
      return "Enter your name.";
    case "city":
      return "Enter your city for this financing enquiry.";
    case "contact":
      return field.type === "email"
        ? "Enter an email address such as name@example.com."
        : "Enter a phone number with 7 to 15 digits. Use + only at the start.";
    case "message":
      return "Describe what you need help with.";
    case "consent":
      return "Select the checkbox to allow Akshararth to contact you.";
  }
}

function Draft({ body, contacts, failed, failure }) {
  const [copy, setCopy] = useState("");
  const backup = useRef(null);
  const feedback = useRef(null);
  useEffect(() => {
    if (feedback.current.getBoundingClientRect().bottom > window.innerHeight)
      feedback.current.scrollIntoView({ block: "nearest" });
  }, []);
  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(body);
      setCopy("copied");
    } catch {
      setCopy("manual");
      requestAnimationFrame(() => {
        backup.current?.focus();
        backup.current?.select();
      });
    }
  }
  return (
    <div ref={feedback}>
      <p>
        {failed
          ? failure + " You can also copy your message and email it to"
          : "Send the draft in your email app to complete your enquiry. If the app didn’t open, copy your message and email it to"}{" "}
        <a href={contacts[1].href}>{contacts[1].label}</a> or{" "}
        <a href={contacts[0].href}>{contacts[0].label}</a>.
      </p>
      <button type="button" className="btn outline" onClick={copyMessage}>
        {copy === "copied" ? "Message copied" : "Copy message"}
        <Icon name={copy === "copied" ? "check" : "copy"} size={18} />
      </button>
      {copy === "manual" && (
        <label>
          Copy the selected text into your email app
          <textarea ref={backup} readOnly value={body} rows={6} />
        </label>
      )}
    </div>
  );
}
const oldServices = {
  "Accounting & Bookkeeping": 3,
  "Audit, Assurance & Compliance": 4,
  "Taxation & GST": 5,
  "CFO & Strategic Finance": 6,
  "Start-up & MSME Solutions": 7,
  "M&A, IPO & Capital Markets": 8,
  "Business & Working Capital Loans": 12,
  "Project & Trade Finance": 22,
  "Property-Backed Financing": 18,
  "Machinery & Industrial Financing": 17,
  "MSME & Start-up Financing": 15,
  "Supply Chain & Debt Solutions": 27,
};
export function Contact() {
  const {
    page: { sections: s, form },
    contacts,
    directory,
    ready,
  } = useContext(Context);
  const [service, choose] = useState(other);
  const [origin, setOrigin] = useState("");
  const [channel, setChannel] = useState("Email");
  const [details, setDetails] = useState({ Email: "", Phone: "", city: "" });
  const [draft, setDraft] = useState("");
  const [errors, setErrors] = useState({});
  const [failed, setFailed] = useState(false);
  const city = service === "Loans" || service === "Finance";
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const value = params.get("service");
    const from = directory.find(
      (p) =>
        p.id === Number(params.get("from")) ||
        p.id === oldServices[value] ||
        p.label === value,
    );
    const topic = topics.includes(value) ? value : topicFor(from);
    choose(topic);
    if (from && topicFor(from) === topic && from.id !== 42)
      setOrigin(from.label);
  }, []);
  function remember(field, value) {
    setDetails((previous) => ({ ...previous, [field]: value }));
  }
  function fieldProps(name) {
    return {
      name,
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": errors[name] ? name + "-error" : undefined,
    };
  }
  function errorFor(name) {
    return (
      errors[name] && (
        <span className="error" id={name + "-error"}>
          {errors[name]}
        </span>
      )
    );
  }
  function prepare(e) {
    e.preventDefault();
    const invalid = Array.from(e.currentTarget.elements).filter(
      (field) => field.willValidate && !field.validity.valid,
    );
    if (invalid.length) {
      setErrors(
        Object.fromEntries(
          invalid.map((field) => [field.name, validationMessage(field)]),
        ),
      );
      requestAnimationFrame(() => {
        invalid[0].focus({ preventScroll: true });
        invalid[0].scrollIntoView({ block: "center", behavior: "instant" });
      });
      return;
    }
    const fields = new FormData(e.currentTarget);
    const topic = service + (origin ? " — " + origin : "");
    const body = [
      "Name: " + fields.get("name").trim(),
      channel + ": " + fields.get("contact").trim(),
      "Service: " + topic,
      ...(city ? ["City: " + fields.get("city").trim()] : []),
      "",
      fields.get("message").trim(),
      "",
      form.consent,
    ].join("\r\n");
    const href =
      contacts[1].href +
      "?subject=" +
      encodeURIComponent("Akshararth enquiry — " + topic) +
      "&body=" +
      encodeURIComponent(body);
    setDraft(body);
    try {
      window.location.assign(href);
    } catch {
      setFailed(true);
    }
  }
  const [name, how, topic, where, message] = form.fields;
  return (
    <Section className="contact-section">
      <div className="contact-grid">
        <div className="contact-info">
          <h2>{s[1].title}</h2>
          <div className="contact-links">
            {contacts.map((l, i) => (
              <a key={l.href} href={l.href}>
                <Icon name={i ? "mail" : "phone"} size={19} />
                {l.label}
              </a>
            ))}
          </div>
          {s.slice(2).map((b) => (
            <div key={b.title}>
              <h2>{b.title}</h2>
              <Blocks blocks={b.blocks} />
            </div>
          ))}
        </div>
        <form
          id="enquiry"
          method="post"
          noValidate
          onSubmit={prepare}
          onChange={({ target }) => {
            setDraft("");
            setFailed(false);
            const key =
              target.name === "channel"
                ? "contact"
                : target.name === "service"
                  ? "city"
                  : target.name;
            if (errors[key]) setErrors({ ...errors, [key]: undefined });
          }}
        >
          {!ready && (
            <div className="form basic-contact">
              <h2 className="full">{form.title}</h2>
              <a className="btn full" href={contacts[1].href}>
                Enquire by email <Icon name="mail" />
              </a>
            </div>
          )}
          <fieldset className="form" disabled={!ready}>
            <h2 className="full">{form.title}</h2>
            <label className="full">
              {topic[0]}
              <select
                name="service"
                value={service}
                onChange={(e) => {
                  choose(e.target.value);
                  setOrigin("");
                }}
              >
                {topics.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            {origin && (
              <p className="full origin">
                Regarding {origin}{" "}
                <button
                  type="button"
                  onClick={() => {
                    setOrigin("");
                    setDraft("");
                    setFailed(false);
                  }}
                >
                  Remove
                </button>
              </p>
            )}
            <label className={city ? "" : "full"}>
              {name[0]}
              <input
                required
                autoComplete="name"
                {...fieldProps("name")}
                maxLength={80}
                pattern=".*\S.*"
              />
              {errorFor("name")}
            </label>
            {city && (
              <label>
                {where[0]}
                <input
                  required
                  {...fieldProps("city")}
                  value={details.city}
                  onChange={(e) => remember("city", e.target.value)}
                  autoComplete="address-level2"
                  maxLength={70}
                  pattern=".*\S.*"
                />
                {errorFor("city")}
              </label>
            )}
            <label>
              {how[0]}
              <select
                name="channel"
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
              >
                <option>Email</option>
                <option>Phone</option>
              </select>
            </label>
            <label>
              {channel}
              <input
                key={channel}
                type={channel === "Email" ? "email" : "tel"}
                pattern={channel === "Phone" ? phonePattern : emailPattern}
                {...fieldProps("contact")}
                value={details[channel]}
                onChange={(e) => remember(channel, e.target.value)}
                autoComplete={channel === "Email" ? "email" : "tel"}
                required
                maxLength={100}
              />
              {errorFor("contact")}
            </label>
            <label className="full">
              {message[0]}
              <textarea
                {...fieldProps("message")}
                rows={4}
                placeholder={message[1]}
                required
                maxLength={600}
                onInput={(e) =>
                  e.currentTarget.setCustomValidity(
                    e.currentTarget.value.trim()
                      ? ""
                      : "Please describe your question.",
                  )
                }
              />
              {errorFor("message")}
            </label>
            <div className="full">
              <label className="consent">
                <input type="checkbox" required {...fieldProps("consent")} />
                {form.consent}
              </label>
              {errorFor("consent")}
            </div>
            <p className="full demo-note">
              This preview opens a draft in your email app. Review it and send
              it there. The website doesn’t store your details.
            </p>
            <button type="submit" className="btn full">
              {form.button}
              <Icon name="mail" size={17} />
            </button>
            <div className="full draft" role="status">
              {draft && (
                <Draft
                  body={draft}
                  contacts={contacts}
                  failed={failed}
                  failure={form.failure}
                />
              )}
            </div>
          </fieldset>
        </form>
      </div>
    </Section>
  );
}
