import type { MutationMessage } from "#shared/types";

export async function updatePrice(
  id: number,
  amount: string,
): Promise<MutationMessage> {
  return await $fetch<MutationMessage>(`/api/admin/prices/${id}`, {
    method: "POST",
    body: { amount },
  });
}
