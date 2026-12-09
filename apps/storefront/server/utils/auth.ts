import type { H3Event } from "h3";
import type { User } from "#shared/types";

/** Require a signed-in admin session for every `/api/admin/**` route. */
export async function requireAdmin(event: H3Event): Promise<User> {
  const { user } = await requireUserSession(event);

  if (user.access !== "0") {
    throw createError({ statusCode: 403, statusMessage: "Forbidden." });
  }

  return user;
}
