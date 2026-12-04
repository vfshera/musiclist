export interface Blog {
  id: number;
  title: string;
  /** HTML from TipTap. Rendered with v-html. */
  content: string;
  image: string;
  reflink: string;
  /** ISO 8601 timestamp from Laravel. */
  created_at: string;
  /** Resource name for the DB column `type`. */
  category: string;
}

export interface BlogAdmin extends Blog {
  /** Same value as `category`; the admin form and update endpoint use `type`. */
  type: string;
}

export interface BlogFormPayload {
  title: string;
  /** Sent as `type`. */
  category: string;
  reflink: string;
  content: string;
  image: File | null;
}
