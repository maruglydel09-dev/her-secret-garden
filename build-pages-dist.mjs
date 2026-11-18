import { createHash } from "node:crypto";
import { copyFile, lstat, mkdir, readFile, readdir, rename } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, "dist");
const STAGE = path.join(ROOT, `.dist-staging-${process.pid}`);
const ARTWORK = new Set([
  "assets/birthday-owl-post.svg",
  "assets/birthday-chocolate-mimisaur.svg",
  "assets/birthday-bouquet.svg",
  "assets/birthday-memory-bottle.svg",
  "assets/birthday-bouquet.png",
]);
const ROOT_EXCLUDES = new Set([
  ".git", "functions", "tests", "dist", "build-pages-dist.mjs",
  "art-studio-backup-format.md", "whispering-quill-text-anchors.md",
]);
const STAGING_NAME = /^\.dist-staging-\d+$/;
const WEB_EXTENSIONS = new Set([
  ".html", ".htm", ".css", ".js", ".mjs", ".cjs", ".json", ".xml",
  ".txt", ".webmanifest", ".svg", ".png", ".jpg", ".jpeg", ".gif",
  ".webp", ".avif", ".ico", ".woff", ".woff2", ".ttf", ".otf", ".mp3",
  ".wav", ".ogg", ".mp4", ".webm", ".pdf",
]);
const SECRET_MARKERS = [
  "First candle: I hope you never forget",
  "Your Birthday Star",
  "A Little Birthday Delivery",
  "birthday-memory-bottle.svg",
];

function fail(message) {
  throw new Error(message);
}

function inside(parent, candidate) {
  const rel = path.relative(parent, candidate);
  return rel === "" || (!rel.startsWith(`..${path.sep}`) && rel !== ".." && !path.isAbsolute(rel));
}

function posixRelative(file) {
  const rel = path.relative(ROOT, file);
  if (!rel || path.isAbsolute(rel) || rel.split(path.sep).includes("..")) fail(`Unsafe source path: ${file}`);
  return rel.split(path.sep).join("/");
}

async function regularFile(file, label) {
  let info;
  try { info = await lstat(file); } catch { fail(`Missing required ${label}: ${path.relative(ROOT, file)}`); }
  if (info.isSymbolicLink() || !info.isFile()) fail(`Expected a regular non-symlink ${label}: ${path.relative(ROOT, file)}`);
  return info;
}

async function walkPublicAssets(directory, relative = "assets") {
  const entries = await readdir(directory, { withFileTypes: true });
  const result = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const source = path.join(directory, entry.name);
    const rel = `${relative}/${entry.name}`;
    const info = await lstat(source);
    if (info.isSymbolicLink()) fail(`Symlink in public assets is not allowed: ${rel}`);
    if (entry.isDirectory()) {
      if (rel !== "assets/whispering-quill-stickers") fail(`Unclassified public asset directory: ${rel}`);
      result.push(...await walkPublicAssets(source, rel));
      continue;
    }
    if (!entry.isFile()) fail(`Uncertain asset type: ${rel}`);
    if (ARTWORK.has(rel)) continue;
    if (!WEB_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) fail(`Unclassified asset extension: ${rel}`);
    result.push({ source, rel });
  }
  return result;
}

async function classifySources() {
  const entries = await readdir(ROOT, { withFileTypes: true });
  const files = [];
  let foundAssets = false;
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (ROOT_EXCLUDES.has(entry.name) || STAGING_NAME.test(entry.name)) {
      if ([".git", "functions", "tests"].includes(entry.name)) {
        const info = await lstat(path.join(ROOT, entry.name));
        if (info.isSymbolicLink() || !info.isDirectory()) fail(`Expected excluded source directory: ${entry.name}`);
      }
      if (STAGING_NAME.test(entry.name)) {
        const info = await lstat(path.join(ROOT, entry.name));
        if (info.isSymbolicLink() || !info.isDirectory()) fail(`Invalid build staging entry: ${entry.name}`);
      }
      continue;
    }
    const source = path.join(ROOT, entry.name);
    const info = await lstat(source);
    if (info.isSymbolicLink()) fail(`Symlink at project root is not allowed: ${entry.name}`);
    if (entry.name === "assets") {
      if (!info.isDirectory()) fail("assets must be a directory");
      foundAssets = true;
      files.push(...await walkPublicAssets(source));
      continue;
    }
    if (!info.isFile()) fail(`Unclassified project-root entry: ${entry.name}`);
    const ext = path.extname(entry.name).toLowerCase();
    if (![".html", ".htm", ".css", ".js"].includes(ext)) fail(`Unclassified project-root file: ${entry.name}`);
    files.push({ source, rel: posixRelative(source) });
  }
  if (!foundAssets) fail("Required assets directory is missing");
  return files;
}

function localHtmlReferences(html, owner) {
  const refs = [];
  for (const match of html.matchAll(/\b(?:src|href)\s*=\s*(["'])(.*?)\1/gi)) {
    const value = match[2].trim();
    if (!value || value.startsWith("#") || value.startsWith("/") || value.startsWith("//") || /^[a-z][a-z\d+.-]*:/i.test(value)) continue;
    const pathname = decodeURIComponent(value.split(/[?#]/, 1)[0]);
    const resolved = path.resolve(path.dirname(owner), pathname);
    if (!inside(ROOT, resolved)) fail(`HTML reference escapes project root: ${value}`);
    refs.push(resolved);
  }
  return refs;
}

async function preflight(files) {
  const included = new Set(files.map((file) => path.resolve(file.source)));
  for (const { source, rel } of files) await regularFile(source, `public file ${rel}`);
  const indexPath = path.join(ROOT, "index.html");
  if (!included.has(indexPath)) fail("Required index.html is not in the public build set");
  const index = await readFile(indexPath, "utf8");
  for (const reference of localHtmlReferences(index, indexPath)) {
    await regularFile(reference, `local HTML dependency referenced by index.html`);
    if (!included.has(reference)) fail(`Required local HTML dependency would be omitted: ${path.relative(ROOT, reference)}`);
  }
  for (const required of ["index.html", "script.js", "style.css", "art-studio.css", "art-studio.js", "whispering-quill.css", "whispering-quill.js", "eleventh-hour.css", "bureau-of-lost-things.css", "bureau-of-lost-things.js"]) {
    if (!included.has(path.join(ROOT, required))) fail(`Required Garden file is not included: ${required}`);
  }
  return index;
}

async function verifyOutput(output, sourceIndex, expectedFiles) {
  const outputIndexPath = path.join(output, "index.html");
  const outputIndex = await readFile(outputIndexPath, "utf8");
  for (const marker of ["id=\"birthdayLocked\"", "id=\"birthdayDays\"", "November 22", "Philippine Time"]) {
    if (!outputIndex.includes(marker)) fail(`Public invitation/countdown marker missing: ${marker}`);
  }
  const actualFiles = [];
  async function visit(dir, prefix = "") {
    for (const entry of (await readdir(dir, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
      const full = path.join(dir, entry.name);
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      const info = await lstat(full);
      if (info.isSymbolicLink()) fail(`Output contains a symlink: ${rel}`);
      if (info.isDirectory()) await visit(full, rel);
      else if (info.isFile()) actualFiles.push({ full, rel, bytes: await readFile(full) });
      else fail(`Output contains an uncertain file type: ${rel}`);
    }
  }
  await visit(output);
  const actualNames = new Set(actualFiles.map((item) => item.rel));
  for (const excluded of ARTWORK) if (actualNames.has(excluded)) fail(`Birthday artwork path leaked into output: ${excluded}`);
  for (const required of ["index.html", "script.js", "style.css", "art-studio.css", "art-studio.js", "whispering-quill.css", "whispering-quill.js", "eleventh-hour.css", "bureau-of-lost-things.css", "bureau-of-lost-things.js"]) {
    if (!actualNames.has(required)) fail(`Required Garden file missing from output: ${required}`);
  }
  if ([...actualNames].some((name) => name === "functions" || name.startsWith("functions/"))) fail("Function source leaked into output");
  for (const { source, rel } of expectedFiles) {
    if (ARTWORK.has(rel)) continue;
    if (!actualNames.has(rel)) fail(`Expected public file missing from output: ${rel}`);
  }
  const secretArtwork = await Promise.all([...ARTWORK].map(async (rel) => {
    const source = path.join(ROOT, ...rel.split("/"));
    const bytes = await readFile(source);
    return { rel, bytes, hash: createHash("sha256").update(bytes).digest("hex") };
  }));
  for (const item of actualFiles) {
    for (const secret of secretArtwork) {
      if (item.bytes.includes(secret.bytes)) fail(`Original birthday artwork bytes found in output file: ${item.rel} (${secret.rel})`);
      if (item.bytes.includes(Buffer.from(secret.hash, "ascii"))) fail(`Birthday artwork SHA-256 found in output file: ${item.rel} (${secret.rel})`);
    }
    const text = item.bytes.toString("utf8");
    for (const marker of SECRET_MARKERS) if (text.includes(marker)) fail(`Birthday spoiler marker found in output file: ${item.rel}`);
  }
  for (const reference of localHtmlReferences(sourceIndex, path.join(ROOT, "index.html"))) {
    const rel = posixRelative(reference);
    if (!actualNames.has(rel)) fail(`Local HTML dependency absent from output: ${rel}`);
  }
  return actualFiles.map((item) => item.rel).sort((a, b) => a.localeCompare(b));
}

async function main() {
  const mode = process.argv[2] ?? "build";
  if (mode !== "build" && mode !== "--verify") fail("Usage: node build-pages-dist.mjs [--verify]");
  if (mode === "build") {
    try { await lstat(DIST); fail("dist/ already exists; refusing to overwrite it"); } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }
  const files = await classifySources();
  const index = await preflight(files);
  if (mode === "--verify") {
    const distInfo = await lstat(DIST).catch(() => null);
    if (!distInfo || distInfo.isSymbolicLink() || !distInfo.isDirectory()) fail("dist/ must exist as a regular directory for verification");
    await regularFile(path.join(DIST, "index.html"), "existing dist/index.html");
    const names = await verifyOutput(DIST, index, files);
    process.stdout.write(`Verified dist/ (${names.length} files):\n${names.join("\n")}\n`);
    return;
  }
  try { await lstat(DIST); fail("dist/ already exists; refusing to overwrite it"); } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  try { await lstat(STAGE); fail(`Build staging directory already exists; refusing to overwrite it: ${path.basename(STAGE)}`); } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  await mkdir(STAGE);
  for (const { source, rel } of files) {
    const destination = path.resolve(STAGE, ...rel.split("/"));
    if (!inside(STAGE, destination)) fail(`Unsafe output path: ${rel}`);
    await mkdir(path.dirname(destination), { recursive: true });
    await copyFile(source, destination);
  }
  const names = await verifyOutput(STAGE, index, files);
  try { await lstat(DIST); fail("dist/ appeared during build; refusing to overwrite it"); } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  await rename(STAGE, DIST);
  process.stdout.write(`Built and verified dist/ (${names.length} files):\n${names.join("\n")}\n`);
}

main().catch((error) => {
  process.stderr.write(`Build failed safely: ${error.message}\n`);
  process.exitCode = 1;
});
