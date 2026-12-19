import { access, copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";

const require = createRequire(import.meta.url);
const entry = require.resolve("dompurify");
const packageDir = dirname(entry);
const source = resolve(packageDir, "purify.min.js");
const target = resolve("vendor/dompurify.min.js");
const licenseTarget = resolve("vendor/DOMPURIFY-LICENSE");
const licenseCandidates = [resolve(packageDir, "../LICENSE"), resolve(packageDir, "LICENSE")];
let licenseSource = null;
for (const candidate of licenseCandidates) {
  try { await access(candidate); licenseSource = candidate; break; } catch {}
}
if (!licenseSource) throw new Error("DOMPurify package license file was not found; refusing to vendor an unlicensed copy.");

await mkdir(dirname(target), { recursive: true });
await copyFile(source, target);
await copyFile(licenseSource, licenseTarget);

const indexPath = resolve("index.html");
let html = await readFile(indexPath, "utf8");
const vendorTag = '<script defer src="./vendor/dompurify.min.js"></script>';
if (!html.includes(vendorTag)) {
  const anchor = '<script defer src="./scripts/00-style-bridge.js"></script>';
  if (!html.includes(anchor)) throw new Error("Could not locate style bridge insertion point in index.html");
  html = html.replace(anchor, `${vendorTag}\n${anchor}`);
  await writeFile(indexPath, html);
}

const swPath = resolve("service-worker.js");
let sw = await readFile(swPath, "utf8");
if (!sw.includes('"./vendor/dompurify.min.js"')) {
  sw = sw.replace("const APP_SHELL=[", 'const APP_SHELL=["./vendor/dompurify.min.js",');
  await writeFile(swPath, sw);
}
console.log("DOMPurify and its license copied locally and added before FORGE journal scripts.");
