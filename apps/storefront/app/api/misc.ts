import type {
  ContactPayload,
  DonatePayload,
  MutationMessage,
} from "#shared/types";

export async function sendContact(
  payload: ContactPayload,
): Promise<MutationMessage> {
  return await $fetch<MutationMessage>("/api/contact", {
    method: "POST",
    body: payload,
  });
}

export async function subscribeNewsletter(
  email: string,
): Promise<MutationMessage> {
  return await $fetch<MutationMessage>("/api/newsletter", {
    method: "POST",
    body: { email },
  });
}

export async function unsubscribe(email: string): Promise<MutationMessage> {
  return await $fetch<MutationMessage>("/api/newsletter/cancel", {
    method: "POST",
    body: { email },
  });
}

export async function donate(
  payload: DonatePayload,
): Promise<MutationMessage> {
  return await $fetch<MutationMessage>("/api/donate", {
    method: "POST",
    body: payload,
  });
}
