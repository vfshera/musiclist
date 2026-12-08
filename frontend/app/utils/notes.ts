import type { Blog } from "#shared/types";

/** Strip TipTap HTML down to a clean excerpt for cards and metadata. */
export function noteExcerpt(html: string, length = 220): string {
  const text = html
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;
}

export function noteDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function notePath(note: Blog): string {
  return `/notes/${note.id}`;
}
