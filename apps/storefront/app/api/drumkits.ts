import type { DrumkitFormPayload, MutationMessage } from "#shared/types";
import { toFormData } from "./client";

export async function createDrumkit(
  payload: DrumkitFormPayload,
): Promise<MutationMessage> {
  return await $fetch<MutationMessage>("/api/admin/drumkits", {
    method: "POST",
    body: toFormData({ ...payload }),
  });
}

export async function updateDrumkit(
  id: number,
  payload: DrumkitFormPayload,
): Promise<MutationMessage> {
  return await $fetch<MutationMessage>(`/api/admin/drumkits/${id}`, {
    method: "POST",
    body: toFormData({ ...payload }),
  });
}

export async function deleteDrumkit(id: number): Promise<MutationMessage> {
  return await $fetch<MutationMessage>(`/api/admin/drumkits/${id}`, {
    method: "DELETE",
  });
}

export async function downloadDrumkit(id: number): Promise<Blob> {
  return await $fetch<Blob>(`/api/downloads/drumkits/${id}`, {
    responseType: "blob",
  });
}
