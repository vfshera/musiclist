import type {
  Beat,
  BeatAdmin,
  BeatFormPayload,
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

export async function getFrontBeats(page = 1): Promise<Paginated<Beat>> {
  if (useMocks()) {
    await simulateLatency()
    return paginate(clone(db.beats), page, PER_PAGE, '/frontBeats')
  }

  return await $fetch<Paginated<Beat>>('/frontBeats', {
    baseURL: apiBase(),
    query: { page },
  })
}

export async function getAdminBeats(page = 1): Promise<Paginated<BeatAdmin>> {
  if (useMocks()) {
    await simulateLatency()
    return paginate(clone(db.beats), page, PER_PAGE, '/getBeats')
  }

  return await $fetch<Paginated<BeatAdmin>>('/getBeats', {
    baseURL: apiBase(),
    query: { page },
  })
}

export async function getBeat(id: number): Promise<BeatAdmin> {
  if (useMocks()) {
    await simulateLatency()
    const beat = db.beats.find(item => item.id === id)
    if (!beat) notFound('Beat')
    return clone(beat)
  }

  return await $fetch<BeatAdmin>(`/getBeat/${id}`, { baseURL: apiBase() })
}

export async function createBeat(
  payload: BeatFormPayload,
): Promise<MutationMessage> {
  if (useMocks()) {
    await simulateLatency()
    const id = nextId(db.beats)

    db.beats.unshift({
      id,
      title: payload.title,
      tags: payload.tags,
      bpmkey: payload.bpmkey,
      cover: fileUrl(payload.cover),
      sample: fileUrl(payload.sample),
      isPaid: payload.isPaid,
      Purchase: 'BSC',
      basic: payload.basic,
      premium: payload.premium,
      unlimited: payload.unlimited,
    })

    return 'Beat Created'
  }

  return await $fetch<MutationMessage>('/addBeat', {
    baseURL: apiBase(),
    method: 'POST',
    body: toFormData({ ...payload }),
  })
}

export async function updateBeat(
  id: number,
  payload: BeatFormPayload,
): Promise<MutationMessage> {
  if (useMocks()) {
    await simulateLatency()
    const index = db.beats.findIndex(item => item.id === id)
    if (index === -1) notFound('Beat')

    const current = db.beats[index]!
    db.beats[index] = {
      ...current,
      title: payload.title,
      tags: payload.tags,
      bpmkey: payload.bpmkey,
      cover: fileUrl(payload.cover, current.cover),
      sample: fileUrl(payload.sample, current.sample),
      isPaid: payload.isPaid,
      basic: payload.basic,
      premium: payload.premium,
      unlimited: payload.unlimited,
    }

    return 'Beat Updated!'
  }

  return await $fetch<MutationMessage>(`/updateBeat/${id}`, {
    baseURL: apiBase(),
    method: 'POST',
    body: toFormData({ ...payload }),
  })
}

export async function deleteBeat(id: number): Promise<MutationMessage> {
  if (useMocks()) {
    await simulateLatency()
    const index = db.beats.findIndex(item => item.id === id)
    if (index === -1) notFound('Beat')
    db.beats.splice(index, 1)
    return 'Beat Deleted'
  }

  return await $fetch<MutationMessage>(`/deleteBeat/${id}`, {
    baseURL: apiBase(),
    method: 'DELETE',
  })
}

export async function downloadBeat(id: number): Promise<Blob> {
  if (useMocks()) {
    await simulateLatency()
    const beat = db.beats.find(item => item.id === id)
    if (!beat) notFound('Beat')
    return new Blob(
      [`Mock beat archive for "${beat.title}". Replace with the real ZIP.`],
      { type: 'application/zip' },
    )
  }

  return await $fetch<Blob>(`/downloadBeat/${id}`, {
    baseURL: apiBase(),
    responseType: 'blob',
  })
}
