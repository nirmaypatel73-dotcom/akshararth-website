import React, { useState, useContext, useEffect } from "react";
import { Icon, Context, Section, Blocks, topicFor } from "./ui.jsx";

const other = "Help me decide";
const topics = ["Accounting", "Loans", "Finance", other];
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
  } = useContext(Context);
  const [service, choose] = useState(other);
  const [origin, setOrigin] = useState("");
  const [channel, setChannel] = useState("Email");
  const [details, setDetails] = useState({ Email: "", Phone: "", city: "" });
  const [draft, setDraft] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const city = service === "Loans" || service === "Finance";
  useEffect(() => {
    setReady(true);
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
  function prepare(e) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    const topic = service + (origin ? " — " + origin : "");
    const body = [
      "Name: " + fields.get("name"),
      channel + ": " + fields.get("contact"),
      "Service: " + topic,
      ...(city ? ["City: " + fields.get("city")] : []),
      "",
      fields.get("message"),
      "",
      form.consent,
    ].join("\r\n");
    const href =
      contacts[1].href +
      "?subject=" +
      encodeURIComponent("Akshararth enquiry — " + topic) +
      "&body=" +
      encodeURIComponent(body);
    setDraft(true);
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
          onSubmit={prepare}
          onChange={() => {
            setDraft(false);
            setFailed(false);
          }}
        >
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
                    setDraft(false);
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
                name="name"
                maxLength={80}
                pattern=".*\S.*"
              />
            </label>
            {city && (
              <label>
                {where[0]}
                <input
                  required
                  name="city"
                  value={details.city}
                  onChange={(e) => remember("city", e.target.value)}
                  autoComplete="address-level2"
                  maxLength={70}
                  pattern=".*\S.*"
                />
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
                pattern={
                  channel === "Phone"
                    ? String.raw`(?=(?:\D*\d){7,15}\D*$)[+0-9 .\(\)\-]+`
                    : undefined
                }
                name="contact"
                value={details[channel]}
                onChange={(e) => remember(channel, e.target.value)}
                autoComplete={channel === "Email" ? "email" : "tel"}
                required
                maxLength={100}
              />
            </label>
            <label className="full">
              {message[0]}
              <textarea
                name="message"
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
            </label>
            <label className="full consent">
              <input type="checkbox" required name="consent" />
              {form.consent}
            </label>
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
                <p>
                  {failed
                    ? form.failure
                    : "Send the draft in your email app to complete your enquiry. If it didn’t open, your message is still here."}{" "}
                  <a href={contacts[1].href}>{contacts[1].label}</a> or{" "}
                  <a href={contacts[0].href}>{contacts[0].label}</a>.
                </p>
              )}
            </div>
          </fieldset>
        </form>
      </div>
    </Section>
  );
}
