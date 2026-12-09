import type { GalleryImage } from "../types/gallery";

/** Newest first. `name` is the uppercased filename, matching the resource. */
export const gallery: GalleryImage[] = Array.from({ length: 12 }, (_, index) => {
  const id = index + 1;
  const file = `GALLERY_${String(id).padStart(2, "0")}.SVG`;
  const url = `/storage/gallery/${file.replace(/\.SVG$/, ".svg")}`;

  return {
    id,
    img_url: url,
    name: file,
  };
});
