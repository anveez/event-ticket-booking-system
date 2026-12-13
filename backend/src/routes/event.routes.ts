
import { Router } from "express";

import {
  addSeatsController,
  createEventController,
  deleteEventController,
  getEventsController,
  searchEventsController,
  updateEventController
} from "../controllers/event.controller";

import {
  authenticate,
  requireAdmin
} from "../middleware/auth.middleware";

const router = Router();

// Public routes
router.get("/", getEventsController);
router.get("/search", searchEventsController);

// Admin-only routes
router.post(
  "/",
  authenticate,
  requireAdmin,
  createEventController
);

router.post(
  "/:id/seats",
  authenticate,
  requireAdmin,
  addSeatsController
);

router.put(
  "/:id",
  authenticate,
  requireAdmin,
  updateEventController
);

router.delete(
  "/:id",
  authenticate,
  requireAdmin,
  deleteEventController
);

export default router;
