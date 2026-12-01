import fs from "node:fs";
import path from "node:path";
import { chapters } from "./site";

export type Photo = { src: string; alt: string };
export type Chapter = { id: string; title: string; note: string; photos: Photo[] };

const IMAGE = /\.(jpe?g|png|webp|avif|gif)$/i;

export function getChapters(): Chapter[] {
  return chapters.map(({ folder, title, note }) => {
    const dir = path.join(process.cwd(), "public", "gallery", folder);
    const files = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
    const photos = files
      .filter((f) => IMAGE.test(f))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      .map((f, i) => ({
        src: `/gallery/${folder}/${encodeURIComponent(f)}`,
        alt: `${title}, photo ${i + 1}`,
      }));
    return { id: folder, title, note, photos };
  });
}
