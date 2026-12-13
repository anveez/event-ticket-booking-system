
import { z } from "zod";
import {
  createBooking,
  findBookingsByUserId
} from "../repositories/booking.repository";

const bookingSchema = z.object({
  eventId: z.string().uuid(),
  tickets: z.number().int().min(1)
});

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
