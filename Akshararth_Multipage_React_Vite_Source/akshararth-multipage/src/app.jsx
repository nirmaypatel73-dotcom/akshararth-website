import React from "react";
import { Header, Footer, Context, Section, Button, topicFor } from "./ui.jsx";
import { Home, Article, FAQ, About, Process, Opening } from "./pages.jsx";
import { Contact } from "./contact.jsx";

export function App({ page, shared }) {
  // Before hydration, use native links and disclosures that also work without JS.
  const [ready, setReady] = React.useState(false);
  React.useEffect(() => setReady(true), []);
  const Body =
    { 35: Article, 36: About, 37: Process, 41: FAQ, 42: Contact }[page.id] ||
    Article;
  const service = topicFor(page);
  const enquiry =
    page.id === 42
      ? "#enquiry"
      : "/contact/" +
        (service === "Help me decide"
          ? ""
          : "?service=" + service + "&from=" + page.id);
  return (
    <Context.Provider value={{ ...shared, page, enquiry, ready }}>
      <Header />
      <main id="main-content" tabIndex="-1">
        {page.id === 1 ? (
          <Home />
        ) : !page.id ? (
          <Section>
            <h1>Page not found</h1>
            <div className="actions">
              <Button href="/">Back to home</Button>
            </div>
          </Section>
        ) : (
          <>
            <Opening />
            <Body />
          </>
        )}
      </main>
      <Footer />
    </Context.Provider>
  );
}
