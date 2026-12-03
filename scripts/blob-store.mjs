export const publicBlobOrigin = "https://x9qnygm4wrhtkt5w.public.blob.vercel-storage.com";

const identityPart = /^[a-z][a-z0-9-]{0,63}$/;
const versionPart = /^(0|[1-9][0-9]{0,5})\.(0|[1-9][0-9]{0,5})\.(0|[1-9][0-9]{0,5})$/;
const digestPart = /^[a-f0-9]{64}$/;

export function packageBlobPath({ publisher, app, version }, digest) {
  if (!identityPart.test(publisher) || !identityPart.test(app) ||
      !versionPart.test(version) || !digestPart.test(digest))
    throw new Error("Invalid browser App Blob package identity or digest.");
  return `mini-app-packages/${publisher}/${app}/${version}/${digest}/${version}.coveapp`;
}
