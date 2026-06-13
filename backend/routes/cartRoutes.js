import express from "express";
import {
  addToCart,
  clearCart,
  deleteCartItem,
  getCart,
  updateCartItem
} from "../controllers/cartController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware);
router.get("/", getCart);
router.post("/", addToCart);
router.put("/:id", updateCartItem);
router.delete("/:id", deleteCartItem);
router.delete("/", clearCart);

export default router;
