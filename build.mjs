/**
 * Turns src/ into finished HTML in dist/.
 *
 *   src/pages/orders.njk        becomes  dist/orders.html
 *   src/pages/orders/[id].njk   becomes  one page for every entry of `records` in src/data.mjs
 *   src/css, src/js, src/public are copied
 */
import { cp, glob, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import nunjucks from "nunjucks";
import * as prettier from "prettier";
import * as data from "./src/data.mjs";
import * as helpers from "./src/helpers.mjs";

/** Where the site lives on your server. Only 404.html needs it, because it can answer for any address. */
const BASE = process.env.BASE ?? "/";

const env = new nunjucks.Environment(new nunjucks.FileSystemLoader("src"), {
  autoescape: true,
  throwOnUndefined: true,
  trimBlocks: true,
  lstripBlocks: true,
});
for (const [name, value] of Object.entries({ ...data, ...helpers })) env.addGlobal(name, value);

async function page(template, file, values) {
  const depth = file.split("/").length - 1;
  const root = file === "404.html" ? BASE : "../".repeat(depth);
  const html = env.render(template, { root, page: file, ...values });
  const target = path.join("dist", file);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, await prettier.format(html, { parser: "html", printWidth: 120 }));
}

await rm("dist", { recursive: true, force: true });

let count = 0;
for await (const found of glob("**/*.njk", { cwd: "src/pages" })) {
  const name = found.replaceAll("\\", "/");
  const list = name.includes("[id]") ? data.records[path.posix.dirname(name)] : [{}];
  for (const values of list) {
    await page(`pages/${name}`, name.replace("[id]", values.id).replace(".njk", ".html"), values);
    count++;
  }
}

const npm = "node_modules";
const font = "@fontsource-variable/hanken-grotesk/files/hanken-grotesk";
await cp("src/public", "dist", { recursive: true });
await cp("src/css", "dist/assets/css", { recursive: true });
await cp("src/js", "dist/assets/js", { recursive: true });
await cp(`${npm}/bootstrap/dist/css/bootstrap.min.css`, "dist/assets/css/bootstrap.min.css");
await cp(`${npm}/bootstrap/dist/js/bootstrap.bundle.min.js`, "dist/assets/js/bootstrap.bundle.min.js");
for (const set of ["latin", "latin-ext"]) {
  await cp(`${npm}/${font}-${set}-wght-normal.woff2`, `dist/assets/fonts/hanken-grotesk-${set}.woff2`);
}
await writeFile("dist/assets/js/search-list.js", `window.searchList = ${JSON.stringify(data.searchList, null, 2)};\n`);

for (const file of ["css/bootstrap.min.css", "js/bootstrap.bundle.min.js"]) {
  // The files point to source maps that are not part of the package.
  const text = await readFile(`dist/assets/${file}`, "utf8");
  await writeFile(`dist/assets/${file}`, text.replace(/\n\/[*/]# sourceMappingURL=.*$/s, "\n"));
}

console.log(`${count} pages in dist`);
