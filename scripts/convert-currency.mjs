#!/usr/bin/env node
/**
 * One-off: re-price a rupee catalogue in Omani baisa.
 *
 * The launch catalogue was written in whole PKR. Rather than hand-editing 13
 * products and their variants, this applies a rate and rounds to a tidy retail
 * figure — the kind of number a shop would actually print, not 11.937.
 *
 *   node scripts/convert-currency.mjs src/data/seed-store.json
 *   node scripts/convert-currency.mjs data/store.json
 *
 * It converts prices, compare-at prices, variant prices, shipping thresholds
 * and campaign figures, then reports anything it could not classify so nothing
 * is silently left in rupees. Safe to run twice: it stamps the file and refuses
 * to convert a catalogue already marked OMR.
 */
import { readFileSync, writeFileSync } from "node:fs";

const RATE = 1.5; // baisa per rupee

/** Round to a price a jeweller would actually put on a tag, in baisa. */
function tidy(baisa) {
  if (baisa >= 40000) return Math.round(baisa / 5000) * 5000; // above 40 OMR: nearest 5
  if (baisa >= 15000) return Math.round(baisa / 1000) * 1000; // nearest 1 OMR
  if (baisa >= 5000) return Math.round(baisa / 500) * 500; // nearest 500 baisa
  return Math.round(baisa / 100) * 100; // nearest 100 baisa
}

const convert = (rupees) => (rupees == null ? null : tidy(Math.round(rupees * RATE)));

const file = process.argv[2];
if (!file) {
  console.error("usage: node scripts/convert-currency.mjs <store.json>");
  process.exit(1);
}

const raw = JSON.parse(readFileSync(file, "utf8"));
if (raw.currency === "OMR") {
  console.log(`${file} is already priced in OMR — nothing to do.`);
  process.exit(0);
}

const untouched = [];

for (const product of raw.products ?? []) {
  if (!Number.isInteger(product.price)) untouched.push(`product ${product.slug}: price`);
  product.price = convert(product.price);
  if (product.comparePrice != null) product.comparePrice = convert(product.comparePrice);
  for (const variant of product.variants ?? []) {
    if (variant.price != null) variant.price = convert(variant.price);
  }
}

for (const order of raw.orders ?? []) {
  for (const item of order.items ?? []) item.price = convert(item.price);
  if (order.shipping != null) order.shipping = convert(order.shipping);
  if (order.subtotal != null) order.subtotal = convert(order.subtotal);
  if (order.total != null) order.total = convert(order.total);
}

const SETTING_MAP = {
  "store.freeShippingThreshold": convert,
  "store.shippingFlat": convert,
};
const SETTING_TEXT = {
  "store.currency": "OMR",
  "store.city": "Muscat",
  "store.country": "Oman",
  "store.phone": "+968",
  "store.region": "OM",
};

for (const setting of raw.settings ?? []) {
  if (SETTING_MAP[setting.key]) setting.value = String(SETTING_MAP[setting.key](Number(setting.value)));
  if (SETTING_TEXT[setting.key]) setting.value = SETTING_TEXT[setting.key];
}

// Campaign banners and articles sometimes quote a figure in their copy; those
// are prose, so they are reported rather than rewritten.
const prose = [];
const scan = (value, where) => {
  if (typeof value === "string" && /Rs\.?\s?\d|PKR|rupee/i.test(value)) prose.push(`${where}: ${value.slice(0, 80)}`);
  else if (Array.isArray(value)) value.forEach((v, i) => scan(v, `${where}[${i}]`));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) scan(v, `${where}.${k}`);
};
scan(raw.campaigns, "campaigns");
scan(raw.articles, "articles");
scan(raw.products, "products");

raw.currency = "OMR";
writeFileSync(file, JSON.stringify(raw, null, 2) + "\n");

console.log(`re-priced ${file}`);
console.log(`  products: ${(raw.products ?? []).length}`);
if (untouched.length) {
  console.log(`  suspicious fields:`);
  untouched.forEach((line) => console.log(`    - ${line}`));
}
if (prose.length) {
  console.log(`  copy still quoting rupees (${prose.length}) — rewrite by hand:`);
  prose.slice(0, 20).forEach((line) => console.log(`    - ${line}`));
}
