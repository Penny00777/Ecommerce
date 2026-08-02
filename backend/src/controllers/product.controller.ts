import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { AppError, handleError } from "../utils/errors";
import { createProductSchema, updateProductSchema } from "../validators/product.validator";
import { getRouteParam } from "../utils/params";

// GET /api/products
// Optional Queries: category (slug), search (name/description), page (defaults to 1)
export const getProducts = async (req: Request, res: Response) => {
  try {
    const { category, search, page = "1", limit: limitQuery } = req.query;
    const limit = Math.min(parseInt(limitQuery as string, 10) || 9, 24);
    const pageNum = parseInt(page as string, 10) || 1;
    const skip = (pageNum - 1) * limit;

    const where: any = {};

    if (category && category !== "all") {
      where.category = {
        slug: category as string,
      };
    }

    if (search) {
      where.OR = [
        { name: { contains: search as string } },
        { description: { contains: search as string } },
      ];
    }

    const [products, totalCount] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        include: {
          category: {
            select: { name: true, slug: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return res.status(200).json({
      success: true,
      products: products.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.name,
        description: p.description,
        price: p.price,
        discountPrice: p.discountPrice,
        category: p.category.slug,
        image: p.imageUrl,
        rating: p.rating,
        reviewsCount: 0, // Computed dynamically in review endpoints or static placeholder
        inStock: p.stock > 0,
        stock: p.stock,
      })),
      pagination: {
        page: pageNum,
        limit,
        totalCount,
        totalPages,
      },
    });
  } catch (error) {
    handleError(error, res);
  }
};

// GET /api/products/:slug
export const getProductBySlug = async (req: Request, res: Response) => {
  try {
    const slug = getRouteParam(req.params, "slug");

    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: {
          select: { name: true, slug: true },
        },
      },
    });

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    return res.status(200).json({
      success: true,
      product: {
        id: product.id,
        slug: product.slug,
        title: product.name,
        description: product.description,
        price: product.price,
        discountPrice: product.discountPrice,
        category: product.category.slug,
        image: product.imageUrl,
        rating: product.rating,
        reviewsCount: 0, // reviews count can be calculated below or left as 0
        inStock: product.stock > 0,
        stock: product.stock,
      },
    });
  } catch (error) {
    handleError(error, res);
  }
};

// POST /api/products (Admin Only)
export const createProduct = async (req: Request, res: Response) => {
  try {
    const validated = createProductSchema.parse(req.body);

    // Generate slug from name
    const slug = validated.name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");

    // Check slug collision
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (existing) {
      throw new AppError("A product with a similar name already exists", 400);
    }

    const product = await prisma.product.create({
      data: {
        name: validated.name,
        slug,
        description: validated.description,
        price: validated.price,
        discountPrice: validated.discountPrice,
        stock: validated.stock,
        imageUrl: validated.imageUrl,
        categoryId: validated.categoryId,
      },
      include: {
        category: {
          select: { name: true, slug: true },
        },
      },
    });

    return res.status(201).json({
      success: true,
      product,
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    handleError(error, res);
  }
};

// PUT /api/products/:id (Admin Only)
export const updateProduct = async (req: Request, res: Response) => {
  try {
    const id = getRouteParam(req.params, "id");
    const validated = updateProductSchema.parse(req.body);

    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) {
      throw new AppError("Product not found", 404);
    }

    let slug = product.slug;
    if (validated.name && validated.name !== product.name) {
      slug = validated.name
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/[\s_-]+/g, "-")
        .replace(/^-+|-+$/g, "");

      const existing = await prisma.product.findUnique({ where: { slug } });
      if (existing && existing.id !== id) {
        throw new AppError("A product with a similar name already exists", 400);
      }
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: {
        ...validated,
        slug,
      },
    });

    return res.status(200).json({
      success: true,
      product: updatedProduct,
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    handleError(error, res);
  }
};

// DELETE /api/products/:id (Admin Only)
export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const id = getRouteParam(req.params, "id");

    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) {
      throw new AppError("Product not found", 404);
    }

    await prisma.product.delete({ where: { id } });

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    handleError(error, res);
  }
};
