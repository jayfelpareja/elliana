// Turns the originals in photos/ into web-sized copies in public/gallery/.
// Re-encoding drops camera metadata, including GPS location.
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SOURCE = "photos";
const OUTPUT = path.join("public", "gallery");

await fs.rm(OUTPUT, { recursive: true, force: true });
let done = 0;

for (const folder of await fs.readdir(SOURCE, { withFileTypes: true })) {
  if (!folder.isDirectory()) continue;
  const from = path.join(SOURCE, folder.name);
  const to = path.join(OUTPUT, folder.name);
  await fs.mkdir(to, { recursive: true });

  for (const file of await fs.readdir(from)) {
    if (file.startsWith(".")) continue;
    if (!/\.(jpe?g|png|webp|avif|tiff?)$/i.test(file)) {
      console.warn(`Skipped ${path.join(from, file)}: please export it as JPG.`);
      continue;
    }
    try {
      await sharp(path.join(from, file))
        .rotate() // respect the phone's orientation
        .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(path.join(to, `${file}.webp`));
      done++;
    } catch (error) {
      console.warn(`Skipped ${path.join(from, file)}: ${error.message}`);
    }
  }
}
console.log(`Prepared ${done} photo(s).`);
