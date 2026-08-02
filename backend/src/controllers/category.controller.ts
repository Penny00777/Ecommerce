import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { AppError, handleError } from "../utils/errors";
import { createCategorySchema, updateCategorySchema } from "../validators/category.validator";
import { getRouteParam } from "../utils/params";

// GET /api/categories
export const getCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
    });

    return res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    handleError(error, res);
  }
};

// POST /api/categories (Admin Only)
export const createCategory = async (req: Request, res: Response) => {
  try {
    const validated = createCategorySchema.parse(req.body);

    const existing = await prisma.category.findUnique({
      where: { slug: validated.slug },
    });
    if (existing) {
      throw new AppError("Category slug must be unique", 400);
    }

    const category = await prisma.category.create({
      data: {
        name: validated.name,
        slug: validated.slug,
      },
    });

    return res.status(201).json({
      success: true,
      category,
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    handleError(error, res);
  }
};

// PUT /api/categories/:id (Admin Only)
export const updateCategory = async (req: Request, res: Response) => {
  try {
    const id = getRouteParam(req.params, "id");
    const validated = updateCategorySchema.parse(req.body);

    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) {
      throw new AppError("Category not found", 404);
    }

    if (validated.slug && validated.slug !== category.slug) {
      const existing = await prisma.category.findUnique({
        where: { slug: validated.slug },
      });
      if (existing) {
        throw new AppError("Category slug already exists", 400);
      }
    }

    const updated = await prisma.category.update({
      where: { id },
      data: validated,
    });

    return res.status(200).json({
      success: true,
      category: updated,
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    handleError(error, res);
  }
};

// DELETE /api/categories/:id (Admin Only)
export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const id = getRouteParam(req.params, "id");

    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) {
      throw new AppError("Category not found", 404);
    }

    await prisma.category.delete({ where: { id } });

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    handleError(error, res);
  }
};
