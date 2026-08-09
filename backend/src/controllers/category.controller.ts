import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { AppError, handleError } from "../utils/errors";
import { createCategorySchema, updateCategorySchema } from "../validators/category.validator";
import { getRouteParam } from "../utils/params";
import { redisClient } from "../lib/redis";

export const getCategories = async (req: Request, res: Response) => {
  try {
    const cacheKey = "categories:all";
    try {
      if (redisClient.isReady) {
        const cachedCategories = await redisClient.get(cacheKey);
        if (cachedCategories) {
          return res.status(200).json(JSON.parse(cachedCategories));
        }
      }
    } catch (err) {
      console.error("Redis error:", err);
    }

    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
    });

    const responseData = {
      success: true,
      categories,
    };

    try {
      if (redisClient.isReady) {
        await redisClient.setEx(cacheKey, 3600, JSON.stringify(responseData));
      }
    } catch (err) {
      console.error("Redis error:", err);
    }

    return res.status(200).json(responseData);
  } catch (error) {
    handleError(error, res);
  }
};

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

    try {
      if (redisClient.isReady) {
        await redisClient.del("categories:all");
      }
    } catch (err) {
      console.error("Redis error:", err);
    }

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

    try {
      if (redisClient.isReady) {
        await redisClient.del("categories:all");
      }
    } catch (err) {
      console.error("Redis error:", err);
    }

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

export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const id = getRouteParam(req.params, "id");

    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) {
      throw new AppError("Category not found", 404);
    }

    await prisma.category.delete({ where: { id } });

    try {
      if (redisClient.isReady) {
        await redisClient.del("categories:all");
      }
    } catch (err) {
      console.error("Redis error:", err);
    }

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    handleError(error, res);
  }
};
