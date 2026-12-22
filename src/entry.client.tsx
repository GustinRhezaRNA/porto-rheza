import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router/dom";

// Hosting CDNs (notably Netlify Edge) inject a leading newline text node and an
// HTML comment ("<!-- This site is hosted on Netlify... -->") directly inside
// <head>. Because React Router hydrates `document` from <html>, those injected
// nodes shift React 19's <head> hydration cursor and trigger React error #418.
// Strip any stray non-React comments and whitespace-only text nodes under
// <head> / <html> right before hydration starts.
const REACT_BOUNDARY_RE = /^(\$|\/\$|\$\?|\$!|\$~|&|\/&)/;
for (const parent of [document.documentElement, document.head]) {
  if (!parent) continue;
  for (const node of Array.from(parent.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE && !node.nodeValue?.trim()) {
      node.remove();
    } else if (
      node.nodeType === Node.COMMENT_NODE &&
      !REACT_BOUNDARY_RE.test(node.nodeValue ?? "")
    ) {
      node.remove();
    }
  }
}

hydrateRoot(
  document,
  <StrictMode>
    <HydratedRouter />
  </StrictMode>,
);
