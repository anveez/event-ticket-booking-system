
import { Request, Response } from "express";
import { ZodError } from "zod";

import {
  addSeatsToExistingEvent,
  createNewEvent,
  deleteExistingEvent,
  EventError,
  getUpcomingEvents,
  searchEvents,
  updateExistingEvent
} from "../services/event.service";

const handleError = (error: unknown, res: Response) => {
  if (error instanceof ZodError) {
    return res.status(400).json({
      message: "Validation failed",
      errors: error.issues
    });
  }

  if (error instanceof EventError) {
    return res.status(error.statusCode).json({
      message: error.message
    });
  }

  console.error(error);

  return res.status(500).json({
    message: "Internal server error"
  });
};

export const createEventController = async (
  req: Request,
  res: Response
) => {
  try {
    const event = await createNewEvent(req.body);

    return res.status(201).json({
      message: "Event created successfully",
      event
    });
  } catch (error) {
    return handleError(error, res);
  }
};

export const getEventsController = async (
  _req: Request,
  res: Response
) => {
  try {
    const events = await getUpcomingEvents();

    return res.status(200).json({ events });
  } catch (error) {
    return handleError(error, res);
  }
};

export const searchEventsController = async (
  req: Request,
  res: Response
) => {
  try {
    const events = await searchEvents(req.query);

    return res.status(200).json({ events });
  } catch (error) {
    return handleError(error, res);
  }
};

export const updateEventController = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  try {
    const event = await updateExistingEvent(
      req.params.id,
      req.body
    );

    return res.status(200).json({
      message: "Event updated successfully",
      event
    });
  } catch (error) {
    return handleError(error, res);
  }
};

export const addSeatsController = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  try {
    const event = await addSeatsToExistingEvent(
      req.params.id,
      req.body
    );

    return res.status(200).json({
      message: "Seats added successfully",
      event
    });
  } catch (error) {
    return handleError(error, res);
  }
};

export const deleteEventController = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  try {
    await deleteExistingEvent(req.params.id);

    return res.status(200).json({
      message: "Event deleted successfully"
    });
  } catch (error) {
    return handleError(error, res);
  }
};
