import { useEffect } from "react";

const SITE_URL = "https://ronald-delacruz.pe";

function upsertMeta(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertLink(rel, href) {
  if (!href) return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

/** SEOHead injects title, meta, OpenGraph, Twitter + JSON-LD @graph. */
export default function SEOHead({ title, description, path = "/", image, jsonld = [] }) {
  useEffect(() => {
    const fullTitle = title ? `${title} | Ronald De la Cruz` : "Ronald De la Cruz | Executive Media & AI Leader";
    const canonical = `${SITE_URL}${path}`;
    const img = image || "https://ronald-delacruz.pe/wp-content/uploads/2024/09/ronald-de-lla-cruz-bio-912x1024.webp";
    document.title = fullTitle;
    upsertMeta("name", "description", description);
    upsertLink("canonical", canonical);
    upsertMeta("property", "og:title", fullTitle);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:type", "website");
    upsertMeta("property", "og:url", canonical);
    upsertMeta("property", "og:image", img);
    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:title", fullTitle);
    upsertMeta("name", "twitter:description", description);
    upsertMeta("name", "twitter:image", img);

    const graph = Array.isArray(jsonld) ? jsonld : [jsonld];
    let script = document.getElementById("rdc-jsonld");
    if (!script) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = "rdc-jsonld";
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": [personNode(), organizationNode(), ...graph] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, description, path, image, JSON.stringify(jsonld)]);
  return null;
}

export function personNode() {
  return {
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: "Ronald De la Cruz",
    jobTitle: "COO & VP de Medios en Grupo P Latam",
    description: "Executive Media & AI Leader. Consultor estratégico de medios, analítica e inteligencia artificial.",
    image: "https://ronald-delacruz.pe/wp-content/uploads/2024/09/ronald-de-lla-cruz-bio-912x1024.webp",
    email: "HOLA@RONALD-DELACRUZ.PE",
    telephone: "+51 985 195 999",
    url: SITE_URL,
    worksFor: { "@type": "Organization", name: "Grupo P Latam", url: "https://grupo-p.com/" },
    alumniOf: [
      { "@type": "CollegeOrUniversity", name: "Universidad de San Martín de Porres (USMP)" },
      { "@type": "CollegeOrUniversity", name: "University of Cambridge" },
    ],
    knowsAbout: ["Marketing Digital", "Google Ads", "Meta Ads", "Analítica Web", "GA4", "Compra Programática", "Inteligencia Artificial"],
  };
}

export function organizationNode() {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "Ronald De la Cruz",
    url: SITE_URL,
    logo: "https://ronald-delacruz.pe/wp-content/uploads/2024/09/ronald-de-lla-cruz-bio-912x1024.webp",
    founder: { "@id": `${SITE_URL}/#person` },
    contactPoint: { "@type": "ContactPoint", email: "HOLA@RONALD-DELACRUZ.PE", telephone: "+51 985 195 999", contactType: "customer support" },
  };
}

export function articleNode(a) {
  return {
    "@type": "BlogPosting",
    headline: a.title,
    description: a.tldr || a.excerpt,
    image: a.hero_image,
    datePublished: a.date,
    articleSection: a.category,
    author: { "@id": `${SITE_URL}/#person` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    mainEntityOfPage: `${SITE_URL}/${a.slug}/`,
  };
}

export function faqNode(faqs) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
}

export function softwareAppNode(tools) {
  return tools.map((t) => ({
    "@type": "SoftwareApplication",
    name: t.name,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description: t.description,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    author: { "@id": `${SITE_URL}/#person` },
  }));
}
