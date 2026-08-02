import { Response } from "express";
import { prisma } from "../lib/prisma";
import { AppError, handleError } from "../utils/errors";
import { AuthenticatedRequest } from "../middlewares/auth.middleware";
import { createAddressSchema, updateAddressSchema } from "../validators/address.validator";
import { getRouteParam } from "../utils/params";

// GET /api/addresses
export const getAddresses = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) throw new AppError("Unauthorized", 401);

    const addresses = await prisma.address.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({
      success: true,
      addresses,
    });
  } catch (error) {
    handleError(error, res);
  }
};

// POST /api/addresses
export const createAddress = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) throw new AppError("Unauthorized", 401);

    const validated = createAddressSchema.parse(req.body);

    const address = await prisma.address.create({
      data: {
        userId,
        fullName: validated.fullName,
        phone: validated.phone,
        city: validated.city,
        state: validated.state,
        country: validated.country,
        postalCode: validated.postalCode,
      },
    });

    return res.status(201).json({
      success: true,
      address,
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    handleError(error, res);
  }
};

// PUT /api/addresses/:id
export const updateAddress = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) throw new AppError("Unauthorized", 401);

    const id = getRouteParam(req.params, "id");
    const validated = updateAddressSchema.parse(req.body);

    const address = await prisma.address.findUnique({
      where: { id },
    });

    if (!address) {
      throw new AppError("Address not found", 404);
    }

    if (address.userId !== userId) {
      throw new AppError("Forbidden", 403);
    }

    const updated = await prisma.address.update({
      where: { id },
      data: validated,
    });

    return res.status(200).json({
      success: true,
      address: updated,
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    handleError(error, res);
  }
};

// DELETE /api/addresses/:id
export const deleteAddress = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) throw new AppError("Unauthorized", 401);

    const id = getRouteParam(req.params, "id");

    const address = await prisma.address.findUnique({
      where: { id },
    });

    if (!address) {
      throw new AppError("Address not found", 404);
    }

    if (address.userId !== userId) {
      throw new AppError("Forbidden", 403);
    }

    await prisma.address.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Address deleted successfully",
    });
  } catch (error) {
    handleError(error, res);
  }
};
