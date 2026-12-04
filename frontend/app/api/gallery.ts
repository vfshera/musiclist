import type { GalleryFormPayload, MutationMessage } from "#shared/types";
import { toFormData } from "./client";

export async function createGalleryImage(
  payload: GalleryFormPayload,
): Promise<MutationMessage> {
  return await $fetch<MutationMessage>("/api/admin/gallery", {
    method: "POST",
    body: toFormData({ image: payload.image }),
  });
}

export async function deleteGalleryImage(
  id: number,
): Promise<MutationMessage> {
  return await $fetch<MutationMessage>(`/api/admin/gallery/${id}`, {
    method: "DELETE",
  });
}
