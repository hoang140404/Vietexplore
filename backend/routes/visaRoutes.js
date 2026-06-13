import express from "express";
import { getVisaById, getVisas } from "../controllers/visaController.js";

const router = express.Router();

router.get("/", getVisas);
router.get("/:id", getVisaById);

export default router;
