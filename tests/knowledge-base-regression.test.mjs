import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

function exists(relativePath) {
  return fs.existsSync(path.join(process.cwd(), relativePath));
}

function read(relativePath) {
  return fs.readFileSync(path.join(process.cwd(), relativePath), "utf8");
}

assert.equal(exists("app/kb/page.tsx"), true, "published knowledge base index route should exist");
assert.equal(
  exists("app/kb/[slug]/page.tsx"),
  true,
  "published knowledge base detail route should exist",
);
assert.equal(
  exists("app/(dashboard)/admin/kb/page.tsx"),
  true,
  "admin knowledge base management route should exist",
);

const searchSource = read("lib/api/search.ts");
assert.match(
  searchSource,
  /knowledge_base_articles/,
  "global search should include knowledge base articles",
);

const navigationSource = read("lib/constants/navigation.ts");
assert.match(
  navigationSource,
  /\/admin\/kb/,
  "admin navigation should include the knowledge base route",
);

console.log("PASS knowledge base routes and search integration are present");
