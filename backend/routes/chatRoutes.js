import express from "express";
import { getMyChat, sendMyMessage } from "../controllers/chatController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/me", getMyChat);
router.post("/messages", sendMyMessage);

export default router;
