import type { BeatFormPayload, MutationMessage } from "#shared/types";
import { toFormData } from "./client";

export async function createBeat(
  payload: BeatFormPayload,
): Promise<MutationMessage> {
  return await $fetch<MutationMessage>("/api/admin/beats", {
    method: "POST",
    body: toFormData({ ...payload }),
  });
}

export async function updateBeat(
  id: number,
  payload: BeatFormPayload,
): Promise<MutationMessage> {
  return await $fetch<MutationMessage>(`/api/admin/beats/${id}`, {
    method: "POST",
    body: toFormData({ ...payload }),
  });
}

export async function deleteBeat(id: number): Promise<MutationMessage> {
  return await $fetch<MutationMessage>(`/api/admin/beats/${id}`, {
    method: "DELETE",
  });
}

export async function downloadBeat(id: number): Promise<Blob> {
  return await $fetch<Blob>(`/api/downloads/beats/${id}`, {
    responseType: "blob",
  });
}
