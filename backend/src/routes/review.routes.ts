import { Router } from "express";
import {
  addReview,
  getProductReviews,
  deleteReview,
} from "../controllers/review.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

router.get("/product/:productId", getProductReviews);
router.post("/product/:productId", authenticate, addReview);
router.delete("/:id", authenticate, deleteReview);

export default router;
