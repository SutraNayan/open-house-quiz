import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";

const dist = new URL("../worker/dist/", import.meta.url);

test("the deployment contains the quiz files and excludes repository material", () => {
  const files = readdirSync(dist, { recursive: true }).map(path => path.replaceAll("\\", "/"));
  for (const file of ["index.html", "quiz.css", "quiz.js", "agent.js", "housing-options.js", "_headers", "404.html"]) {
    assert.ok(files.includes(file), file);
  }
  for (const file of files) {
    assert.match(file, /^(index\.html|404\.html|_headers|[\w-]+\.(?:css|js)|assets(?:\/[\w-]+\.(?:avif|png|woff2|txt))?)$/, file);
  }
  const page = readFileSync(new URL("index.html", dist), "utf8");
  for (const [, path] of page.matchAll(/(?:src|href)="((?:assets\/|quiz\.|agent\.|demo\.|share-card\.|housing-options\.)[^"?]+)(?:\?[^"]*)?"/g)) {
    assert.ok(existsSync(new URL(path, dist)), path);
  }
});
