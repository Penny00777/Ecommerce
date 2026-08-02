import { Response } from "express";
import { prisma } from "../lib/prisma";
import { AppError, handleError } from "../utils/errors";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import { addToCartSchema, updateCartItemSchema } from "../validators/cart.validator";
import { getRouteParam } from "../utils/params";

// Helper to get or create cart
const getOrCreateCart = async (userId: string) => {
  let cart = await prisma.cart.findUnique({
    where: { userId },
  });

  if (!cart) {
    cart = await prisma.cart.create({
      data: { userId },
    });
  }

  return cart;
};

// GET /api/cart
export const getCart = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) throw new AppError("Unauthorized", 401);

    const cart = await getOrCreateCart(userId);

    const items = await prisma.cartItem.findMany({
      where: { cartId: cart.id },
      include: {
        product: {
          include: {
            category: { select: { slug: true } },
          },
        },
      },
    });

    const mappedItems = items.map((item) => ({
      id: item.product.id, // Frontend uses product.id as item.id
      cartItemId: item.id,
      title: item.product.name,
      description: item.product.description,
      price: item.product.price,
      discountPrice: item.product.discountPrice,
      category: item.product.category.slug,
      image: item.product.imageUrl,
      quantity: item.quantity,
      inStock: item.product.stock > 0,
      stock: item.product.stock,
    }));

    return res.status(200).json({
      success: true,
      items: mappedItems,
    });
  } catch (error) {
    handleError(error, res);
  }
};

// POST /api/cart
export const addToCart = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) throw new AppError("Unauthorized", 401);

    const validated = addToCartSchema.parse(req.body);

    // Verify product exists and check stock
    const product = await prisma.product.findUnique({
      where: { id: validated.productId },
    });

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    if (product.stock < validated.quantity) {
      throw new AppError("Insufficient stock available", 400);
    }

    const cart = await getOrCreateCart(userId);

    // Upsert cart item
    const existingItem = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId: validated.productId,
        },
      },
    });

    if (existingItem) {
      const newQty = existingItem.quantity + validated.quantity;
      if (product.stock < newQty) {
        throw new AppError(`Cannot add more. Only ${product.stock} items in stock.`, 400);
      }
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQty },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: validated.productId,
          quantity: validated.quantity,
        },
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product added to cart",
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    handleError(error, res);
  }
};

// PUT /api/cart/:productId
export const updateCartItem = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) throw new AppError("Unauthorized", 401);

    const productId = getRouteParam(req.params, "productId");
    const validated = updateCartItemSchema.parse(req.body);

    const cart = await getOrCreateCart(userId);

    const item = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
      include: { product: true },
    });

    if (!item) {
      throw new AppError("Cart item not found", 404);
    }

    if (item.product.stock < validated.quantity) {
      throw new AppError(`Only ${item.product.stock} items left in stock`, 400);
    }

    await prisma.cartItem.update({
      where: { id: item.id },
      data: { quantity: validated.quantity },
    });

    return res.status(200).json({
      success: true,
      message: "Cart updated",
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    handleError(error, res);
  }
};

// DELETE /api/cart/:productId
export const removeCartItem = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) throw new AppError("Unauthorized", 401);

    const productId = getRouteParam(req.params, "productId");
    const cart = await getOrCreateCart(userId);

    const item = await prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
    });

    if (!item) {
      throw new AppError("Cart item not found", 404);
    }

    await prisma.cartItem.delete({
      where: { id: item.id },
    });

    return res.status(200).json({
      success: true,
      message: "Item removed from cart",
    });
  } catch (error) {
    handleError(error, res);
  }
};

// DELETE /api/cart (Clear Cart)
export const clearCart = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) throw new AppError("Unauthorized", 401);

    const cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (cart) {
      await prisma.cartItem.deleteMany({
        where: { cartId: cart.id },
      });
    }

    return res.status(200).json({
      success: true,
      message: "Cart cleared successfully",
    });
  } catch (error) {
    handleError(error, res);
  }
};
