
import { z } from "zod";

import {
  createEvent,
  deleteEvent,
  findEventByCode,
  findEventById,
  findUpcomingEvents,
  updateEvent
} from "../repositories/event.repository";

const eventSchema = z.object({
  eventCode: z.string().trim().min(2).max(50),
  name: z.string().trim().min(2).max(150),
  venue: z.string().trim().min(2).max(150),
  category: z.string().trim().min(2).max(100),
  dateTime: z.coerce.date(),
  ticketPrice: z.number().positive(),
  seatsAvailable: z.number().int().nonnegative()
});

const updateEventSchema = eventSchema.partial();

export class EventError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "EventError";
  }
}

const handleDatabaseError = (error: unknown): never => {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error
  ) {
    if (error.code === "P2002") {
      throw new EventError("Event code already exists", 409);
    }

    if (error.code === "P2025") {
      throw new EventError("Event not found", 404);
    }

    if (error.code === "P2003") {
      throw new EventError(
        "Cannot delete event because bookings exist",
        409
      );
    }
  }

  throw error;
};

export const createNewEvent = async (input: unknown) => {
  const data = eventSchema.parse(input);

  const existingEvent = await findEventByCode(data.eventCode);

  if (existingEvent) {
    throw new EventError("Event code already exists", 409);
  }

  try {
    return await createEvent(data);
  } catch (error) {
    handleDatabaseError(error);
  }
};

export const getUpcomingEvents = async () => {
  return findUpcomingEvents();
};

export const updateExistingEvent = async (
  id: string,
  input: unknown
) => {
  const data = updateEventSchema.parse(input);

  if (Object.keys(data).length === 0) {
    throw new EventError("At least one field is required", 400);
  }

  const existingEvent = await findEventById(id);

  if (!existingEvent) {
    throw new EventError("Event not found", 404);
  }

  if (
    data.eventCode &&
    data.eventCode !== existingEvent.eventCode
  ) {
    const duplicate = await findEventByCode(data.eventCode);

    if (duplicate) {
      throw new EventError("Event code already exists", 409);
    }
  }

  try {
    return await updateEvent(id, data);
  } catch (error) {
    handleDatabaseError(error);
  }
};

export const deleteExistingEvent = async (id: string) => {
  const existingEvent = await findEventById(id);

  if (!existingEvent) {
    throw new EventError("Event not found", 404);
  }

  try {
    return await deleteEvent(id);
  } catch (error) {
    handleDatabaseError(error);
  }
};
