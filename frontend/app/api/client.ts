import type { ApiError } from "#shared/types";

export function toFormData(payload: Record<string, unknown>): FormData {
  const form = new FormData();

  for (const [key, value] of Object.entries(payload)) {
    if (value === null || value === undefined) continue;

    if (typeof File !== "undefined" && value instanceof File) {
      form.append(key, value);
    }
    else if (Array.isArray(value)) {
      form.append(key, value.join(","));
    }
    else {
      form.append(key, String(value));
    }
  }

  return form;
}

export function errorMessage(error: unknown, fallback: string): string {
  const candidate = error as Partial<ApiError> & {
    data?: Partial<ApiError> & { statusMessage?: string };
    statusMessage?: string;
  };

  return (
    candidate.data?.message
    ?? candidate.data?.statusMessage
    ?? candidate.statusMessage
    ?? candidate.message
    ?? fallback
  );
}
