/**
 * Checks a running copy of the site the way a customer would use it: every page, the old Shopify
 * links, and a checkout with one pair in it. It never pays.
 *
 *   npm run check:live -- https://kawayanindigo.com
 */
const base = process.argv[2]?.replace(/\/$/, "");
if (!base) {
  console.error("Add the site's address, such as: npm run check:live -- https://kawayanindigo.com");
  process.exit(1);
}

let failed = 0;
const report = (ok, text) => {
  if (!ok) failed++;
  console.log(`${ok ? "  ok  " : " FAIL "} ${text}`);
};
const get = (path, init) => fetch(new URL(path, base), { signal: AbortSignal.timeout(20_000), ...init });
const bare = (url) => new URL(url).host.replace(/^www\./, "");

async function main() {
  console.log(`\nPages on ${base}`);
  const sitemap = await (await get("/sitemap.xml")).text();
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  report(paths.length > 0, `sitemap lists ${paths.length} pages`);
  const styles = [];
  for (const path of paths) {
    const response = await get(path);
    const html = await response.text();
    const data = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1];
    if (path.startsWith("/products/") && data) {
      const { name, offers } = JSON.parse(data);
      const available = offers.availability.endsWith("InStock");
      styles.push({ handle: path.split("/").pop(), name, price: Number(offers.price), available });
      report(response.ok, `${path}: €${offers.price}, ${available ? "in stock" : "sold out"}`);
    } else {
      report(response.ok, path);
    }
  }
  const hidden = (await get("/")).headers.get("x-robots-tag")?.includes("noindex") ?? false;
  console.log(`       Google is ${hidden ? "asked to stay away from" : "allowed to list"} this address`);

  console.log("\nOld Shopify links");
  for (const [from, to] of [
    ["/products/k1indigo", "/products/haligi-01"],
    ["/collections/all", "/shop"],
    ["/collections/all/products/k1indigo", "/products/haligi-01"],
    ["/collections/black-friday-jeans", "/products/binakol"],
    ["/pages/products", "/shop"],
    ["/pages/about-us", "/about"],
    ["/pages/demim-care", "/denim-care"],
    ["/pages/contact", "/contact"],
    ["/cart", "/shop"],
  ]) {
    const response = await get(from);
    const landed = new URL(response.url).pathname;
    report(response.ok && landed === to, `${from} goes to ${landed}`);
  }

  console.log("\nCheckout");
  const checkout = await startCheckout(styles.filter((s) => s.available));
  if (!checkout) return;
  report(bare(checkout.url) !== bare(base), `opens on ${new URL(checkout.url).host}`);
  const paid = await get("/api/checkout/status", { method: "POST", body: JSON.stringify({ id: checkout.id }) });
  report((await paid.json()).paid === false, "the site can tell it isn't paid yet");
  if (checkout.id.startsWith("gid://shopify/")) {
    const forwarded = await get("/cart/c/check?key=1", { redirect: "manual" });
    const target = forwarded.headers.get("location") ?? "";
    report(target.endsWith("/cart/c/check?key=1") && bare(target) !== bare(base), "old order and bag links go to Shopify");
  }
  console.log(`\n  Open this and check the size, price and delivery:\n  ${checkout.url}`);
}

/** Tries the fits, with and without a tag, until one is accepted. */
async function startCheckout(styles) {
  if (!styles.length) {
    report(false, "nothing is in stock, so checkout couldn't be tried");
    return null;
  }
  let answer;
  for (const { handle, name, price } of styles) {
    for (const fit of ["Straight cut", "Wide leg", ""]) {
      for (const tag of [undefined, "TEST"]) {
        const line = { id: "check", handle, waist: 32, inseam: 32, fit, tag, quantity: 1, price };
        const response = await get("/api/checkout", { method: "POST", body: JSON.stringify({ lines: [line] }) });
        answer = await response.json();
        if (response.ok) {
          report(true, `started with one ${name}, waist 32, inseam 32`);
          return answer;
        }
        if (response.status !== 409) {
          report(false, answer.message);
          return null;
        }
      }
    }
  }
  report(false, answer.message);
  return null;
}

await main();
console.log(failed ? `\n${failed} to fix.\n` : "\nAll good.\n");
process.exitCode = failed ? 1 : 0;
