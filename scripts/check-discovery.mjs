// Isolated repository checks: no environment files or live services.
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
const source = fs.readFileSync(new URL("../src/server/repositories/published-listings.ts", import.meta.url), "utf8");
let enabled = true, captured, connected = 0;
const model = { find(query) { captured = query; return { sort() { return this; }, limit(n) { assert.equal(n, 100); return this; }, async lean() { return []; } }; } };
const compiled = { exports: {} };
const output = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
new Function("require", "module", "exports", output)(name => {
  if (name === "server-only") return {};
  if (name.endsWith("models/listing")) return { Listing: model };
  if (name.endsWith("lib/mongodb")) return { connectDatabase: async () => { connected++; } };
  if (name.endsWith("prototype-publishing")) return { prototypePublishingEnabled: () => enabled };
  throw new Error(`Unexpected dependency: ${name}`);
}, compiled, compiled.exports);
await compiled.exports.listPublished({ q: " drill.* ", category: "Tools", area: " Tadepalli (west) " });
assert.equal(captured.status, "active");
assert.equal(captured.prototypePublished, true);
assert.equal(captured.category, "Tools");
const keyword = new RegExp(captured.$or[0].title.$regex, "i");
assert.ok(keyword.test("DRILL.*"));
assert.ok(!keyword.test("drill anything"));
const area = new RegExp(captured.areaLabel.$regex, "i");
assert.ok(area.test("Tadepalli (west)"));
assert.ok(!area.test("Tadepalli west"));
await compiled.exports.listPublished({ q: " ", area: " " });
assert.deepEqual(captured, { status: "active", prototypePublished: true });
enabled = false;
const previous = connected;
assert.deepEqual(await compiled.exports.listPublished({ q: "tent" }), []);
assert.equal(connected, previous);
console.log("Discovery checks passed: literal filters, public-only query, filtering before limit and disabled-provider isolation.");

