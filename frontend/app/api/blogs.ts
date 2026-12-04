import type { BlogFormPayload, MutationMessage } from "#shared/types";
import { toFormData } from "./client";

function blogForm(payload: BlogFormPayload): FormData {
  return toFormData({
    title: payload.title,
    content: payload.content,
    reflink: payload.reflink,
    type: payload.category,
    image: payload.image,
  });
}

export async function createBlog(
  payload: BlogFormPayload,
): Promise<MutationMessage> {
  return await $fetch<MutationMessage>("/api/admin/blogs", {
    method: "POST",
    body: blogForm(payload),
  });
}

export async function updateBlog(
  id: number,
  payload: BlogFormPayload,
): Promise<MutationMessage> {
  return await $fetch<MutationMessage>(`/api/admin/blogs/${id}`, {
    method: "POST",
    body: blogForm(payload),
  });
}

export async function deleteBlog(id: number): Promise<MutationMessage> {
  return await $fetch<MutationMessage>(`/api/admin/blogs/${id}`, {
    method: "DELETE",
  });
}
