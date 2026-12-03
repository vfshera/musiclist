import type {
  GalleryFormPayload,
  GalleryImage,
  MutationMessage,
  Paginated,
} from '#shared/types'
import { clone, db, nextId, paginate, simulateLatency } from '#shared/mocks'
import {
  apiBase,
  fileUrl,
  notFound,
  toFormData,
  useMocks,
} from './client'

const PER_PAGE = 8

export async function getGallery(page = 1): Promise<Paginated<GalleryImage>> {
  if (useMocks()) {
    await simulateLatency()
    return paginate(clone(db.gallery), page, PER_PAGE, '/getGallery')
  }

  return await $fetch<Paginated<GalleryImage>>('/getGallery', {
    baseURL: apiBase(),
    query: { page },
  })
}

export async function createGalleryImage(
  payload: GalleryFormPayload,
): Promise<MutationMessage> {
  if (useMocks()) {
    await simulateLatency()
    if (!payload.image) {
      throw new Error('Choose an image first.')
    }

    const id = nextId(db.gallery)
    const name = payload.image.name.toUpperCase()

    db.gallery.unshift({
      id,
      img_url: fileUrl(payload.image),
      name,
    })

    return 'Image Added To Gallery!'
  }

  return await $fetch<MutationMessage>('/addGallery', {
    baseURL: apiBase(),
    method: 'POST',
    body: toFormData({ image: payload.image }),
  })
}

export async function deleteGalleryImage(
  id: number,
): Promise<MutationMessage> {
  if (useMocks()) {
    await simulateLatency()
    const index = db.gallery.findIndex(item => item.id === id)
    if (index === -1) notFound('Image')
    db.gallery.splice(index, 1)
    return 'Image Deleted From Gallery!'
  }

  return await $fetch<MutationMessage>(`/deleteGallery/${id}`, {
    baseURL: apiBase(),
    method: 'DELETE',
  })
}
