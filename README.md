# MotoCraft SLT — Motorcycle Accessories & Spare Parts Catalog

A lightweight, static catalog website for **MotoCraft SLT**, a motorcycle accessories and spare-parts business based in **Sylhet, Bangladesh**.

The website is intentionally **not an e-commerce checkout**. Customers browse the catalog, then contact MotoCraft SLT directly on WhatsApp, by phone, or through Facebook to confirm price, availability, compatibility, and delivery.

---

## Business information

| Item | Details |
|---|---|
| Brand | MotoCraft SLT |
| Location | Sylhet, Bangladesh |
| WhatsApp / phone | 01350-590514 |
| Direct call link | `tel:+8801350590514` |
| WhatsApp short link | `https://wa.me/message/E7TKUN2VND7MM1` |
| Facebook | `https://www.facebook.com/profile.php?id=61591070776094` |
| Delivery | Free home delivery within Sylhet City only. Outside-city delivery must be discussed individually. |

No prices, stock quantities, delivery charges, or delivery-time guarantees are published on the site.

---

## Pages

| Page | Purpose |
|---|---|
| `index.html` | Homepage, category preview, featured accessories, spare-parts introduction, delivery and contact calls to action |
| `shop.html` | Accessories catalog with live search and category filtering |
| `spare-parts.html` | Hero and Honda spare-parts browser by brand and model |
| `about.html` | Business purpose, focus areas, ordering approach, delivery boundary |
| `contact.html` | WhatsApp, telephone, Facebook, QR code, location and delivery details |
| `faq.html` | Supported answers about inquiries, pricing, parts, compatibility, delivery, and returns |
| `policies/shipping.html` | Confirmed delivery arrangements only |
| `policies/return-refund.html` | No invented return period or refund promise; direct confirmation required |
| `policies/privacy.html` | Actual website behavior, including Google Fonts and GitHub Pages |
| `policies/terms.html` | Informational-catalog terms; no checkout or authenticity guarantee |
| `404.html` | Static GitHub Pages not-found page |

---

## Technology

- HTML5
- CSS3 (custom properties, responsive layout, glassmorphism surfaces)
- Vanilla JavaScript (no framework, no build step)
- Google Fonts (Inter + Playfair Display)
- GitHub Pages static hosting

No backend, database, Node.js application server, paid API, or payment gateway is required.

---

## Project structure

```text
.
├── index.html
├── shop.html
├── spare-parts.html
├── about.html
├── contact.html
├── faq.html
├── 404.html
├── policies/
│   ├── shipping.html
│   ├── return-refund.html
│   ├── privacy.html
│   └── terms.html
├── assets/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── products.js
│   │   └── mobile-nav.js
│   └── images/
│       ├── logo.webp
│       ├── card-front.webp
│       ├── card-back.webp
│       ├── whatsapp-qr.png
│       └── placeholder-accessory.svg
├── .github/
│   └── workflows/
│       └── deploy.yml
├── .nojekyll
├── .gitignore
└── README.md
```

---

## Catalog data

All product and spare-part information is centralized in `assets/js/products.js`.

### Accessories

The catalog currently includes 12 accessory listings across categories such as mounts and holders, mirrors, lighting, security, number-plate accessories, covers, tire care, cleaning and care, fuel additives, grips, and styling.

Each card displays:

- Product name and category
- A short description
- A neutral placeholder image
- **Contact for Price**
- **Confirm Authenticity & Availability**
- A WhatsApp inquiry button with the product name prefilled

### Spare parts

The spare-parts browser currently covers:

- Hero Xtreme 125R
- Hero Splendor Plus
- Honda SP 125
- Honda Shine 125

Parts are grouped by category inside each model. Each part displays the model, **Contact for Price**, **Confirm Authenticity & Availability**, and a WhatsApp inquiry button that includes the brand, model, and part name.

The site does **not** claim that a part is genuine or OEM, and it does not guarantee fitment. The customer is asked to confirm compatibility, authenticity, price, and availability directly.

To add or edit catalog items, update the `accessories` or `models` arrays in `assets/js/products.js`. No build step is needed.

---

## WhatsApp inquiries

General contact uses the verified short link:

```text
https://wa.me/message/E7TKUN2VND7MM1
```

Product and part inquiries use the verified direct-number format so the message can be prefilled:

```text
https://wa.me/8801350590514?text=<encoded message>
```

The short-link endpoint does not reliably carry appended prefilled text, so it is used only for general chat. Product and part messages are built in `assets/js/products.js` with `encodeURIComponent`.

---

## No e-commerce functionality

The website does not include:

- Shopping cart or cart persistence
- Add to Cart
- Checkout
- Online payment or payment gateway
- Customer accounts
- Automated order placement
- Order tracking or management dashboard
- Product prices or fabricated stock quantities

All purchase-related questions are handled through direct contact.

---

## Local preview

### Option 1 — Python static server (recommended)

From the project directory:

```powershell
python -m http.server 4173
```

Then open:

```text
http://localhost:4173/
```

### Option 2 — VS Code Live Server

Open the project folder in VS Code, install the Live Server extension if needed, then use **Open with Live Server** on `index.html`.

A local server is recommended because the pages use relative links and browser security rules can differ when opening `index.html` directly from the filesystem.

---

## GitHub Pages deployment

The repository includes `.github/workflows/deploy.yml`, which prepares a clean static artifact and deploys it with GitHub's official Pages actions. It deliberately excludes local session logs, screenshots, and development notes.

### Recommended: GitHub Actions

1. Push the project to a GitHub repository.
2. Open **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Push to `main` or run the workflow manually from the **Actions** tab.
5. The workflow deploys the site artifact and reports the Pages URL.

### Alternative: deploy from a branch

1. Push the site files to `main`.
2. Open **Settings → Pages**.
3. Under **Source**, choose **Deploy from a branch**.
4. Select `main` and `/ (root)`.
5. Save.

Before deploying, confirm that no local-only files are committed. The `.gitignore` excludes session logs, screenshots, environment files, and local development folders.

---

## Content and accuracy notes

- Product images are neutral placeholders, not photographs of actual items.
- Prices are intentionally shown as **Contact for Price**.
- Availability is shown as **Confirm Authenticity & Availability**.
- No genuine/OEM guarantee is made on the website.
- Delivery information is limited to the confirmed arrangement: free within Sylhet City; outside-city delivery by individual discussion.
- The return/refund page does not invent a return window or refund process.
- The privacy page discloses Google Fonts and GitHub Pages as external services.

---

## Contact

For website or business questions:

- WhatsApp / phone: **01350-590514**
- Facebook: `https://www.facebook.com/profile.php?id=61591070776094`
- Location: Sylhet, Bangladesh
