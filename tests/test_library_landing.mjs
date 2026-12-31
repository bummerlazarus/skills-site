import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { RESOURCES } from "../src/data/resources.ts";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const grid = read("src/app/library/LibraryGrid.tsx");
const page = read("src/app/library/page.tsx");
const account = "https://edmundmitchell.com/account/saved-resources";

test("landing offers a free account and My saves as plain links", () => {
  assert.ok(page.includes(`href="${account}?join=1"`));
  assert.ok(page.includes(`href="${account}"`));
  assert.ok(page.includes("https://edmundmitchell.com/books"));
});

test("each card has its own Save link with the item id", () => {
  assert.ok(grid.includes(`const SAVED_URL = "${account}";`));
  assert.ok(grid.includes("href={`${SAVED_URL}?item=${encodeURIComponent(entry.id)}`}"));
});

test("landing view shows the three featured resources and can expand", () => {
  const skills = JSON.parse(read("skills/catalog.json"));
  assert.match(grid, /const featured = \["monologue", "claim-outline", "canon",/);
  assert.ok(RESOURCES.some((item) => item.id === "monologue"));
  assert.ok(RESOURCES.some((item) => item.id === "canon"));
  assert.ok(JSON.stringify(skills).includes('"claim-outline"'));
  assert.ok(grid.includes("From voice note to video"));
  assert.ok(grid.includes("results.slice(0, 3)"));
  assert.match(grid, /function select\(next: Filter\) \{[^}]*setExpanded\(true\)/);
});
