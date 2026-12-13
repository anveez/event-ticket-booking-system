
import { Router } from "express";

import {
  createEventController,
  deleteEventController,
  getEventsController,
  updateEventController
} from "../controllers/event.controller";

import {
  authenticate,
  requireAdmin
} from "../middleware/auth.middleware";

const router = Router();

// Public: list upcoming events
router.get("/", getEventsController);

// Admin only: create an event
router.post(
  "/",
  authenticate,
  requireAdmin,
  createEventController
);

// Admin only: update an event
router.put(
  "/:id",
  authenticate,
  requireAdmin,
  updateEventController
);

// Admin only: delete an event
router.delete(
  "/:id",
  authenticate,
  requireAdmin,
  deleteEventController
);

export default router;
