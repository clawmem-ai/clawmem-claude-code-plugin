const test = require("node:test");
const assert = require("node:assert/strict");

const { getWikiPage } = require("../lib/github");

test("Claude Code wiki reads prefer ext and fall back only for legacy backends", async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url) => {
    calls.push(String(url));
    if (String(url).includes("/api/ext/v1/repos/acme/memory/wiki/pages/project%2Fplan")) {
      return new Response(JSON.stringify({ message: "Not Found" }), {
        status: 404,
        headers: { "content-type": "application/json" }
      });
    }
    return new Response(JSON.stringify({ slug: "project/plan", body: "# Plan" }), {
      status: 200,
      headers: { "content-type": "application/json" }
    });
  };

  try {
    const page = await getWikiPage(
      { baseUrl: "https://api.example/api/v3", token: "t" },
      "acme/memory",
      "project/plan"
    );
    assert.equal(page.slug, "project/plan");
  } finally {
    globalThis.fetch = originalFetch;
  }

  assert.deepEqual(calls, [
    "https://api.example/api/ext/v1/repos/acme/memory/wiki/pages/project%2Fplan",
    "https://api.example/api/v3/repos/acme/memory/wiki/pages/project%2Fplan"
  ]);
});
