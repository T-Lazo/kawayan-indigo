import { provider } from "@/lib/checkout/config";
import { type Entry, getEntries, readList, safeLink } from "@/lib/checkout/shopify";
import { type Faq, faqs } from "@/lib/faq";
import { type Milestone, milestones } from "@/lib/milestones";
import { lookbookPhotos, type Photo, stepPhotos } from "@/lib/products";
import { writtenTexts } from "@/lib/written-texts";

type Texts = Omit<typeof writtenTexts, "steps"> & {
  steps: { title: string; text: string; photo: Photo }[];
  lookbook: Photo[];
};

/** Texts and lists can only be read with a token. Without one the site says what is written here. */
const editable = provider === "shopify" && Boolean(process.env.SHOPIFY_STOREFRONT_TOKEN);

/** The last answers Shopify gave, kept so a short outage doesn't change what the site says. */
const lastSeen: Record<string, Entry[]> = {};

async function read(type: string) {
  if (!editable) return [];
  const entries = await getEntries(type);
  if (entries) lastSeen[type] = entries;
  return entries ?? lastSeen[type] ?? [];
}

/** The wording and photos that can be changed in Shopify, each with the written one behind it. */
export async function getTexts(): Promise<Texts> {
  const [entry = {}] = await read("website_texts");
  const text = (key: string, written: string) => entry[key]?.value || written;
  const banner = readList(entry.banner?.value);
  const lookbook = entry.lookbook_photos?.images ?? [];
  const titles = { ...writtenTexts.titles };
  for (const key of Object.keys(titles) as (keyof typeof titles)[]) titles[key] = text(`${key}_title`, titles[key]);

  return {
    headline: writtenTexts.headline.map((line, i) => text(`headline_${i + 1}`, line)),
    intro: text("intro", writtenTexts.intro),
    introExtra: text("intro_extra", writtenTexts.introExtra),
    banner: banner.length ? banner : writtenTexts.banner,
    titles,
    lookbook: lookbook.length
      ? lookbook.map((image, i) => ({ ...image, alt: image.alt || `Kawayan Indigo lookbook, photo ${i + 1}` }))
      : lookbookPhotos,
    steps: writtenTexts.steps.map((step, i) => {
      const title = text(`step_${i + 1}_title`, step.title);
      const image = entry[`step_${i + 1}_photo`]?.image;
      return {
        title,
        text: text(`step_${i + 1}_text`, step.text),
        photo: image ? { ...image, alt: image.alt || title } : stepPhotos[i],
      };
    }),
    about: {
      intro: text("about_intro", writtenTexts.about.intro),
      goal: text("about_goal", writtenTexts.about.goal),
      names: text("names_text", writtenTexts.about.names),
      workshop: text("workshop_text", writtenTexts.about.workshop),
    },
    contact: text("contact_intro", writtenTexts.contact),
    terms: writtenTexts.terms.map((line, i) => text(`order_note_${i + 1}`, line)),
  };
}

/** The common questions, in the order of their position. Ones without a question or an answer are left out. */
export async function getFaqs(): Promise<Faq[]> {
  const place = (entry: Entry) => Number(entry.position?.value || Infinity);
  const found = (await read("common_question"))
    .filter((entry) => entry.question?.value && entry.answer?.value)
    .sort((a, b) => (place(a) === place(b) ? 0 : place(a) - place(b)))
    .map(({ question, answer, link, link_name }) => {
      const href = safeLink(link?.value);
      return {
        question: question.value,
        answer: answer.value,
        ...(href && { link: { href, label: link_name?.value || "Read more" } }),
      };
    });
  return found.length ? found : faqs;
}

/** The story so far, oldest first. Ones without a date, a title or a text are left out. */
export async function getMilestones(): Promise<Milestone[]> {
  const found = (await read("story_so_far"))
    .filter((entry) => entry.date?.value && entry.title?.value && entry.text?.value)
    .map(({ date, date_shown, title, text, link }) => ({
      day: date.value,
      date: date_shown?.value,
      title: title.value,
      text: text.value,
      href: safeLink(link?.value),
    }))
    .sort((a, b) => a.day.localeCompare(b.day));
  return found.length ? found : milestones;
}
