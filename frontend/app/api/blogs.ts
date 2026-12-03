import type {
  Blog,
  BlogAdmin,
  BlogFormPayload,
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

const FRONT_PER_PAGE = 4
const ADMIN_PER_PAGE = 10

export async function getBlogs(page = 1): Promise<Paginated<Blog>> {
  if (useMocks()) {
    await simulateLatency()
    return paginate(clone(db.blogs), page, FRONT_PER_PAGE, '/getBlogs')
  }

  return await $fetch<Paginated<Blog>>('/getBlogs', {
    baseURL: apiBase(),
    query: { page },
  })
}

export async function getAdminBlogs(page = 1): Promise<Paginated<BlogAdmin>> {
  if (useMocks()) {
    await simulateLatency()
    return paginate(clone(db.blogs), page, ADMIN_PER_PAGE, '/adminBlogs')
  }

  return await $fetch<Paginated<BlogAdmin>>('/adminBlogs', {
    baseURL: apiBase(),
    query: { page },
  })
}

export async function getBlog(id: number): Promise<BlogAdmin> {
  if (useMocks()) {
    await simulateLatency()
    const blog = db.blogs.find(item => item.id === id)
    if (!blog) notFound('Blog')
    return clone(blog)
  }

  return await $fetch<BlogAdmin>(`/getBlog/${id}`, { baseURL: apiBase() })
}

export async function createBlog(
  payload: BlogFormPayload,
): Promise<MutationMessage> {
  if (useMocks()) {
    await simulateLatency()
    const id = nextId(db.blogs)

    db.blogs.unshift({
      id,
      title: payload.title,
      content: payload.content,
      image: fileUrl(payload.image),
      reflink: payload.reflink,
      created_at: new Date().toISOString(),
      category: payload.category,
      type: payload.category,
    })

    return 'Blog Created'
  }

  return await $fetch<MutationMessage>('/addBlog', {
    baseURL: apiBase(),
    method: 'POST',
    body: toFormData({
      title: payload.title,
      content: payload.content,
      reflink: payload.reflink,
      type: payload.category,
      image: payload.image,
    }),
  })
}

export async function updateBlog(
  id: number,
  payload: BlogFormPayload,
): Promise<MutationMessage> {
  if (useMocks()) {
    await simulateLatency()
    const index = db.blogs.findIndex(item => item.id === id)
    if (index === -1) notFound('Blog')

    const current = db.blogs[index]!
    db.blogs[index] = {
      ...current,
      title: payload.title,
      content: payload.content,
      image: fileUrl(payload.image, current.image),
      reflink: payload.reflink,
      category: payload.category,
      type: payload.category,
    }

    return 'Blog Updated!'
  }

  return await $fetch<MutationMessage>(`/updateBlog/${id}`, {
    baseURL: apiBase(),
    method: 'POST',
    body: toFormData({
      title: payload.title,
      content: payload.content,
      reflink: payload.reflink,
      type: payload.category,
      image: payload.image,
    }),
  })
}

export async function deleteBlog(id: number): Promise<MutationMessage> {
  if (useMocks()) {
    await simulateLatency()
    const index = db.blogs.findIndex(item => item.id === id)
    if (index === -1) notFound('Blog')
    db.blogs.splice(index, 1)
    return 'Blog Deleted'
  }

  return await $fetch<MutationMessage>(`/deleteBlog/${id}`, {
    baseURL: apiBase(),
    method: 'DELETE',
  })
}
