/**
 * Store contact details. Email and phone come from the environment so they stay out of the
 * repository; see `.env.example`.
 */
export const site = {
  name: "Kawayan Indigo",
  url: "https://kawayanindigo.com",
  instagram: "https://www.instagram.com/kawayan.indigo/",
  instagramHandle: "@kawayan.indigo",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "",
};
