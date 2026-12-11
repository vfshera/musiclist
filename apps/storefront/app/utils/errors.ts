/** Read the most useful message from an H3 or SDK error. */
export function apiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Try again.",
): string {
  if (typeof error === "object" && error !== null) {
    const data = (error as {
      data?: { statusMessage?: string; message?: string };
    }).data;

    if (data?.statusMessage) return data.statusMessage;
    if (data?.message) return data.message;

    const statusMessage = (error as { statusMessage?: string }).statusMessage;
    if (statusMessage) return statusMessage;

    const message = (error as { message?: string }).message;
    if (message) return message;
  }

  return fallback;
}
