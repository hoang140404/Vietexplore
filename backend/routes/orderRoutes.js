import express from "express";
import { confirmBankTransfer, createOrder, getMyOrders } from "../controllers/orderController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware);
router.post("/", createOrder);
router.get("/my-orders", getMyOrders);
router.put("/:id/confirm-transfer", confirmBankTransfer);

export default router;
