# Kawayan Indigo

A website redesign for [Kawayan Indigo](https://kawayanindigo.com/), focused on delivering a cleaner, faster, and more accessible storefront experience across desktop and mobile.

## Stack

- **Framework:** Next.js & React
- **UI & Styling:** Base UI & Tailwind CSS
- **Color System & Icons:** Adobe Leonardo & Radix Icons
- **Commerce:** Headless Shopify (Storefront API), with Stripe Checkout as an alternative. Checkout is off until it is switched on.

## Pages

| Route | What it shows |
|---|---|
| `/` | Hero, how each pair is made, lookbook |
| `/shop` | Every style |
| `/products/[handle]` | Gallery, order options and details |
| `/about`, `/denim-care`, `/contact` | The brand, the care guide and the contact form |
| `/policies/[slug]` | Store policies, written in Markdown in `src/content/policies` |

Old store addresses redirect to their new pages in `next.config.ts`.

## Checkout

`CHECKOUT_PROVIDER` decides where the bag checks out. Changing it needs a new deployment.

| Value | What happens |
|---|---|
| empty | Checkout is closed. Prices and stock come from `src/lib/products.ts` |
| `shopify` | Prices, stock and payment come from Shopify. Needs `SHOPIFY_STORE_DOMAIN` |
| `stripe` | Payment is on Stripe. Prices and stock stay in `src/lib/products.ts`. Needs `STRIPE_SECRET_KEY` |

With Shopify:

- Every pair published in Shopify is on the site, newest first. Adding, changing or unpublishing one there shows up within a few minutes, without a deployment. The footer can take about 15 minutes.
- Styles in `src/lib/products.ts` keep the name, description and photos written there, and take price, stock and sizes from Shopify. They are matched by handle, or by `shopifyHandle` when the two differ. Every other style is built from its Shopify product.
- Prices and stock refresh about once a minute, and are checked again when someone checks out.
- Waist, inseam, style and tag name are added to the order as notes. If a product has them as options in Shopify, those are used instead, along with their own stock and prices.
- Discount codes are typed in at checkout. Shareable links such as `/discount/SUMMER?redirect=/shop` add the code for the customer.
- Checkout opens on the store's primary domain. Before this site moves to that domain, make a subdomain such as `checkout.` the primary one in Shopify.

After any change to these settings, run `npm run check:live -- <address>`.

### Adding a pair in Shopify

A title, a price and at least one photo are enough. The first photo is used on the shop and home pages, and each line of the description becomes a line under "Details".

| To set | In Shopify | Otherwise |
|---|---|---|
| Waist and inseam sizes | Options named `Waist` and `Inseam`, or tags such as `Waist: 32` | 30 to 38 and 28 to 32 |
| Fit | An option named `Style`, or tags such as `Fit: Wide leg` | No choice of fit |
| A name for the leather tag | The tag `Name tag` | Not asked for |
| What the name means, the denim, how it fits, shrinkage, what the models wear, a quote | The website fields at the bottom of the product | Left out |

Gift cards, products whose type isn't jeans, and products without a photo or price stay off the site. So do products with other options, such as a colour. The server log says why.

Binakol and Haligi-01 are written in `src/lib/products.ts`. A website field that is filled in replaces the written one. Their name, description and photos only come from Shopify once "Use Shopify's photos and description" is on, so copy the right ones into Shopify first.

### Changing the texts in Shopify

Tags, website fields, website texts, common questions and the story so far can only be read with `SHOPIFY_STOREFRONT_TOKEN`. Without it the site still works, says what is written in the code, and lists up to 40 pairs with 12 photos each.

To add the boxes to a store, once:

1. Make an app for the store in Shopify's Dev Dashboard with the scopes `write_products`, `write_metaobject_definitions` and `write_metaobjects`, and install it.
2. Set `SHOPIFY_CLIENT_ID` and `SHOPIFY_CLIENT_SECRET` in the terminal, never in a file. They only work when the app and the store belong to the same Shopify organization. Otherwise use a `SHOPIFY_ADMIN_TOKEN`.
3. Run `npm run setup:shopify -- <store>.myshopify.com --with-texts`. This fills the new boxes with what the site says today. Leave out `--with-texts` to start with empty ones.

It can be run again. It adds what is missing and leaves everything that was typed as it is.

The store's owner needs two bookmarks:

| Bookmark | Where | What it changes |
|---|---|---|
| Products | `admin.shopify.com/store/<store>/products` | Pairs, photos, prices, sizes and what a name means |
| Website texts | `admin.shopify.com/store/<store>/content`, then Website texts | Headline, intro, moving banner, section titles, Lookbook photos, How it's done, About, the lines under Add to bag and the Contact introduction. Common questions and The story so far are in the lists beside it |

An empty box shows the text in `src/lib/written-texts.ts`. Common questions and The story so far work as a whole: once there is one entry in Shopify, only the ones there are shown. The same goes for the Lookbook photos. Texts are plain, so formatting and code show up as typed.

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
| `CHECKOUT_PROVIDER` | `shopify`, `stripe`, or empty to keep checkout closed |
| `SHOPIFY_STORE_DOMAIN` | The store's `myshopify.com` address |
| `SHOPIFY_STOREFRONT_TOKEN` | Private token from Shopify's Headless channel. Optional for selling, needed for texts edited in Shopify |
| `STRIPE_SECRET_KEY` | Stripe key that can write Checkout Sessions |
| `STRIPE_SHIPPING_RATE` | Delivery charge, as a Stripe shipping rate ID |

All are optional. When a contact detail is missing, the site leaves it out or points to another way to get in touch. Until the email signup has its address, subscribing tells visitors that signups open soon.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run check:live -- <address>` | Check a running copy: pages, old links and checkout |
| `npm run setup:shopify -- <store>` | Add the boxes for the website's texts to a Shopify store |

## Copyright

All rights reserved. The code is public to read, not to reuse. The photos, logo and brand belong to Kawayan Indigo.
