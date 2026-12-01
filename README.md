# Munamii Cakery

A website for a small (fictional) bakery in Malmö. Customers browse the menu, design their own cake with a live preview, collect everything in a shared bag, and send an order request for pickup.

**Live:** https://sp1zy.github.io/cakery/

![Home page](docs/home.webp)

| Cake builder with live SVG preview | Shared bag |
|---|---|
| ![Cake builder](docs/builder.webp) | ![Bag drawer](docs/bag.webp) |

## Why plain HTML, CSS and JavaScript?

It's a five-page brochure site with a bit of shop logic. A framework would add a build step without adding anything for the visitor. Instead, the code is split the way a framework app would be: data, pure logic and UI live in separate ES modules. The logic is unit-tested, and nothing is bundled — GitHub Pages serves the files exactly as they are in the repo.

## Features

- **One product list** — [`js/data/products.js`](js/data/products.js) holds the menu. Every page renders from it: add an object and it appears on the menu (and on the home page if `featured: true`). A test checks that every product has valid data and that its images exist.
- **Shared bag** — works on every page, survives reloads (localStorage) and stays in sync across open tabs. Prices are never stored: lines are re-priced from the menu data on load, and anything unknown or malformed is dropped.
- **Cake builder** — size, flavour, finish and an optional message, built from native radio buttons (keyboard and screen-reader friendly). The cake is drawn as SVG from the choices, the price updates live, and the finished cake goes into the bag.
- **Order request** — pickup rules are enforced (2 days' notice, Tuesday–Saturday, calculated in Malmö time whatever the visitor's time zone). With no backend, the order opens as a pre-filled email in the customer's mail app, with a copy-to-clipboard fallback.
- **Accessible** — skip link, semantic landmarks, real `<button>`s and `<dialog>`s (focus is trapped and returned), visible focus styles, live-region announcements ("Added to your bag"), AA colour contrast (checked with axe), and reduced-motion support.
- **Fast** — responsive WebP images (`srcset` with 480/960 widths, lazy-loaded below the fold), a shared SVG icon sprite, no frameworks and no build.

## Project structure

```
index.html  products.html  builder.html  about.html  contact.html
style.css                    tokens → base → layout → components → pages
assets/
  icons.svg                  SVG icon sprite
  logo-mark.svg              logo, redrawn as SVG
  img/                       photos as 480w + 960w WebP
js/
  data/products.js           the menu
  data/cake-options.js       builder sizes, flavours, finishes and prices
  lib/                       pure logic: no DOM, unit-tested
    bag.js  cake.js  money.js  order.js  storage.js
  ui/                        DOM code shared by pages
    site.js                  header, mobile nav, bag drawer, toasts
    bag-store.js             the one shared bag (+ cross-tab sync)
    product-card.js          menu card + details dialog
    cake-preview.js          SVG cake drawing
    dom.js                   tiny element builder (no innerHTML)
  pages/                     one entry module per page
tests/                       node:test — logic + content checks
```

## Run it locally

ES modules need a web server (opening the file directly won't work):

```bash
npm install          # only needed for the HTML validator
npm start            # → http://localhost:5192
```

or `python3 -m http.server` in the project folder.

## Checks

```bash
npm test             # 26 unit + content tests (Node's built-in test runner)
npm run lint         # HTML validation (html-validate)
```

Both run on every push in [GitHub Actions](.github/workflows/ci.yml).

The tests cover bag maths and tamper-proof loading, cake pricing, the pickup-date rules (including Friday → Tuesday and time-zone edge cases), form validation and the order email, plus content checks: product data is valid, every local link/script/image in the HTML exists, and every page has one `<h1>`, a description and a skip link.

`role="list"` on styled lists is deliberate (Safari drops list semantics when `list-style: none`), so that html-validate rule is turned off.

## Credits

Photos are stock photography, resized and converted to WebP. Munamii Cakery, its address and its email are made up. This is a portfolio project by [Christian Stråhle](https://github.com/Sp1zy).
