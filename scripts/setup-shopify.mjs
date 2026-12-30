/**
 * Adds the boxes for the website's texts to a Shopify store: the website fields on every product, the
 * "Website texts" entry, and the "Common questions" and "The story so far" lists. It is safe to run again.
 * It adds what is missing, keeps the names and help of the product boxes up to date, and never changes
 * anything someone typed.
 *
 *   npm run setup:shopify -- my-store.myshopify.com
 *   npm run setup:shopify -- my-store.myshopify.com --with-texts
 *
 * With `--with-texts`, new boxes and empty lists start with what the site says today.
 * Needs `SHOPIFY_CLIENT_ID` and `SHOPIFY_CLIENT_SECRET`, or a `SHOPIFY_ADMIN_TOKEN`.
 */
import { faqs } from "../src/lib/faq.ts";
import { milestones } from "../src/lib/milestones.ts";
import { writtenTexts } from "../src/lib/written-texts.ts";

const API_VERSION = "2026-10";
const [store, ...flags] = process.argv.slice(2);
const withTexts = flags.includes("--with-texts");
if (!/^[a-z0-9-]+\.myshopify\.com$/.test(store ?? "")) {
  console.error("Add the store's permanent address, such as: npm run setup:shopify -- my-store.myshopify.com");
  process.exit(1);
}

const line = (key, name, description, max) => ({
  key,
  name,
  description,
  type: "single_line_text_field",
  ...(max && { validations: [{ name: "max", value: String(max) }] }),
});
const text = (key, name, description) => ({ key, name, description, type: "multi_line_text_field" });
const lines = (key, name, description) => ({ key, name, description, type: "list.single_line_text_field" });
const sizes = (key, name, min, max, example, usual) => ({
  key,
  name,
  description: `Buttons on the pair's page. Such as: ${example}. From ${min} to ${max}. Empty: sizes from tags, or ${usual}. Size options in Shopify come first.`,
  type: "list.number_integer",
  validations: [
    { name: "min", value: String(min) },
    { name: "max", value: String(max) },
  ],
});
const title = (key, name, max = 24) => line(key, name, `Up to ${max} letters. Empty shows the original title.`, max);
const picture = (key, name, description) => ({
  key,
  name,
  description,
  type: "file_reference",
  validations: [{ name: "file_type_options", value: '["Image"]' }],
});

const pictures = (key, name, description, max) => ({
  key,
  name,
  description,
  type: "list.file_reference",
  validations: [
    { name: "file_type_options", value: '["Image"]' },
    { name: "list.max", value: String(max) },
  ],
});

// Names are cut after about 28 characters. They hold the example, because the product page doesn't show descriptions.
const productFields = [
  line("language", "Language (Ilocano · a weave)", "In gold under the name. Such as: Ilocano · a weave. Empty: Binakol and Haligi-01 keep theirs, other pairs show nothing."),
  line("short_meaning", "Name: short meaning", "On the shop page. Such as: A small bamboo house. Empty: Binakol and Haligi-01 keep theirs, other pairs show the denim."),
  text("full_meaning", "Name: full meaning", "On the pair's page and About. Such as: The haligi is the post that holds up a house. Empty: the original, or the short meaning."),
  sizes("waist_sizes", "Waist sizes (30, 32, 34)", 20, 60, "30, 32, 34", "30 to 38"),
  sizes("inseam_sizes", "Inseam sizes (28, 30, 32)", 20, 42, "28, 30, 32", "28 to 32"),
  lines("fit_choices", "Fits (Straight Cut, Wide Leg)", "Buttons on the pair's page. Such as: Straight Cut, Wide Leg. Empty: Binakol and Haligi-01 keep theirs, other pairs have no choice unless tagged."),
  {
    key: "leather_tag_name",
    name: "Offer name on leather tag",
    description: "True asks the buyer for a name to stamp, such as Ana. False never asks. Empty: only Haligi-01 and pairs tagged Name tag ask.",
    type: "boolean",
  },
  line("denim", "Denim (15oz selvedge)", "Above the name. Such as: 15oz Japanese selvedge. Empty: the original, or the weight in the description if there is one."),
  lines("how_it_fits", "How it fits (sits high)", "In the size guide, one point per line. Such as: Sits high on the waist. Empty: the original, or nothing."),
  line("shrinkage", "Shrinkage (such as 1–3%)", "In the size guide. Such as: Expect 1–3% shrinkage on the first wash. Empty: the original, or nothing."),
  lines("models_wear", "Models wear (5'6, waist 28)", "In the size guide, one person per line. Such as: Ana is 5'6 and wears waist 28. Empty: the original, or nothing."),
  text("quote", "Your quote", "Large, under the photos. Such as: My cleanest pair to date. Empty: Binakol keeps its quote, other pairs show none."),
  {
    key: "quote_link",
    name: "Quote link (https://...)",
    description: "Under the quote, as See the post. A full address, such as https://www.instagram.com/p/abc. Empty: a new quote has no link.",
    type: "url",
  },
  {
    key: "use_shopify_content",
    name: "Use Shopify photos and text",
    description: "Only for Binakol and Haligi-01. True: name, photos and description come from Shopify. False or empty: the site keeps its own.",
    type: "boolean",
  },
];

const types = [
  {
    type: "website_texts",
    name: "Website texts",
    description: "What the website says. An empty box shows the original text.",
    fieldDefinitions: [
      line("headline_1", "Headline, first line", "Up to 14 letters, so it stays big.", 14),
      line("headline_2", "Headline, second line", "Up to 14 letters.", 14),
      line("intro", "Intro", "Under the headline."),
      line("intro_extra", "Intro, second line", "Only shown on computers."),
      lines("banner", "Moving banner", "One message on each line. Your jeans and their prices are added after them."),
      title("lookbook_title", "Lookbook: title"),
      pictures("lookbook_photos", "Lookbook: photos", "Up to 20, in this order. They replace all the original photos.", 20),
      title("how_title", "How it's done: title"),
      ...writtenTexts.steps.flatMap((_, i) => [
        line(`step_${i + 1}_title`, `How it's done ${i + 1}: title`, "Two or three words."),
        text(`step_${i + 1}_text`, `How it's done ${i + 1}: text`, "A sentence."),
        picture(`step_${i + 1}_photo`, `How it's done ${i + 1}: photo`, "An upright photo works best."),
      ]),
      title("show_title", "On show: title"),
      title("care_title", "Denim care: title"),
      text("about_intro", "About: introduction", "The large text at the top of the About page."),
      title("goal_title", "About, the goal: title"),
      text("about_goal", "About: the goal", "Under the title above."),
      title("names_title", "About, the names: title"),
      line("names_text", "About, the names: text", "Under the title above. The names and meanings come from your products."),
      title("workshop_title", "About, the workshop: title"),
      text("workshop_text", "About, the workshop: text", "Beside the title above."),
      title("story_title", "About, the story so far: title"),
      line("order_note_1", "Under Add to bag, line 1", "The part before the first comma stands out."),
      line("order_note_2", "Under Add to bag, line 2", "Where you ship to."),
      line("order_note_3", "Under Add to bag, line 3", "Cancelling and returns. A link to the refund policy comes after it."),
      title("more_title", "Under each product: title above the other jeans", 30),
      text("contact_intro", "Contact: introduction", "The large text at the top of the Contact page."),
      title("questions_title", "Contact, common questions: title"),
    ],
  },
  {
    type: "common_question",
    name: "Common questions",
    description: "The questions on the Contact page. Once there is one here, only the ones here are shown.",
    displayNameKey: "question",
    fieldDefinitions: [
      { ...line("question", "Question"), required: true },
      { ...text("answer", "Answer"), required: true },
      line("link", "Link", "Optional. A page on this site such as /denim-care, or a full web address."),
      line("link_name", "Link name", "What the link says, such as: Denim care guide"),
      { key: "position", name: "Position", description: "1 comes first.", type: "number_integer" },
    ],
  },
  {
    type: "story_so_far",
    name: "The story so far",
    description: "The events on the About page, oldest first. Once there is one here, only the ones here are shown.",
    displayNameKey: "title",
    fieldDefinitions: [
      { ...line("title", "Title", "Such as: A sold-out show"), required: true },
      { key: "date", name: "Date", description: "Puts the events in order. The site shows the month and year.", type: "date", required: true },
      line("date_shown", "Date as shown", "Optional. Shown instead of the month and year, such as: Autumn 2025"),
      { ...text("text", "Text", "A sentence or two."), required: true },
      line("link", "Link", "Optional. The post about it, as a full web address."),
    ],
  },
];

async function getToken() {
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

let token;

/** Asks the Admin API. Mutations here return one result each, with the problems Shopify found in it. */
async function admin(query, variables) {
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
}

const access = { storefront: "PUBLIC_READ" };
const say = (what, name) => console.log(`  ${what.padEnd(8)} ${name}`);

async function addProductFields() {
  console.log("\nFields on every product");
  const { metafieldDefinitions } = await admin(
    `query {
      metafieldDefinitions(first: 100, ownerType: PRODUCT, namespace: "website") {
        nodes { key name description pinnedPosition type { name } access { storefront } }
      }
    }`,
  );
  const owner = { namespace: "website", ownerType: "PRODUCT" };
  for (const field of productFields) {
    const found = metafieldDefinitions.nodes.find((d) => d.key === field.key);
    let outcome = "there";
    if (!found) {
      outcome = "added";
      await admin(
        `mutation Add($definition: MetafieldDefinitionInput!) {
          metafieldDefinitionCreate(definition: $definition) { userErrors { field message } }
        }`,
        { definition: { ...field, ...owner, access } },
      );
    } else if (found.type.name !== field.type) {
      outcome = "skipped";
    } else if (found.name !== field.name || found.description !== field.description || found.access.storefront !== access.storefront) {
      const { key, name, description } = field;
      try {
        await admin(
          `mutation Refresh($definition: MetafieldDefinitionUpdateInput!) {
            metafieldDefinitionUpdate(definition: $definition) { userErrors { field message } }
          }`,
          { definition: { key, name, description, ...owner, access } },
        );
        outcome = found.name === name ? "updated" : "renamed";
      } catch (error) {
        outcome = "refused";
        console.error(`  Shopify didn't update "${found.name}": ${error.message}`);
      }
    }
    say(outcome, outcome === "renamed" ? `${found.name}, now ${field.name}` : field.name);
  }

  // Shopify shows the last pinned field first, so they are pinned from the bottom up.
  const places = productFields.map(({ key }) => metafieldDefinitions.nodes.find((d) => d.key === key)?.pinnedPosition ?? 0);
  if (places.every((place, i) => place > (places[i + 1] ?? 0))) return;
  const pin = (action, { key }) =>
    admin(
      `mutation Order($identifier: MetafieldDefinitionIdentifierInput!) {
        metafieldDefinition${action}(identifier: $identifier) { userErrors { field message } }
      }`,
      { identifier: { ...owner, key } },
    );
  for (const field of productFields.filter((_, i) => places[i])) await pin("Unpin", field);
  for (const field of productFields.toReversed()) await pin("Pin", field);
  say("sorted", "The name comes first");
}

/** Returns the keys of the fields it added. */
async function addType(definition) {
  console.log(`\n${definition.name}`);
  const { metaobjectDefinitionByType: found } = await admin(
    `query Find($type: String!) {
      metaobjectDefinitionByType(type: $type) { id access { storefront } fieldDefinitions { key } }
    }`,
    { type: definition.type },
  );
  if (!found) {
    await admin(
      `mutation Add($definition: MetaobjectDefinitionCreateInput!) {
        metaobjectDefinitionCreate(definition: $definition) { userErrors { field message } }
      }`,
      { definition: { ...definition, access } },
    );
    say("added", `${definition.fieldDefinitions.length} boxes`);
    return definition.fieldDefinitions.map((f) => f.key);
  }
  const missing = definition.fieldDefinitions.filter((f) => !found.fieldDefinitions.some((d) => d.key === f.key));
  if (missing.length || found.access.storefront !== access.storefront) {
    // New fields go to the end, unless every field is listed in order. Naming one with only its key changes nothing in it.
    const inOrder = definition.fieldDefinitions.map((f) => (missing.includes(f) ? { create: f } : { update: { key: f.key } }));
    await admin(
      `mutation Complete($id: ID!, $definition: MetaobjectDefinitionUpdateInput!) {
        metaobjectDefinitionUpdate(id: $id, definition: $definition) { userErrors { field message } }
      }`,
      { id: found.id, definition: { access, ...(missing.length && { fieldDefinitions: inOrder, resetFieldOrder: true }) } },
    );
  }
  for (const { name } of missing) say("added", name);
  say("there", `${definition.fieldDefinitions.length - missing.length} boxes`);
  return missing.map((f) => f.key);
}

const asFields = (values) => Object.entries(values).map(([key, value]) => ({ key, value: String(value) }));

const addEntry = (type, handle, values) =>
  admin(
    `mutation AddEntry($metaobject: MetaobjectCreateInput!) {
      metaobjectCreate(metaobject: $metaobject) { userErrors { field message } }
    }`,
    {
      metaobject: {
        type,
        ...(handle && { handle }),
        fields: asFields(values),
      },
    },
  );

const firstEntry = async (type) =>
  (await admin(`query Any($type: String!) { metaobjects(type: $type, first: 1) { nodes { id } } }`, { type })).metaobjects
    .nodes[0];

/** Fields that aren't named here keep what they say. */
const fillIn = (id, values) =>
  admin(
    `mutation FillIn($id: ID!, $metaobject: MetaobjectUpdateInput!) {
      metaobjectUpdate(id: $id, metaobject: $metaobject) { userErrors { field message } }
    }`,
    { id, metaobject: { fields: asFields(values) } },
  );

function todaysTexts() {
  const { headline, intro, introExtra, banner, titles, steps, about, contact, terms } = writtenTexts;
  return {
    headline_1: headline[0],
    headline_2: headline[1],
    intro,
    intro_extra: introExtra,
    banner: JSON.stringify(banner),
    ...Object.fromEntries(steps.flatMap((s, i) => [[`step_${i + 1}_title`, s.title], [`step_${i + 1}_text`, s.text]])),
    ...Object.fromEntries(Object.entries(titles).map(([key, title]) => [`${key}_title`, title])),
    about_intro: about.intro,
    about_goal: about.goal,
    names_text: about.names,
    workshop_text: about.workshop,
    contact_intro: contact,
    ...Object.fromEntries(terms.map((term, i) => [`order_note_${i + 1}`, term])),
  };
}

/** Fills an empty list. One with anything in it is left alone. */
async function addList(type, name, entries) {
  if (await firstEntry(type)) return say("there", `${name}, left as they are`);
  if (!withTexts) return say("none", `${name}, so the site shows its own`);
  for (const values of entries) await addEntry(type, null, values);
  say("added", `${entries.length} ${name.toLowerCase()}`);
}

async function addEntries(newKeys) {
  console.log("\nEntries");
  const texts = await firstEntry("website_texts");
  const newTexts = Object.entries(todaysTexts()).filter(([key]) => newKeys.includes(key));
  if (!texts) {
    await addEntry("website_texts", "website-texts", withTexts ? todaysTexts() : {});
    say("added", withTexts ? "Website texts, with today's texts" : "Website texts, with empty boxes");
  } else if (withTexts && newTexts.length) {
    await fillIn(texts.id, Object.fromEntries(newTexts));
    say("filled", `${newTexts.length} new boxes in Website texts, the rest left as it is`);
  } else {
    say("there", "Website texts, left as it is");
  }
  await addList(
    "common_question",
    "Common questions",
    faqs.map(({ question, answer, link }, i) => ({
      question,
      answer,
      ...(link && { link: link.href, link_name: link.label }),
      position: i + 1,
    })),
  );
  await addList(
    "story_so_far",
    "Events in the story so far",
    milestones.map(({ day, date, title, text, href }) => ({
      title,
      date: day,
      ...(date && { date_shown: date }),
      text,
      ...(href && { link: href }),
    })),
  );
}

try {
  token = await getToken();
  console.log(`Setting up ${store}`);
  await addProductFields();
  const newKeys = {};
  for (const definition of types) newKeys[definition.type] = await addType(definition);
  await addEntries(newKeys.website_texts);
  console.log("\nDone.\n");
} catch (error) {
  console.error(`\nStopped: ${error.message}\nRunning it again carries on from here.\n`);
  process.exitCode = 1;
}
