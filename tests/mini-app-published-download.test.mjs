import assert from "node:assert/strict";
import { test } from "node:test";
import { downloadPublishedArchive } from "../scripts/published-download.mjs";

const website = "https://www.hicove.io";
const blobPath = "mini-app-packages/example/reader/1.0.0/" + "a".repeat(64) + "/1.0.0.coveapp";
const release = {
  download_url: "/apps/example/reader/1.0.0.coveapp",
  package_blob_path: blobPath,
};

test("an authenticated private download follows only the scoped signed URL without forwarding cookies", async () => {
  const requests = [];
  const bytes = Buffer.from("PKprivate fixture");
  const signed = `https://abc123.private.blob.vercel-storage.com/${blobPath}?token=fixture`;
  const result = await downloadPublishedArchive({
    website, release, cookie: "session=secret",
    fetcher: async (url, options) => {
      requests.push({ url: String(url), options });
      return requests.length === 1
        ? new Response(null, { status: 307, headers: { Location: signed } })
        : new Response(bytes);
    },
  });
  assert.deepEqual(result, bytes);
  assert.deepEqual(requests, [
    { url: website + release.download_url, options: { redirect: "manual", headers: { Cookie: "session=secret" } } },
    { url: signed, options: { redirect: "error" } },
  ]);
});

test("a private download rejects redirects outside its content-addressed package", async () => {
  for (const location of [
    "https://example.com/steal?token=fixture",
    `https://abc123.public.blob.vercel-storage.com/${blobPath}?token=fixture`,
    `https://abc123.private.blob.vercel-storage.com/mini-app-packages/other.coveapp?token=fixture`,
  ]) {
    let requests = 0;
    await assert.rejects(downloadPublishedArchive({
      website, release, cookie: "session=secret",
      fetcher: async () => {
        requests++;
        return new Response(null, { status: 307, headers: { Location: location } });
      },
    }), /redirected outside/);
    assert.equal(requests, 1);
  }
});

test("legacy downloads are served directly and a sign-in redirect is not followed", async () => {
  const legacy = { download_url: release.download_url };
  const bytes = Buffer.from("PKlegacy fixture");
  assert.deepEqual(await downloadPublishedArchive({
    website, release: legacy,
    fetcher: async () => new Response(bytes),
  }), bytes);
  await assert.rejects(downloadPublishedArchive({
    website, release: legacy,
    fetcher: async () => new Response(null, { status: 307, headers: { Location: "/sign-in" } }),
  }), /HTTP 307/);
});
