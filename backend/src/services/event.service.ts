
import { z } from "zod";

import {
  addSeatsToEvent,
  createEvent,
  deleteEvent,
  findEventByCode,
  findEventById,
  findUpcomingEvents,
  searchUpcomingEvents,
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

const addSeatsSchema = z.object({
  seats: z.number().int().positive()
});

const searchSchema = z.object({
  name: z.string().trim().optional(),
  venue: z.string().trim().optional(),
  category: z.string().trim().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional()
}).superRefine((data, context) => {
  if (data.startDate && Number.isNaN(Date.parse(data.startDate))) {
    context.addIssue({
      code: "custom",
      path: ["startDate"],
      message: "Invalid start date"
    });
  }

  if (data.endDate && Number.isNaN(Date.parse(data.endDate))) {
    context.addIssue({
      code: "custom",
      path: ["endDate"],
      message: "Invalid end date"
    });
  }

  if (
    data.startDate &&
    data.endDate &&
    new Date(data.startDate) > new Date(data.endDate)
  ) {
    context.addIssue({
      code: "custom",
      path: ["endDate"],
      message: "End date must be on or after start date"
    });
  }

  if (
    data.minPrice !== undefined &&
    data.maxPrice !== undefined &&
    data.minPrice > data.maxPrice
  ) {
    context.addIssue({
      code: "custom",
      path: ["maxPrice"],
      message: "Maximum price must be greater than or equal to minimum price"
    });
  }
});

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

export const searchEvents = async (input: unknown) => {
  const filters = searchSchema.parse(input);

  const startDate = filters.startDate
    ? new Date(filters.startDate)
    : undefined;

  let endDate: Date | undefined;

  if (filters.endDate) {
    endDate = new Date(filters.endDate);
    endDate.setDate(endDate.getDate() + 1);
  }

  return searchUpcomingEvents({
    name: filters.name || undefined,
    venue: filters.venue || undefined,
    category: filters.category || undefined,
    startDate,
    endDate,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice
  });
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

export const addSeatsToExistingEvent = async (
  id: string,
  input: unknown
) => {
  const { seats } = addSeatsSchema.parse(input);

  const existingEvent = await findEventById(id);

  if (!existingEvent) {
    throw new EventError("Event not found", 404);
  }

  try {
    return await addSeatsToEvent(id, seats);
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
