/** What the scripts here need from Shopify's Admin API: signing in, asking, and sending photos. */
import { readFile } from "node:fs/promises";

const API_VERSION = "2026-10";

async function getToken(store) {
  const { SHOPIFY_ADMIN_TOKEN, SHOPIFY_CLIENT_ID, SHOPIFY_CLIENT_SECRET } = process.env;
  if (SHOPIFY_ADMIN_TOKEN) return SHOPIFY_ADMIN_TOKEN;
  if (!SHOPIFY_CLIENT_ID || !SHOPIFY_CLIENT_SECRET) {
    throw new Error("Set SHOPIFY_CLIENT_ID and SHOPIFY_CLIENT_SECRET first, or SHOPIFY_ADMIN_TOKEN.");
  }
  const response = await fetch(`https://${store}/admin/oauth/access_token`, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: SHOPIFY_CLIENT_ID,
      client_secret: SHOPIFY_CLIENT_SECRET,
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`Shopify refused the app's ID and secret with status ${response.status}.`);
  return (await response.json()).access_token;
}

/** Signs in and returns a function that asks the Admin API. It throws the problems Shopify finds in a mutation. */
export async function connect(store) {
  const token = await getToken(store);
  return async (query, variables) => {
    const response = await fetch(`https://${store}/admin/api/${API_VERSION}/graphql.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) throw new Error(`Shopify answered with status ${response.status}.`);
    const { data, errors } = await response.json();
    if (errors?.length) throw new Error(errors.map((e) => e.message).join("; "));
    const problems = Object.values(data).flatMap((result) => result?.userErrors ?? []);
    if (problems.length) throw new Error(problems.map((e) => `${e.field?.join(".") ?? ""} ${e.message}`.trim()).join("; "));
    return data;
  };
}

/** The site mirrors some photos with CSS. A photo in Shopify has to be mirrored itself. */
async function readPhoto({ src, flip }) {
  const file = await readFile(new URL(`../public${src}`, import.meta.url));
  if (!flip) return file;
  const { default: sharp } = await import("sharp");
  return sharp(file).flop().keepIccProfile().jpeg({ quality: 92, chromaSubsampling: "4:4:4" }).toBuffer();
}

/**
 * Sends photos from `public/photos` to where Shopify picks them up, each under its `name`. Returns the
 * addresses a file or a product photo can be made from. Nothing shows in the store yet.
 */
export async function sendPhotos(admin, photos) {
  const files = await Promise.all(photos.map(readPhoto));
  const { stagedUploadsCreate } = await admin(
    `mutation Stage($input: [StagedUploadInput!]!) {
      stagedUploadsCreate(input: $input) {
        stagedTargets { url resourceUrl parameters { name value } }
        userErrors { field message }
      }
    }`,
    { input: photos.map(({ name }) => ({ filename: name, mimeType: "image/jpeg", httpMethod: "POST", resource: "IMAGE" })) },
  );
  return Promise.all(
    stagedUploadsCreate.stagedTargets.map(async ({ url, resourceUrl, parameters }, i) => {
      const form = new FormData();
      for (const { name, value } of parameters) form.append(name, value);
      form.append("file", new Blob([files[i]], { type: "image/jpeg" }), photos[i].name);
      const response = await fetch(url, { method: "POST", body: form, signal: AbortSignal.timeout(120_000) });
      if (!response.ok) throw new Error(`${photos[i].name} didn't upload (status ${response.status}).`);
      return resourceUrl;
    }),
  );
}

/** Waits until Shopify has processed every photo. */
export async function waitForPhotos(admin, ids) {
  for (const end = Date.now() + 90_000; Date.now() < end; await new Promise((done) => setTimeout(done, 1500))) {
    const { nodes } = await admin(`query Ready($ids: [ID!]!) { nodes(ids: $ids) { ... on MediaImage { id fileStatus } } }`, { ids });
    if (nodes.some((node) => node?.fileStatus === "FAILED")) throw new Error("Shopify couldn't process one of the photos.");
    if (nodes.every((node) => node?.fileStatus === "READY")) return;
  }
  throw new Error("Shopify is still processing the photos.");
}
