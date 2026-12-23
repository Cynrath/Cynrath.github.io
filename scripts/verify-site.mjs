#!/usr/bin/env node
/**
 * Site integrity verifier for Cynrath.github.io.
 *
 * Read-only, no dependencies, no network. This repository publishes only the
 * landing page: no product documentation is generated or hosted here.
 * ACKit and bridge documentation are canonical on Docs7
 * (https://cynrath-agent-context-kit.docs7.io/agent-context-kit/), so the verifier guards the
 * remaining surface and fails if local documentation trees return.
 *
 * Checks:
 * - root index.html links Docs7 (ACKit root + bridge guide), loads the
 *   Context7 chat widget for the ACKit library, carries no
 *   local documentation links, and its ACKit/bridge version claims agree
 * - root internal links resolve
 * - ackit-spec-kit-bridge/ tree and both docs generator scripts stay
 *   absent; under agent-context-kit/ only the single Docs7 iframe embed
 *   page may exist (GitHub Pages cannot reverse-proxy)
 * - llms.txt / llms-full.txt / humans.txt / 404.html carry no stale local
 *   documentation URLs and agree with the root version claims
 * - Context7 Ask installed: verification meta + hidden note on every page,
 *   Search sections in both llms files, endpoint from one constant
 * - sitemap.xml contains exactly the root URL; robots.txt advertises it
 *
 * Exit codes: 0 all checks pass, 1 any failure.
 */

import { promises as fsp } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ALLOWED_CONTROLS = new Set([0x09, 0x0a, 0x0d]); // TAB LF CR
const SITE = "https://cynrath.github.io";
const DOCS7 = "https://cynrath-agent-context-kit.docs7.io/agent-context-kit/";
const BRIDGE_DOCS7 = "https://cynrath-agent-context-kit.docs7.io/agent-context-kit/guides/spec-kit-bridge";
const ASK_SITE_KEY = "ask_f9102797bdf4b550932bf2a6";
const ASK_ENDPOINT = `https://context7.com/api/v2/ask?siteKey=${ASK_SITE_KEY}`;
const EMBED_ROOT = `${SITE}/agent-context-kit/`;
const LOCAL_DOC_HOSTS = [
  "cynrath.github.io/ackit-spec-kit-bridge",
];

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteRoot = path.resolve(__dirname, "..");

const failures = [];

function fail(message) {
  failures.push(message);
}

function posix(absolute) {
  return path.relative(siteRoot, absolute).split(path.sep).join("/");
}

async function existsFile(absolute) {
  try {
    const stat = await fsp.stat(absolute);
    return stat.isFile();
  } catch {
    return false;
  }
}

async function existsAny(absolute) {
  try {
    await fsp.stat(absolute);
    return true;
  } catch {
    return false;
  }
}

async function collectFiles(root, extensions) {
  const out = [];
  const queue = [root];
  while (queue.length > 0) {
    const dir = queue.pop();
    let entries;
    try {
      entries = await fsp.readdir(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    entries.sort((a, b) => (a.name < b.name ? -1 : 1));
    for (const entry of entries) {
      if (entry.isSymbolicLink()) continue;
      const absolute = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        queue.push(absolute);
        continue;
      }
      if (!entry.isFile()) continue;
      if (extensions.has(path.extname(entry.name).toLowerCase())) out.push(absolute);
    }
  }
  return out.sort();
}

function extractRefs(html) {
  const refs = [];
  for (const pattern of [/href="([^"]+)"/g, /src="([^"]+)"/g]) {
    let match = pattern.exec(html);
    while (match !== null) {
      refs.push(match[1]);
      match = pattern.exec(html);
    }
  }
  return refs;
}

function isExternal(ref) {
  return /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(ref) || ref.startsWith("//");
}

/** Resolve a site-absolute or page-relative ref to a repo file, or null when not deterministic. */
function resolveRef(ref, pageFile) {
  if (ref === "" || ref.startsWith("#") || ref.startsWith("mailto:") || ref.startsWith("data:")) {
    return null;
  }
  if (isExternal(ref)) return null;
  const bare = ref.split("#")[0].split("?")[0];
  if (bare === "") return null;
  let absolute;
  if (bare.startsWith("/")) {
    absolute = path.join(siteRoot, ...bare.slice(1).split("/"));
  } else {
    absolute = path.resolve(path.dirname(pageFile), ...bare.split("/"));
  }
  const relative = path.relative(siteRoot, absolute);
  if (relative.startsWith("..") || path.isAbsolute(relative)) return null;
  return absolute;
}

async function resolvePage(absolute) {
  if (await existsFile(absolute)) return absolute;
  if (await existsFile(path.join(absolute, "index.html"))) {
    return path.join(absolute, "index.html");
  }
  return null;
}

function scanControls(text) {
  const hits = [];
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i += 1) {
    let col = 0;
    for (const char of lines[i]) {
      col += 1;
      const code = char.codePointAt(0);
      if (code === undefined) continue;
      if ((code < 0x20 && !ALLOWED_CONTROLS.has(code)) || code === 0x7f) {
        const hex = code.toString(16).toUpperCase().padStart(4, "0");
        hits.push(`line ${i + 1}, col ${col}: U+${hex}`);
        if (hits.length >= 5) return hits;
      }
    }
  }
  return hits;
}

async function main() {
  // 1. Root page: same-domain embed links, no external Docs7 navigation, version claims.
  const rootIndexPath = path.join(siteRoot, "index.html");
  const rootHtml = await fsp.readFile(rootIndexPath, "utf8").catch(() => null);
  let ackitVersion;
  let bridgeVersion;
  if (rootHtml === null) {
    fail("root index.html is missing");
  } else {
    if (!rootHtml.includes('href="/agent-context-kit/"')) fail("root index.html does not link the /agent-context-kit/ embed page");
    if (!rootHtml.includes('href="/agent-context-kit/?page=reference/cli"')) fail("root index.html docs cards do not use ?page= embed deep links");
    if (rootHtml.includes('href="https://cynrath-agent-context-kit.docs7.io')) fail("root index.html links externally to Docs7; docs navigation must stay on cynrath.github.io via embed pages");
    if (!rootHtml.includes(`"url":"${EMBED_ROOT}"`)) fail("root JSON-LD AgentContextKit url is not the /agent-context-kit/ embed page");
    if (!rootHtml.includes('"url":"https://cynrath-agent-context-kit.docs7.io/guides/spec-kit-bridge"')) fail("root JSON-LD bridge url is not the Docs7 bridge guide");
    if (!rootHtml.includes("https://github.com/Cynrath/ackit-spec-kit-bridge")) {
      fail("root index.html does not link to the bridge GitHub repo");
    }
    if (!rootHtml.includes('src="https://context7.com/widget.js"')) {
      fail("root index.html does not load the Context7 chat widget");
    }
    if (!rootHtml.includes(`<meta name="context7-site-verification" content="${ASK_SITE_KEY}">`)) {
      fail("root index.html is missing the Context7 Ask verification meta tag");
    }
    if (!rootHtml.includes('data-context7-ask="true"') || !rootHtml.includes("This site has a search endpoint")) {
      fail("root index.html is missing the hidden Context7 Ask search note");
    }
    if (!rootHtml.includes(`siteKey=${ASK_SITE_KEY}&amp;query=`)) {
      fail("root index.html hidden note does not carry the Context7 Ask endpoint");
    }
    if (!rootHtml.includes('data-library="/cynrath/agent-context-kit"')) {
      fail("root index.html Context7 widget does not target the ACKit library");
    }
    if (!rootHtml.includes('src="https://img.shields.io/npm/v/@cynrath/agent-context-kit')) {
      fail("root index.html does not show the auto-updating ACKit npm badge");
    }
    if (!rootHtml.includes('src="https://img.shields.io/npm/v/@cynrath/ackit-spec-kit-bridge')) {
      fail("root index.html does not show the auto-updating bridge npm badge");
    }
    if (!rootHtml.includes('src="https://img.shields.io/github/stars/Cynrath/agent-context-kit')) {
      fail("root index.html does not show the auto-updating GitHub stars badge");
    }
    if (!rootHtml.includes('src="https://img.shields.io/npm/d18m/@cynrath/agent-context-kit')) {
      fail("root index.html does not show the ACKit downloads badge");
    }
    if (!rootHtml.includes('src="https://img.shields.io/npm/d18m/@cynrath/ackit-spec-kit-bridge')) {
      fail("root index.html does not show the bridge downloads badge");
    }
    const mainJs = await fsp.readFile(path.join(siteRoot, "assets", "js", "cynrath-main.js"), "utf8").catch(() => "");
    if (!mainJs.includes("classList.toggle('scrolled'")) {
      fail("assets/js/cynrath-main.js does not toggle the navbar scrolled state");
    }
    for (const stale of LOCAL_DOC_HOSTS) {
      if (rootHtml.includes(stale) || rootHtml.includes(`href="/${stale.split("/")[1]}/`)) {
        fail(`root index.html still references local documentation under ${stale}`);
      }
    }

    const ackitEntry = rootHtml.match(/"name":"AgentContextKit"[^}]*"softwareVersion":"(\d+\.\d+\.\d+)"/);
    if (!ackitEntry) fail("root JSON-LD has no AgentContextKit softwareVersion entry");
    else ackitVersion = ackitEntry[1];

    const bridgeEntry = rootHtml.match(/"name":"ACKit Spec Kit Bridge"[^}]*"softwareVersion":"(\d+\.\d+\.\d+)"/);
    if (!bridgeEntry) fail("root JSON-LD has no ACKit Spec Kit Bridge softwareVersion entry");
    else bridgeVersion = bridgeEntry[1];

    if (ackitVersion !== undefined) {
      let pinCount = 0;
      for (const match of rootHtml.matchAll(/@cynrath\/agent-context-kit@(\d+\.\d+\.\d+)/g)) {
        pinCount += 1;
        if (match[1] !== ackitVersion) fail(`root ACKit install pin @${match[1]} != JSON-LD version ${ackitVersion}`);
      }
      if (pinCount === 0) fail("root index.html has no ACKit install pin");
      let displayedCount = 0;
      for (const match of rootHtml.matchAll(/>v(\d+\.\d+\.\d+)</g)) {
        displayedCount += 1;
        if (match[1] !== ackitVersion) fail(`root displayed version v${match[1]} != JSON-LD ACKit version ${ackitVersion}`);
      }
      if (displayedCount === 0) fail("root index.html has no displayed vX.Y.Z ACKit version");
    }
    if (bridgeVersion !== undefined) {
      let pinCount = 0;
      for (const match of rootHtml.matchAll(/@cynrath\/ackit-spec-kit-bridge@(\d+\.\d+\.\d+)/g)) {
        pinCount += 1;
        if (match[1] !== bridgeVersion) fail(`root bridge install pin @${match[1]} != JSON-LD version ${bridgeVersion}`);
      }
      if (pinCount === 0) fail("root index.html has no bridge install pin");
    }
    for (const ref of extractRefs(rootHtml)) {
      const target = resolveRef(ref, rootIndexPath);
      if (target === null) continue;
      if ((await resolvePage(target)) === null) fail(`index.html: broken internal link ${ref}`);
    }
  }

  // 2. No local documentation trees or generators remain (no legacy).
  // Sole exception: agent-context-kit/index.html, a single full-viewport
  // iframe embed of the Docs7 origin root (GitHub Pages cannot reverse-proxy).
  if (await existsAny(path.join(siteRoot, "ackit-spec-kit-bridge"))) {
    fail("ackit-spec-kit-bridge/ must not exist: documentation is canonical on Docs7, not hosted in this repo");
  }
  const EXPECTED_EMBEDS = new Map([
    ["", "https://cynrath-agent-context-kit.docs7.io/"],
  ]);
  const ackitHtml = await collectFiles(path.join(siteRoot, "agent-context-kit"), new Set([".html"])).catch(() => []);
  const foundEmbeds = new Map();
  for (const page of ackitHtml) {
    const rel = posix(page)
      .replace(/^agent-context-kit\//, "")
      .replace(/\/index\.html$/, "")
      .replace(/^index\.html$/, "");
    foundEmbeds.set(rel, page);
    if (!EXPECTED_EMBEDS.has(rel)) {
      fail(`unexpected page under agent-context-kit/: ${posix(page)}; only the single Docs7 embed page is allowed`);
    }
  }
  for (const [rel, originUrl] of EXPECTED_EMBEDS) {
    const page = foundEmbeds.get(rel);
    const label = `agent-context-kit/${rel ? `${rel}/` : ""}index.html`;
    if (page === undefined) {
      fail(`${label} Docs7 embed page is missing`);
      continue;
    }
    const embedHtml = await fsp.readFile(page, "utf8");
    if (!/<iframe[\s>]/.test(embedHtml)) fail(`${label} has no iframe embed`);
    if (!embedHtml.includes(`src="${originUrl}"`)) fail(`${label} embed does not point at ${originUrl}`);
    if (!embedHtml.includes("URLSearchParams")) fail(`${label} does not route ?page= deep links`);
    for (const route of ["guides/getting-started", "guides/agent-integration", "guides/spec-kit-bridge", "reference/cli", "reference/drift", "concepts/workflows", "concepts/evidence-verification"]) {
      if (!embedHtml.includes(`https://cynrath-agent-context-kit.docs7.io/${route}`)) fail(`${label} ?page= routing misses route ${route}`);
    }
    if (!embedHtml.includes(`<link rel="canonical" href="${originUrl}">`)) fail(`${label} does not canonicalize to the Docs7 origin`);
    if (!embedHtml.includes('src="https://context7.com/widget.js"')) fail(`${label} does not load the Context7 chat widget`);
    if (!embedHtml.includes(`<meta name="context7-site-verification" content="${ASK_SITE_KEY}">`)) fail(`${label} is missing the Context7 Ask verification meta tag`);
    if (!embedHtml.includes('data-context7-ask="true"')) fail(`${label} is missing the hidden Context7 Ask search note`);
    if (!embedHtml.includes('data-library="/cynrath/agent-context-kit"')) fail(`${label} Context7 widget does not target the ACKit library`);
    if (!/name="robots"\s+content="[^"]*noindex/i.test(embedHtml)) {
      fail(`${label} embed must be noindex (the Docs7 origin is canonical)`);
    }
  }
  for (const script of ["sync-ackit-docs.mjs", "sync-ackit-spec-kit-bridge-docs.mjs"]) {
    if (await existsFile(path.join(siteRoot, "scripts", script))) {
      fail(`scripts/${script} must not exist: local documentation generation was removed`);
    }
  }
  if (!(await existsFile(path.join(siteRoot, "404.html")))) fail("404.html is missing");

  // 3. Discovery files: no stale local documentation URLs, version agreement.
  const textByFile = new Map();
  for (const name of ["llms.txt", "llms-full.txt", "humans.txt", "404.html"]) {
    const file = path.join(siteRoot, name);
    const stat = await fsp.stat(file).catch(() => null);
    if (stat === null || !stat.isFile()) {
      fail(`${name} is missing`);
      continue;
    }
    if (stat.size === 0) fail(`${name} is empty`);
    textByFile.set(name, await fsp.readFile(file, "utf8"));
  }
  if (rootHtml !== null) textByFile.set("index.html", rootHtml);
  for (const [name, text] of textByFile) {
    for (const stale of LOCAL_DOC_HOSTS) {
      if (text.includes(stale)) fail(`${name}: stale local documentation URL (${stale})`);
    }
  }
  const rootLlms = textByFile.get("llms.txt") ?? "";
  if (!rootLlms.includes(DOCS7)) fail("root llms.txt does not link the Docs7 ACKit documentation");
  if (!rootLlms.includes(BRIDGE_DOCS7)) fail("root llms.txt does not link the Docs7 bridge guide");
  if (!rootLlms.includes("## Search") || !rootLlms.includes(ASK_ENDPOINT)) {
    fail("root llms.txt is missing the Context7 Ask Search section");
  }
  if (ackitVersion !== undefined && !rootLlms.includes(`Documentation hub for ACKit ${ackitVersion}.`)) {
    fail(`root llms.txt ACKit current version != ${ackitVersion}`);
  }
  if (bridgeVersion !== undefined && !rootLlms.includes(`Community bridge ${bridgeVersion} docs`)) {
    fail(`root llms.txt bridge current version != ${bridgeVersion}`);
  }
  const rootFull = textByFile.get("llms-full.txt") ?? "";
  if (!rootFull.includes("## Search") || !rootFull.includes(ASK_ENDPOINT)) {
    fail("root llms-full.txt is missing the Context7 Ask Search section");
  }
  const notFoundAsk = textByFile.get("404.html") ?? "";
  if (!notFoundAsk.includes(`<meta name="context7-site-verification" content="${ASK_SITE_KEY}">`) || !notFoundAsk.includes('data-context7-ask="true"')) {
    fail("404.html is missing the Context7 Ask verification meta tag or hidden search note");
  }
  const currentVersions = [...rootFull.matchAll(/^Current documented version: (\d+\.\d+\.\d+)\./gm)]
    .map((match) => match[1]);
  if (ackitVersion !== undefined && bridgeVersion !== undefined) {
    if (currentVersions.length !== 2 || currentVersions[0] !== ackitVersion || currentVersions[1] !== bridgeVersion) {
      fail(`root llms-full.txt current versions must be ACKit ${ackitVersion} and bridge ${bridgeVersion}`);
    }
  }
  if (ackitVersion !== undefined && !rootFull.includes(`referring to ACKit ${ackitVersion} unless`)) {
    fail(`root llms-full.txt command interpretation version != ${ackitVersion}`);
  }

  // 4. No forbidden controls in published text surfaces.
  for (const name of ["index.html", "404.html", "llms.txt", "llms-full.txt", "humans.txt", "agent-context-kit/index.html", "sitemap.xml", "robots.txt"]) {
    const file = path.join(siteRoot, name);
    if (!(await existsFile(file))) continue;
    const hits = scanControls(await fsp.readFile(file, "utf8"));
    if (hits.length > 0) fail(`${posix(file)}: forbidden control (${hits.join("; ")})`);
  }

  // 5. Crawl discovery: the sitemap contains exactly the root URL.
  const seoXml = await fsp.readFile(path.join(siteRoot, "sitemap.xml"), "utf8").catch(() => "");
  const envelope = seoXml.match(
    /^<\?xml version="1\.0" encoding="UTF-8"\?>\s*<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">\s*([\s\S]*?)\s*<\/urlset>\s*$/,
  );
  if (!envelope) {
    fail("SEO: sitemap XML declaration or urlset structure is invalid");
  } else {
    const entryPattern = /<url>\s*<loc>([^<]+)<\/loc>\s*(?:<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>\s*)?<\/url>/g;
    const entries = [...envelope[1].matchAll(entryPattern)];
    if (envelope[1].replace(entryPattern, "").trim() !== "") {
      fail("SEO: sitemap contains malformed or unsupported XML entries");
    }
    const expected = new Set([SITE + "/"]);
    const found = new Set();
    for (const [, loc, lastmod] of entries) {
      if (found.has(loc)) fail("SEO: duplicate sitemap URL " + loc);
      found.add(loc);
      try {
        const parsed = new URL(loc);
        if (parsed.origin !== SITE || parsed.href !== loc || !parsed.pathname.endsWith("/")) {
          fail("SEO: invalid or non-canonical sitemap URL " + loc);
        }
      } catch {
        fail("SEO: malformed sitemap URL " + loc);
      }
      if (lastmod && (!Number.isFinite(Date.parse(lastmod)) || lastmod > new Date().toISOString().slice(0, 10))) {
        fail("SEO: invalid or future lastmod on " + loc);
      }
      if (!expected.has(loc)) fail("SEO: unexpected or stale sitemap URL " + loc);
    }
    for (const loc of expected) {
      if (!found.has(loc)) fail("SEO: root URL missing from sitemap " + loc);
    }
  }

  if (rootHtml !== null) {
    const canonical = rootHtml.match(/<link rel="canonical" href="([^"]+)"\s*\/?>/);
    if (!canonical || canonical[1] !== SITE + "/") {
      fail("SEO: root canonical mismatch (expected " + SITE + "/)");
    }
    if (/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(rootHtml)) {
      fail("SEO: root page marked noindex");
    }
  }

  const crawlRobots = await fsp.readFile(path.join(siteRoot, "robots.txt"), "utf8").catch(() => "");
  const sitemapDirectives = [...crawlRobots.matchAll(/^Sitemap:\s*(\S+)\s*$/gm)];
  if (sitemapDirectives.length !== 1 || sitemapDirectives[0][1] !== SITE + "/sitemap.xml") {
    fail("SEO: robots.txt must advertise exactly the canonical sitemap URL");
  }
  if (!/^User-agent: \*$/m.test(crawlRobots) || !/^Allow: \/$/m.test(crawlRobots)) {
    fail("SEO: robots.txt must allow general crawling");
  }
  if (/^Disallow:\s*\/\s*$/im.test(crawlRobots)) {
    fail("SEO: robots.txt blocks the entire site");
  }

  if (failures.length > 0) {
    for (const failure of failures) process.stdout.write(`FAIL ${failure}\n`);
    process.stdout.write(`docs-integrity: ${failures.length} failure(s)\n`);
    return 1;
  }
  process.stdout.write(
    "docs-integrity: PASS (landing page only; ACKit + bridge docs canonical on Docs7, single iframe embed page under agent-context-kit/)\n",
  );
  return 0;
}

const invokedAsScript =
  process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (invokedAsScript) {
  main().then(
    (code) => {
      process.exitCode = code;
    },
    (error) => {
      process.stderr.write(`verify-site failed: ${(error && error.message) || error}\n`);
      process.exitCode = 1;
    },
  );
}
