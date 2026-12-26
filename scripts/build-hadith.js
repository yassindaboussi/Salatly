"use strict";

// Builds the bundled hadiths of the Hadith page (Arabic, English, French) from HadeethEnc.com
// (free to republish with credit and version, text unchanged: https://hadeethenc.com/en/home).
//
//   node scripts/build-hadith.js <cache folder>
//
// Each language is a zipped SQLite file; the version is written only at the top of the CSV file.
// Both are kept in the cache folder: empty it to get a new version. Writes
// src/renderer/data/hadith-<lang>.json:
//   { source, version, topics: [{ id, title, items, subs: [{ id, title, items }] }], hadiths }
// `items` are positions in `hadiths`, which is in the site's own order. The site's deeper
// sub-topics are merged into the second level. The Arabic bibliography is left out: the page
// links to the hadith on the site, which has it.
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const { DatabaseSync } = require("node:sqlite");

const OUT = path.join(__dirname, "..", "src", "renderer", "data");
const LANGS = ["ar", "en", "fr"];
const SITE = "https://hadeethenc.com";

/** @param {string} url @param {string} file @returns {Promise<Buffer>} */
async function download(url, file) {
  if (!fs.existsSync(file) || fs.statSync(file).size === 0) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  return fs.readFileSync(file);
}

/** The only file of a zip. @param {Buffer} zip @returns {Buffer} */
function unzipOne(zip) {
  const end = zip.lastIndexOf(Buffer.from("PK\x05\x06", "latin1"));
  if (end < 0 || zip.readUInt16LE(end + 10) !== 1)
    throw new Error("expected a zip with one file");
  const entry = zip.readUInt32LE(end + 16);
  const method = zip.readUInt16LE(entry + 10);
  const size = zip.readUInt32LE(entry + 20);
  const local = zip.readUInt32LE(entry + 42);
  const start =
    local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
  const data = zip.subarray(start, start + size);
  return method === 0 ? data : zlib.inflateRawSync(data);
}

/** @param {unknown} json  a list written as JSON, or null @returns {any[]} */
const listOf = (json) => (json ? JSON.parse(String(json)) : []);

/** @param {string} lang @param {string} cache */
async function build(lang, cache) {
  const url = `${SITE}/en/browse/download/${lang}`;
  const [zip, csv] = await Promise.all([
    download(`${url}/sqlite`, path.join(cache, `${lang}.sqlite.zip`)),
    download(`${url}/csv`, path.join(cache, `${lang}.csv`)),
  ]);
  const version = csv
    .subarray(0, 1000)
    .toString("utf8")
    .match(/\(v([\d.]+)\)/)?.[1];
  if (!version) throw new Error(`${lang}: no version in the CSV file`);

  const file = path.join(cache, `${lang}.sqlite`);
  fs.writeFileSync(file, unzipOne(zip));
  const db = new DatabaseSync(file, { readOnly: true });
  // the site's order: the highest "tarteeb" first
  const rows = db
    .prepare("SELECT * FROM hadeeths ORDER BY tarteeb DESC, id")
    .all();
  const categories = db.prepare("SELECT * FROM categories ORDER BY id").all();
  const links = db.prepare("SELECT * FROM category_hadeeth").all();
  db.close();

  const position = new Map(rows.map((r, i) => [r.id, i]));
  const hadiths = rows.map((r) => {
    const text = (/** @type {string} */ key) => String(r[key] ?? "").trim();
    const explanation = text("explanation");
    // some translations hold only an Arabic note, "to be translated": left out until they are
    const untranslated =
      lang !== "ar" && !/\p{Script=Latin}/u.test(explanation);
    if (untranslated)
      console.log(`${lang} ${r.id}: explanation not translated`);
    const hadith = {
      id: Number(r.id),
      title: text("title"),
      text: text("hadeeth"),
      ...(lang === "ar" ? {} : { ar: text("hadeeth_ar") }),
      ...(untranslated ? {} : { explanation }),
      lessons: listOf(r.hints),
      ...(lang === "ar"
        ? {
            // an entry with no meaning only says "none"
            words: listOf(r.words_meanings)
              .map((w) => [(w.word ?? "").trim(), (w.meaning ?? "").trim()])
              .filter(([, meaning]) => meaning),
          }
        : {}),
      grade: text("grade"),
      attribution: text("attribution"),
    };
    for (const [key, value] of Object.entries(hadith))
      if (value === "") throw new Error(`${lang} ${r.id}: no ${key}`);
    return hadith;
  });

  const childrenOf = (/** @type {unknown} */ id) =>
    categories.filter((c) => c.parent_id === id);
  /** @param {unknown} id @returns {number[]} the hadiths of a topic and of all below it */
  const itemsOf = (id) => {
    const own = links
      .filter((l) => l.category_id === id)
      .map((l) => Number(position.get(l.hadeeth_id)));
    const all = [...own, ...childrenOf(id).flatMap((c) => itemsOf(c.id))];
    return [...new Set(all)].sort((a, b) => a - b);
  };
  const topicOf = (/** @type {any} */ c) => ({
    id: c.id,
    title: c.title.trim(),
    items: itemsOf(c.id),
  });
  const topics = childrenOf(0).map((root) => {
    const topic = topicOf(root);
    if (topic.items.length !== root.num)
      throw new Error(
        `${lang} topic ${root.id}: ${topic.items.length}, not ${root.num}`,
      );
    return {
      ...topic,
      subs: childrenOf(root.id)
        .map(topicOf)
        .filter((s) => s.items.length),
    };
  });

  const source = `HadeethEnc.com, ${lang}, version ${version}`;
  fs.writeFileSync(
    path.join(OUT, `hadith-${lang}.json`),
    JSON.stringify({ source, version, topics, hadiths }),
  );
  console.log(`hadith-${lang}  ${version}  ${hadiths.length} hadiths`);
}

async function main() {
  const cache = process.argv[2];
  if (!cache)
    throw new Error("usage: node scripts/build-hadith.js <cache folder>");
  fs.mkdirSync(cache, { recursive: true });
  for (const lang of LANGS) await build(lang, cache);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
