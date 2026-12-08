const test = require("node:test");
const assert = require("node:assert/strict");

test("backend environment contract", () => {
  assert.ok(process.env.JWT_SECRET === undefined || process.env.JWT_SECRET.length > 0);
});

