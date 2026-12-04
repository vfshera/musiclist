import type { BeatAdmin } from "../types/beat";
import type { BlogAdmin } from "../types/blog";
import type { Category } from "../types/category";
import type { DrumkitAdmin } from "../types/drumkit";
import type { GalleryImage } from "../types/gallery";
import type { Price } from "../types/price";
import type { User } from "../types/user";
import { beats as beatFixtures } from "./beats";
import { blogs as blogFixtures } from "./blogs";
import { categories as categoryFixtures } from "./categories";
import { drumkits as drumkitFixtures } from "./drumkits";
import { gallery as galleryFixtures } from "./gallery";
import { prices as priceFixtures } from "./prices";
import { users as userFixtures } from "./users";

export const db: {
  beats: BeatAdmin[];
  drumkits: DrumkitAdmin[];
  blogs: BlogAdmin[];
  gallery: GalleryImage[];
  categories: Category[];
  prices: Price[];
  users: User[];
} = {
  beats: structuredClone(beatFixtures),
  drumkits: structuredClone(drumkitFixtures),
  blogs: structuredClone(blogFixtures),
  gallery: structuredClone(galleryFixtures),
  categories: structuredClone(categoryFixtures),
  prices: structuredClone(priceFixtures),
  users: structuredClone(userFixtures),
};

function replace<T>(target: T[], source: T[]) {
  target.splice(0, target.length, ...structuredClone(source));
}

/** Restores the fixture baseline. Useful for tests and a dev-only reset. */
export function resetDb() {
  replace(db.beats, beatFixtures);
  replace(db.drumkits, drumkitFixtures);
  replace(db.blogs, blogFixtures);
  replace(db.gallery, galleryFixtures);
  replace(db.categories, categoryFixtures);
  replace(db.prices, priceFixtures);
  replace(db.users, userFixtures);
}
