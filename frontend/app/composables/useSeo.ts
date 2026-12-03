/**
 * SPA replacement for `$seohelpers.setSEO()`.
 * Page titles keep the old `PAGE | Tony On The Track` shape.
 */
export function useSeo(page: string, description?: string) {
  useSeoMeta({
    title: `${page} - Tony Gregory | Tony On The Track`,
    description,
    ogTitle: `${page} - Tony Gregory | Tony On The Track`,
    ogDescription: description,
  })
}
