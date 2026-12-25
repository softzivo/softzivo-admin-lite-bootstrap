# Design

How the panel looks, in one file. AI coding tools can read it to build new pages that match.

## Character

A quiet workspace for people who use it all day. A deep petrol menu, a cool grey page and light panels. Color belongs to charts, pictures and status labels. No gradients. Only things that float over the page, such as a menu or a dialog, have a shadow.

## Color

Defined in `src/css/theme.css`, one list for light and one for dark.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `canvas` | `#e9eef0` | `#0f1c22` | Page background |
| `surface` | `#fbfcfc` | `#17272f` | Panels, tables, inputs |
| `sunken` | `#dfe6e9` | `#20343d` | Tracks and hover |
| `side`, `side-text`, `side-active`, `side-active-text` | | | The menu on the left |
| `past` | `#a9bbc3` | `#5b7884` | Earlier period in a chart |
| `line` | `#cbd5da` | `#2f4650` | Borders and row lines |
| `ink` | `#14252d` | `#e6eef0` | Text |
| `muted` | `#50646e` | `#9fb3bb` | Secondary text |
| `brand` | `#0a6570` | `#5cc3cc` | Main button, links, first line of a chart |
| `chart-1` to `chart-5` | | | Parts of a whole, in this order |
| `good`, `warn`, `bad` | | | Status labels, each with a `-soft` background |

They also fill Bootstrap's variables. In HTML use Bootstrap's classes (`text-body-secondary`, `bg-success-subtle text-success-emphasis`), in CSS the tokens (`var(--brand)`), never a raw color.

## Type

Hanken Grotesk for everything. Page title: `h1` in `.page-title`. Labels: `fw-semibold`. Numbers in columns: `number`, aligned right with `text-end`.

## Shape and layout

- Menu on the left, search and account on top, content below. On a phone the menu is Bootstrap's offcanvas.
- Panels are `card card-body`, 16 pixels round. Buttons and inputs are 6 to 8 pixels round and at least 40 pixels high.
- Pages use Bootstrap's grid: `row g-3 g-xl-4`.
- Records with many columns are a table. Things people know by sight, such as parts and customers, are cards.
- Never put a card inside a card.
- Icons are Lucide, 20 pixels in the menu and 16 inside text: `{{ icon("truck") }}`. Pictures of parts are flat SVG files.

## Charts

In `src/macros/charts.njk`, drawn as SVG while the pages are built: `area` for a period against the one before, `columns` for amounts per month, `bars` for a ranking, `ringChart` for at most five parts of a whole, `spark` for a trend beside a number. The area chart has a table for screen readers.

## Components

The page `components.html` shows them all. Bootstrap's own: `btn` (`btn-primary`, `btn-light`, `btn-danger`), `form-control`, `form-select`, `form-switch`, `table`, `alert`, `modal`, `toast`, `dropdown`, `nav-underline`, `progress`.

Added in `src/macros/ui.njk`:

| Name | Use |
| --- | --- |
| `badge`, `status` | Labels, and the ones for orders, stock and invoices |
| `pageTitle` | The top of a page |
| `field` | A label, the input, its hint and its error |
| `avatar`, `person` | Initials, and a name with a line under it |
| `iconBox`, `meter` | An icon on a soft color, a thin bar |

Added in `theme.css`: `segments` for a choice between a few views, `filters` for a filter over a list.

A page has one main `btn-primary`.

## Words

- A button says what it does: "Create order", not "Submit".
- An error sits under its field and says what to enter.
- A heading over a chart states the result: "$23,480 sold in the last 7 days".
