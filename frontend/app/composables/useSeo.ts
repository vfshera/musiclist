/**
 * SPA replacement for `$seohelpers.setSEO()`.
 * Page titles use the `PAGE - Musiclist` shape.
 */
export function useSeo(page: string, description?: string) {
  useSeoMeta({
    title: `${page} - Musiclist`,
    description,
    ogTitle: `${page} - Musiclist`,
    ogDescription: description,
  })
}
