import type {
  Drumkit,
  DrumkitAdmin,
  DrumkitFormPayload,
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

const FRONT_PER_PAGE = 12
const ADMIN_PER_PAGE = 8

function displayPrice(price: number): string {
  return price > 0 ? `$${price}` : 'FREE'
}

export async function getFrontDrumkits(
  page = 1,
): Promise<Paginated<Drumkit>> {
  if (useMocks()) {
    await simulateLatency()
    return paginate(clone(db.drumkits), page, FRONT_PER_PAGE, '/frontDrumkits')
  }

  return await $fetch<Paginated<Drumkit>>('/frontDrumkits', {
    baseURL: apiBase(),
    query: { page },
  })
}

export async function getAdminDrumkits(
  page = 1,
): Promise<Paginated<DrumkitAdmin>> {
  if (useMocks()) {
    await simulateLatency()
    return paginate(clone(db.drumkits), page, ADMIN_PER_PAGE, '/getDrumkits')
  }

  return await $fetch<Paginated<DrumkitAdmin>>('/getDrumkits', {
    baseURL: apiBase(),
    query: { page },
  })
}

export async function getDrumkit(id: number): Promise<DrumkitAdmin> {
  if (useMocks()) {
    await simulateLatency()
    const drumkit = db.drumkits.find(item => item.id === id)
    if (!drumkit) notFound('Drumkit')
    return clone(drumkit)
  }

  return await $fetch<DrumkitAdmin>(`/getDrumkit/${id}`, {
    baseURL: apiBase(),
  })
}

export async function createDrumkit(
  payload: DrumkitFormPayload,
): Promise<MutationMessage> {
  if (useMocks()) {
    await simulateLatency()
    const id = nextId(db.drumkits)
    const isFree = payload.price <= 0

    db.drumkits.unshift({
      id,
      title: payload.title,
      type: payload.type,
      about: payload.about,
      image: fileUrl(payload.image),
      sample: fileUrl(payload.sample),
      price: payload.price,
      dprice: displayPrice(payload.price),
      isFree,
      drumlink: payload.drumlink,
    })

    return 'Drumkit Created'
  }

  return await $fetch<MutationMessage>('/addDrumkit', {
    baseURL: apiBase(),
    method: 'POST',
    body: toFormData({ ...payload }),
  })
}

export async function updateDrumkit(
  id: number,
  payload: DrumkitFormPayload,
): Promise<MutationMessage> {
  if (useMocks()) {
    await simulateLatency()
    const index = db.drumkits.findIndex(item => item.id === id)
    if (index === -1) notFound('Drumkit')

    const current = db.drumkits[index]!
    db.drumkits[index] = {
      ...current,
      title: payload.title,
      type: payload.type,
      about: payload.about,
      image: fileUrl(payload.image, current.image),
      sample: fileUrl(payload.sample, current.sample),
      price: payload.price,
      dprice: displayPrice(payload.price),
      isFree: payload.price <= 0,
      drumlink: payload.drumlink,
    }

    return 'Drumkit Updated!'
  }

  return await $fetch<MutationMessage>(`/updateDrumkit/${id}`, {
    baseURL: apiBase(),
    method: 'POST',
    body: toFormData({ ...payload }),
  })
}

export async function deleteDrumkit(id: number): Promise<MutationMessage> {
  if (useMocks()) {
    await simulateLatency()
    const index = db.drumkits.findIndex(item => item.id === id)
    if (index === -1) notFound('Drumkit')
    db.drumkits.splice(index, 1)
    return 'Drumkit Deleted'
  }

  return await $fetch<MutationMessage>(`/deleteDrumkit/${id}`, {
    baseURL: apiBase(),
    method: 'DELETE',
  })
}

export async function downloadDrumkit(id: number): Promise<Blob> {
  if (useMocks()) {
    await simulateLatency()
    const drumkit = db.drumkits.find(item => item.id === id)
    if (!drumkit) notFound('Drumkit')
    return new Blob(
      [`Mock drumkit archive for "${drumkit.title}". Replace with the real ZIP.`],
      { type: 'application/zip' },
    )
  }

  return await $fetch<Blob>(`/downloadDrumkit/${id}`, {
    baseURL: apiBase(),
    responseType: 'blob',
  })
}
