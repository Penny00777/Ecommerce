import { z } from "zod";

export const createCategorySchema = z.object({
  name: z.string().min(2, "Category name must be at least 2 characters"),
  slug: z.string().min(2, "Slug must be at least 2 characters").regex(/^[a-z0-9-]+$/, "Slug must be URL-safe (lowercase letters, numbers, and hyphens only)"),
});

export const updateCategorySchema = createCategorySchema.partial();
