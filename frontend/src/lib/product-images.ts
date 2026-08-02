/** Stable product image URLs (picsum seeds never 404) */
export function productImageUrl(slug: string, width = 600, height = 600) {
  return `https://picsum.photos/seed/${encodeURIComponent(slug)}/${width}/${height}`;
}

export const HERO_IMAGE_URL = "https://picsum.photos/seed/lumina-hero/1920/1080";
