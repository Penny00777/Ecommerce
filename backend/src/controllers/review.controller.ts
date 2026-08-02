import { Request, Response } from "express";
import { prisma } from "../lib/prisma";
import { AppError, handleError } from "../utils/errors";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import { createReviewSchema } from "../validators/review.validator";
import { getRouteParam } from "../utils/params";

// POST /api/reviews/:productId (Add Review)
export const addReview = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) throw new AppError("Unauthorized", 401);

    const productId = getRouteParam(req.params, "productId");
    const validated = createReviewSchema.parse(req.body);

    // Verify product exists
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product) {
      throw new AppError("Product not found", 404);
    }

    // Check if user has already reviewed the product
    const existingReview = await prisma.review.findUnique({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
    });

    if (existingReview) {
      throw new AppError("You have already reviewed this product", 400);
    }

    // Create review and update product rating in transaction
    const review = await prisma.$transaction(async (tx) => {
      const newReview = await tx.review.create({
        data: {
          userId,
          productId,
          rating: validated.rating,
          comment: validated.comment,
        },
      });

      // Recalculate average rating
      const reviews = await tx.review.findMany({
        where: { productId },
        select: { rating: true },
      });

      const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
      const avgRating = parseFloat((totalRating / reviews.length).toFixed(1));

      await tx.product.update({
        where: { id: productId },
        data: { rating: avgRating },
      });

      return newReview;
    });

    return res.status(201).json({
      success: true,
      message: "Review added successfully",
      review,
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    handleError(error, res);
  }
};

// GET /api/reviews/:productId (Get Product Reviews)
export const getProductReviews = async (req: Request, res: Response) => {
  try {
    const productId = getRouteParam(req.params, "productId");

    const reviews = await prisma.review.findMany({
      where: { productId },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({
      success: true,
      reviews: reviews.map((r) => ({
        id: r.id,
        userId: r.userId,
        userName: `${r.user.firstName} ${r.user.lastName}`.trim(),
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    handleError(error, res);
  }
};

// DELETE /api/reviews/:id (Delete Review)
export const deleteReview = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) throw new AppError("Unauthorized", 401);

    const id = getRouteParam(req.params, "id");

    const review = await prisma.review.findUnique({
      where: { id },
    });

    if (!review) {
      throw new AppError("Review not found", 404);
    }

    // Verify ownership or admin role
    if (review.userId !== userId && req.user?.role !== "ADMIN") {
      throw new AppError("Forbidden", 403);
    }

    await prisma.$transaction(async (tx) => {
      await tx.review.delete({ where: { id } });

      // Recalculate average rating
      const reviews = await tx.review.findMany({
        where: { productId: review.productId },
        select: { rating: true },
      });

      const avgRating =
        reviews.length > 0
          ? parseFloat((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1))
          : 0;

      await tx.product.update({
        where: { id: review.productId },
        data: { rating: avgRating },
      });
    });

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    handleError(error, res);
  }
};
