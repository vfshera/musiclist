import type { User } from "#shared/types";
import { db } from "#shared/mocks";
import { demoAdmin } from "#shared/mocks/auth";

export default defineEventHandler(async (event) => {
  const body = await readBody<{ email?: string; password?: string }>(event);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");

  if (email !== demoAdmin.email || password !== demoAdmin.password) {
    throw createError({
      statusCode: 401,
      statusMessage: "Invalid credentials.",
    });
  }

  const user = db.users.find(item => item.email === demoAdmin.email);
  if (!user) {
    throw createError({
      statusCode: 500,
      statusMessage: "The demo admin account is missing.",
    });
  }

  const sessionUser: User = { ...user };
  await setUserSession(event, { user: sessionUser });
  return sessionUser;
});
