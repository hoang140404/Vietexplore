import express from "express";
import {
  getAdminChatConversations,
  getAdminChatMessages,
  sendAdminChatMessage
} from "../controllers/chatController.js";
import {
  createAdminHotel,
  createAdminNews,
  createAdminProduct,
  createAdminVehicle,
  deleteAdminHotel,
  deleteAdminNews,
  deleteAdminProduct,
  deleteAdminUser,
  deleteAdminVehicle,
  getAdminHotels,
  getAdminNews,
  getAdminOrderById,
  getAdminOrders,
  getAdminProducts,
  getAdminUsers,
  getAdminVehicles,
  getDashboardStats,
  resetAdminUserPassword,
  uploadAdminImage,
  updateAdminHotel,
  updateAdminNews,
  updateAdminOrderStatus,
  updateAdminProduct,
  updateAdminVehicle
} from "../controllers/adminController.js";
import { getAdminFeedbacks, updateFeedbackStatus } from "../controllers/feedbackController.js";
import {
  createTour,
  deleteTour,
  getTourById,
  getTours,
  updateTour
} from "../controllers/tourController.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { uploadImage } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.use(authMiddleware);
router.use(adminMiddleware);

router.get("/dashboard", getDashboardStats);
router.post("/upload/:type", uploadImage, uploadAdminImage);
router.get("/feedbacks", getAdminFeedbacks);
router.put("/feedbacks/:id/status", updateFeedbackStatus);

router.get("/chat/conversations", getAdminChatConversations);
router.get("/chat/conversations/:id/messages", getAdminChatMessages);
router.post("/chat/conversations/:id/messages", sendAdminChatMessage);

router.get("/hotels", getAdminHotels);
router.post("/hotels", createAdminHotel);
router.put("/hotels/:id", updateAdminHotel);
router.delete("/hotels/:id", deleteAdminHotel);

router.get("/vehicles", getAdminVehicles);
router.post("/vehicles", createAdminVehicle);
router.put("/vehicles/:id", updateAdminVehicle);
router.delete("/vehicles/:id", deleteAdminVehicle);

router.get("/products", getAdminProducts);
router.post("/products", createAdminProduct);
router.put("/products/:id", updateAdminProduct);
router.delete("/products/:id", deleteAdminProduct);

router.get("/news", getAdminNews);
router.post("/news", createAdminNews);
router.put("/news/:id", updateAdminNews);
router.delete("/news/:id", deleteAdminNews);

router.get("/orders", getAdminOrders);
router.get("/orders/:id", getAdminOrderById);
router.put("/orders/:id/status", updateAdminOrderStatus);

router.get("/users", getAdminUsers);
router.put("/users/:id/password", resetAdminUserPassword);
router.delete("/users/:id", deleteAdminUser);

router.get("/tours", getTours);
router.get("/tours/:id", getTourById);
router.post("/tours", createTour);
router.put("/tours/:id", updateTour);
router.delete("/tours/:id", deleteTour);

export default router;
