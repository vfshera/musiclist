export interface User {
  id: number;
  name: string;
  email: string;
  email_verified_at: string | null;
  /** "0" = admin, "1" = regular user. String in the database. */
  access: "0" | "1";
  created_at: string;
  updated_at: string;
}

export interface AuthSession {
  user: User | null;
  isLoggedIn: boolean;
}

export interface LoginPayload {
  email: string;
  password: string;
}
