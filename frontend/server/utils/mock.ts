import type { H3Event, MultiPartData } from "h3";
import type {
  Beat,
  BeatAdmin,
  Blog,
  BlogAdmin,
  Drumkit,
  DrumkitAdmin,
  Paginated,
} from "#shared/types";
import { paginate } from "#shared/mocks";

export const PER_PAGE = {
  beats: 8,
  drumkits: 12,
  adminDrumkits: 8,
  blogs: 10,
  adminBlogs: 10,
  gallery: 8,
} as const;

export function pageFrom(event: H3Event): number {
  const raw = getQuery(event).page;
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 1;
}

export function idFrom(event: H3Event): number {
  const value = Number(getRouterParam(event, "id"));
  if (!Number.isInteger(value) || value <= 0) {
    throw createError({ statusCode: 404, statusMessage: "Not found" });
  }
  return value;
}

export function paginated<T>(
  items: T[],
  event: H3Event,
  perPage: number,
  path: string,
): Paginated<T> {
  return paginate(items, pageFrom(event), perPage, path);
}

export function toPublicBeat(beat: BeatAdmin): Beat {
  return {
    id: beat.id,
    title: beat.title,
    tags: beat.tags,
    bpmkey: beat.bpmkey,
    cover: beat.cover,
    sample: beat.sample,
    isPaid: beat.isPaid,
    Purchase: beat.Purchase,
  };
}

export function toPublicDrumkit(drumkit: DrumkitAdmin): Drumkit {
  return {
    id: drumkit.id,
    title: drumkit.title,
    type: drumkit.type,
    about: drumkit.about,
    image: drumkit.image,
    sample: drumkit.sample,
    price: drumkit.price,
    dprice: drumkit.dprice,
    isFree: drumkit.isFree,
  };
}

export function toPublicBlog(blog: BlogAdmin): Blog {
  return {
    id: blog.id,
    title: blog.title,
    content: blog.content,
    image: blog.image,
    reflink: blog.reflink,
    created_at: blog.created_at,
    category: blog.category,
  };
}

export interface MockForm {
  text: (name: string, fallback?: string) => string;
  file: (name: string) => MultiPartData | undefined;
}

export async function readForm(event: H3Event): Promise<MockForm> {
  const parts = (await readMultipartFormData(event)) ?? [];
  const fields = new Map<string, string>();
  const files = new Map<string, MultiPartData>();

  for (const part of parts) {
    if (!part.name) continue;

    if (part.filename) {
      files.set(part.name, part);
    }
    else {
      fields.set(part.name, part.data.toString("utf8"));
    }
  }

  return {
    text: (name, fallback = "") => fields.get(name) ?? fallback,
    file: name => files.get(name),
  };
}

/** Inline uploads as data URLs so the mock works without file storage. */
export function uploadUrl(
  file: MultiPartData | undefined,
  fallback = "",
): string {
  if (!file?.filename || !file.data.length) return fallback;
  const type = file.type || "application/octet-stream";
  return `data:${type};base64,${file.data.toString("base64")}`;
}

export function required(value: string, message: string): string {
  const clean = value.trim();
  if (!clean) {
    throw createError({ statusCode: 422, statusMessage: message });
  }
  return clean;
}
