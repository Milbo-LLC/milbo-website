import test from "node:test";
import assert from "node:assert/strict";
import { getMoola, getChimebar } from "../src/lib/releases.ts";

test("Chimebar uses only the matching Mac asset from the project's release", async (t) => {
  const expected =
    "https://github.com/Milbo-LLC/chimebar/releases/download/v2.4.6/Chimebar-2.4.6.dmg";
  const data = {
    tag_name: "v2.4.6",
    published_at: "2027-03-01T06:00:00Z",
    assets: [{ browser_download_url: expected }],
  };
  t.mock.method(globalThis, "fetch", async () => Response.json(data));
  assert.equal((await getChimebar()).download, expected);
  data.assets[0].browser_download_url = "https://example.org/fake.dmg";
  assert.notEqual((await getChimebar()).download, expected);
  assert.match(
    (await getChimebar()).download,
    /^https:\/\/github\.com\/Milbo-LLC\/chimebar\/releases\/download\//,
  );
});

test("Moola reads the first update and rejects off-site links", async (t) => {
  let url = "https://blog.moola.so/changelog/new-release";
  t.mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response(
        `<rss><channel><item><title>New &amp; improved</title><link>${url}</link><pubDate>Mon, 01 Mar 2027 12:00:00 GMT</pubDate></item><item><title>Earlier</title></item></channel></rss>`,
      ),
  );
  assert.deepEqual(await getMoola(), {
    name: "Moola",
    title: "New & improved",
    date: "2027-03-01",
    url,
  });
  url = "https://example.org/unrelated";
  assert.match(
    (await getMoola()).url,
    /^https:\/\/blog\.moola\.so\/changelog\//,
  );
});

test("Both products remain reachable during an upstream outage", async (t) => {
  t.mock.method(globalThis, "fetch", async () => {
    throw new Error("offline");
  });
  assert.match((await getChimebar()).download, /\.dmg$/);
  assert.match(
    (await getMoola()).url,
    /^https:\/\/blog\.moola\.so\/changelog\//,
  );
});
