import type { Category, MutationMessage } from '#shared/types'
import { clone, db, nextId, simulateLatency } from '#shared/mocks'
import { apiBase, notFound, useMocks } from './client'

export async function getCategories(): Promise<Category[]> {
  if (useMocks()) {
    await simulateLatency()
    return clone(db.categories)
  }

  return await $fetch<Category[]>('/categories', { baseURL: apiBase() })
}

export async function createCategory(name: string): Promise<MutationMessage> {
  if (useMocks()) {
    await simulateLatency()
    const clean = name.trim().toUpperCase()
    if (!clean) throw new Error('Category name is required.')

    db.categories.unshift({
      id: nextId(db.categories),
      name: clean,
    })

    return 'Category Created!'
  }

  return await $fetch<MutationMessage>('/category', {
    baseURL: apiBase(),
    method: 'POST',
    body: { name: name.trim().toUpperCase() },
  })
}

export async function deleteCategory(id: number): Promise<MutationMessage> {
  if (useMocks()) {
    await simulateLatency()
    const index = db.categories.findIndex(category => category.id === id)
    if (index === -1) notFound('Category')
    db.categories.splice(index, 1)
    return 'Category Deleted!'
  }

  return await $fetch<MutationMessage>(`/category/${id}`, {
    baseURL: apiBase(),
    method: 'DELETE',
  })
}
