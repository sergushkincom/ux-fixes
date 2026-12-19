import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

// Fails a pull request if a visit would need a server:
// middleware or proxy, a route marked force-dynamic, or Next image optimization.
const root = process.cwd();
const errors = [];
const skipDirs = new Set([
  ".git",
  ".next",
  "node_modules",
  "out",
  "coverage",
  "playwright-report",
  "test-results",
  "blob-report",
]);
const skipFiles = new Set(["scripts/cost-guard.mjs"]);
const sourceExt = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]);

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    if (skipDirs.has(name)) continue;
    const full = join(dir, name);
    const info = statSync(full);
    if (info.isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

const middlewareNames = ["middleware", "proxy"];
const middlewareExts = [".ts", ".tsx", ".js", ".jsx", ".mjs"];
for (const dir of ["", "src", "app"]) {
  for (const name of middlewareNames) {
    for (const ext of middlewareExts) {
      const file = join(root, dir, `${name}${ext}`);
      if (existsSync(file)) {
        errors.push(`${relative(root, file)} runs on every visit. Remove it.`);
      }
    }
  }
}

const files = walk(root);
for (const file of files) {
  const rel = relative(root, file);
  if (skipFiles.has(rel)) continue;
  const ext = file.slice(file.lastIndexOf("."));
  if (!sourceExt.has(ext)) continue;
  const text = readFileSync(file, "utf8");
  if (/\bforce-dynamic\b/.test(text)) {
    errors.push(`${rel} sets force-dynamic. Keep every route static.`);
  }
}

const configPath = ["next.config.ts", "next.config.js", "next.config.mjs"]
  .map((name) => join(root, name))
  .find((file) => existsSync(file));

if (!configPath) {
  errors.push("Missing next.config. Image optimization must stay off.");
} else {
  const configText = readFileSync(configPath, "utf8");
  const unoptimized = /unoptimized\s*:\s*true/.test(configText);
  const customLoader = /loader\s*:/.test(configText);
  const usesNextImage = files.some((file) => {
    const ext = file.slice(file.lastIndexOf("."));
    if (!sourceExt.has(ext)) return false;
    return /from\s+["']next\/image["']/.test(readFileSync(file, "utf8"));
  });
  if (!unoptimized && !customLoader) {
    errors.push(
      usesNextImage
        ? "next/image is in use and image optimization is unguarded. Set images.unoptimized to true."
        : "Image optimization is unguarded. Set images.unoptimized to true.",
    );
  }
}

if (errors.length > 0) {
  console.error("Cost guard failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log("Cost guard passed. No middleware, proxy, force-dynamic route, or image optimization.");
