import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["BUYER", "VENDOR"]).default("BUYER"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const productSchema = z.object({
  title: z.string().min(2, "Title is required"),
  description: z.string().optional(),
  priceCents: z.coerce.number().int().nonnegative("Price must be a positive number"),
  stock: z.coerce.number().int().nonnegative("Stock must be zero or greater"),
  categoryId: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
});

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Rating must be between 1 and 5").max(5, "Rating must be between 1 and 5"),
  body: z.string().min(1, "Review body is required").max(1000),
});

export const orderStatusSchema = z.object({
  status: z.enum(["RESERVED", "CONFIRMED", "COMPLETED", "CANCELLED"]),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type OrderStatusInput = z.infer<typeof orderStatusSchema>;
