import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";

const built = existsSync(new URL("../dist/server/index.js", import.meta.url));
test(
  "Sites adapter server-renders the real collection, all four data tables, and metadata",
  { skip: !built && "Run npm run build:sites for the adapter smoke test." },
  async () => {
    const { default: worker } = await import("../dist/server/index.js");
    const response = await worker.fetch(
      new Request("http://localhost/", { headers: { accept: "text/html" } }),
      {
        ASSETS: {
          fetch: async () => new Response("Not found", { status: 404 }),
        },
      },
      { waitUntil() {}, passThroughOnException() {} },
    );
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, /Chartroom/);
    assert.match(html, /Resolutions now outpace arrivals/);
    assert.match(html, /Three in four opening tickets found a resolution/);
    for (const id of ["volume", "workload", "distribution", "aging"])
      assert.ok(html.includes('id="' + id + '"'));
    assert.equal((html.match(/<table/g) ?? []).length, 4);
    assert.match(html, /Fictional data/);
    assert.doesNotMatch(
      html,
      /codex-preview|react-loading-skeleton|Your site is taking shape/,
    );
  },
);
