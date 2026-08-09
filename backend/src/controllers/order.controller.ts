import { Response } from "express";
import { prisma } from "../lib/prisma";
import { AppError, handleError } from "../utils/errors";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import { createOrderSchema } from "../validators/order.validator";
import { getRouteParam } from "../utils/params";
import { publishMessage } from "../lib/rabbitmq";

// POST /api/orders (Create Order)
export const createOrder = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) throw new AppError("Unauthorized", 401);

    const validated = createOrderSchema.parse(req.body);

    // Fetch user's cart
    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: { product: true },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new AppError("Your cart is empty", 400);
    }

    // Run transaction
    const order = await prisma.$transaction(async (tx) => {
      let subtotal = 0;

      // 1. Validate stock and calculate total
      for (const item of cart.items) {
        if (item.product.stock < item.quantity) {
          throw new AppError(
            `Insufficient stock for "${item.product.name}". Only ${item.product.stock} items left.`,
            400
          );
        }
        subtotal += item.product.price * item.quantity;
      }

      // Add taxes and shipping similar to frontend calculations:
      // shipping = 15, tax = subtotal * 0.08
      const shipping = subtotal > 0 ? 15 : 0;
      const tax = Math.round(subtotal * 0.08);
      const total = subtotal + shipping + tax;

      // 2. Create shipping address record
      const address = await tx.address.create({
        data: {
          userId,
          fullName: validated.shippingAddress.fullName,
          phone: validated.shippingAddress.phone,
          city: validated.shippingAddress.city,
          state: validated.shippingAddress.state,
          country: validated.shippingAddress.country,
          postalCode: validated.shippingAddress.postalCode,
        },
      });

      // 3. Create Order
      const paymentMethod = validated.paymentMethod;
      const newOrder = await tx.order.create({
        data: {
          userId,
          total,
          status: "PROCESSING",
          paymentStatus: paymentMethod === "ESEWA" ? "PAID" : "PENDING",
          paymentMethod,
        },
      });

      // 4. Create OrderItems and reduce stock
      for (const item of cart.items) {
        await tx.orderItem.create({
          data: {
            orderId: newOrder.id,
            productId: item.productId,
            quantity: item.quantity,
            price: item.product.price,
          },
        });

        // Reduce product stock
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }

      // 5. Clear the user's cart items
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return newOrder;
    });

    // Publish event to RabbitMQ
    await publishMessage("order_notifications", {
      orderId: order.id,
      userId: order.userId,
      total: order.total,
      status: order.status,
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order,
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    handleError(error, res);
  }
};

// GET /api/orders (Get Order History)
export const getOrders = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) throw new AppError("Unauthorized", 401);

    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              select: { name: true, imageUrl: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({
      success: true,
      orders: orders.map((order) => ({
        id: order.id,
        total: order.total,
        status: order.status,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        createdAt: order.createdAt.toISOString(),
        items: order.items.map((item) => ({
          id: item.id,
          productId: item.productId,
          title: item.product.name,
          image: item.product.imageUrl,
          quantity: item.quantity,
          price: item.price,
        })),
      })),
    });
  } catch (error) {
    handleError(error, res);
  }
};

// GET /api/orders/:id (Get Order Details)
export const getOrderById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) throw new AppError("Unauthorized", 401);

    const id = getRouteParam(req.params, "id");

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: {
              select: { name: true, imageUrl: true },
            },
          },
        },
      },
    });

    if (!order) {
      throw new AppError("Order not found", 404);
    }

    // Verify ownership
    if (order.userId !== userId && req.user?.role !== "ADMIN") {
      throw new AppError("Forbidden", 403);
    }

    return res.status(200).json({
      success: true,
      order: {
        id: order.id,
        total: order.total,
        status: order.status,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        createdAt: order.createdAt.toISOString(),
        items: order.items.map((item) => ({
          id: item.id,
          productId: item.productId,
          title: item.product.name,
          image: item.product.imageUrl,
          quantity: item.quantity,
          price: item.price,
        })),
      },
    });
  } catch (error) {
    handleError(error, res);
  }
};

// PUT /api/orders/:id/cancel (Cancel Order)
export const cancelOrder = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) throw new AppError("Unauthorized", 401);

    const id = getRouteParam(req.params, "id");

    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) {
      throw new AppError("Order not found", 404);
    }

    // Verify ownership
    if (order.userId !== userId && req.user?.role !== "ADMIN") {
      throw new AppError("Forbidden", 403);
    }

    if (order.status === "DELIVERED") {
      throw new AppError("Delivered orders cannot be cancelled", 400);
    }

    if (order.status === "CANCELLED") {
      throw new AppError("Order is already cancelled", 400);
    }

    // Run cancellation transaction (restores stock levels)
    const updatedOrder = await prisma.$transaction(async (tx) => {
      // 1. Cancel order status
      const updated = await tx.order.update({
        where: { id },
        data: {
          status: "CANCELLED",
        },
      });

      // 2. Restore stock for each item
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });
      }

      return updated;
    });

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      order: updatedOrder,
    });
  } catch (error) {
    handleError(error, res);
  }
};
