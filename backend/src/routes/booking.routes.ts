
import { Router } from "express";

import {
  createBookingController,
  getMyBookingsController
} from "../controllers/booking.controller";

import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.get("/me", authenticate, getMyBookingsController);
router.post("/", authenticate, createBookingController);

export default router;
