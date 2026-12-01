/**
 * Media sync — turns raw generated stills into the optimised WebP set the
 * storefront imports. Run `node scripts/sync-media.mjs` after adding source
 * files to public/media/_src/. Output goes to public/media/*.webp.
 */
import sharp from "sharp";
import { promises as fs } from "node:fs";
import path from "node:path";

const SRC = "public/media/_src";
const OUT = "public/media";

const PLAN = [
  { file: "product-ring", widths: [560, 840, 1120], ratio: 4 / 5 },
  { file: "product-necklace", widths: [560, 840, 1120], ratio: 4 / 5 },
  { file: "product-earrings", widths: [560, 840, 1120], ratio: 4 / 5 },
  { file: "product-bracelet", widths: [560, 840, 1120], ratio: 4 / 5 },
];

async function main() {
  await fs.mkdir(OUT, { recursive: true });
  for (const item of PLAN) {
    const input = path.join(SRC, `${item.file}.jpg`);
    try {
      await fs.access(input);
    } catch {
      continue;
    }
    for (const width of item.widths) {
      const height = Math.round(width / item.ratio);
      await sharp(input)
        .resize(width, height, { fit: "cover", position: "attention" })
        .webp({ quality: 84, effort: 5 })
        .toFile(path.join(OUT, `${item.file}-${width}.webp`));
    }
    console.log("✓", item.file);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
