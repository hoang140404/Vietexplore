import express from "express";
import {
  getFeaturedTours,
  getHotDealTours,
  getTourById,
  getTourBySlug,
  getTours
} from "../controllers/tourController.js";

const router = express.Router();

router.get("/", getTours);
router.get("/featured", getFeaturedTours);
router.get("/hot-deals", getHotDealTours);
router.get("/slug/:slug", getTourBySlug);
router.get("/:id", getTourById);

export default router;
