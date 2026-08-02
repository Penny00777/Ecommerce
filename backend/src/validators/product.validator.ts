import { z } from "zod";

export const createProductSchema = z.object({
  name: z.string().min(2, "Product name must be at least 2 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.number().positive("Price must be a positive number"),
  discountPrice: z.number().positive("Discount price must be positive").nullable().optional(),
  stock: z.number().int().nonnegative("Stock cannot be negative"),
  imageUrl: z.string().url("Invalid image URL"),
  categoryId: z.string().min(1, "Category ID is required"),
});

export const updateProductSchema = createProductSchema.partial();
