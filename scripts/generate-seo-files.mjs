// Generates robots.txt, sitemap.xml, llms.txt, and .well-known/ard.json into
// build/client after the build. Routes and project listings are derived from
// src/data/projects.ts (the same source react-router.config.ts uses for
// prerendering), so adding a project automatically updates every discovery file.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SITE = "https://gustinrheza.com";
const OUT = "build/client";

// projects.ts is TypeScript; pull each project's metadata strictly so malformed
// matches fail loudly instead of silently producing incomplete discovery files.
const source = readFileSync("src/data/projects.ts", "utf8");
const slugs = [...source.matchAll(/^\s{4}slug:\s*"([^"]+)"/gm)].map((m) => m[1]);
const titles = [...source.matchAll(/^\s{4}title:\s*"([^"]+)"/gm)].map((m) => m[1]);
const years = [...source.matchAll(/^\s{4}year:\s*"([^"]+)"/gm)].map((m) => m[1]);
const categories = [...source.matchAll(/^\s{4}category:\s*"([^"]+)"/gm)].map(
  (m) => m[1],
);

if (
  slugs.length === 0 ||
  slugs.length !== titles.length ||
  slugs.length !== years.length ||
  slugs.length !== categories.length
) {
  throw new Error(
    "generate-seo-files: failed to extract aligned project metadata from src/data/projects.ts",
  );
}

const projectSummaries = slugs.map((slug, i) => ({
  slug,
  title: titles[i],
  year: years[i],
  category: categories[i],
  url: `${SITE}/projects/${slug}`,
}));

const today = new Date().toISOString().split("T")[0];
const updatedAtIso = `${today}T00:00:00Z`;

const urls = [
  { loc: `${SITE}/`, priority: "1.0", changefreq: "monthly" },
  ...projectSummaries.map((p) => ({
    loc: p.url,
    priority: "0.8",
    changefreq: "yearly",
  })),
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    ({ loc, priority, changefreq }) =>
      `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`,
  )
  .join("\n")}
</urlset>
`;

const robots = `User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
Agentmap: ${SITE}/.well-known/ard.json
`;

// llmstxt.org compliant Markdown index for AI assistants & crawlers
const llmsTxt = `# Gustin Rheza - Software Engineer Portfolio

> Portfolio of Gustin Rheza, an Indonesia-based Software Engineer focused on end-to-end product engineering across React, Next.js, TypeScript, NestJS, FastAPI, GraphQL, PostgreSQL, Redis, and Docker.

## Primary Pages

- [Home](${SITE}/): Full portfolio showcasing engineering principles, selected work, capabilities, career timeline, and contact channels.
- [XML Sitemap](${SITE}/sitemap.xml): Canonical list of all public pages and case studies.
- [Agentic Resource Discovery Manifest](${SITE}/.well-known/ard.json): Machine-readable ARD catalog for AI agents and registries.

## Selected Case Studies

${projectSummaries
  .map(
    (p) =>
      `- [${p.title}](${p.url}): ${p.category} (${p.year}) case study detailing architecture, problem statement, solution, and technical stack.`,
  )
  .join("\n")}

## Contact & Profiles

- [Email](mailto:rezarna4@gmail.com): Direct contact for software engineering projects and collaborations.
- [GitHub](https://github.com/GustinRhezaRNA): Public repositories and software engineering work.
- [LinkedIn](https://www.linkedin.com/in/gustin-rheza): Professional experience and engineering background.
- [GitLab](https://gitlab.com/rezarna4): Additional source repositories.
`;

// Agentic Resource Discovery (ARD v0.91) compliant manifest
const ardManifest = {
  $schema:
    "https://agenticresourcediscovery.org/schemas/v0.91/ard-manifest.schema.json",
  specVersion: "0.91",
  host: {
    displayName: "Gustin Rheza Portfolio",
    identifier: "gustinrheza.com",
  },
  entries: [
    {
      identifier: "urn:air:gustinrheza.com:docs:llms-overview",
      displayName: "Gustin Rheza Portfolio Documentation (llms.txt)",
      type: "text/markdown",
      description:
        "Structured Markdown overview of Gustin Rheza's software engineering background, full-stack capabilities, selected case studies, and contact details.",
      version: "1.0.0",
      updatedAt: updatedAtIso,
      url: `${SITE}/llms.txt`,
      tags: ["portfolio", "software-engineering", "full-stack", "case-studies"],
      representativeQueries: [
        "What software engineering projects has Gustin Rheza built?",
        "What is Gustin Rheza's full-stack technology stack?",
        "How can I contact Gustin Rheza for software product engineering?",
      ],
      trustManifest: {
        identity: SITE,
        identityType: "https",
      },
    },
    {
      identifier: "urn:air:gustinrheza.com:catalog:projects-sitemap",
      displayName: "Gustin Rheza Case Studies Sitemap",
      type: "application/xml",
      description:
        "Canonical XML sitemap indexing Gustin Rheza's portfolio home page and all published software engineering case study pages.",
      version: "1.0.0",
      updatedAt: updatedAtIso,
      url: `${SITE}/sitemap.xml`,
      tags: ["sitemap", "case-studies", "projects"],
      representativeQueries: [
        "List all case study pages on Gustin Rheza's portfolio",
        "Find URLs for Gustin Rheza's enterprise and web application projects",
      ],
      trustManifest: {
        identity: SITE,
        identityType: "https",
      },
    },
  ],
};

writeFileSync(join(OUT, "sitemap.xml"), sitemap);
writeFileSync(join(OUT, "robots.txt"), robots);
writeFileSync(join(OUT, "llms.txt"), llmsTxt);

const wellKnownDir = join(OUT, ".well-known");
mkdirSync(wellKnownDir, { recursive: true });
writeFileSync(
  join(wellKnownDir, "ard.json"),
  `${JSON.stringify(ardManifest, null, 2)}\n`,
);

console.log(
  `SEO & Agentic Discovery files written: sitemap.xml (${urls.length} URLs), robots.txt, llms.txt, .well-known/ard.json`,
);
