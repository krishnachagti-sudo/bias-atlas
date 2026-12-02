// Search index policy (src/data/index-policy.json). Decided 2 Dec 2026 after
// the 26-27 Nov Google drop: templated sections that earned almost nothing are
// kept live for readers and links, but marked noindex,follow and left out of
// the sitemap. The section index itself stays indexed, and so does every page
// on the keep list (pages that showed real search demand).

export function makeIndexPolicy(policy) {
  const sections = (policy && policy.sections) || [];
  const keep = new Set((policy && policy.keep) || []);
  return function noindexed(key) {
    if (keep.has(key)) return false;
    return sections.some((s) => key.startsWith(s) && key !== s);
  };
}

const ROBOTS = /<meta name="robots" content="[^"]*">/;

export function applyNoindex(html) {
  return ROBOTS.test(html)
    ? html.replace(ROBOTS, '<meta name="robots" content="noindex, follow">')
    : html.replace('</head>', '<meta name="robots" content="noindex, follow">\n</head>');
}
