# Softzivo Admin Lite for Bootstrap

An admin panel in plain HTML and Bootstrap 5.3: 15 pages, light and dark themes, charts without a chart library and no jQuery. The sample company sells bicycle parts.

**[Live demo](https://demo.softzivo.com/admin-lite-bootstrap/)** · [Product page](https://softzivo.com/products/admin-lite-bootstrap)

[![The overview of the panel, with sales, orders and a chart](.github/screenshot.png)](https://demo.softzivo.com/admin-lite-bootstrap/)

Open `dist/index.html` in a browser. Nothing has to be installed.

| Page in `dist` | What it shows |
| --- | --- |
| `index.html` | Sales, orders and late orders for 7 days, 30 days or 12 months, categories, low stock, best customers, activity |
| `orders.html` | Table with search, status filter, sorting and paging |
| `orders/…` | One order with its lines, progress and customer |
| `orders/new.html` | Form with error messages next to each field |
| `products.html` | Parts as cards or as a list, with search and categories |
| `customers.html` | Who buys what, and since when |
| `invoices.html` | Totals by status and a table |
| `invoices/…` | One invoice, ready to print or save as PDF |
| `deliveries.html` | Month calendar and the next vans |
| `reports.html` | A year of sales, orders and countries |
| `components.html` | Buttons, labels, fields, messages, dialog, notice, tabs |
| `settings.html` | Theme, profile and email alerts |
| `login.html`, `register.html`, `forgot-password.html` | Account pages |

Press Ctrl K (or ⌘ K) on any page to search orders, parts and customers.

## Two ways to work with it

**Edit the finished pages.** Everything in `dist` is readable HTML. Copy a page, change it and upload the folder. This suits a site that a server draws, such as PHP, Laravel, Django or ASP.NET: cut the pages into the parts you need.

**Edit the source.** In `src` the menu, the header and the sample data exist once. You need Node.js 22 or newer.

```bash
npm install
npm run build
```

`npm run build` writes `dist` anew, so changes you made there by hand are lost. `npm run watch` builds after every change.

## Make it yours

- **Colors:** the first two blocks of `theme.css`, one for light and one for dark. They also set Bootstrap's own variables, so its other components match.
- **Name and menu:** `src/partials/menu.njk`. The name in the browser tab is in `src/layouts/base.njk`.
- **Data:** `src/data.mjs` holds all sample data.
- **Pictures of parts:** `src/public/assets/parts`. Use photos instead if you have them.
- **Behavior:** `src/js/app.js`, in short sections. A page switches a part on with an attribute, such as `data-table`.

The templates are written in [Nunjucks](https://mozilla.github.io/nunjucks/), which is HTML with a few additions.

## Put it online

Upload the `dist` folder to any host. Tell the host to show `404.html` for unknown addresses. If the panel is not at the top of your domain, build it with its folder, for example `BASE=/panel/ npm run build`.

## Before you go live

This is the front end only. The account forms have a `data-demo` attribute that accepts anything, and the pages are not protected. Remove the attribute, set the `action` of the form and add real authentication on your server first.

## Other versions

The same design is available for [Next.js](https://github.com/softzivo/softzivo-admin-lite), [Vue](https://github.com/softzivo/softzivo-admin-lite-vue) and [Angular](https://github.com/softzivo/softzivo-admin-lite-angular).

## License

MIT, see `LICENSE`. Included: Bootstrap (MIT), the Hanken Grotesk font (SIL Open Font License) and Lucide icons (ISC).

Made by [Softzivo](https://softzivo.com).
