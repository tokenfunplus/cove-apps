const privateBlobHost = /^[a-z0-9]+\.private\.blob\.vercel-storage\.com$/;

export async function downloadPublishedArchive({ website, release, cookie, fetcher = fetch }) {
  const download = new URL(release.download_url, website);
  if (download.origin !== new URL(website).origin)
    throw new Error("App download must start on CoveWeb.");
  const initial = await fetcher(download, {
    redirect: "manual",
    headers: cookie ? { Cookie: cookie } : {},
  });
  if (!release.package_blob_path) {
    if (initial.status !== 200) throw new Error(`Legacy App download returned HTTP ${initial.status}.`);
    return Buffer.from(await initial.arrayBuffer());
  }
  if (initial.status !== 307) throw new Error(`Private App download returned HTTP ${initial.status}.`);
  const location = initial.headers.get("location");
  if (!location) throw new Error("Private App download has no signed URL.");
  const signed = new URL(location);
  if (signed.protocol !== "https:" || !privateBlobHost.test(signed.hostname) ||
      signed.pathname !== `/${release.package_blob_path}` || signed.username ||
      signed.password || signed.hash || !signed.search)
    throw new Error("Private App download redirected outside its signed Blob path.");
  const response = await fetcher(signed, { redirect: "error" });
  if (response.status !== 200) throw new Error(`Private Blob returned HTTP ${response.status}.`);
  return Buffer.from(await response.arrayBuffer());
}
