# Kawayan Indigo

A website redesign for [Kawayan Indigo](https://kawayanindigo.com/), focused on delivering a cleaner, faster, and more accessible storefront experience across desktop and mobile.

## Stack

- **Framework:** Next.js & React
- **UI & Styling:** Base UI & Tailwind CSS
- **Color System & Icons:** Adobe Leonardo & Radix Icons
- **Commerce:** Headless Shopify (Storefront API), planned. Products currently come from `src/lib/products.ts` and checkout is not connected yet.

## Pages

| Route | What it shows |
|---|---|
| `/` | Hero, how each pair is made, lookbook |
| `/shop` | Every style |
| `/products/[handle]` | Gallery, order options and details |
| `/about`, `/denim-care`, `/contact` | The brand, the care guide and the contact form |
| `/policies/[slug]` | Store policies, written in Markdown in `src/content/policies` |

Old store addresses redirect to their new pages in `next.config.ts`.

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

### Environment variables

| Name | Used for |
|---|---|
| `NEXT_PUBLIC_CONTACT_EMAIL` | Contact form, contact page and policies |
| `NEXT_PUBLIC_CONTACT_PHONE` | Contact page and policies |
| `NEXT_PUBLIC_NEWSLETTER_URL` | Address the email signup form posts to |

All are optional. When a contact detail is missing, the site leaves it out or points to another way to get in touch. Until the email signup has its address, subscribing tells visitors that signups open soon.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Copyright

All rights reserved. The code is public to read, not to reuse. The photos, logo and brand belong to Kawayan Indigo.
