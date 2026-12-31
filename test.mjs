/* Every drawing has its component and its type, and nothing else is exported. No packages to install. */
import assert from "node:assert/strict"
import { readFileSync, readdirSync } from "node:fs"
import { test } from "node:test"

const names = readdirSync("svg").map((file) => file.replace(/\.svg$/, "").split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("") + "Icon").sort()
const list = (file, pattern) => [...readFileSync(file, "utf8").matchAll(pattern)].map((m) => m[1]).sort()

test("no two drawings share a name", () => assert.equal(new Set(names).size, names.length))
test("components", () => assert.deepEqual(list("dist/index.js", /^export const (\w+) =/gm), names))
test("types", () => assert.deepEqual(list("dist/index.d.ts", /^export declare const (\w+):/gm), names))
