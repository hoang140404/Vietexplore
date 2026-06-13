import express from "express";
import { getNews, getNewsById, getNewsBySlug } from "../controllers/newsController.js";

const router = express.Router();

router.get("/", getNews);
router.get("/slug/:slug", getNewsBySlug);
router.get("/:id", getNewsById);

export default router;
