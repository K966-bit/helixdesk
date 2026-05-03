import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const pageSource = fs.readFileSync(
  path.join(process.cwd(), "app", "(auth)", "onboarding", "page.tsx"),
  "utf8",
);

assert.doesNotMatch(
  pageSource,
  /useSearchParams/,
  "app/(auth)/onboarding/page.tsx should not call useSearchParams directly in the page component",
);

console.log("PASS onboarding page avoids direct useSearchParams calls");
