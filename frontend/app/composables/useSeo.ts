import { site } from "#shared/site";

/** Page titles use the `PAGE - Musiclist` shape. */
export function useSeo(page: string, description?: string) {
  useSeoMeta({
    title: `${page} - ${site.name}`,
    description,
    ogTitle: `${page} - ${site.name}`,
    ogDescription: description,
  });
}
