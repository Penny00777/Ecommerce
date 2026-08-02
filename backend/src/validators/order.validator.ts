import { z } from "zod";

export const createOrderSchema = z.object({
  paymentMethod: z.enum(["ESEWA", "COD"]),
  shippingAddress: z.object({
    fullName: z.string().min(2, "Full name must be at least 2 characters"),
    phone: z.string().min(6, "Phone number must be at least 6 characters"),
    city: z.string().min(2, "City must be at least 2 characters"),
    state: z.string().min(2, "State must be at least 2 characters"),
    country: z.string().min(2, "Country must be at least 2 characters"),
    postalCode: z.string().min(4, "Postal code must be at least 4 characters"),
  }),
});
