import express from "express";
import { getFlights, searchFlights } from "../controllers/flightController.js";

const router = express.Router();

router.get("/", getFlights);
router.get("/search", searchFlights);

export default router;
