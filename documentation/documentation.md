# Hearthwood Template — Documentation

Version 1.0.0 · Furniture Showroom & Home Decor HTML Template

---

## Table of contents

1. [Installation Guide](#1-installation-guide)
2. [Folder Structure](#2-folder-structure)
3. [Page Descriptions](#3-page-descriptions)
4. [Customization Instructions](#4-customization-instructions)
5. [Color Customization](#5-color-customization)
6. [Typography](#6-typography)
7. [Image Replacement](#7-image-replacement)
8. [Dark Mode](#8-dark-mode)
9. [RTL Support](#9-rtl-support)
10. [Form Integration](#10-form-integration)
11. [Third-Party Credits](#11-third-party-credits)
12. [Changelog](#12-changelog)

---

## 1. Installation Guide

No build tools are needed. The template is plain HTML, CSS and JavaScript.

**View it locally**

- Double-click `index.html`, **or**
- Run a local web server (recommended, because some browsers restrict `localStorage` and form posting on `file://` pages):

```bash
cd furniture-home-decor
python3 -m http.server 8080      # or: npx serve .
```

Then open `http://localhost:8080`.

**Deploy**

Upload the entire `furniture-home-decor/` folder to your host's public directory (`public_html`, the Netlify drop zone, a GitHub Pages repository, and so on). Keep the folder structure intact.

**Before going live**

1. Replace `https://www.example.com/` with your domain in every page's `<link rel="canonical">`, the `og:` tags and the JSON-LD, and in `sitemap.xml` and `robots.txt`. A project-wide find-and-replace works.
2. Replace the business name, address, phone, email and opening hours. Search the project for `Hearthwood`, `Alder Lane`, `214-7788` and `hearthwood.example`.
3. Connect the forms (see [Form Integration](#10-form-integration)).
4. Run `python3 tools/download-photos.py` to host the photos yourself (see [Image Replacement](#7-image-replacement)).
5. Replace the placeholder Privacy Policy and Terms text. It sits in `<template id="article-privacy">` and `<template id="article-terms">` near the end of every page.

### Self-hosting assets (optional, for offline use)

The pages load three external resources:

| Resource | URL in `<head>` |
|---|---|
| Bootstrap 5.3.3 CSS (LTR) | `https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css` |
| Bootstrap 5.3.3 CSS (RTL) | `https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.rtl.min.css` |
| Google Fonts (Inter, Playfair Display) | `https://fonts.googleapis.com/css2?...` |

To self-host them, download the files into `assets/css/vendor/` and `assets/fonts/`. Then update the `href`, `data-ltr` and `data-rtl` attributes of `<link id="bootstrap-css">`, and replace the Google Fonts link with your own `@font-face` rules. If you keep the CDN, you can add `integrity` (SRI) hashes from jsdelivr.com.

Bootstrap's JavaScript bundle is **not** required. Every interaction is written in vanilla JavaScript in `assets/js/`.

---

## 2. Folder Structure

```
furniture-home-decor/
├── index.html                 Home 1 – general showroom landing
├── home-2.html                Home 2 – luxury showroom (different header & layout)
├── about.html
├── furniture.html             Listing: search, filters, price range, sort, grid/list, pagination
├── product-details.html
├── decor-accessories.html
├── services.html
├── service-details.html
├── blog.html
├── contact.html
├── pricing.html
├── 404.html
├── coming-soon.html
├── assets/
│   ├── css/
│   │   ├── style.css          Design tokens + all components (light theme)
│   │   ├── dark-mode.css      Dark theme token overrides
│   ├── js/
│   │   ├── main.js            Theme, RTL, header, menus, search, wishlist, bag, modals, lightbox, widgets
│   │   ├── products.js        Quick View, Add-to-Bag placeholder, product details gallery/colours/qty/tabs
│   │   ├── filters.js         Search / filter / sort / view / pagination for furniture, decor & blog
│   │   └── validation.js      Form validation & Formspree / Netlify submission
│   ├── images/
│   │   ├── photos/            (created by tools/download-photos.py)
│   │   ├── logo/              logo.svg, logo-light.svg, favicon.svg
│   │   ├── banners/           Hero & page banners, og-image.jpg
│   │   ├── furniture/         26 product images + 4 product-detail gallery images
│   │   ├── decor/             16 decor accessory images
│   │   ├── gallery/           Room, showroom, before/after, Instagram & team images
│   │   └── blog/              9 article images
│   └── fonts/                 Optional location for self-hosted fonts
├── tools/download-photos.py   Downloads all photos locally and rewrites the pages
├── documentation/documentation.md
├── README.md
├── sitemap.xml
└── robots.txt
```

**Script loading.** Every page loads `main.js` first, then only the scripts it needs, all with `defer`:

| Page | Scripts |
|---|---|
| index, home-2, product-details | main, products, validation |
| furniture, decor-accessories | main, products, filters, validation |
| blog | main, filters, validation |
| all other pages | main, validation |

---

## 3. Page Descriptions

**Home 1 (`index.html`)** — Full-width hero with the heading "Create a Home You Love." and two buttons (Explore Furniture, Discover Collections). Below the hero: featured categories, featured collections, new arrivals, best sellers, Why Choose Us with statistics, a promotional banner, home decor accessories, a showroom gallery with lightbox, testimonials, the latest blog articles, a newsletter signup and the footer.

**Home 2 (`home-2.html`)** — Has its own header: a dark utility bar, a centred logo and the navigation on a separate row. Sections: split-screen hero, Shop by Room (accessible tabs), an editorial collection, a signature furniture piece, styling inspiration, a designer showcase, a before-and-after slider (drag, or use the arrow keys), craftsmanship timeline, a featured customer review, a showroom visit call-to-action and an Instagram-style gallery.

**About Us** — Banner with breadcrumb, Our Story, company introduction, Mission and Vision, Why Choose Us, Our Craftsmanship, Meet Our Team, testimonials and a showroom visit call-to-action.

**Furniture (`furniture.html`)** — 26 products across four categories: Living Room, Bedroom, Dining Room and Office Furniture. Each product card shows an image, category label, name, description, price, rating, a New Arrival or Best Seller badge, a wishlist button, Quick View and Add to Bag.
The sidebar has search, category checkboxes, highlight filters and a dual price-range slider. The toolbar has the result count, sorting (featured, newest, price, name, rating) and a grid/list toggle. Results show 9 per page.
On screens narrower than 1024px, the filters move into a slide-in drawer.
URL parameters work, for example `furniture.html?category=bedroom`, `?q=oak` and `?sort=price-asc`. The header search and the Furniture dropdown links use them.

**Product Details** — Image gallery with thumbnails and a lightbox zoom; name, rating and price; description; colour swatches (an accessible radio group); materials and dimensions; a quantity selector; an Add to Cart placeholder; wishlist; delivery information with a postcode checker; tabs for Description, Specifications and Delivery & Returns; and related products.
The page is a single product template. To add more products, duplicate the file (for example `product-sofa-aria.html`) and point each product card's links to the new file.

**Decor Accessories** — Hero, 8 category tiles (Wall Art, Decorative Mirrors, Table Lamps, Rugs & Carpets, Vases, Cushions, Decorative Objects, Planters), a filterable and searchable grid of all 16 accessories, Trending Decor, New Arrivals, Home Styling Inspiration and Related Collections.

**Services** — Six service cards, each with an icon, short description and Learn More link, plus a four-step process, testimonials and a call-to-action.

**Service Details** — Hero banner, Overview, Benefits, How It Works (timeline), Service Process, a pricing table, FAQs, related services and a contact call-to-action. Duplicate the page for each service you offer.

**Blog** — Featured article, category pills, search, cards (image, title, excerpt, category, date and Read More), recent articles, pagination and newsletter.
**There is no blog details page.** "Read More" opens the full article in an accessible reading modal. Each article's content is in a `<template id="article-SLUG">` element at the bottom of `blog.html`, so no link points to a missing page. If you later add real article pages, change each Read More `<button>` into an `<a href>`.

**Contact** — Address, phone, email and hours cards; a Google Maps placeholder; a contact form; the **showroom visit form** (`#visit`) with Full Name, Email, Phone Number, Preferred Visit Date, Preferred Visit Time, Number of Visitors, Message and a Submit Appointment Request button; and FAQs (`#faq`).

**Pricing** — Three plans (Basic Consultation, Premium Interior Consultation, Complete Home Styling), a comparison table, FAQs and a call-to-action.

**404** — Illustration, a Page Not Found message, a Back to Home button, a Go Back button (uses browser history and falls back to the home page) and quick links. To use it, configure your host's 404 page to point to `404.html`.

**Coming Soon** — Full-screen background image, logo, heading, description, a live countdown, newsletter signup and social links. To set the launch date, change `data-countdown="2027-03-01T10:00:00"`. If the date has already passed, the demo countdown restarts at 30 days.

---

## 4. Customization Instructions

### Header, navigation & footer

The header, mobile menu and footer are repeated on every page because this is a static template.

- To add or remove a link, edit `<ul class="nav-list">` in the header and `<ul class="m-list">` in the mobile menu (`#mobileNav`) on each page.
- Between 1024px and 1279px, long labels switch to short versions, so "Decor Accessories" becomes "Decor". Each label has a long and a short span: `<span class="nl-long">…</span><span class="nl-short">…</span>`.
- The **Visit Showroom** button in the header appears from 1366px. At smaller widths, the same call-to-action is in the mobile menu and in the page content.

### Products

Each product card is an `<article class="product-card" data-item …>`. Edit these data attributes and the visible text together:

| Attribute | Used for |
|---|---|
| `data-id` | Unique wishlist ID |
| `data-name` | Wishlist, Quick View and sorting by name |
| `data-category` | Filtering (`living-room`, `bedroom`, `dining-room`, `office`; decor uses `wall-art`, `mirrors`, `lamps`, `rugs`, `vases`, `cushions`, `objects`, `planters`) |
| `data-price` | Price filter and sorting (number only) |
| `data-date` | "Newest" sort (a higher number is newer, so you can use a timestamp) |
| `data-rating` | "Top rated" sort |
| `data-labels` | `new`, `best`, or both separated by a space. Used by the Highlights filter |
| `data-material`, `data-dims` | Shown in Quick View |
| `data-search` | Extra keywords for search. If omitted, the card's text is used |

To add a product, copy any `<article>` and change its values. Filters, counts and pagination update automatically.
The category counts in the sidebar (`<span class="n">`) are static numbers, so update them if you add products.

### Items per page

Change `data-per-page="9"` on the `[data-collection]` element. Use `0` to show everything without pagination.

### Spacing, radius & container

All global values are CSS custom properties at the top of `assets/css/style.css`: `--radius`, `--radius-lg`, `--section-y`, `--container` and `--header-h`.

### Breakpoints

The custom CSS is mobile-first, with breakpoints at **640px** (tablet), **1024px** (desktop) and **1280px** (large desktop).
Bootstrap's grid classes (`col-lg-*` and similar) use Bootstrap's default breakpoints.

---

## 5. Color Customization

Edit the tokens in `:root` at the top of `assets/css/style.css`:

```css
:root {
  --primary: #8B6B4A;     /* buttons, links, active states */
  --secondary: #C6A77D;   /* accents, highlights on dark backgrounds */
  --accent: #A67C52;      /* eyebrows, category labels */
  --bg: #F8F6F2;          /* page background */
  --surface: #FFFFFF;     /* cards, header, forms */
  --heading: #29251F;
  --text: #706B63;        /* body text */
  --border: #E8E2D9;
  --dark: #191714;        /* footer, dark sections */
}
```

The dark-theme values are in `assets/css/dark-mode.css` under `[data-theme="dark"]`. When you change a colour, check text contrast (aim for 4.5:1 or higher) with a tool such as the WebAIM Contrast Checker.

---

## 6. Typography

- Headings use **Playfair Display** (`--font-heading`).
- Body text uses **Inter** (`--font-body`).
- Sizes use `clamp()`, so headings scale smoothly between mobile and desktop.

To change the fonts:

1. Replace the Google Fonts `<link>` in each page's `<head>`.
2. Update `--font-heading` and `--font-body` in `style.css`.

---

## 7. Image Replacement

### How images work

Every photo on the site is a real photograph from **Unsplash**, loaded from `images.unsplash.com` at the right size (for example `...&w=800&h=600&fit=crop`).
Each `<img>` also has a `data-fallback` attribute pointing to a local image in `assets/images/`. If a photo can't load (no internet, or a photo has been removed), a small script in `<head>` swaps in the local image automatically, so visitors never see a broken image.

```html
<img src="https://images.unsplash.com/photo-1616137422495-...&w=800&h=600"
     data-fallback="assets/images/furniture/aria-three-seat-sofa.webp"
     alt="Aria Three-Seat Sofa — living room furniture" width="800" height="600" loading="lazy">
```

### Host the photos yourself (recommended)

```bash
python3 tools/download-photos.py
```

The script needs Python 3.8 or later and no extra packages. It downloads every photo size used by the pages into `assets/images/photos/`, then rewrites the HTML to use the local files.
It skips photos it has already downloaded and lists any that failed. The `og:image` and JSON-LD URLs stay absolute.

### Use your own product photos

Replace the `src` with your own file, and keep `width`, `height` and `alt` up to date. You can point `data-fallback` to the same file or remove it.

| Area | Recommended size |
|---|---|
| Product cards | 800 × 600 (4:3) |
| Decor cards | 600 × 600 (1:1) |
| Heroes / page banners | 1600 × 900–1000. Keep the subject on the right, because text sits on the left |
| Showroom gallery | 900 × 900; room images 900 × 700 |
| Blog | 800 × 520 |
| Social share (`og:image`) | 1200 × 630 |

Convert photos to WebP for smaller files: `cwebp -q 80 photo.jpg -o photo.webp`, or use squoosh.app.

---

## 8. Dark Mode

- The toggle buttons (`[data-theme-toggle]`) are in the header, the mobile menu and the footer.
- Light mode is the default. If the visitor has never chosen a theme, the site follows their system setting (`prefers-color-scheme`).
- The visitor's choice is saved in `localStorage` under `hearthwood-theme` and applies on every page.
- A small inline script in `<head>` applies the saved theme before the page paints, so there is no flash of the wrong theme.
- The theme is set with `data-theme="dark"` and `data-bs-theme="dark"` on `<html>`. Bootstrap utilities adapt too.

To style a component for dark mode, add a rule to `dark-mode.css`:

```css
[data-theme="dark"] .my-component { background: var(--surface); }
```

To force light mode only, remove the toggle buttons and the dark-mode stylesheet link.

---

## 9. RTL Support

- The RTL toggle (`[data-dir-toggle]`) is in the footer, the mobile menu and the Home 2 utility bar. The visitor's choice is saved under `hearthwood-dir`.
- When RTL is active, `main.js` sets `dir="rtl"` on `<html>` and swaps Bootstrap's stylesheet to `bootstrap.rtl.min.css` (using the `data-rtl` attribute on `#bootstrap-css`).
- `style.css` uses logical properties throughout (`inset-inline`, `margin-inline`, `padding-inline`, `text-align: start`), so most components flip automatically.
- `rtl.css` handles everything else: drawers that slide in from the left, mirrored arrow icons (`.flip-rtl`), gradient direction, select arrows, and keeping numbers, prices, times and phone numbers in left-to-right order.
- The price-range slider and the before-and-after slider keep left-to-right mechanics.

**To publish an Arabic or Hebrew site by default**

1. Set `<html lang="ar" dir="rtl">` (or `lang="he"`).
2. Change the `href` of `#bootstrap-css` to the RTL URL.
3. Translate the content.
4. Add an Arabic or Hebrew font, for example Noto Sans Arabic or Noto Sans Hebrew. It is already in the `rtl.css` font stack.

---

## 10. Form Integration

Each form with `data-validate` is validated by `assets/js/validation.js`. Validation checks:

- required fields
- email format
- phone number (at least 7 digits)
- minimum length
- a visit date of today or later
- the number of visitors (1–10)
- the consent checkbox

Errors appear under each field, linked with `aria-describedby`, and a summary appears in the form's status box. Each form also has a honeypot field (`_gotcha`) to catch spam bots.

**Demo mode.** While a form's `action` still contains `your-form-id`, submissions are validated but **not sent**, and the visitor sees a clear "demo mode" message. The template never shows a false success message.

### Formspree (default)

1. Create a form at formspree.io and copy its ID, for example `xayzabcd`.
2. Replace `https://formspree.io/f/your-form-id` with `https://formspree.io/f/xayzabcd` on each form. These forms are: contact, showroom visit, and every newsletter form (footer, home, blog and coming-soon).
3. That's it. The script submits with `fetch` and shows the success or error message.

### Netlify Forms

1. Deploy to Netlify. The forms already include `data-netlify="true"`, `netlify-honeypot="_gotcha"` and a hidden `form-name` field.
2. On each form, change `data-provider="formspree"` to `data-provider="netlify"`. You can leave the `action` attribute as it is.
3. Submissions appear in Netlify → Forms.

### Custom messages

Set `data-success-msg="…"` and `data-demo-msg="…"` on a `<form>` to change its messages.

### Google Maps

In `contact.html`, replace the `.map-placeholder` block with your embed:

```html
<iframe src="https://www.google.com/maps/embed?pb=YOUR_EMBED" width="100%" height="380" style="border:0;border-radius:24px" loading="lazy" title="Showroom location on Google Maps" referrerpolicy="no-referrer-when-downgrade"></iframe>
```

### Shopping bag

The bag icon and the Add to Cart / Add to Bag buttons are **visual placeholders**. They update a counter and show a message, but there is no checkout.
To connect a store (Shopify Buy Button, Snipcart or WooCommerce), replace `HW.addToBag()` in `main.js`.

---

## 11. Third-Party Credits

| Asset | License | Link |
|---|---|---|
| Bootstrap 5.3.3 (CSS only) | MIT | https://getbootstrap.com |
| Inter typeface | SIL Open Font License | https://rsms.me/inter |
| Playfair Display typeface | SIL Open Font License | https://fonts.google.com/specimen/Playfair+Display |
| Icons | Custom inline SVG (included) | Drawn for this template |
| Photographs | Unsplash License (free for commercial use, no attribution required) | https://unsplash.com/license — individual photo IDs are listed in `tools/photo-credits.txt` |
| Fallback illustrations | Included | Original artwork made for this template |

No jQuery or other JavaScript libraries are used.

---

## 12. Changelog

**v1.0.0 — 26 November 2026**

- Initial release: 13 pages, 2 homepages, 26 furniture products and 16 decor accessories
- Dark and light modes, RTL, filters, Quick View, wishlist, lightbox and form validation
- Documentation, sitemap.xml and robots.txt
- Real Unsplash photography with automatic local fallbacks and `tools/download-photos.py`
