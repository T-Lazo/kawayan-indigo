import { provider } from "@/lib/checkout/config";
import { type Entry, getEntries, readList, safeLink } from "@/lib/checkout/shopify";
import { type Faq, faqs } from "@/lib/faq";
import { type Photo, photo } from "@/lib/products";
import { writtenTexts } from "@/lib/written-texts";

type Texts = Omit<typeof writtenTexts, "steps"> & { steps: { title: string; text: string; photo: Photo }[] };

const stepPhotos = [
  photo("DSCF4011.jpg", 2080, 3120, "Leather patch debossed with the carabao logo"),
  photo("DSCF4009.jpg", 2080, 3120, "Coin pocket with copper rivets and gold stitching"),
  photo("DSCF4013.jpg", 2080, 3120, "Binakol inside out: woven pocket bags and selvedge seams"),
];

/** Texts and questions can only be read with a token. Without one the site says what is written here. */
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

  return {
    headline: writtenTexts.headline.map((line, i) => text(`headline_${i + 1}`, line)),
    intro: text("intro", writtenTexts.intro),
    introExtra: text("intro_extra", writtenTexts.introExtra),
    banner: banner.length ? banner : writtenTexts.banner,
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
    },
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
