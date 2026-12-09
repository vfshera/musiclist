import type { User as AppUser } from "./user";

declare module "#auth-utils" {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface User extends AppUser {}
}

export {};
