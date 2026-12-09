import type { MutationMessage } from "#shared/types";

export async function createCategory(name: string): Promise<MutationMessage> {
  return await $fetch<MutationMessage>("/api/admin/categories", {
    method: "POST",
    body: { name: name.trim().toUpperCase() },
  });
}

export async function deleteCategory(id: number): Promise<MutationMessage> {
  return await $fetch<MutationMessage>(`/api/admin/categories/${id}`, {
    method: "DELETE",
  });
}
