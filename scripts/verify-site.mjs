#!/usr/bin/env node
/**
 * Site integrity verifier for Cynrath.github.io (TASK-0076).
 *
 * Read-only, no dependencies, no network. Verifies the generated
 * agent-context-kit/ docs without touching design assets:
 *
 * - agent-context-kit/index.html exists
 * - every ACKit nav target resolves to a generated page
 * - every internal ACKit link (href/src) resolves where deterministic
 * - expected CSS/JS theme assets exist and every page references them
 * - sitemap ACKit URLs resolve and cover exactly the generated pages
 * - llms.txt and llms-full.txt exist and are non-empty
 * - no forbidden C0 controls (except TAB/LF/CR) or DEL in scanned text
 * - all generated pages agree on one current software version (derived,
 *   never hard-coded here)
 * - no stale "next release" / "NOT in published" wording
 * - the generator safety contract in scripts/sync-ackit-docs.mjs is intact
 *
 * Exit codes: 0 all checks pass, 1 any failure.
 */

import { promises as fsp } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ALLOWED_CONTROLS = new Set([0x09, 0x0a, 0x0d]); // TAB LF CR
const VERSION_PATTERN = /(?<![\d.])(\d+\.\d+\.\d+)(?![\d.])/g;
const STALE_PATTERN = /next release|NOT in published/i;
const SITE = "https://cynrath.github.io";
const DOCS7 = "https://cynrath-agent-context-kit.docs7.io/";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteRoot = path.resolve(__dirname, "..");
const docsRoot = path.join(siteRoot, "agent-context-kit");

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
  // 1. Entry page exists.
  const indexFile = path.join(docsRoot, "index.html");
  if (!(await existsFile(indexFile))) {
    fail("agent-context-kit/index.html is missing");
    return 1;
  }

  const pages = await collectFiles(docsRoot, new Set([".html"]));
  if (pages.length === 0) fail("no generated HTML pages under agent-context-kit/");

  // 2+3. Nav targets + every internal link resolves.
  let navCount = 0;
  for (const page of pages) {
    const html = await fsp.readFile(page, "utf8");
    const isIndex = page === indexFile;
    let pageNav = 0;
    if (isIndex) {
      const nav = html.match(/<nav[\s\S]*?<\/nav>/);
      if (!nav) {
        fail("agent-context-kit/index.html has no <nav>");
      } else {
        for (const ref of extractRefs(nav[0])) {
          if (ref.startsWith("/agent-context-kit/")) pageNav += 1;
        }
      }
      navCount = pageNav;
    }
    for (const ref of extractRefs(html)) {
      const target = resolveRef(ref, page);
      if (target === null) continue;
      const resolved = await resolvePage(target);
      if (resolved === null) {
        fail(`${posix(page)}: broken internal link ${ref}`);
      }
    }
  }
  if (navCount === 0) fail("no /agent-context-kit/ nav targets found in index <nav>");

  // 4+5. Theme assets exist and every page references them.
  const cssFile = path.join(docsRoot, "assets", "ackit-docs.css");
  const jsFile = path.join(docsRoot, "assets", "ackit-docs.js");
  if (!(await existsFile(cssFile))) fail("agent-context-kit/assets/ackit-docs.css is missing");
  if (!(await existsFile(jsFile))) fail("agent-context-kit/assets/ackit-docs.js is missing");
  for (const page of pages) {
    const html = await fsp.readFile(page, "utf8");
    if (!html.includes("assets/ackit-docs.css")) {
      fail(`${posix(page)}: missing ackit-docs.css reference`);
    }
    if (!html.includes("assets/ackit-docs.js")) {
      fail(`${posix(page)}: missing ackit-docs.js reference`);
    }
  }

  // 6. Check the canonical redirect and sitemap coverage for indexable pages.
  const redirectPage = path.join(docsRoot, "docs", "index.html");
  const redirectHtml = await fsp.readFile(redirectPage, "utf8").catch(() => "");
  for (const marker of [
    `<meta http-equiv="refresh" content="0; url=${DOCS7}">`,
    `<link rel="canonical" href="${DOCS7}">`,
    `<a href="${DOCS7}">Continue to ACKit documentation on Docs7</a>`,
  ]) {
    if (!redirectHtml.includes(marker)) fail("Docs7 redirect is missing its destination or fallback");
  }
  const sitemapFile = path.join(siteRoot, "sitemap.xml");
  const sitemapRaw = await fsp.readFile(sitemapFile, "utf8").catch(() => null);
  if (sitemapRaw === null) {
    fail("sitemap.xml is missing");
  } else {
    const locs = [...sitemapRaw.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const ackitLocs = locs.filter((loc) => loc.startsWith(`${SITE}/agent-context-kit`));
    const covered = new Set();
    for (const loc of ackitLocs) {
      const sitePath = new URL(loc).pathname;
      const target = path.join(siteRoot, ...sitePath.slice(1).split("/"));
      const resolved = await resolvePage(target);
      if (resolved === null) {
        fail(`sitemap URL does not resolve: ${loc}`);
      } else {
        covered.add(resolved);
      }
    }
    for (const page of pages) {
      if (page === redirectPage) {
        if (covered.has(page)) fail("Docs7 redirect must stay outside the sitemap");
        continue;
      }
      if (!covered.has(page)) fail(`generated page missing from sitemap: ${posix(page)}`);
    }
  }

  // 7. llms.txt files exist and are non-empty.
  for (const name of ["llms.txt", "llms-full.txt"]) {
    const file = path.join(docsRoot, name);
    const stat = await fsp.stat(file).catch(() => null);
    if (stat === null || !stat.isFile()) fail(`agent-context-kit/${name} is missing`);
    else if (stat.size === 0) fail(`agent-context-kit/${name} is empty`);
  }

  // 8. No forbidden controls in scanned text.
  const textFiles = [
    ...(await collectFiles(docsRoot, new Set([".html", ".txt", ".xml", ".css", ".js"]))),
    path.join(siteRoot, "sitemap.xml"),
    path.join(siteRoot, "robots.txt"),
  ];
  for (const file of [...new Set(textFiles)].sort()) {
    if (!(await existsFile(file))) continue;
    const text = await fsp.readFile(file, "utf8");
    const hits = scanControls(text);
    if (hits.length > 0) fail(`${posix(file)}: forbidden control (${hits.join("; ")})`);
  }

  // 9. One consistent version across generated pages (derived, not pinned).
  const foundVersions = new Map();
  for (const page of pages) {
    const html = await fsp.readFile(page, "utf8");
    for (const match of html.matchAll(VERSION_PATTERN)) {
      const version = match[1];
      if (!foundVersions.has(version)) foundVersions.set(version, []);
      foundVersions.get(version).push(posix(page));
    }
  }
  if (foundVersions.size !== 1) {
    const summary = [...foundVersions.entries()]
      .map(([version, files]) => `${version} (${files.length} pages)`)
      .join(", ");
    fail(`expected one consistent version, found: ${summary || "none"}`);
  }

  // 10. No stale pre-release wording.
  for (const page of pages) {
    const html = await fsp.readFile(page, "utf8");
    if (STALE_PATTERN.test(html)) fail(`${posix(page)}: stale pre-release wording`);
  }

  // 11. Generator safety contract intact.
  const syncFile = path.join(siteRoot, "scripts", "sync-ackit-docs.mjs");
  const syncRaw = await fsp.readFile(syncFile, "utf8").catch(() => null);
  if (syncRaw === null) {
    fail("scripts/sync-ackit-docs.mjs is missing");
  } else {
    for (const marker of [
      "ROOT_WRITE_ALLOWLIST",
      "refused write outside docs sandbox",
      "refused write to hand-maintained docs theme asset",
      "sitemap.xml",
      "robots.txt",
    ]) {
      if (!syncRaw.includes(marker)) fail(`generator safety contract marker missing: ${marker}`);
    }
  }

  // 12. Root CURRENT surfaces track the generated docs version (derived, never pinned here).
  // Scoped to the AgentContextKit JSON-LD entry: the bridge is a second
  // product with its own version (checked in the bridge section below).
  const docsVersion = [...foundVersions.keys()][0];
  if (docsVersion !== undefined) {
    const rootHtml = await fsp.readFile(path.join(siteRoot, "index.html"), "utf8").catch(() => null);
    if (rootHtml === null) {
      fail("root index.html is missing");
    } else {
      const ackitEntry = rootHtml.match(/"name":"AgentContextKit"[^}]*"softwareVersion":"(\d+\.\d+\.\d+)"/);
      if (!ackitEntry) {
        fail("root JSON-LD has no AgentContextKit softwareVersion entry");
      } else if (ackitEntry[1] !== docsVersion) {
        fail(`root JSON-LD AgentContextKit softwareVersion ${ackitEntry[1]} != generated docs version ${docsVersion}`);
      }
      for (const match of rootHtml.matchAll(/@cynrath\/agent-context-kit@(\d+\.\d+\.\d+)/g)) {
        if (match[1] !== docsVersion) {
          fail(`root install pin @${match[1]} != generated docs version ${docsVersion}`);
        }
      }
      if (!rootHtml.includes(`@cynrath/agent-context-kit@${docsVersion}`)) {
        fail(`root install pin != generated docs version ${docsVersion}`);
      }
      let rootVersionHits = 0;
      for (const match of rootHtml.matchAll(/>v(\d+\.\d+\.\d+)</g)) {
        rootVersionHits += 1;
        if (match[1] !== docsVersion) {
          fail(`root displayed version v${match[1]} != generated docs version ${docsVersion}`);
        }
      }
      if (rootVersionHits === 0) fail("root index.html has no displayed vX.Y.Z version");
    }
  }

  // 13. v0.5+ public docs expose the required capability markers.
  async function requireMarker(file, markers) {
    const absolute = path.join(docsRoot, file);
    const text = await fsp.readFile(absolute, "utf8").catch(() => null);
    if (text === null) {
      fail(`${posix(absolute)} is missing`);
      return;
    }
    for (const marker of markers) {
      if (!text.includes(marker)) fail(`${posix(absolute)}: missing marker ${marker}`);
    }
  }
  await requireMarker("mcp/index.html", ["22 read-only tools", "46 tools", "Desktop approval broker", "optional secure tunnel"]);
  await requireMarker("cli/index.html", ["ackit status", "checkpoint import"]);
  await requireMarker("verification/index.html", [
    "verification-bundle.v2",
    "reviewedBundleDigest",
    "VERDICT-INDEPENDENCE-UNPROVEN",
  ]);
  await requireMarker("checkpoints/index.html", ["ackit.handoff.v2", "checkpoint import"]);
  for (const page of ["status/index.html", "provider-surfaces/index.html", "trust-flow/index.html"]) {
    if (!(await existsFile(path.join(docsRoot, page)))) fail(`agent-context-kit/${page} is missing`);
  }
  const llmsTxt = await fsp.readFile(path.join(docsRoot, "llms.txt"), "utf8").catch(() => null);
  if (llmsTxt === null) {
    fail("agent-context-kit/llms.txt is missing");
  } else {
    for (const link of ["/status/", "/provider-surfaces/", "/trust-flow/"]) {
      if (!llmsTxt.includes(link)) fail(`agent-context-kit/llms.txt: missing link ${link}`);
    }
  }

  // 14. Bridge docs surface (ackit-spec-kit-bridge/): existence, links,
  // version agreement, community wording, secrets, and sandbox safety.
  const bridgeRoot = path.join(siteRoot, "ackit-spec-kit-bridge");
  const bridgeIndex = path.join(bridgeRoot, "index.html");
  const bridgeRequired = ["", "getting-started", "cli", "lifecycle", "verification",
    "profiles", "spec-kit-extension", "configuration", "security", "compatibility",
    "architecture", "trust-flow", "troubleshooting", "release"];
  if (!(await existsFile(bridgeIndex))) {
    fail("ackit-spec-kit-bridge/index.html is missing");
  }
  const bridgePages = await collectFiles(bridgeRoot, new Set([".html"]));
  for (const slug of bridgeRequired) {
    if (!(await existsFile(path.join(bridgeRoot, slug, "index.html"))) && !(slug === "" && await existsFile(bridgeIndex))) {
      fail(`ackit-spec-kit-bridge/${slug === "" ? "index.html" : `${slug}/index.html`} is missing`);
    }
  }
  const bridgeVersions = new Map();
  let bridgeNavCount = 0;
  const SECRET_PATTERN = /\b(ghp_|gho_|github_pat_|npm_[A-Za-z0-9]{20,}|sk-(live|test)-|AKIA[0-9A-Z]{16})\b/;
  const LOCALHOST_PATTERN = /https?:\/\/(localhost|127\.0\.0\.1)/i;
  const WINPATH_PATTERN = /[A-Z]:\\/;
  for (const page of bridgePages) {
    const html = await fsp.readFile(page, "utf8");
    for (const match of html.matchAll(VERSION_PATTERN)) {
      const version = match[1];
      if (!bridgeVersions.has(version)) bridgeVersions.set(version, []);
      bridgeVersions.get(version).push(posix(page));
    }
    if (page === bridgeIndex) {
      const nav = html.match(/<nav[\s\S]*?<\/nav>/);
      if (!nav) fail("ackit-spec-kit-bridge/index.html has no <nav>");
      else for (const ref of extractRefs(nav[0])) {
        if (ref.startsWith("/ackit-spec-kit-bridge/")) bridgeNavCount += 1;
      }
    }
    for (const ref of extractRefs(html)) {
      const target = resolveRef(ref, page);
      if (target === null) continue;
      if ((await resolvePage(target)) === null) {
        fail(`${posix(page)}: broken internal link ${ref}`);
      }
    }
    const canon = html.match(/<link rel="canonical" href="([^"]+)"\s*\/?>/);
    if (!canon || !canon[1].startsWith(`${SITE}/ackit-spec-kit-bridge/`)) {
      fail(`${posix(page)}: canonical link missing or wrong product path`);
    }
    if (!html.includes("assets/ackit-docs.css")) fail(`${posix(page)}: missing ackit-docs.css reference`);
    if (!html.includes("assets/ackit-docs.js")) fail(`${posix(page)}: missing ackit-docs.js reference`);
    if (!/not an official GitHub integration/i.test(html)) {
      fail(`${posix(page)}: missing community-integration wording`);
    }
    if (STALE_PATTERN.test(html)) fail(`${posix(page)}: stale pre-release wording`);
    if (SECRET_PATTERN.test(html)) fail(`${posix(page)}: possible secret pattern`);
    if (LOCALHOST_PATTERN.test(html)) fail(`${posix(page)}: localhost/dev link`);
    if (WINPATH_PATTERN.test(html)) fail(`${posix(page)}: absolute Windows path`);
    const hits = scanControls(html);
    if (hits.length > 0) fail(`${posix(page)}: forbidden control (${hits.join("; ")})`);
  }
  if (bridgeNavCount === 0) fail("no /ackit-spec-kit-bridge/ nav targets found in index <nav>");
  // Every bridge page must carry the current bridge version (derived from
  // the generated pages, never pinned here). Other triples (compat ranges)
  // are allowed, so agreement is checked by containment, not exclusivity.
  // Every bridge page must carry the current bridge version. The version is
  // derived from the bridge landing page title (never pinned here). Other
  // triples (compat ranges) are allowed, so agreement is by containment.
  const bridgeIndexHtml = await fsp.readFile(bridgeIndex, "utf8").catch(() => "");
  const bridgeTitle = bridgeIndexHtml.match(/<title>[^<]*Bridge (\d+\.\d+\.\d+)<\/title>/);
  const bridgeVersion = bridgeTitle ? bridgeTitle[1] : undefined;
  if (bridgeVersion === undefined) {
    fail("bridge: no version found in landing page title");
  } else {
    for (const page of bridgePages) {
      const html = await fsp.readFile(page, "utf8");
      if (!html.includes(bridgeVersion)) fail(`${posix(page)}: missing bridge version ${bridgeVersion}`);
    }
  }
  for (const name of ["llms.txt", "llms-full.txt"]) {
    const stat = await fsp.stat(path.join(bridgeRoot, name)).catch(() => null);
    if (stat === null || !stat.isFile()) fail(`ackit-spec-kit-bridge/${name} is missing`);
    else if (stat.size === 0) fail(`ackit-spec-kit-bridge/${name} is empty`);
  }
  for (const [rel, markers] of [
    ["cli/index.html", ["ackit-speckit", "Exit codes"]],
    ["verification/index.html", ["subjectDigest", "STALE"]],
    ["security/index.html", ["Offline-first", "shell: false"]],
  ]) {
    const text = await fsp.readFile(path.join(bridgeRoot, rel), "utf8").catch(() => null);
    if (text === null) fail(`ackit-spec-kit-bridge/${rel} is missing`);
    else for (const marker of markers) {
      if (!text.includes(marker)) fail(`ackit-spec-kit-bridge/${rel}: missing marker ${marker}`);
    }
  }
  // Sitemap covers every bridge page; root homepage + discovery link to bridge.
  if (bridgeVersion !== undefined) {
    const sitemapForBridge = await fsp.readFile(path.join(siteRoot, "sitemap.xml"), "utf8").catch(() => "");
    for (const page of bridgePages) {
      const rel = posix(page).replace(/\/index\.html$/, "/").replace(/^ackit-spec-kit-bridge$/, "ackit-spec-kit-bridge/");
      const url = `${SITE}/${rel === "ackit-spec-kit-bridge/" ? "ackit-spec-kit-bridge/" : rel}`;
      if (!sitemapForBridge.includes(`<loc>${url}</loc>`)) {
        fail(`bridge page missing from sitemap: ${posix(page)}`);
      }
    }
    const rootHtmlBridge = await fsp.readFile(path.join(siteRoot, "index.html"), "utf8").catch(() => "");
    if (!rootHtmlBridge.includes("/ackit-spec-kit-bridge/")) {
      fail("root index.html does not link to bridge docs");
    }
    if (!rootHtmlBridge.includes("https://github.com/Cynrath/ackit-spec-kit-bridge")) {
      fail("root index.html does not link to bridge GitHub repo");
    }
    if (!rootHtmlBridge.includes(`@cynrath/ackit-spec-kit-bridge@${bridgeVersion}`)) {
      fail(`root bridge install pin != generated bridge version ${bridgeVersion}`);
    }
    const bridgeEntry = rootHtmlBridge.match(/"name":"ACKit Spec Kit Bridge"[^}]*"softwareVersion":"(\d+\.\d+\.\d+)"/);
    if (!bridgeEntry) fail("root JSON-LD has no ACKit Spec Kit Bridge softwareVersion entry");
    else if (bridgeEntry[1] !== bridgeVersion) {
      fail(`root JSON-LD bridge softwareVersion ${bridgeEntry[1]} != generated bridge version ${bridgeVersion}`);
    }
    const rootLlms = await fsp.readFile(path.join(siteRoot, "llms.txt"), "utf8").catch(() => "");
    if (!rootLlms.includes("/ackit-spec-kit-bridge/")) fail("root llms.txt does not link bridge docs");
    if (!rootLlms.includes(`Documentation hub for ACKit ${docsVersion}.`)) {
      fail(`root llms.txt ACKit current version != ${docsVersion}`);
    }
    if (!rootLlms.includes(`Community bridge ${bridgeVersion} docs`)) {
      fail(`root llms.txt bridge current version != ${bridgeVersion}`);
    }
    const rootFull = await fsp.readFile(path.join(siteRoot, "llms-full.txt"), "utf8").catch(() => "");
    const currentVersions = [...rootFull.matchAll(/^Current documented version: (\d+\.\d+\.\d+)\./gm)]
      .map(match => match[1]);
    if (currentVersions.length !== 2 || currentVersions[0] !== docsVersion || currentVersions[1] !== bridgeVersion) {
      fail(`root llms-full.txt current versions must be ACKit ${docsVersion} and bridge ${bridgeVersion}`);
    }
    if (!rootFull.includes(`referring to ACKit ${docsVersion} unless`)) {
      fail(`root llms-full.txt command interpretation version != ${docsVersion}`);
    }
  }
  // Bridge generator safety contract intact; ACKit generator preserves bridge URLs.
  const bridgeSyncRaw = await fsp.readFile(path.join(siteRoot, "scripts", "sync-ackit-spec-kit-bridge-docs.mjs"), "utf8").catch(() => null);
  if (bridgeSyncRaw === null) {
    fail("scripts/sync-ackit-spec-kit-bridge-docs.mjs is missing");
  } else {
    for (const marker of [
      "ROOT_WRITE_ALLOWLIST",
      "refused write outside docs sandbox",
      "root index protected",
      "sitemap.xml",
      "robots.txt",
    ]) {
      if (!bridgeSyncRaw.includes(marker)) fail(`bridge generator safety contract marker missing: ${marker}`);
    }
  }
  const ackitSyncRaw = await fsp.readFile(path.join(siteRoot, "scripts", "sync-ackit-docs.mjs"), "utf8").catch(() => null);
  if (ackitSyncRaw !== null && !ackitSyncRaw.includes("ackit-spec-kit-bridge")) {
    fail("ACKit generator does not preserve bridge sitemap URLs");
  }


  // 15. Crawl discovery: sitemap structure and canonical URL coverage, plus robots.
  const seoXml = await fsp.readFile(path.join(siteRoot, "sitemap.xml"), "utf8");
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
    const found = new Set();
    // Docs7 redirect stays outside the indexable sitemap; its destination and
    // fallback are covered by the dedicated redirect assertions above.
    const indexablePages = [...pages, ...bridgePages].filter((page) => page !== redirectPage);
    const expected = new Set([
      SITE + "/",
      ...indexablePages.map((page) => SITE + "/" + posix(page).replace(/index\.html$/, "")),
    ]);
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
      if (!found.has(loc)) fail("SEO: published HTML page missing from sitemap " + loc);
    }
    for (const page of [path.join(siteRoot, "index.html"), ...indexablePages]) {
      const html = await fsp.readFile(page, "utf8");
      const canonical = html.match(/<link rel="canonical" href="([^"]+)"\s*\/?>/);
      const expectedCanonical = page === path.join(siteRoot, "index.html")
        ? SITE + "/"
        : SITE + "/" + posix(page).replace(/index\.html$/, "");
      if (!canonical || canonical[1] !== expectedCanonical) {
        fail("SEO: canonical mismatch on " + posix(page) + " (expected " + expectedCanonical + ")");
      }
      if (/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html)) {
        fail("SEO: indexable sitemap page marked noindex: " + posix(page));
      }
    }
  }

  const crawlRobots = await fsp.readFile(path.join(siteRoot, "robots.txt"), "utf8");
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
  const version = [...foundVersions.keys()][0];
  process.stdout.write(
    `docs-integrity: PASS (${pages.length} ACKit pages v${version} + ${bridgePages.length} bridge pages v${bridgeVersion}, nav ${navCount}+${bridgeNavCount} targets)\n`,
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
