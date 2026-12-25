// The behavior of the pages, on top of Bootstrap's own script. Every part looks
// for its data- attribute, so a page without it is left alone.

const all = (selector, inside = document) => [...inside.querySelectorAll(selector)];
const root = document.documentElement.dataset.root;

/* Color mode ------------------------------------------------------------- */

showColorMode();
for (const input of all("[name=color-mode]")) input.addEventListener("change", () => setColorMode(input.value));
for (const button of all("[data-toggle-theme]")) {
  button.addEventListener("click", () =>
    setColorMode(document.documentElement.dataset.bsTheme === "dark" ? "light" : "dark"),
  );
}

/* A group of buttons of which one is pressed ------------------------------ */

function choose(group, value) {
  for (const button of all("button", group)) button.setAttribute("aria-pressed", button.value === value);
}

function onChoice(group, then) {
  group.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    choose(group, button.value);
    then(button.value);
  });
}

// data-switch="period" shows the parts with data-period="week" when the button "week" is pressed.
for (const group of all("[data-switch]")) {
  const name = group.dataset.switch;
  onChoice(group, (value) => {
    for (const part of all(`[data-${name}]`)) part.hidden = part.dataset[name] !== value;
  });
}

/* Charts: the values under the pointer ------------------------------------ */

for (const chart of all("[data-chart]")) {
  const plot = chart.querySelector("[data-plot]");
  const mark = chart.querySelector("[data-mark]");
  const rows = all("tbody tr", chart);

  plot.addEventListener("pointermove", (event) => {
    const box = plot.getBoundingClientRect();
    const at = Math.round(((event.clientX - box.left) / box.width) * (rows.length - 1));
    const row = rows[Math.max(0, Math.min(rows.length - 1, at))];
    const [when, now, before] = row.cells;
    mark.hidden = false;
    mark.style.left = `${row.dataset.x}%`;
    mark.classList.toggle("area-chart-mark-end", row.dataset.x > 50);
    mark.querySelector("span").style.top = `${row.dataset.y}%`;
    mark.querySelector("p").innerText = `${when.innerText}: ${now.innerText}\nBefore: ${before.innerText}`;
  });
  plot.addEventListener("pointerleave", () => (mark.hidden = true));
}

/* Table with search, filter, sorting and pages ---------------------------- */

for (const table of all("[data-table]")) {
  const find = (name) => table.querySelector(`[data-table-${name}]`);
  const body = table.querySelector("tbody");
  const rows = [...body.rows];
  const search = find("search");
  const filter = find("filter");
  const size = Number(table.dataset.pageSize);
  const sorts = all(".sort", table);
  let status = "";
  let sort = { key: sorts[0].value, down: true };
  let page = 0;

  const compare = (a, b) => {
    const [x, y] = [a.dataset[sort.key], b.dataset[sort.key]];
    return (x - y || x.localeCompare(y)) * (sort.down ? -1 : 1);
  };

  function show() {
    const words = search.value.trim().toLowerCase();
    const found = rows
      .filter((row) => !status || row.dataset[filter.dataset.tableFilter] === status)
      .filter((row) => row.innerText.toLowerCase().includes(words))
      .sort(compare);
    const start = page * size;
    const shown = found.slice(start, start + size);
    body.replaceChildren(...shown);
    find("rows").hidden = found.length === 0;
    find("empty").hidden = found.length > 0;
    find("count").innerText = found.length ? `${start + 1}–${start + shown.length} of ${found.length}` : "0";
    for (const button of all("[data-table-page]", table)) {
      const next = page + Number(button.dataset.tablePage);
      button.disabled = next < 0 || next * size >= found.length;
    }
    for (const button of sorts) {
      const heading = button.closest("th");
      if (button.value !== sort.key) heading.removeAttribute("aria-sort");
      else heading.setAttribute("aria-sort", sort.down ? "descending" : "ascending");
    }
  }

  search.addEventListener("input", () => {
    page = 0;
    show();
  });
  onChoice(filter, (value) => {
    status = value;
    page = 0;
    show();
  });
  for (const button of sorts) {
    button.addEventListener("click", () => {
      sort = { key: button.value, down: sort.key === button.value && !sort.down };
      page = 0;
      show();
    });
  }
  for (const button of all("[data-table-page]", table)) {
    button.addEventListener("click", () => {
      page += Number(button.dataset.tablePage);
      show();
    });
  }
  find("clear").addEventListener("click", () => {
    search.value = "";
    status = "";
    page = 0;
    choose(filter, "");
    show();
  });
  show();
}

/* List with search and one filter ----------------------------------------- */

for (const list of all("[data-filter-list]")) {
  const find = (name) => list.querySelector(`[data-filter-${name}]`);
  const items = all("[data-item]", list);
  const search = find("search");
  const filter = find("by");
  let value = "";

  function show() {
    const words = search.value.trim().toLowerCase();
    for (const item of items) {
      const right = !value || item.dataset[filter.dataset.filterBy] === value;
      item.hidden = !right || !item.dataset.item.toLowerCase().includes(words);
    }
    // Each view holds all items, so names are counted once.
    const count = new Set(items.filter((item) => !item.hidden).map((item) => item.dataset.item)).size;
    find("count").innerText = count;
    find("empty").hidden = count > 0;
  }

  search.addEventListener("input", show);
  onChoice(filter, (chosen) => {
    value = chosen;
    show();
  });
  find("clear").addEventListener("click", () => {
    search.value = "";
    value = "";
    choose(filter, "");
    show();
  });
  // products.html?find=BR-0310 starts with that part.
  search.value = new URLSearchParams(location.search).get("find") ?? "";
  show();
}

/* Forms ------------------------------------------------------------------- */

function showError(field, message) {
  const id = `${field.id}-error`;
  document.getElementById(id)?.remove();
  field.classList.toggle("is-invalid", Boolean(message));
  field.removeAttribute("aria-invalid");
  const hint = document.getElementById(`${field.id}-hint`);
  if (hint) hint.hidden = Boolean(message);
  if (message) {
    field.insertAdjacentHTML("afterend", `<div class="invalid-feedback" id="${id}"></div>`);
    field.nextElementSibling.innerText = message;
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", id);
  } else if (hint) field.setAttribute("aria-describedby", hint.id);
  else field.removeAttribute("aria-describedby");
}

for (const form of all("[data-check]")) {
  const done = form.querySelector("[data-done]");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    done.hidden = true;
    const fields = all("[data-error]", form);
    for (const field of fields) showError(field, field.validity.valid ? "" : field.dataset.error);
    const first = fields.find((field) => !field.validity.valid);
    if (first) return first.focus();
    // Send `new FormData(form)` to your API here, then show its answer.
    for (const text of all("[data-value-of]", form)) text.innerText = form.elements[text.dataset.valueOf].value;
    done.hidden = false;
    form.reset();
  });
}

// data-demo stands in for your server. Remove the attribute to send the form for real.
for (const form of all("[data-demo]")) {
  const status = form.querySelector("[role=status]");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (form.dataset.demoTo) location.href = form.dataset.demoTo;
    else status.innerText = form.dataset.demo;
  });
  if (status) form.addEventListener("input", () => (status.innerText = ""));
}

/* Small things ------------------------------------------------------------ */

for (const button of all("[data-notice]")) {
  button.addEventListener("click", () => {
    const notice = document.getElementById("notice");
    notice.querySelector("span").innerText = button.dataset.notice;
    bootstrap.Toast.getOrCreateInstance(notice).show();
  });
}
for (const button of all("[data-print]")) button.addEventListener("click", () => window.print());

/* Search: Ctrl K or Command K --------------------------------------------- */

const search = document.getElementById("search");
if (search) {
  const input = search.querySelector("input");
  const results = search.querySelector("ul");
  let links = [];
  let chosen = 0;

  function mark(index) {
    chosen = index;
    links.forEach((link, i) => link.setAttribute("aria-selected", i === index));
    if (links.length) input.setAttribute("aria-activedescendant", links[index].id);
    else input.removeAttribute("aria-activedescendant");
  }

  function find() {
    const words = input.value.trim().toLowerCase();
    const found = searchList.filter((entry) => entry.text.toLowerCase().includes(words)).slice(0, 7);
    links = found.map((entry, i) => {
      const link = document.createElement("li");
      link.id = `found-${i}`;
      link.role = "option";
      link.append(search.querySelector(`[data-icon=${entry.kind}]`).content.cloneNode(true), entry.text);
      link.insertAdjacentHTML("beforeend", `<small>${entry.kind}</small>`);
      link.addEventListener("click", () => (location.href = root + entry.href));
      link.addEventListener("pointermove", () => mark(i));
      return link;
    });
    results.replaceChildren(...links);
    search.querySelector("[data-nothing]").hidden = links.length > 0;
    mark(0);
  }

  input.addEventListener("input", find);
  input.addEventListener("keydown", (event) => {
    if (!links.length) return;
    if (event.key === "Enter") links[chosen].click();
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    mark((chosen + (event.key === "ArrowDown" ? 1 : -1) + links.length) % links.length);
  });
  search.addEventListener("show.bs.modal", () => {
    input.value = "";
    find();
  });
  search.addEventListener("shown.bs.modal", () => input.focus());
  document.addEventListener("keydown", (event) => {
    if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k") return;
    event.preventDefault();
    bootstrap.Modal.getOrCreateInstance(search).show();
  });
}
