export interface GalleryImage {
  id: number;
  img_url: string;
  /** Uppercased filename, as returned by the resource. */
  name: string;
}

export interface GalleryFormPayload {
  image: File | null;
}
