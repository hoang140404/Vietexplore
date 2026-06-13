import express from "express";
import { getVehicles, searchVehicles } from "../controllers/vehicleController.js";

const router = express.Router();

router.get("/", getVehicles);
router.get("/search", searchVehicles);

export default router;
