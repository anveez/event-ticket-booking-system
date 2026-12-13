
import { z } from "zod";
import {
  createBooking,
  findBookingsByUserId,
  cancelBookingById
} from "../repositories/booking.repository";

const bookingSchema = z.object({
  eventId: z.string().uuid(),
  tickets: z.number().int().min(1)
});

const bookingIdSchema = z.string().uuid();

export class BookingError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = "BookingError";
  }
}

export const bookEvent = async (
  userId: string,
  input: unknown
) => {
  const data = bookingSchema.parse(input);

  try {
    return await createBooking(
      userId,
      data.eventId,
      data.tickets
    );
  } catch (error) {
    if (error instanceof Error) {
      switch (error.message) {
        case "EVENT_NOT_FOUND":
          throw new BookingError("Event not found", 404);

        case "EVENT_ALREADY_STARTED":
          throw new BookingError(
            "Cannot book a past event",
            409
          );

        case "INSUFFICIENT_SEATS":
        case "BOOKING_NOT_AVAILABLE":
          throw new BookingError(
            "Not enough seats available",
            409
          );
      }
    }

    throw error;
  }
};

export const getMyBookings = async (userId: string) => {
  return findBookingsByUserId(userId);
};

export const cancelBooking = async (
  userId: string,
  bookingId: string
) => {
  const parsedId = bookingIdSchema.safeParse(bookingId);

  if (!parsedId.success) {
    throw new BookingError("Invalid booking ID", 400);
  }

  try {
    return await cancelBookingById(
      parsedId.data,
      userId
    );
  } catch (error) {
    if (error instanceof Error) {
      switch (error.message) {
        case "BOOKING_NOT_FOUND":
          throw new BookingError("Booking not found", 404);

        case "BOOKING_FORBIDDEN":
          throw new BookingError(
            "You cannot cancel another user's booking",
            403
          );

        case "BOOKING_ALREADY_CANCELLED":
          throw new BookingError(
            "Booking has already been cancelled",
            409
          );

        case "EVENT_ALREADY_STARTED":
          throw new BookingError(
            "Cannot cancel after the event starts",
            409
          );
      }
    }

    throw error;
  }
};
